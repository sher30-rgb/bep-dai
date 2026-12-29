-- Love Cooking: cài đặt cơ sở dữ liệu. Dán toàn bộ vào Supabase > SQL Editor rồi bấm Run. Chạy lại nhiều lần được.
-- Nguyên tắc: mỗi người chỉ đọc được dữ liệu của mình; ảnh chỉ bạn bè được chọn mới xem được.

create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  username text not null unique check (username ~ '^[a-z0-9_.]{3,20}$'),
  ten text not null check (char_length(ten) between 1 and 40),
  created_at timestamptz not null default now()
);

-- Dữ liệu trong app của từng người: nhật ký, món yêu thích, giỏ, cài đặt
create table if not exists public.user_data (
  user_id uuid primary key references auth.users (id) on delete cascade,
  data jsonb not null check (pg_column_size(data) < 600000),
  updated_at timestamptz not null default clock_timestamp()
);

-- Một dòng cho mỗi cặp, a luôn nhỏ hơn b. cho: đang chờ, ban: đã là bạn, chan: nguoi_moi đã chặn người kia
create table if not exists public.friendships (
  a uuid not null references public.profiles (id) on delete cascade,
  b uuid not null references public.profiles (id) on delete cascade,
  nguoi_moi uuid not null,
  trang_thai text not null check (trang_thai in ('cho', 'ban', 'chan')),
  created_at timestamptz not null default now(),
  primary key (a, b), check (a < b), check (nguoi_moi in (a, b))
);
create index if not exists friendships_b on public.friendships (b);

-- cho: null là mọi bạn bè, danh sách rỗng là chỉ mình tôi, còn lại là những bạn được chọn
create table if not exists public.posts (
  id uuid primary key,
  user_id uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  mon text not null default '' check (mon ~ '^[a-z0-9-]{0,40}$'),
  chu text not null default '' check (char_length(chu) <= 60),
  anh text not null unique,
  cho uuid[] check (cho is null or cardinality(cho) <= 200),
  created_at timestamptz not null default now()
);
create index if not exists posts_user on public.posts (user_id, created_at desc);

create table if not exists public.reactions (
  post_id uuid not null references public.posts (id) on delete cascade,
  user_id uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  emoji text not null check (emoji in ('❤️', '😋', '🔥', '👏')),
  created_at timestamptz not null default now(),
  primary key (post_id, user_id)
);

-- ---------- Hàm dùng trong luật ----------
create or replace function public.la_ban(x uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.friendships f
    where f.a = least(x, auth.uid()) and f.b = greatest(x, auth.uid()) and f.trang_thai = 'ban');
$$;
-- Thấy tên nhau khi là bạn hoặc đang có lời mời
create or replace function public.quen(x uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.friendships f
    where f.a = least(x, auth.uid()) and f.b = greatest(x, auth.uid())
      and (f.trang_thai <> 'chan' or f.nguoi_moi = auth.uid()));
$$;

-- ---------- Bật luật cho từng bảng ----------
alter table public.profiles enable row level security;
alter table public.user_data enable row level security;
alter table public.friendships enable row level security;
alter table public.posts enable row level security;
alter table public.reactions enable row level security;

drop policy if exists xem on public.profiles;
create policy xem on public.profiles for select to authenticated using (id = (select auth.uid()) or public.quen(id));
drop policy if exists sua on public.profiles;
create policy sua on public.profiles for update to authenticated using (id = (select auth.uid())) with check (id = (select auth.uid()));

drop policy if exists xem on public.user_data;
create policy xem on public.user_data for select to authenticated using (user_id = (select auth.uid()));

drop policy if exists xem on public.friendships;
create policy xem on public.friendships for select to authenticated
  using ((select auth.uid()) in (a, b) and (trang_thai <> 'chan' or nguoi_moi = (select auth.uid())));

drop policy if exists xem on public.posts;
create policy xem on public.posts for select to authenticated
  using (user_id = (select auth.uid()) or ((cho is null or (select auth.uid()) = any (cho)) and public.la_ban(user_id)));
drop policy if exists dang on public.posts;
create policy dang on public.posts for insert to authenticated
  with check (user_id = (select auth.uid()) and anh = (select auth.uid())::text || '/' || id::text || '.jpg');
drop policy if exists xoa on public.posts;
create policy xoa on public.posts for delete to authenticated using (user_id = (select auth.uid()));

-- Chỉ người thả và chủ ảnh thấy biểu cảm
drop policy if exists xem on public.reactions;
create policy xem on public.reactions for select to authenticated
  using (user_id = (select auth.uid()) or exists (select 1 from public.posts p where p.id = post_id and p.user_id = (select auth.uid())));
drop policy if exists tha on public.reactions;
create policy tha on public.reactions for insert to authenticated
  with check (user_id = (select auth.uid()) and exists (select 1 from public.posts p where p.id = post_id and p.user_id <> (select auth.uid())));
drop policy if exists doi on public.reactions;
create policy doi on public.reactions for update to authenticated using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()) and exists (select 1 from public.posts p where p.id = post_id and p.user_id <> (select auth.uid())));
drop policy if exists bo on public.reactions;
create policy bo on public.reactions for delete to authenticated using (user_id = (select auth.uid()));

revoke all on public.profiles, public.user_data, public.friendships, public.posts, public.reactions from anon, authenticated;
grant select on public.profiles, public.user_data, public.friendships, public.posts, public.reactions to authenticated;
grant update (ten) on public.profiles to authenticated;
grant insert (id, mon, chu, anh, cho), delete on public.posts to authenticated;
grant insert (post_id, emoji), update (post_id, emoji), delete on public.reactions to authenticated;

-- ---------- Tạo hồ sơ khi đăng ký ----------
create or replace function public.tao_ho_so() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id, username, ten) values (new.id,
    lower(new.raw_user_meta_data ->> 'username'),
    left(coalesce(nullif(trim(new.raw_user_meta_data ->> 'ten'), ''), new.raw_user_meta_data ->> 'username'), 40));
  return new;
end $$;
drop trigger if exists bep_dai_tao_ho_so on auth.users;
create trigger bep_dai_tao_ho_so after insert on auth.users for each row execute function public.tao_ho_so();

create or replace function public.con_trong(p_username text) returns boolean
language sql stable security definer set search_path = '' as $$
  select not exists (select 1 from public.profiles where username = lower(p_username));
$$;

-- ---------- Dữ liệu trong app ----------
-- p_cu là mốc của bản đang giữ. Máy khác đã lưu bản mới hơn thì trả về null để app gộp lại, không ghi đè
create or replace function public.luu_du_lieu(p_data jsonb, p_cu timestamptz) returns timestamptz
language plpgsql security definer set search_path = '' as $$
declare t timestamptz;
begin
  if auth.uid() is null then raise exception 'chua_dang_nhap'; end if;
  if p_cu is null then
    insert into public.user_data (user_id, data) values (auth.uid(), p_data) on conflict do nothing returning updated_at into t;
  else
    update public.user_data set data = p_data, updated_at = clock_timestamp()
      where user_id = auth.uid() and updated_at = p_cu returning updated_at into t;
  end if;
  return t;
end $$;

-- ---------- Bạn bè ----------
-- Phải gõ đúng tên người dùng mới tìm ra, để không ai dò được danh sách người dùng
create or replace function public.tim_nguoi(p_username text) returns table (id uuid, username text, ten text, trang_thai text, toi_moi boolean)
language sql stable security definer set search_path = '' as $$
  select p.id, p.username, p.ten, f.trang_thai, f.nguoi_moi = auth.uid()
  from public.profiles p left join public.friendships f on f.a = least(p.id, auth.uid()) and f.b = greatest(p.id, auth.uid())
  where auth.uid() is not null and p.username = lower(trim(leading '@' from trim(p_username))) and p.id <> auth.uid()
    and (f.trang_thai is distinct from 'chan' or f.nguoi_moi = auth.uid());
$$;

create or replace function public.moi_ban(p_id uuid) returns text
language plpgsql security definer set search_path = '' as $$
declare toi uuid := auth.uid(); f public.friendships;
begin
  if toi is null or p_id = toi or not exists (select 1 from public.profiles where id = p_id) then raise exception 'khong_hop_le'; end if;
  select * into f from public.friendships where a = least(p_id, toi) and b = greatest(p_id, toi) for update;
  if found then
    if f.trang_thai = 'cho' and f.nguoi_moi <> toi then
      update public.friendships set trang_thai = 'ban' where a = f.a and b = f.b; return 'ban';
    end if;
    -- Bị chặn thì chỉ thấy như đang chờ
    return case when f.trang_thai = 'chan' and f.nguoi_moi <> toi then 'cho' else f.trang_thai end;
  end if;
  if (select count(*) from public.friendships where nguoi_moi = toi and trang_thai = 'cho') >= 50 then raise exception 'qua_nhieu'; end if;
  insert into public.friendships (a, b, nguoi_moi, trang_thai) values (least(p_id, toi), greatest(p_id, toi), toi, 'cho') on conflict do nothing;
  return 'cho';
end $$;

create or replace function public.dong_y(p_id uuid) returns boolean
language plpgsql security definer set search_path = '' as $$
begin
  update public.friendships set trang_thai = 'ban'
    where a = least(p_id, auth.uid()) and b = greatest(p_id, auth.uid()) and trang_thai = 'cho' and nguoi_moi = p_id;
  return found;
end $$;

-- Từ chối, hủy lời mời, hủy kết bạn hoặc bỏ chặn
create or replace function public.bo_ban(p_id uuid) returns boolean
language plpgsql security definer set search_path = '' as $$
begin
  delete from public.friendships where a = least(p_id, auth.uid()) and b = greatest(p_id, auth.uid())
    and (trang_thai <> 'chan' or nguoi_moi = auth.uid());
  return found;
end $$;

create or replace function public.chan(p_id uuid) returns boolean
language plpgsql security definer set search_path = '' as $$
declare toi uuid := auth.uid();
begin
  if toi is null or p_id = toi then raise exception 'khong_hop_le'; end if;
  insert into public.friendships as f (a, b, nguoi_moi, trang_thai) values (least(p_id, toi), greatest(p_id, toi), toi, 'chan')
    on conflict (a, b) do update set trang_thai = 'chan', nguoi_moi = toi where f.trang_thai <> 'chan';
  return found;
end $$;

create or replace function public.ds_ban() returns table (id uuid, username text, ten text, trang_thai text, toi_moi boolean)
language sql stable security invoker set search_path = '' as $$
  select p.id, p.username, p.ten, f.trang_thai, f.nguoi_moi = auth.uid()
  from public.friendships f join public.profiles p on p.id = case when f.a = auth.uid() then f.b else f.a end
  order by p.ten;
$$;

-- ---------- Bảng tin ----------
create or replace function public.bang_tin(p_truoc timestamptz default null, p_ai uuid default null)
returns table (id uuid, user_id uuid, ten text, username text, mon text, chu text, anh text, rieng boolean, created_at timestamptz, cua_toi text, bieu_cam jsonb)
language sql stable security invoker set search_path = '' as $$
  select p.id, p.user_id, h.ten, h.username, p.mon, p.chu, p.anh, p.cho is not null, p.created_at,
    (select r.emoji from public.reactions r where r.post_id = p.id and r.user_id = auth.uid()),
    case when p.user_id = auth.uid() then (select jsonb_agg(jsonb_build_object('ten', g.ten, 'emoji', r.emoji) order by r.created_at)
      from public.reactions r join public.profiles g on g.id = r.user_id where r.post_id = p.id) end
  from public.posts p join public.profiles h on h.id = p.user_id
  where (p_truoc is null or p.created_at < p_truoc) and (p_ai is null or p.user_id = p_ai)
  order by p.created_at desc limit 20;
$$;

-- Tối đa 60 ảnh mỗi ngày cho một người, để tránh phá
create or replace function public.gioi_han_anh() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if (select count(*) from public.posts where user_id = new.user_id and created_at > now() - interval '1 day') >= 60 then raise exception 'qua_nhieu'; end if;
  return new;
end $$;
drop trigger if exists gioi_han on public.posts;
create trigger gioi_han before insert on public.posts for each row execute function public.gioi_han_anh();

-- Xóa tài khoản: mọi bảng ở trên tự xóa theo. App xóa file ảnh trước khi gọi hàm này
create or replace function public.xoa_tai_khoan() returns void
language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is null then raise exception 'chua_dang_nhap'; end if;
  delete from auth.users where id = auth.uid();
end $$;

-- ---------- Quyền gọi hàm ----------
revoke execute on function public.la_ban, public.quen, public.tao_ho_so, public.con_trong, public.luu_du_lieu, public.tim_nguoi, public.moi_ban, public.dong_y, public.bo_ban, public.chan, public.ds_ban, public.bang_tin, public.gioi_han_anh, public.xoa_tai_khoan from public, anon, authenticated;
grant execute on function public.la_ban, public.quen, public.luu_du_lieu, public.tim_nguoi, public.moi_ban, public.dong_y, public.bo_ban, public.chan, public.ds_ban, public.bang_tin, public.xoa_tai_khoan to authenticated;
grant execute on function public.con_trong to anon, authenticated;

-- ---------- Kho ảnh: riêng tư, mỗi ảnh tối đa 2 MB ----------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
  values ('anh', 'anh', false, 2097152, array['image/jpeg'])
  on conflict (id) do update set public = false, file_size_limit = 2097152, allowed_mime_types = array['image/jpeg'];

drop policy if exists "bep dai xem anh" on storage.objects;
create policy "bep dai xem anh" on storage.objects for select to authenticated
  using (bucket_id = 'anh' and ((storage.foldername(name))[1] = auth.uid()::text or exists (select 1 from public.posts p where p.anh = name)));
drop policy if exists "bep dai dang anh" on storage.objects;
create policy "bep dai dang anh" on storage.objects for insert to authenticated
  with check (bucket_id = 'anh' and (storage.foldername(name))[1] = auth.uid()::text);
drop policy if exists "bep dai xoa anh" on storage.objects;
create policy "bep dai xoa anh" on storage.objects for delete to authenticated
  using (bucket_id = 'anh' and (storage.foldername(name))[1] = auth.uid()::text);

// Phần nói chuyện với máy chủ: tài khoản, dữ liệu, bạn bè, ảnh. Giao diện nằm ở app.js
const MANG = (() => {
  const biMat = k => { if (/^sb_secret_/.test(k)) return true; try { return JSON.parse(atob(k.split('.')[1].replace(/-/g, '+').replace(/_/g, '/'))).role == 'service_role'; } catch (e) { return false; } };
  const co = /^https?:\/\/\S+$/.test(SUPABASE_URL) && !!SUPABASE_KEY && !biMat(SUPABASE_KEY);
  let sb, uid = null; const URLS = {};
  const san = !co ? Promise.reject(new Error('chua_noi')) : new Promise((r, x) => { const s = document.createElement('script'); s.src = 'supabase.js'; s.onload = r; s.onerror = () => x(new Error('mang')); document.head.append(s); }).then(() => { sb = supabase.createClient(SUPABASE_URL.replace(/\/+$/, ''), SUPABASE_KEY, { auth: { flowType: 'pkce', persistSession: true, autoRefreshToken: true } }); });
  san.catch(() => { });
  const lay = r => { if (r.error) throw r.error; return r.data; };
  const goi = async (ten, a) => { await san; return lay(await sb.rpc(ten, a)); };
  const ve = () => location.origin + location.pathname;
  return {
    co, goi, ve,
    // Gọi f(sự kiện, người dùng hoặc null). Tách khỏi lượt gọi của thư viện để không bị khóa chờ nhau
    async theoDoi(f) { await san; sb.auth.onAuthStateChange((e, s) => setTimeout(() => { uid = s?.user?.id || null; f(e, s?.user || null); })); },
    async dangKy(email, password, username, ten, captchaToken) { await san; return lay(await sb.auth.signUp({ email, password, options: { data: { username, ten }, emailRedirectTo: ve(), captchaToken } })); },
    async dangNhap(email, password, captchaToken) { await san; return lay(await sb.auth.signInWithPassword({ email, password, options: { captchaToken } })); },
    async quen(email, captchaToken) { await san; return lay(await sb.auth.resetPasswordForEmail(email, { redirectTo: ve(), captchaToken })); },
    async doiMK(password) { await san; return lay(await sb.auth.updateUser({ password })); },
    async dangXuat() { await san; await sb.auth.signOut({ scope: 'local' }); },
    async hoSo(id) { return lay(await sb.from('profiles').select('id,username,ten').eq('id', id).maybeSingle()); },
    async doiTen(ten) { return lay(await sb.from('profiles').update({ ten }).eq('id', uid)); },
    async taiDL() { return lay(await sb.from('user_data').select('data,updated_at').eq('user_id', uid).maybeSingle()); },
    luuDL: (d, cu) => goi('luu_du_lieu', { p_data: d, p_cu: cu }),
    async bangTin(truoc, ai) {
      const l = await goi('bang_tin', { p_truoc: truoc || null, p_ai: ai || null }), can = l.map(x => x.anh).filter(p => !(URLS[p]?.han > Date.now()));
      if (can.length) lay(await sb.storage.from('anh').createSignedUrls(can, 86400)).forEach(x => { if (x.signedUrl) URLS[x.path] = { u: x.signedUrl, han: Date.now() + 72e6 }; });
      return l.map(x => ({ ...x, url: URLS[x.anh]?.u || '' }));
    },
    async dang(blob, mon, chu, cho) {
      await san; const id = crypto.randomUUID(), p = uid + '/' + id + '.jpg', k = sb.storage.from('anh');
      lay(await k.upload(p, blob, { contentType: 'image/jpeg', cacheControl: '31536000' }));
      try { lay(await sb.from('posts').insert({ id, mon, chu, anh: p, cho })); } catch (e) { await k.remove([p]).catch(() => { }); throw e; }
      return id;
    },
    async xoaBai(x) { lay(await sb.from('posts').delete().eq('id', x.id)); await sb.storage.from('anh').remove([x.anh]); },
    async tha(id, emoji) { lay(emoji ? await sb.from('reactions').upsert({ post_id: id, emoji }, { onConflict: 'post_id,user_id' }) : await sb.from('reactions').delete().eq('post_id', id).eq('user_id', uid)); },
    async xoaTK() {
      const k = sb.storage.from('anh');
      for (let i = 0; i < 50; i++) { const l = lay(await k.list(uid, { limit: 100 })); if (!l.length) break; if (!lay(await k.remove(l.map(x => uid + '/' + x.name))).length) break; }
      await goi('xoa_tai_khoan'); await sb.auth.signOut({ scope: 'local' });
    }
  };
})();

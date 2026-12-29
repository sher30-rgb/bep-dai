{
  const $ = i => document.getElementById(i), KEY = 'bep-dai-1', TT = ['m', 's', 'g', 'r', 'x'];
  const M = Object.fromEntries(MON.map(m => [m.id, m]));
  Object.setPrototypeOf(M, null); MON.forEach(m => m.qg ||= 'tw');
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

  // ---- Ngày ----
  const iso = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  const so = s => { const [a, b, c] = s.split('-').map(Number); return Date.UTC(a, b - 1, c) / 864e5; };
  const nay = () => iso(new Date()), dung = s => typeof s == 'string' && /^20\d\d-[01]\d-[0-3]\d$/.test(s);

  const NEN = { kem: '#F3F0E3', bac: '#DDEBDF', trang: '#FFFFFF', toi: '#24332D' };

  // ---- Dữ liệu người dùng: tất cả nằm trong S, lưu ở localStorage ----
  // nk là nhật ký nấu ăn: { id món, ng ngày, b bữa (0 trưa, 1 tối), s số sao, g ghi chú }
  const S0 = { nn: 0, que: '', nen: 'kem', bd: nay(), n: 4, sw: {}, on: {}, no: [], bqg: [], chay: 0, cay: 0, seed: 1, gia: {}, gio: {}, tick: {}, tim: [], nk: [], chi: [], ns: 0, span: 1, xem: 7 };
  // chi là sổ chi tiêu: { id, ng ngày, t số tiền, m mục (MUC), g ghi chú }. ns là ngân sách mỗi tháng, 0 là không đặt
  const MUC = ['cho', 'ngoai', 'uong', 'do', 'khac'];
  const moi = () => JSON.parse(JSON.stringify(S0));
  const maMoi = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  // Bỏ mọi thứ sai kiểu, để dữ liệu cũ hoặc bản sao lưu hỏng không làm app chết
  function lam(o) {
    const s = moi(), num = (x, a, b, c) => Number.isFinite(x) ? Math.min(b, Math.max(a, Math.round(x))) : c, loc = (x, f) => Object.fromEntries(Object.entries(x && typeof x == 'object' && !Array.isArray(x) ? x : {}).filter(([k, v]) => f(k, v)));
    if (!o || typeof o != 'object') return s;
    s.nn = [0, 1, 2].includes(o.nn) ? o.nn : 0; s.nen = NEN[o.nen] ? o.nen : 'kem'; s.que = o.que === '0' || typeof o.que == 'string' && Object.hasOwn(NUOC, o.que) ? o.que : ''; s.chay = o.chay ? 1 : 0; s.cay = o.cay ? 1 : 0;
    s.bd = dung(o.bd) && o.bd <= nay() ? o.bd : nay();
    s.n = num(o.n, 1, 15, 4); s.seed = num(o.seed, 1, 1e6, 1);
    s.span = [0, 1, 3, 7].includes(o.span) ? o.span : 1; s.xem = [1, 3, 7, 14].includes(o.xem) ? o.xem : 7;
    s.sw = loc(o.sw, (k, v) => M[v]); s.on = loc(o.on, (k, v) => v === 0 || v === 1);
    s.gia = loc(o.gia, (k, v) => NL[k] && v > 0 && v < 1e6); s.gio = loc(o.gio, (k, v) => M[k] && v >= 1 && v <= 15); s.tick = loc(o.tick, k => dung(k.slice(0, 10)) && so(k.slice(0, 10)) > so(nay()) - 60);
    const ds = x => Array.isArray(x) ? x : [];
    s.no = ds(o.no).filter(k => CHU['n_' + k]); s.bqg = ds(o.bqg).filter(k => NUOC[k]); if (s.bqg.length >= Object.keys(NUOC).length) s.bqg = [];
    s.tim = [...new Set(ds(o.tim).filter(k => M[k]))];
    s.nk = ds(o.nk).filter(x => x && M[x.id] && dung(x.ng)).map(x => ({ id: x.id, ng: x.ng, b: x.b ? 1 : 0, s: num(x.s, 0, 5, 0), g: String(x.g || '').slice(0, 200) }));
    s.chi = ds(o.chi).filter(x => x && dung(x.ng) && x.t > 0 && x.t < 1e8 && Number.isFinite(x.t)).map(x => ({ id: String(x.id || maMoi()).slice(0, 24), ng: x.ng, t: Math.round(x.t), m: MUC.includes(x.m) ? x.m : 'khac', g: String(x.g || '').slice(0, 200) }));
    s.ns = num(o.ns, 0, 1e8, 0);
    return s;
  }
  let S = moi();
  try { S = lam(JSON.parse(localStorage.getItem(KEY) || 'null')); } catch (e) { }
  // DM: dữ liệu trên máy này thuộc về ai, mốc của bản đã lưu trên máy chủ, còn thay đổi chưa gửi không
  const KDM = 'bep-dai-dm', ghiMay = (k, v) => { try { localStorage.setItem(k, typeof v == 'string' ? v : JSON.stringify(v)); } catch (e) { } }, docMay = k => { try { return localStorage.getItem(k); } catch (e) { return null; } };
  let DM = { uid: '', moc: null, ban: 0 }, suaLan = 0, henDB;
  try { const o = JSON.parse(docMay(KDM)); if (o && typeof o.uid == 'string') DM = o; } catch (e) { }
  const luu = () => { ghiMay(KEY, S); if (DM.uid) { DM.ban = 1; suaLan++; ghiMay(KDM, DM); clearTimeout(henDB); henDB = setTimeout(() => dongBo(), 1200); } };
  ghiMay(KEY, S);

  // ---- Hai thứ tiếng ----
  const c = (k, ...a) => CHU[k][S.nn].replace(/\{(\d)\}/g, (_, i) => a[i]);
  const ten = m => [m.ten, m.hoa, m.en][S.nn], phu = m => S.nn == 1 ? m.ten : m.hoa;
  // Tên nguyên liệu, gia vị, nước theo thứ tiếng n. Dòng phụ là tiếng Hoa, để đi chợ ở Đài Loan dễ hỏi
  const tNL = (k, n = S.nn) => n == 2 ? NL_EN[k] : NL[k][n], tGV = (k, n = S.nn) => n == 2 ? GV_EN[k] : GV[k][n], tNuoc = k => S.nn == 2 ? NUOC_EN[k] : NUOC[k][S.nn], P = () => S.nn == 1 ? 0 : 1;
  const LG = () => S.nn == 1 ? 'vi' : 'zh-Hant', dvi = (u, n) => n == 1 ? DON_VI[u] : n == 2 ? DON_VI_EN[u] : u, dv = u => dvi(u, S.nn), MIEN = ['vi-VN', 'zh-TW', 'en-US'], PHAY = () => S.nn == 1 ? '、' : ', ';
  const THU = [['Chủ nhật', 'Thứ hai', 'Thứ ba', 'Thứ tư', 'Thứ năm', 'Thứ sáu', 'Thứ bảy'], ['週日', '週一', '週二', '週三', '週四', '週五', '週六'], ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']];
  const ngay = i => { const [a, b, d] = S.bd.split('-').map(Number); return new Date(a, b - 1, d + i); };
  const homNay = () => Math.max(0, so(nay()) - so(S.bd));
  const dm = d => S.nn == 2 ? d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) : S.nn ? (d.getMonth() + 1) + '/' + d.getDate() : d.getDate() + '/' + (d.getMonth() + 1);
  const tenNgay = i => (i == homNay() ? c('homnay') : THU[S.nn][ngay(i).getDay()]) + (S.nn == 1 ? ' ' : ', ') + dm(ngay(i));
  const tuISO = s => { const [a, b, d] = s.split('-').map(Number); return new Date(a, b - 1, d); };
  const sl = x => x.toLocaleString(MIEN[S.nn]);

  // ---- Lượng, tiền, calo ----
  const tach = s => s ? s.split(' ').map(x => { const m = x.match(/^([a-z]+)([\d.]+)$/); return [m[1], +m[2]]; }) : [];
  const nt = x => 'NT$' + sl(Math.round(x));
  const gia1 = k => S.gia[k] ?? NL[k][2];
  // Đọc số người dùng gõ: "1.200", "1,200" là nghìn, "6.5", "6,5" là số lẻ
  const docSo = s => { s = String(s).replace(/[^\d.,]/g, ''); s = /^\d{1,3}([.,]\d{3})+$/.test(s) ? s.replace(/[.,]/g, '') : s.replace(',', '.'); const v = parseFloat(s); return v > 0 ? v : 0; };
  const le = x => Math.round(x * 100) / 100;
  const datGia = (k, v) => { v = le(v); if (v > 0 && v < 1e6 && v != NL[k][2]) S.gia[k] = v; else delete S.gia[k]; };
  const tron = (k, q) => { const u = NL[k][3]; return u == 'kg' ? Math.max(5, q < 50 ? Math.round(q / 5) * 5 : Math.round(q / 10) * 10) : u == 'bó' ? Math.max(.5, Math.ceil(q * 2 - .01) / 2) : Math.ceil(q - .01); };
  const tien = (k, a) => Math.round(gia1(k) * (NL[k][3] == 'kg' ? a / 1000 : a));
  const luong = (k, a, n = S.nn) => { const u = x => { const s = dvi(x, n); return n == 2 && a > 1 && !['kg', 'g'].includes(s) ? s + (/x|ch$/.test(s) ? 'es' : 's') : s; }, f = x => x.toLocaleString(MIEN[n]); return NL[k][3] == 'kg' ? (a >= 1000 ? f(a / 1000) + ' ' + u('kg') : a + ' ' + u('g')) : f(a) + ' ' + u(NL[k][3]); };
  const dong = (nl, n) => tach(nl).map(([k, q]) => { const a = tron(k, q * n / 4); return { k, a, p: tien(k, a) }; });
  const tong = l => l.reduce((s, x) => s + x.p, 0);
  const giaMon = (m, n = S.n) => tong(dong(m.nl, n));
  const kNL = s => tach(s).reduce((a, [k, q]) => a + NL[k][5] * (NL[k][3] == 'kg' ? q / 100 : q), 0);
  const kcal = m => Math.round((kNL(m.nl) + tach(m.gv).reduce((a, [k, q]) => a + GV[k][3] * q, 0)) / 40) * 10;
  const GAO = 'gao280', kGao = Math.round(kNL(GAO) / 40) * 10;

  // ---- Ảnh: ảnh của bạn trên máy, rồi ảnh riêng trong thư mục, rồi Wikimedia Commons, cuối cùng là hình vẽ ----
  let kho = null; const cuaBan = {};
  const moKho = new Promise(r => { try { const q = indexedDB.open('bep-dai-anh', 2); q.onupgradeneeded = () => { const d = q.result, co = d.objectStoreNames; if (!co.contains('anh')) d.createObjectStore('anh'); if (!co.contains('khoanh')) d.createObjectStore('khoanh', { keyPath: 'id' }); }; q.onsuccess = () => { kho = q.result; kho.onversionchange = () => kho.close(); r(kho); }; q.onerror = () => r(null); } catch (e) { r(null); } });
  moKho.then(db => { if (!db) return; const q = db.transaction('anh').objectStore('anh').openCursor(); q.onsuccess = () => { const x = q.result; if (x) { if (M[x.key]) cuaBan[x.key] = URL.createObjectURL(x.value); x.continue(); } else if (Object.keys(cuaBan).length) ve(); }; });
  const link = (id, w) => cuaBan[id] || (ANH_RIENG.includes(id) ? 'mon/' + id + '.jpg' : ANH[id] ? 'https://commons.wikimedia.org/wiki/Special:FilePath/' + encodeURIComponent(ANH[id][0]) + '?width=' + w : '');
  const hong = new Set();
  document.addEventListener('error', e => { const i = e.target; if (i.tagName == 'IMG' && i.dataset.h) { if (!i.dataset.l && /^http/.test(i.dataset.h)) { i.dataset.l = 1; i.style.visibility = 'hidden'; i.onload = () => i.style.visibility = ''; setTimeout(() => { if (i.isConnected) i.src = i.dataset.h + '&lai=1'; }, 2500 + Math.random() * 5000); return; } hong.add(i.dataset.h); i.remove(); } }, true);
  const anh = (m, w = 500) => { const u = link(m.id, w); return `<span class="ph">${hinh(m)}${u && !hong.has(u) ? `<img src="${esc(u)}" data-h="${esc(u)}" alt="" loading="lazy" decoding="async" referrerpolicy="no-referrer">` : ''}</span>`; };
  async function themAnh(id, f) {
    try {
      const db = await moKho; if (!db) throw 0;
      const u = URL.createObjectURL(f), i = new Image(); i.src = u; await i.decode();
      const k = Math.min(1, 1000 / Math.max(i.naturalWidth, i.naturalHeight)), v = document.createElement('canvas');
      v.width = Math.round(i.naturalWidth * k); v.height = Math.round(i.naturalHeight * k); v.getContext('2d').drawImage(i, 0, 0, v.width, v.height); URL.revokeObjectURL(u);
      const b = await new Promise(r => v.toBlob(r, 'image/jpeg', .85)); if (!b) throw 0;
      await new Promise((r, x) => { const t = db.transaction('anh', 'readwrite'); t.objectStore('anh').put(b, id); t.oncomplete = r; t.onerror = t.onabort = x; });
      cuaBan[id] = URL.createObjectURL(b); ve(); if ($('sheet').open) veSheet(); bao(c('daanh'));
    } catch (e) { bao(c('loianh')); }
  }

  // ---- Lọc món ----
  const nhan = Object.fromEntries(MON.map(m => [m.id, tach(m.nl).map(([k]) => NL[k][6]).concat(tach(m.gv).map(([k]) => GV[k][4])).join('')]));
  const laChay = m => !/[pbgse]/.test(nhan[m.id]);
  const NO = ['p', 'b', 'g', 's', 'e', 'd', 'n'];
  const hop = m => (!S.chay || laChay(m)) && (!S.cay || !nhan[m.id].includes('c')) && !S.no.some(k => nhan[m.id].includes(k));

  // ---- Xếp thực đơn: chấm điểm từng món, ưu tiên món lâu chưa ăn, tránh trùng trong bữa và bữa liền trước ----
  const rnd = (...a) => { let h = 2166136261; for (const x of a) { h = Math.imul(h ^ x, 16777619); h ^= h >>> 13; } h = Math.imul(h ^ h >>> 15, 2246822519); return ((h ^ h >>> 14) >>> 0) / 4294967296; };
  const PHU = new Set('hanh toi gung ot que ngo carot gao botkhoai hanhphi chanh rauthom sa'.split(' '));
  const chinh = Object.fromEntries(MON.map(m => [m.id, tach(m.nl).map(x => x[0]).filter(k => !PHU.has(k))]));
  const dam = m => nhan[m.id].replace(/[^pbgs]/g, '');
  // Nước được ưu tiên: người dùng chọn, chưa chọn thì đoán theo ngôn ngữ của máy. '' là không ưu tiên nước nào
  const doanQue = () => { const l = (navigator.language || '').toLowerCase(), m = { vi: 'vn', ja: 'jp', ko: 'kr', th: 'th', id: 'dna', ms: 'dna', fil: 'ph', tl: 'ph', hi: 'an', it: 'au', fr: 'au', el: 'au' }; return l.startsWith('zh') ? 'tw' : m[l.split('-')[0]] || ''; };
  const que = () => { const q = S.que == '0' ? '' : S.que || doanQue(); return S.bqg.includes(q) ? '' : q; }, queTruoc = l => { const q = que(); return q ? [...l.filter(m => m.qg == q), ...l.filter(m => m.qg != q)] : l; };
  const coChinh = q => MON.filter(m => m.t == 'm' && m.qg == q && hop(m)).length;
  let tranh = new Set(), vuaCo = new Set(), bo = null; const xoaBo = () => bo = null;
  function xep(D, B) {
    // Đã ưu tiên một nước thì chỉ lấy món nước đó, loại nào nước đó chưa có thì để trống. Trái cây dùng chung.
    // Riêng món chính: nếu kiêng khem làm nước đó không còn món nào thì tạm lấy nước khác, để bữa không trống.
    const nha = que(), chiNha = nha && coChinh(nha); if (!bo) bo = { ds: [], cuoi: {}, truoc: [] };
    while (bo.ds.length <= D) {
      const x = bo.ds.length, haiBua = [];
      for (const b of [0, 1]) {
        const o = {};
        for (const t of TT) {
          let hay = -1e9, chon = null;
          MON.forEach((m, j) => {
            if (m.t != t || !hop(m) || S.bqg.includes(m.qg) && t != 'x') return;
            if (nha && t != 'x' && m.qg != nha && (t != 'm' || chiNha)) return;
            const xa = x - (bo.cuoi[m.id] ?? -40);
            let d = Math.min(20, xa) * 2.5 - (xa < 1 ? 60 : xa < 2 ? 30 : xa < 4 ? 12 : 0) + rnd(S.seed, x, b, j) * (tranh.size ? 34 : 14) + (m.kd ? 5 : 0) + (m.qg == nha ? (tranh.size ? 60 : t == 'm' ? 42 : 30) : m.qg == 'tw' ? 4 : 0) - (x == D && b == B && tranh.has(m.id) ? (vuaCo.has(m.id) ? 400 : 110) : 0);
            if (t == 'm') {
              d += m.to ? (b ? (m.qg == nha ? -5 : -16) : 6) : 0;
              if (m.ph > 60 && ![0, 6].includes(ngay(x).getDay())) d -= 14;
              bo.truoc.forEach((q, i) => { if ([...dam(m)].some(k => dam(q).includes(k))) d -= i ? 7 : 20; if (q.cach == m.cach) d -= i ? 2 : 6; if (q.to && m.to) d -= 14; if (m.qg != 'tw' && m.qg != nha && q.qg == m.qg) d -= 14; });
            }
            for (const q of Object.values(o)) if (q) {
              if (chinh[m.id].some(k => chinh[q.id].includes(k))) d -= 26;
              if ([...dam(m)].some(k => dam(q).includes(k))) d -= 9;
              if (nhan[m.id].includes('e') && nhan[q.id].includes('e')) d -= 9;
              if (m.cach && m.cach == q.cach) d -= 6;
            }
            if (t != 'm' && t != 'x' && m.qg != 'tw' && m.qg != nha && o.m) d += o.m.qg == m.qg ? 14 : -18;
            if (t == 's' && m.dam && o.m && /kho|chiên|sốt|hầm/.test(o.m.cach)) d -= 24;
            if (d > hay) { hay = d; chon = m; }
          });
          o[t] = chon;
        }
        for (const t of TT) if (o[t] && macDinh(o.m, t)) bo.cuoi[o[t].id] = x;
        if (o.m) { bo.truoc.unshift(o.m); bo.truoc.length = Math.min(2, bo.truoc.length); }
        haiBua.push(o);
      }
      bo.ds.push(haiBua);
    }
    return bo.ds[D][B];
  }
  // Tô ăn riêng thì bỏ món phụ, tô có nước thì bỏ luôn canh
  function macDinh(m, t) { return t == 'g' ? !m?.to : t == 's' ? !(m?.to == 2 || m?.nuoc) : true; }
  const key = (D, B, t) => D + '-' + B + '-' + t;
  const mon = (D, B, t) => { const s = M[S.sw[key(D, B, t)]]; return s && hop(s) ? s : xep(D, B)[t]; };
  const bat = (D, B, t) => !!mon(D, B, t) && !!(S.on[key(D, B, t)] ?? macDinh(mon(D, B, 'm'), t));
  const bua = (D, B) => TT.filter(t => bat(D, B, t)).map(t => mon(D, B, t));
  const canCom = (D, B) => !(bat(D, B, 'm') && mon(D, B, 'm').to);
  const nlBua = (D, B) => bua(D, B).map(m => m.nl).concat(canCom(D, B) ? GAO : []);
  const giaBua = (D, B) => nlBua(D, B).reduce((s, x) => s + tong(dong(x, S.n)), 0);
  const giaNgay = D => giaBua(D, 0) + giaBua(D, 1);
  const kBua = (D, B) => bua(D, B).reduce((s, m) => s + kcal(m), 0) + (canCom(D, B) ? kGao : 0);

  // ---- Giỏ: cộng lượng gốc của mọi món rồi mới làm tròn, để không mua dư ----
  function gioHang() {
    const g = {}, cong = (nl, n) => tach(nl).forEach(([k, q]) => g[k] = (g[k] || 0) + q * n / 4);
    for (let i = 0; i < S.span; i++) for (const b of [0, 1]) nlBua(D0 + i, b).forEach(x => cong(x, S.n));
    Object.entries(S.gio).forEach(([id, n]) => { cong(M[id].nl, n); if (!M[id].to && M[id].t == 'm') cong(GAO, n); });
    return Object.entries(g).map(([k, q]) => { let a = tron(k, q); if (NL[k][3] != 'kg') a = Math.ceil(a); return { k, a, p: tien(k, a) }; });
  }

  // ---- Nhật ký ----
  const ghi = (id, ng, b) => { if (S.nk.some(x => x.id == id && x.ng == ng && x.b == b)) return false; S.nk.push({ id, ng, b, s: 0, g: '' }); return true; };
  const thuong = () => { const d = {}; S.nk.forEach(x => { const o = d[x.id] ||= { m: M[x.id], n: 0, ng: '' }; o.n++; if (x.ng > o.ng) o.ng = x.ng; }); return Object.values(d).filter(x => x.n > 1).sort((a, b) => b.n - a.n || (a.ng < b.ng ? 1 : -1)); };

  // T: tài khoản đang đăng nhập và bạn bè. TIN: ảnh trên bảng tin
  const T = { toi: null, ban: [] }; let TIN = [], tinAi = '', tinHet = true, tinLan = 0, chonAi = null, tkMan = '', moiTu = '';

  let D0 = homNay(), B0 = new Date().getHours() < 14 ? 0 : 1, loai = '', nuoc = '', dang = null, phan = 4, nkN = 15;

  // ---- Mảnh giao diện ----
  const TIM = '<svg viewBox="0 0 24 24"><path d="M12 20.500S3 15 3 8.800A4.800 4.800 0 0 1 12 6.500a4.800 4.800 0 0 1 9 2.300C21 15 12 20.500 12 20.500Z"/></svg>';
  const tim = m => `<button class="heart" data-tim="${m.id}" aria-pressed="${S.tim.includes(m.id)}" aria-label="${c('yeuthich')}: ${ten(m)}">${TIM}</button>`;
  const the = m => `<article class="c"><button class="go" data-mon="${m.id}"><span class="im">${anh(m)}</span><b>${ten(m)}</b><small lang="${LG()}">${phu(m)}</small><span class="mt"><span><strong>${nt(giaMon(m) / S.n)}</strong>${c('motnguoi')}</span><span>${c('phut', m.ph)}</span></span></button>${m.qg != 'tw' ? `<span class="tag">${tNuoc(m.qg)}</span>` : laChay(m) && m.t != 'x' ? `<span class="tag">${c('chay')}</span>` : ''}${tim(m)}</article>`;
  const nut = (a, k, on, chu) => `<button data-${a}="${k}" aria-pressed="${!!on}">${chu}</button>`;
  const LOC = [['', 'tatca', '', () => 1], ['com', 'ancom', 'ga-ba-ly', m => m.t == 'm' && !m.to], ['to', 'to', 'mi-bo', m => m.t == 'm' && m.to], ['nuoc', 'nuockhac', 'bibimbap', m => m.qg != 'tw'], ['s', 'l_s', 'canh-chua-cay', m => m.t == 's'], ['g', 'l_g', 'trung-ca-chua', m => m.t == 'g'], ['r', 'rau', 'dua-leo-dap', m => m.t == 'r'], ['chay', 'chay', 'dau-hu-kho', m => laChay(m) && m.t != 'x'], ['nhanh', 'nhanh', 'bo-xao-hanh', m => m.ph < 20 && m.t != 'x'], ['x', 'l_x', 'cam', m => m.t == 'x'], ['tim', 'yeuthich', '', m => S.tim.includes(m.id)]];

  function veHomNay() {
    const o = Object.fromEntries(TT.map(t => [t, mon(D0, B0, t)])), ds = bua(D0, B0);
    $('cats').innerHTML = LOC.filter(l => l[2]).map(([k, n, id]) => `<button data-loc="${k}"><span>${anh(M[id], 250)}</span>${c(n)}</button>`).join('');
    $('day').textContent = tenNgay(D0); $('prev').disabled = !D0;
    $('que').innerHTML = `<option value="0">${c('q_khong')}</option>` + Object.keys(NUOC).map(k => `<option value="${k}" ${que() == k ? 'selected' : ''}>${tNuoc(k)}</option>`).join('');
    $('meal').innerHTML = nut('bua', 0, !B0, c('trua')) + nut('bua', 1, B0, c('toi'));
    $('tray').innerHTML = `<div class="mam" data-n="${ds.length}">${ds.map((m, i) => `<button data-mon="${m.id}">${anh(m, i ? 500 : 960)}<b>${ten(m)}</b></button>`).join('')}</div>`;
    $('slots').innerHTML = TT.map(t => {
      const m = o[t], L = c('l_' + t), doi = `<span class="sw">${c('doi')}<select id="sw-${t}" data-sw="${t}" aria-label="${c('doi')} ${L}"><option value="">${c('chonkhac')}</option>${queTruoc(MON).filter(x => x.t == t && hop(x) && x != m).map(x => `<option value="${x.id}">${ten(x)} · ${nt(giaMon(x))}</option>`).join('')}</select></span>`;
      if (!m) return que() && t != 'x' && MON.some(x => x.t == t && hop(x)) ? `<li class="thieu"><span></span><span>${c('q_trong', tNuoc(que()), L.toLowerCase())}</span>${doi}</li>` : `<li class="off"><span></span><span></span><span>${c('khonghop', L)}</span></li>`;
      const v = bat(D0, B0, t);
      return `<li class="${v ? '' : 'off'}"><input type="checkbox" id="o-${t}" data-o="${t}" ${v ? 'checked' : ''} aria-label="${ten(m)}"><button class="th" data-mon="${m.id}" tabindex="-1" aria-hidden="true">${anh(m, 250)}</button><button class="nm" data-mon="${m.id}"><b>${ten(m)}</b><small class="y1"><span>${L}</span><span>${nt(giaMon(m))}</span><span>${kcal(m)} kcal</span></small></button>${v ? doi : ''}</li>`;
    }).join('');
    veThucDon();
    const g = giaBua(D0, B0), ng = iso(ngay(D0)), xongRoi = ds.length && ds.every(m => S.nk.some(x => x.id == m.id && x.ng == ng && x.b == B0));
    $('cost').textContent = nt(g);
    $('per').textContent = c('moinguoi', nt(g / S.n), kBua(D0, B0)) + (canCom(D0, B0) ? c('tinhcom') : '');
    $('cooked').textContent = c(xongRoi ? 'bualuuroi' : 'danaubua'); $('cooked').disabled = xongRoi || D0 > homNay();
    const hang = (tn1, k, l) => l.length ? `<div class="head"><h2>${c(tn1)}</h2><button data-loc="${k}">${c('xemhet')}</button></div><div class="scroll cards">${l.slice(0, 10).map(the).join('')}</div>` : '';
    const f = g => MON.filter(m => hop(m) && g(m)), tl = thuong().map(x => x.m).filter(hop);
    // Mỗi nước một món trước, để hàng này đa dạng
    const nc = f(m => m.qg != 'tw' && m.t == 'm'), lay = []; for (let i = 0; i < 5; i++) for (const q of [que(), ...Object.keys(NUOC).filter(k => k != que())].filter(Boolean)) { const x = nc.filter(m => m.qg == q)[i]; if (x) lay.push(x); }
    $('rows').innerHTML = (que() && que() != 'tw' ? hang('q_hang', 'que', f(m => m.qg == que() && m.t != 'x')).replace('{q}', tNuoc(que())) : '') + (tl.length ? hang('h_thuong', 'cuatoi', tl) : '') + (S.tim.length ? hang('h_thich', 'tim', f(m => S.tim.includes(m.id))) : '') + hang('h_kd', '', f(m => m.kd && m.t == 'm' && m.qg == 'tw')) + hang('h_nuoc', 'nuoc', lay) + hang('h_nhanh', 'nhanh', f(m => m.ph < 20 && m.t != 'x')) + hang('h_chay', 'chay', f(m => laChay(m) && m.t != 'x'));
  }

  const khongDau = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd');
  function veMon() {
    const q = khongDau($('q').value.trim()), f = LOC.find(l => l[0] == loai)[3];
    $('types').innerHTML = LOC.map(l => nut('loc', l[0], loai == l[0], c(l[1]))).join('');
    $('lands').innerHTML = nut('nuoc', '', !nuoc, c('tatca')) + Object.keys(NUOC).sort((a, b) => (b == que()) - (a == que())).map(k => nut('nuoc', k, nuoc == k, tNuoc(k))).join('');
    const l = queTruoc(MON).filter(m => hop(m) && f(m) && (!nuoc || m.qg == nuoc) && (!q || khongDau([m.ten, m.hoa, m.en, ...NUOC[m.qg], NUOC_EN[m.qg], ...tach(m.nl).flatMap(([k]) => [NL[k][0], NL[k][1], NL_EN[k]])].join(' ')).includes(q))), an = MON.filter(m => !hop(m)).length;
    $('found').textContent = c('somon', l.length) + (an ? c('dangan', an) : ''); $('found').style.marginTop = '12px';
    $('list').innerHTML = l.map(the).join('') || `<p class="none">${c(loai == 'tim' && !q ? 'chuathich' : 'khongco')}</p>`;
  }

  function veThucDon() {
    const a = homNay(), ds = Array.from({ length: S.xem }, (_, i) => a + i), t = ds.reduce((s, d) => s + giaNgay(d), 0);
    $('range').innerHTML = [1, 3, 7, 14].map(n => nut('xem', n, S.xem == n, c('ngay', n))).join('');
    $('plansum').textContent = nt(t); $('planper').textContent = c('kehoach', S.n, nt(t / S.xem));
    $('diet').innerHTML = nut('chay', 1, S.chay, c('anchay')) + nut('cay', 1, S.cay, c('khongcay'));
    $('no').innerHTML = NO.map(k => nut('no', k, S.no.includes(k), c('n_' + k))).join('');
    $('qg').innerHTML = Object.keys(NUOC).map(k => nut('qg', k, !S.bqg.includes(k), tNuoc(k))).join('');
    $('optnow').textContent = [S.chay && c('anchay'), S.cay && c('khongcay'), ...S.no.map(k => c('khong', c('n_' + k).toLowerCase()))].filter(Boolean).join(PHAY()) || c('moithu');
    $('dietnote').hidden = !S.chay;
    $('days').innerHTML = ds.map(d => `<div class="d ${d == a ? 'now' : ''}"><header><span>${tenNgay(d)}</span><span>${nt(giaNgay(d))}</span></header>${[0, 1].map(b => { const l = bua(d, b); return `<button data-mo="${d}-${b}"><span>${l[0] ? anh(l[0], 250) : hinh(COM)}</span><div><small>${c(b ? 'toi' : 'trua')}</small><b>${l[0] ? ten(l[0]) : c('com')}</b>${l.slice(1).map(ten).join(PHAY())}</div></button>`; }).join('')}</div>`).join('');
  }

  let hang = [], suaGia = '';
  // Một dòng trong giỏ. Bấm vào giá thì mở ô sửa ngay bên dưới
  function dongMua({ k, a, p }, t) {
    const mo = suaGia == k, d = dv(NL[k][3]);
    return `<div class="ln mua ${S.tick[t] ? 'roi' : ''}"><input type="checkbox" id="b-${k}" data-tick="${t}" ${S.tick[t] ? 'checked' : ''}><label for="b-${k}">${tNL(k)}<small lang="${LG()}">${tNL(k, P())}</small></label><b>${luong(k, a)}</b><button class="gia ${S.gia[k] != null ? 'minh' : ''}" id="g1-${k}" data-suagia="${k}" aria-expanded="${mo}" aria-label="${c('dc_sua')}: ${tNL(k)}, ${nt(p)}">${nt(p)}<small>${sl(le(gia1(k)))}/${d}</small></button>${mo ? `<form class="sg" data-sg="${k}" data-luong="${a}"><label><span>${c('dc_moi', d)}</span><span class="tien">NT$<input id="sg1" inputmode="decimal" maxlength="9" autocomplete="off" value="${le(gia1(k))}"></span></label><label><span>${c('dc_tra', luong(k, a))}</span><span class="tien">NT$<input id="sg2" inputmode="decimal" maxlength="9" autocomplete="off" value="${p}"></span></label><div class="two"><button class="p">${c('kk_luu')}</button>${S.gia[k] != null ? `<button type="button" data-giagoc="${k}">${c('dc_goc', sl(NL[k][2]))}</button>` : ''}</div></form>` : ''}</div>`;
  }
  function veGio() {
    hang = gioHang();
    const ds = Object.entries(S.gio), kt = k => iso(ngay(D0)) + '/' + S.span + '/' + k;
    $('span').innerHTML = [0, 1, 3, 7].map(n => nut('span', n, S.span == n, n ? c('ngay', n) : c('khongmua'))).join('');
    $('extra').innerHTML = ds.length ? `<h2>${c('themrieng')}</h2>${ds.map(([id, n]) => `<div class="ex"><button class="th" data-mon="${id}" aria-label="${ten(M[id])}">${anh(M[id], 250)}</button><div><b>${ten(M[id])}</b><small style="display:block">${c('phan', n)}${hop(M[id]) ? '' : c('cothukhongan')}</small></div><div class="step"><button data-bot="${id}" aria-label="${c('botphan')}: ${ten(M[id])}">−</button><b>${n}</b><button data-them="${id}" aria-label="${c('themphan')}: ${ten(M[id])}">+</button></div></div>`).join('')}` : '';
    $('buy').innerHTML = hang.length ? NHOM.map((_, i) => { const l = hang.filter(x => NL[x.k][4] == i); return l.length ? `<div><h3>${c('nhom' + i)}</h3>${l.map(x => dongMua(x, kt(x.k))).join('')}</div>` : ''; }).join('') : `<p class="none">${c('giotrong')}</p>`;
    const con = hang.filter(x => !S.tick[kt(x.k)]);
    $('bsum').textContent = nt(tong(hang)); $('suanote').hidden = !hang.length;
    // tick: 1 là đã mua, 2 là đã mua và đã ghi vào sổ chi tiêu
    const mua = hang.filter(x => S.tick[kt(x.k)]), chua = mua.filter(x => S.tick[kt(x.k)] != 2);
    $('tiendo').hidden = !hang.length; $('tdchu').textContent = c('dc_tiendo', mua.length, hang.length); $('tdtien').textContent = nt(tong(hang)); $('tdbar').style.width = hang.length ? mua.length / hang.length * 100 + '%' : 0;
    $('bmua').textContent = !hang.length ? '' : chua.length ? c('dc_mua', chua.length, nt(tong(chua))) : c(mua.length ? 'dc_daghi' : 'dc_tick');
    $('ghiso').hidden = !hang.length; $('ghiso').disabled = !chua.length; $('ghiso').textContent = c('dc_ghi') + (chua.length ? ' · ' + nt(tong(chua)) : '');
    $('bleft').textContent = hang.length ? (con.length ? c('conlai', con.length, nt(tong(con))) : c('muadu')) + (S.span ? (S.span == 1 ? c('chongay', dm(ngay(D0)), S.n) : c('tungay', dm(ngay(D0)), dm(ngay(D0 + S.span - 1)), S.n)) : '') : '';
  }

  function ghiCho() {
    const kt = k => iso(ngay(D0)) + '/' + S.span + '/' + k, l = hang.filter(x => S.tick[kt(x.k)] && S.tick[kt(x.k)] != 2); if (!l.length) return;
    const cu = [S.chi, { ...S.tick }], t = tong(l), g = l.slice(0, 4).map(x => tNL(x.k)).join(PHAY()) + (l.length > 4 ? ' +' + (l.length - 4) : '');
    S.chi = [...S.chi, { id: maMoi(), ng: nay(), t, m: 'cho', g: g.slice(0, 200) }]; l.forEach(x => S.tick[kt(x.k)] = 2);
    xong(c('ct_daghi', nt(t)), () => [S.chi, S.tick] = cu);
  }

  // ---- Sổ chi tiêu ----
  let thangXem = nay().slice(0, 7), suaChi = '', mucChon = 'cho';
  const doiThang = (t, n) => { const [a, b] = t.split('-').map(Number); return iso(new Date(a, b - 1 + n, 1)).slice(0, 7); };
  const tenThang = t => { const [a, b] = t.split('-').map(Number); return S.nn == 2 ? new Date(a, b - 1, 1).toLocaleDateString('en-US', { month: 'long', year: 'numeric' }) : S.nn ? `${a}年${b}月` : `Tháng ${b}/${a}`; };
  const cong = l => l.reduce((s, x) => s + x.t, 0);
  function veChi() {
    const l = S.chi.filter(x => x.ng.startsWith(thangXem)), t = cong(l), nayT = nay().slice(0, 7), la = thangXem == nayT;
    // So với cùng số ngày của tháng trước, để đầu tháng không bị so lệch
    const tr = doiThang(thangXem, -1), het = la ? nay().slice(8) : '31', trc = cong(S.chi.filter(x => x.ng.startsWith(tr) && x.ng.slice(8) <= het)), ch = t - trc;
    $('cthang').textContent = tenThang(thangXem); $('csau').disabled = thangXem >= nayT; $('ctong').textContent = nt(t);
    $('css').textContent = !l.length ? c('ct_trongthang') : trc ? c(ch > 0 ? 'ct_hon' : ch < 0 ? 'ct_kem' : 'ct_bang', nt(Math.abs(ch))) : c('ct_khoan', l.length);
    const ns = S.ns, qua = ns && t > ns; $('cthanh').hidden = !ns; $('cthanh').classList.toggle('qua', !!qua); $('cthanh').firstElementChild.style.width = ns ? Math.min(100, t / ns * 100) + '%' : 0;
    const [y, m] = thangXem.split('-').map(Number), conNgay = new Date(y, m, 0).getDate() - new Date().getDate() + 1;
    $('cns').textContent = !ns ? '' : qua ? c('ct_qua', nt(t - ns)) : c('ct_con', nt(ns - t)) + (la ? c('ct_moingay', nt((ns - t) / conNgay)) : '');
    if (document.activeElement != $('ns')) $('ns').value = ns ? sl(ns) : '';
    const muc = MUC.map(k => [k, cong(l.filter(x => x.m == k))]).filter(x => x[1]).sort((a, b) => b[1] - a[1]);
    $('cphan').innerHTML = muc.length ? `<h2>${c('ct_vao')}</h2><div class="khoi">${muc.map(([k, v]) => `<div class="mucc"><span>${c('m_' + k)}</span><b>${nt(v)}</b><small>${Math.round(v / t * 100)}%</small><span class="bar2"><i style="width:${v / muc[0][1] * 100}%"></i></span></div>`).join('')}</div>` : '';
    const theoNgay = {}; [...l].sort((a, b) => a.ng < b.ng ? 1 : a.ng > b.ng ? -1 : 0).forEach(x => (theoNgay[x.ng] ||= []).unshift(x));
    $('clist').innerHTML = Object.entries(theoNgay).map(([n, a]) => `<div class="khoi"><h3><span>${n == nay() ? c('homnay') : THU[S.nn][tuISO(n).getDay()]} ${dm(tuISO(n))}</span><span>${nt(cong(a))}</span></h3>${a.map(x => `<button class="khoan" data-chi="${esc(x.id)}" aria-pressed="${suaChi == x.id}"><span><b>${c('m_' + x.m)}</b>${x.g ? `<small>${esc(x.g)}</small>` : ''}</span><b>${nt(x.t)}</b></button>`).join('')}</div>`).join('') || `<p class="s">${c('ct_trong')}</p>`;
    veMuc();
  }
  function veMuc() {
    $('cmuc').innerHTML = MUC.map(k => nut('muc', k, mucChon == k, c('m_' + k))).join(''); $('cmuc').querySelectorAll('button').forEach(b => b.type = 'button');
    $('cftieu').textContent = c(suaChi ? 'ct_sua' : 'ct_them'); $('cluu').textContent = c(suaChi ? 'kk_luu' : 'ct_ghiso'); $('cbo').hidden = $('cxoa').hidden = !suaChi;
    $('cngay').max = nay(); if (!$('cngay').value) $('cngay').value = nay();
  }
  function datForm(x) { suaChi = x?.id || ''; mucChon = x?.m || 'cho'; $('ctien').value = x ? x.t : ''; $('cghi').value = x?.g || ''; $('cngay').value = x?.ng || nay(); }
  $('ctruoc').onclick = () => { thangXem = doiThang(thangXem, -1); veChi(); };
  $('csau').onclick = () => { thangXem = doiThang(thangXem, 1); veChi(); };
  $('ns').onchange = e => { S.ns = Math.min(1e8, Math.round(docSo(e.target.value))); luu(); veChi(); e.target.value = S.ns ? sl(S.ns) : ''; };
  $('cform').onsubmit = e => {
    e.preventDefault(); const t = Math.round(docSo($('ctien').value)), ng = $('cngay').value; if (!t || t >= 1e8) { $('ctien').focus(); return bao(c('ct_saitien')); } if (!dung(ng) || ng > nay()) return bao(c('ct_saingay'));
    const cu = S.chi, x = { id: suaChi || maMoi(), ng, t, m: mucChon, g: $('cghi').value.trim() }, sua = suaChi && cu.some(y => y.id == suaChi);
    S.chi = sua ? cu.map(y => y.id == x.id ? x : y) : [...cu, x]; thangXem = ng.slice(0, 7); datForm(); document.activeElement?.blur?.(); xong(c(sua ? 'tk_dadoi' : 'ct_daghi', nt(t)), () => S.chi = cu);
  };
  $('cbo').onclick = () => { datForm(); veChi(); };
  $('cxoa').onclick = () => { const cu = S.chi; S.chi = cu.filter(x => x.id != suaChi); datForm(); xong(c('ct_daxoa'), () => S.chi = cu); };
  $('ghiso').onclick = ghiCho;

  function veCuaToi() {
    const th = nay().slice(0, 7), tl = thuong(), max = tl[0]?.n || 1, nk = [...S.nk].map((x, i) => [x, i]).sort((a, b) => a[0].ng == b[0].ng ? b[0].b - a[0].b || a[1] - b[1] : a[0].ng < b[0].ng ? 1 : -1);
    $('stats').innerHTML = [[S.nk.length, 'solan'], [new Set(S.nk.map(x => x.id)).size, 'somonkhac'], [S.nk.filter(x => x.ng.startsWith(th)).length, 'thangnay']].map(([n, k]) => `<div><b>${n}</b><small>${c(k)}</small></div>`).join('');
    $('ctthang').textContent = nt(cong(S.chi.filter(x => x.ng.startsWith(th)))) + ' ' + c('ct_nay');
    $('nen').innerHTML = Object.keys(NEN).map(k => nut('nen', k, S.nen == k, `<i style="background:${NEN[k]}"></i>${c('nen_' + k)}`)).join('');
    const tam = m => `<button class="th" data-mon="${m.id}" tabindex="-1" aria-hidden="true">${anh(m, 250)}</button>`;
    $('often').innerHTML = tl.slice(0, 8).map(x => `<div class="lg">${tam(x.m)}<button class="nm" data-mon="${x.m.id}"><b>${ten(x.m)}</b><small>${c('lancuoi', dm(tuISO(x.ng)))}</small><span class="bar2" style="display:block"><i style="width:${x.n / max * 100}%"></i></span></button><b>${c('lan', x.n)}</b></div>`).join('') || `<p class="s">${c('chuathuong')}</p>`;
    let cu = '';
    $('log').innerHTML = nk.slice(0, nkN).map(([x, i]) => { const m = M[x.id], k = x.ng + x.b, dau = k == cu ? '' : `<h3>${THU[S.nn][tuISO(x.ng).getDay()]} ${dm(tuISO(x.ng))}, ${c(x.b ? 'toi' : 'trua')}</h3>`; cu = k; return `${dau}<div class="lg">${tam(m)}<button class="nm" data-mon="${m.id}"><b>${ten(m)}</b><small lang="${LG()}">${phu(m)}</small></button><button class="del" data-xoa="${i}" aria-label="${c('xoa')}: ${ten(m)}">${c('xoa')}</button><div class="more"><span class="stars">${[1, 2, 3, 4, 5].map(n => `<button data-sao="${i}-${n}" class="${n <= x.s ? 'y' : ''}" aria-label="${c('sao', n)}" aria-pressed="${n == x.s}">★</button>`).join('')}</span><input id="g-${i}" data-ghi="${i}" maxlength="200" value="${esc(x.g)}" placeholder="${c('ghichu')}" aria-label="${c('ghichu')}"></div></div>`; }).join('') + (nk.length > nkN ? `<button data-them-nk class="gap">${c('xemthem')}</button>` : '') || `<p class="s">${c('chuanau')}</p>`;
    $('fav').innerHTML = S.tim.length ? `<div class="scroll cards">${S.tim.map(id => the(M[id])).join('')}</div>` : `<p class="s">${c('chuathich')}</p>`;
    $('slnote').textContent = c(T.toi ? 'saoluuco' : 'saoluunote'); veTheTK();
  }

  function veGia() {
    const q = khongDau($('q').value.trim());
    $('prices').innerHTML = NHOM.map((_, i) => { const l = Object.keys(NL).filter(k => NL[k][4] == i && khongDau([NL[k][0], NL[k][1], NL_EN[k]].join(' ')).includes(q)); return l.length ? `<div><h3>${c('nhom' + i)}</h3>${l.map(k => `<label class="ln pr"><span>${tNL(k)}<small lang="${LG()}">${tNL(k, P())}${S.gia[k] != null ? ' · ' + c('dasua') : ''}</small></span><input id="p-${k}" data-gia="${k}" inputmode="numeric" value="${gia1(k)}"><span>/${dv(NL[k][3])}</span></label>`).join('')}</div>` : ''; }).join('') || `<p class="none">${c('khongnl')}</p>`;
  }

  function veCart() {
    const ids = Object.keys(S.gio);
    $('cart').hidden = !ids.length || !['hom-nay', 'mon-an'].includes(xemNao());
    $('cart').innerHTML = `<span>${c('xemgio', ids.length)}</span><span>${nt(ids.reduce((s, id) => s + giaMon(M[id], S.gio[id]), 0))}</span>`;
  }

  // ---- Trang chi tiết món ----
  const soLe = x => { const w = Math.floor(x), f = { .25: '¼', .5: '½', .75: '¾' }[x - w] || ''; return (w || (f ? '' : '0')) + f; };
  // Liên kết tìm video trên YouTube theo tên món và ngôn ngữ đang dùng. Không chép hay nhúng video nào, nên không có liên kết chết
  // Món nước ngoài tìm kèm tên gốc, vì tên tiếng Việt của chúng ít người dùng nên dễ ra nhầm món
  const timYT = m => {
    if (m.t == 'x') return ['cách cắt ' + m.ten, m.hoa + ' 切法', 'how to cut ' + m.en][S.nn];
    const goc = m.en + ('vn tw jp kr th ph'.split(' ').includes(m.qg) ? ' ' + NUOC_EN[m.qg] : '');
    return [m.qg == 'vn' ? 'cách nấu ' + m.ten : m.qg == 'tw' ? `cách nấu ${m.ten} ${m.hoa}` : 'cách nấu ' + goc, (['vn', 'tw'].includes(m.qg) ? m.hoa : m.hoa + ' ' + m.en) + ' 做法', goc + ' recipe'][S.nn];
  };
  const linkYT = m => 'https://www.youtube.com/results?search_query=' + encodeURIComponent(timYT(m));
  function veSheet() {
    const m = dang, l = dong(m.nl, phan), g = tach(m.gv).map(([k, q]) => { q *= phan / 4; return [k, k == 'nuoc' ? sl(Math.max(10, Math.round(q / 10) * 10)) + ' ' + dv('ml') : soLe(Math.max(.25, q < 2 ? Math.round(q * 4) / 4 : Math.round(q * 2) / 2)) + ' ' + dv(GV[k][2])]; });
    const lan = S.nk.filter(x => x.id == m.id).length;
    $('sbody').innerHTML = `<div class="cover">${anh(m, 960)}<button class="x" data-dong aria-label="${c('dong')}">×</button>${tim(m)}</div><div class="info"><h1 id="sname">${ten(m)}</h1><p lang="${LG()}" style="font-size:19px;color:var(--soft)">${phu(m)}</p>
      <p class="facts"><span>${tNuoc(m.qg)}</span><span>${c('phut', m.ph)}</span><span>${nt(tong(l) / phan)}${c('motnguoi')}</span><span>${c('kcalng', kcal(m))}</span>${lan ? `<span>${c('danau')} ${c('lan', lan)}</span>` : ''}</p>
      ${hop(m) ? '' : `<p class="warn">${c('canhbao')}</p>`}
      <div class="two">${hop(m) && !bua(D0, B0).includes(m) ? `<button data-dua>${c('duavao', c(B0 ? 'toi' : 'trua').toLowerCase(), dm(ngay(D0)))}</button>` : ''}<button data-nau>${c('danaumon')}</button><button data-chup="${m.id}">${c('kk_khoe')}</button></div>
      <h3>${c('nlcho', phan)}</h3><ul>${l.map(x => `<li><span>${tNL(x.k)} <small lang="${LG()}">${tNL(x.k, P())}</small></span><b>${luong(x.k, x.a)}</b></li>`).join('')}</ul>
      ${g.length ? `<h3>${c('giavi')}</h3><ul>${g.map(([a, b]) => `<li><span>${tGV(a)} <small lang="${LG()}">${tGV(a, P())}</small></span><b>${b}</b></li>`).join('')}</ul>` : ''}
      <h3>${c('cachlam')}</h3><ol>${[m.b, m.h, m.e][S.nn].map(x => `<li>${x}</li>`).join('')}</ol><a class="yt" href="${esc(linkYT(m))}" target="_blank" rel="noopener noreferrer"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7Z"/></svg><span>${c('yt')}<small>${c('yt_p')}</small></span></a>${phan > 4 && g.length ? `<p class="s">${c('nhieuphan')}</p>` : ''}
      <div class="two"><label class="up">${c(cuaBan[m.id] ? 'doianh' : 'themanh')}<input type="file" id="upanh" accept="image/*"></label>${cuaBan[m.id] ? `<button data-xoaanh>${c('xoaanh')}</button>` : ''}</div></div>`;
    $('qty').textContent = phan; $('add').textContent = `${c(S.gio[m.id] ? 'capnhat' : 'themgio')} · ${nt(tong(l))}`;
  }
  function moMon(id) { dang = M[id]; phan = S.gio[id] || S.n; veSheet(); if (!$('sheet').open) $('sheet').showModal(); $('sbody').scrollTop = 0; }

  // ---- Khoảnh khắc: chụp, viết vài chữ, lưu vào album trên máy, gửi cho bạn bè ----
  // Mỗi ảnh: { id là lúc lưu (ms), blob ảnh vuông, mon mã món hoặc '', chu lời nhắn }
  const CANH = 1080; let KK = [], kkN = 30, luong1 = null, truocMat = false, nhap = null, monChup = '', khongCam = false, lanMo = 0;
  const kkUrl = x => x.url ||= URL.createObjectURL(x.blob), veKK = () => xemNao() == 'khoanh-khac' && veKhoanh();
  moKho.then(db => { if (!db) return; const q = db.transaction('khoanh').objectStore('khoanh').getAll(); q.onsuccess = () => { KK = q.result.filter(x => x.blob instanceof Blob).map(x => ({ id: +x.id, blob: x.blob, mon: M[x.mon] ? x.mon : '', chu: String(x.chu || '').slice(0, 60) })).sort((a, b) => b.id - a.id); veKK(); }; });
  const khoLam = (f) => moKho.then(db => new Promise((r, x) => { if (!db) return x(); const t = db.transaction('khoanh', 'readwrite'); f(t.objectStore('khoanh')); t.oncomplete = r; t.onerror = t.onabort = x; }));
  const lucNao = (t, day) => { const d = new Date(t); return (!day && iso(d) == nay() ? c('homnay') : THU[S.nn][d.getDay()] + (S.nn == 1 ? ' ' : ', ') + dm(d)) + ' · ' + d.toLocaleTimeString(MIEN[S.nn], { hour: '2-digit', minute: '2-digit' }); };
  const vuong = (g, w, h, lat) => { const v = document.createElement('canvas'), k = Math.min(w, h); v.width = v.height = Math.min(CANH, k); const x = v.getContext('2d'); if (lat) { x.translate(v.width, 0); x.scale(-1, 1); } x.drawImage(g, (w - k) / 2, (h - k) / 2, k, k, 0, 0, v.width, v.height); return new Promise((r, n) => v.toBlob(b => b ? r(b) : n(), 'image/jpeg', .88)); };

  function tatCam() { lanMo++; luong1?.getTracks().forEach(t => t.stop()); luong1 = null; $('kvideo').srcObject = null; }
  async function moCam() {
    tatCam(); const lan = lanMo; $('kmsg').textContent = c('kk_dang');
    try {
      const l = await navigator.mediaDevices.getUserMedia({ audio: false, video: { facingMode: truocMat ? 'user' : 'environment', width: { ideal: 1920 }, height: { ideal: 1080 } } });
      if (lan != lanMo || xemNao() != 'khoanh-khac') return l.getTracks().forEach(t => t.stop());
      luong1 = l; $('kvideo').srcObject = l; await $('kvideo').play(); khongCam = false; ghiMay('bep-dai-cam', '1');
    } catch (e) { if (lan != lanMo) return; tatCam(); khongCam = true; }
    veKhoanh();
  }
  function datNhap(b) { if (nhap) URL.revokeObjectURL(nhap.url); nhap = b ? { blob: b, url: URL.createObjectURL(b) } : null; if (b) { chonAi = null; tatCam(); scrollTo(0, 0); $('kimg').src = nhap.url; $('kchu').value = ''; } else $('kimg').removeAttribute('src'); veKhoanh(true); }
  async function chonAnh(e) { const f = e.target.files[0]; e.target.value = ''; if (!f) return; const u = URL.createObjectURL(f); try { const i = new Image(); i.src = u; await i.decode(); datNhap(await vuong(i, i.naturalWidth, i.naturalHeight)); } catch (x) { bao(c('loianh')); } URL.revokeObjectURL(u); }
  function veKhoanh(lamLaiMon) {
    const quay = !!luong1 && !nhap;
    $('kvideo').hidden = !quay; $('kvideo').classList.toggle('lat', truocMat); $('kimg').hidden = $('kchu').hidden = $('kluu').hidden = !nhap; $('kcho').hidden = quay || !!nhap; $('knut').hidden = !!nhap;
    $('kmsg').textContent = c(khongCam ? 'kk_loi' : 'kk_mo'); $('kmay').hidden = !khongCam; $('klat').disabled = !quay; $('kbam').hidden = khongCam; $('kbam').classList.toggle('mo', quay);
    document.documentElement.classList.toggle('luot', xemNao() == 'khoanh-khac' && !nhap); veTren(); if (nhap) veAi(); $('kok').textContent = c(T.toi ? 'tin_gui' : 'kk_luu');
    if (nhap) {
      const cu = lamLaiMon ? monChup || bua(D0, B0)[0]?.id || '' : $('kmon').value, dau = bua(D0, B0), op = m => `<option value="${m.id}" ${m.id == cu ? 'selected' : ''}>${ten(m)}</option>`;
      $('kmon').innerHTML = dau.map(op).join('') + `<option value="" ${cu ? '' : 'selected'}>${c('kk_khac')}</option>` + MON.filter(m => !dau.includes(m)).sort((a, b) => ten(a).localeCompare(ten(b), MIEN[S.nn])).map(op).join('');
    }
    $('khoalbum').hidden = T.toi && !KK.length || !!nhap; $('tin').hidden = !!nhap;
    $('album').innerHTML = KK.length ? `<div class="luoi">${KK.slice(0, kkN).map(x => `<button data-kk="${x.id}" aria-label="${esc((x.mon ? ten(M[x.mon]) + ', ' : '') + lucNao(x.id))}"><img src="${kkUrl(x)}" alt="" loading="lazy">${x.chu ? `<span>${esc(x.chu)}</span>` : ''}</button>`).join('')}</div>${KK.length > kkN ? `<button data-them-kk class="gap">${c('xemthem')}</button>` : ''}` : `<p class="s">${c('kk_trong')}</p>`;
  }
  // Tấm để gửi: ảnh vuông, lời nhắn, tên món và ngày
  async function tamGui(x) {
    const i = new Image(); i.src = kkUrl(x); await i.decode();
    const v = document.createElement('canvas'); v.width = 1080; v.height = 1250; const g = v.getContext('2d'), F = '"Be Vietnam Pro",system-ui,"PingFang TC","Noto Sans TC",sans-serif';
    g.fillStyle = '#F3F0E3'; g.fillRect(0, 0, 1080, 1250);
    const khoi = (a, b, w, h, r) => { g.beginPath(); g.moveTo(a + r, b); g.arcTo(a + w, b, a + w, b + h, r); g.arcTo(a + w, b + h, a, b + h, r); g.arcTo(a, b + h, a, b, r); g.arcTo(a, b, a + w, b, r); g.closePath(); };
    const vua = (t, co, dam, rong) => { do g.font = `${dam} ${co}px ${F}`; while (g.measureText(t).width > rong && --co > 20); };
    g.save(); khoi(40, 40, 1000, 1000, 110); g.clip(); g.drawImage(i, 40, 40, 1000, 1000); g.restore();
    g.textAlign = 'center'; g.textBaseline = 'middle';
    if (x.chu) { vua(x.chu, 44, 600, 820); const w = g.measureText(x.chu).width + 80; g.fillStyle = '#1d2b26b8'; khoi(540 - w / 2, 910, w, 86, 43); g.fill(); g.fillStyle = '#fff'; g.fillText(x.chu, 540, 954); }
    g.fillStyle = '#22302a'; const t = x.mon ? ten(M[x.mon]) : c('app'); vua(t, 52, 800, 980); g.fillText(t, 540, 1112);
    g.fillStyle = '#53635b'; g.font = `500 34px ${F}`; g.fillText((x.mon ? c('app') + ' · ' : '') + lucNao(x.id, 1), 540, 1180);
    const b = await new Promise((r, n) => v.toBlob(b => b ? r(b) : n(), 'image/jpeg', .9));
    return new File([b], 'love-cooking-' + iso(new Date(x.id)) + '.jpg', { type: 'image/jpeg' });
  }
  let dangXem = null, tam = null, tamUrl = '';
  function moKK(id) {
    const x = dangXem = typeof id == 'object' ? id : KK.find(k => k.id == id); if (!x) return; tam = null;
    $('tobody').innerHTML = `<div class="dau"><button data-dongto aria-label="${c('dong')}">×</button></div><div class="to"><img id="toimg" src="${kkUrl(x)}" alt="">${x.chu ? `<span>${esc(x.chu)}</span>` : ''}</div><h2 id="toten">${x.mon ? ten(M[x.mon]) : c('kk')}</h2><p class="s">${lucNao(x.id)}</p><p class="warn" id="togiu" hidden>${c('kk_giu')}</p>
      <button class="p rong" data-gui>${c('kk_gui')}</button><div class="two gap"><button data-tai>${c('kk_tai')}</button>${x.mon ? `<button data-dat>${c('kk_dat')}</button><button data-ct>${c('kk_xemct')}</button>` : ''}<button data-xoakk>${c('kk_xoa')}</button></div>`;
    if (!$('to').open) $('to').showModal();
    // Dựng sẵn tấm gửi, vì iPhone chỉ cho mở bảng chia sẻ ngay lúc bấm
    tamGui(x).then(f => { if (dangXem == x) tam = f; }).catch(() => { });
  }
  function hienTam() { if (tamUrl) URL.revokeObjectURL(tamUrl); tamUrl = URL.createObjectURL(tam); $('toimg').src = tamUrl; $('toimg').parentNode.classList.add('ca'); $('togiu').hidden = false; }
  async function guiTam() {
    const x = dangXem; if (!tam) tam = await tamGui(x).catch(() => null); if (!tam) return bao(c('loianh'));
    try { if (!navigator.canShare?.({ files: [tam] })) throw 0; await navigator.share({ files: [tam] }); } catch (e) { if (e?.name != 'AbortError' && dangXem == x) hienTam(); }
  }
  async function taiTam() {
    const x = dangXem; if (!tam) tam = await tamGui(x).catch(() => null); if (!tam) return bao(c('loianh'));
    const a = document.createElement('a'); a.href = URL.createObjectURL(tam); a.download = tam.name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1e4); hienTam();
  }
  $('kbam').onclick = async () => { const v = $('kvideo'); if (!luong1) return moCam(); if (!v.videoWidth) return; try { datNhap(await vuong(v, v.videoWidth, v.videoHeight, truocMat)); } catch (e) { bao(c('loianh')); } };
  $('klat').onclick = () => { truocMat = !truocMat; moCam(); };
  $('kfile').onchange = $('kchup').onchange = chonAnh;
  $('kxuong').onclick = () => { const e = $('tin').firstElementChild || $('khoalbum'); e.scrollIntoView({ behavior: 'smooth' }); };
  $('kbo').onclick = () => { datNhap(null); if (!khongCam) moCam(); };
  $('kok').onclick = async () => {
    if (!nhap || $('kok').disabled) return; $('kok').disabled = true;
    if (T.toi) { await guiBai(); $('kok').disabled = false; return; }
    const x = { id: Date.now(), blob: nhap.blob, mon: $('kmon').value, chu: $('kchu').value.trim() };
    try {
      await khoLam(k => k.put(x)); navigator.storage?.persist?.().catch(() => { });
      KK.unshift(x); if (x.mon) { ghi(x.mon, nay(), new Date().getHours() < 15 ? 0 : 1); luu(); }
      monChup = ''; datNhap(null); moKK(x.id); bao(c('kk_daluu'));
    } catch (e) { bao(c('loianh')); }
    $('kok').disabled = false;
  };
  $('to').onclose = () => { dangXem = tam = null; }; $('to').onclick = e => { if (e.target == $('to')) $('to').close(); };
  document.addEventListener('visibilitychange', () => { if (document.hidden) { if (luong1) { tatCam(); veKK(); } if (DM.ban) dongBo(); } else { dongBo(); taiBan(); taiTin(); } });
  // Lướt xuống xem ảnh thì tắt máy ảnh, lướt lên lại thì mở
  let henCam; addEventListener('scroll', () => { if (xemNao() != 'khoanh-khac' || nhap) return; clearTimeout(henCam); henCam = setTimeout(() => { if (xemNao() != 'khoanh-khac' || nhap) return; if (scrollY > innerHeight * .7) { if (luong1) { tatCam(); veKhoanh(); } if (TIN[0]) daThay(); } else if (scrollY < 40 && !luong1 && !khongCam && docMay('bep-dai-cam')) moCam(); }, 250); }, { passive: true });

  // ---- Tài khoản ----
  const chuDau = t => esc([...String(t || '?')][0].toUpperCase()), av = (t, id = '') => `<span class="av" style="--h:${[...id].reduce((a, k) => a * 31 + k.charCodeAt(0) >>> 0, 7) % 5}" aria-hidden="true">${chuDau(t)}</span>`;
  const banToi = () => T.ban.filter(x => x.trang_thai == 'ban'), loiMoi = () => T.ban.filter(x => x.trang_thai == 'cho' && !x.toi_moi);
  const loiGi = e => { const k = e?.code || '', m = e?.message || ''; return m == 'chua_noi' ? 'e_chuanoi' : k == 'captcha_failed' || m == 'e_cap' ? 'e_cap' : /sending .*email/i.test(m) ? 'e_thu' : k == 'invalid_credentials' ? 'e_sai' : /already_exists/.test(k) ? 'e_co' : k == 'weak_password' ? 'e_mk' : k == 'same_password' ? 'e_mkcu' : /email_address/.test(k) || (k == 'validation_failed' && /email/i.test(m)) ? 'e_email' : k == 'email_not_confirmed' ? 'e_xn' : /rate_limit/.test(k) || m == 'qua_nhieu' ? 'e_nhieu' : m == 'e_un' || m == 'e_unsai' ? m : k || e?.status > 0 ? 'e_may' : 'e_mang'; };
  let dangRa = false;
  async function suKien(e, u) {
    if (e == 'PASSWORD_RECOVERY') { moTK('mkmoi'); }
    if (!u) { if (T.toi) { T.toi = null; T.ban = []; TIN = []; chonAi = null; tinAi = ''; ve(); if ($('tk').open && tkMan != 'vao') $('tk').close(); } return; }
    if (T.toi?.id == u.id) return;
    const md = u.user_metadata || {}; T.toi = { id: u.id, email: u.email, username: md.username || '', ten: md.ten || md.username || '' };
    ve(); await dongBo();
    try { const h = await MANG.hoSo(u.id); if (h && T.toi?.id == u.id) Object.assign(T.toi, h); } catch (x) { }
    await Promise.all([taiBan(), taiTin()]); if (T.toi) ve();
    if (moiTu && T.toi && !$('tk').open) moTK('ban');
  }
  // Gộp hai bản: lấy cài đặt của bản a, nhật ký và yêu thích của cả hai
  const gop = (a, b) => { const k = x => x.id + x.ng + x.b, co = new Set(a.nk.map(k)); return { ...a, nk: [...a.nk, ...b.nk.filter(x => !co.has(k(x)))], tim: [...new Set([...a.tim, ...b.tim])], chi: [...a.chi, ...b.chi.filter(x => !a.chi.some(y => y.id == x.id))], ns: a.ns || b.ns }; };
  let chuoiDB = Promise.resolve(), dbDang = 0; const trangDB = () => { const e = $('tkdb'); if (e) e.textContent = c(dbDang ? 'tk_dangluu' : DM.ban ? 'tk_chualuu' : 'tk_daluu'); };
  const thay = s => { S = lam(s); ghiMay(KEY, S); xoaBo(); D0 = homNay(); chu(); ve(); if ($('sheet').open) veSheet(); };
  const dongBo = () => chuoiDB = chuoiDB.then(async () => {
    const uid = T.toi?.id; if (!uid || dangRa) return !DM.ban; dbDang = 1; trangDB();
    try {
      for (let i = 0; i < 4; i++) {
        const r = await MANG.taiDL(); if (T.toi?.id != uid) return false;
        if (DM.uid != uid) {
          const khach = !DM.uid; DM = { uid, moc: r?.updated_at || null, ban: r ? 0 : 1 };
          if (r) { const cu = lam(r.data), g = khach ? gop(cu, S) : cu; DM.ban = g.nk.length != cu.nk.length || g.tim.length != cu.tim.length || g.chi.length != cu.chi.length || g.ns != cu.ns ? 1 : 0; thay(g); } else if (!khach) thay({ ...moi(), nn: S.nn, nen: S.nen });
        } else if (r && r.updated_at != DM.moc) {
          if (!DM.ban && document.activeElement?.matches?.('#log input, textarea, #cform input, #ns, .sg input')) return true;
          thay(DM.ban ? gop(S, lam(r.data)) : r.data); DM.moc = r.updated_at;
        } else if (!r) { DM.moc = null; DM.ban = 1; }
        ghiMay(KDM, DM); if (!DM.ban) return true;
        const lan = suaLan, t = await MANG.luuDL(S, DM.moc); if (T.toi?.id != uid) return false;
        if (t) { DM.moc = t; if (lan == suaLan) DM.ban = 0; ghiMay(KDM, DM); if (!DM.ban) return true; }
      }
    } catch (e) { clearTimeout(henDB); henDB = setTimeout(() => dongBo(), 3e4); } finally { dbDang = 0; trangDB(); }
    return false;
  });
  function sachMay() { DM = { uid: '', moc: null, ban: 0 }; ghiMay(KDM, DM); clearTimeout(henDB); S = lam({ nn: S.nn, nen: S.nen }); ghiMay(KEY, S); xoaBo(); D0 = homNay(); datForm(); veChi(); }
  async function raTK(b) {
    if (!b.dataset.chac && !await dongBo() && DM.ban) { b.dataset.chac = 1; return bao(c('tk_rahoi')); }
    dangRa = true; try { await MANG.dangXuat(); } catch (e) { } dangRa = false; T.toi = null; T.ban = []; TIN = []; chonAi = null; tinAi = ''; if (nhap) datNhap(null); sachMay(); $('tk').close(); ve(); bao(c('tk_dara'));
  }
  async function xoaTK(b) {
    if (!b.dataset.chac) { b.dataset.chac = 1; b.textContent = c('tk_xoahoi'); return; } b.disabled = true;
    try { await MANG.xoaTK(); T.toi = null; T.ban = []; TIN = []; sachMay(); $('tk').close(); ve(); bao(c('tk_dara')); } catch (e) { b.disabled = false; bao(c(loiGi(e))); }
  }
  function veTheTK() {
    const u = T.toi, n = loiMoi().length;
    $('thetk').innerHTML = u ? `<div class="thetk"><button class="nm" data-tk="toi">${av(u.ten, u.id)}<span><b>${esc(u.ten)}</b><small>@${esc(u.username)}</small></span></button><button data-tk="ban">${c('bb')}${n ? `<i class="so">${n}</i>` : ''}</button><small class="db" id="tkdb"></small></div>` : `<div class="thetk khach"><p>${c('tk_moi')}</p><div class="two"><button class="p" data-tk="tao">${c('tk_tao')}</button><button data-tk="vao">${c('tk_vao')}</button></div></div>`;
    trangDB();
  }
  const o = (id, nhan, loai, them, ghiChu) => `<label class="o"><span>${c(nhan)}</span><input id="${id}" type="${loai}" ${them} required>${ghiChu ? `<small>${c(ghiChu)}</small>` : ''}</label>`;
  const MK = n => `minlength="8" maxlength="72" autocomplete="${n}"`, EM = 'autocomplete="email" autocapitalize="none" spellcheck="false" maxlength="200"';
  // CAPTCHA Cloudflare Turnstile, chỉ tải khi đã điền TURNSTILE_SITE_KEY. Mỗi mã dùng một lần nên gửi xong là xin mã mới
  const KHOA_CAP = typeof TURNSTILE_SITE_KEY == 'string' ? TURNSTILE_SITE_KEY : '';
  let capMa = '', capId = null, capTai = null;
  async function veCap() {
    capMa = ''; if (capId != null) { try { turnstile.remove(capId); } catch (e) { } capId = null; }
    if (!MANG.co || !KHOA_CAP || !$('tkbody').querySelector('.cap')) return;
    try {
      await (capTai ||= new Promise((r, x) => { const s = document.createElement('script'); s.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit'; s.onload = r; s.onerror = () => { capTai = null; x(); }; document.head.append(s); }));
      const e = $('tkbody').querySelector('.cap'); if (!e || e.firstChild) return;
      capId = turnstile.render(e, { sitekey: KHOA_CAP, size: 'flexible', theme: S.nen == 'toi' ? 'dark' : 'light', language: ['vi', 'zh-tw', 'en'][S.nn], callback: t => capMa = t, 'expired-callback': () => capMa = '', 'error-callback': () => { capMa = ''; } });
    } catch (e) { }
  }
  function layCap() { if (!KHOA_CAP) return undefined; if (!capMa) { if (capId == null) veCap(); throw new Error('e_cap'); } const t = capMa; capMa = ''; return t; }
  const moiCap = () => { if (capId != null && !capMa) try { turnstile.reset(capId); } catch (e) { } };
  function moTK(man) {
    if (man == 'ban' && !T.toi) man = 'tao'; tkMan = man; const u = T.toi, giu = Object.fromEntries([...$('tkbody').querySelectorAll('input[id]:not([type=password])')].map(x => [x.id, x.value]));
    const dau = t => `<div class="dau2"><h2 id="tktieu">${t}</h2><button data-tk="dong" aria-label="${c('dong')}">×</button></div>`, nutF = k => `<p class="loi" id="tkloi" role="alert" hidden></p><button class="p rong">${c(k)}</button>`;
    if (man == 'dong') { $('tk').close(); return; }
    $('tkbody').innerHTML = man == 'vao' ? `${dau(c('tk_vao'))}<form data-f="vao">${o('t-em', 'tk_email', 'email', EM)}${o('t-mk', 'tk_mk', 'password', 'autocomplete="current-password" maxlength="72"')}${'<div class="cap"></div>' + nutF('tk_vao')}</form><div class="two gap"><button data-tk="tao">${c('tk_tao')}</button><button data-tk="quen">${c('tk_quen')}</button></div>`
      : man == 'tao' ? `${dau(c('tk_tao'))}<form data-f="tao">${o('t-ten', 'tk_ten', 'text', 'maxlength="40" autocomplete="name"')}${o('t-un', 'tk_un', 'text', 'minlength="3" maxlength="20" autocomplete="username" autocapitalize="none" spellcheck="false"', 'tk_unnote')}${o('t-em', 'tk_email', 'email', EM)}${o('t-mk', 'tk_mk', 'password', MK('new-password'), 'tk_mk8')}<p class="s gap">${c('tk_luu')}</p><label class="dongy"><input type="checkbox" required><span>${c('rt_dongy')} <a href="rieng-tu.html" target="_blank" rel="noopener">${c('rt')}</a></span></label><div class="cap"></div>${nutF('tk_tao')}</form><button class="rong" data-tk="vao">${c('tk_vao')}</button>`
      : man == 'quen' ? `${dau(c('tk_quen'))}<form data-f="quen">${o('t-em', 'tk_email', 'email', EM)}<div class="cap"></div>${nutF('tk_guilk')}</form><button class="rong" data-tk="vao">${c('tk_vao')}</button>`
      : man == 'mkmoi' ? `${dau(c('tk_doimk'))}<form data-f="mk">${o('t-mk', 'tk_mkmoi', 'password', MK('new-password'), 'tk_mk8')}${nutF('tk_doimk')}</form>`
      : man == 'toi' && u ? `${dau(c('tk'))}<div class="nguoi">${av(u.ten, u.id)}<span><b>@${esc(u.username)}</b><small>${esc(u.email || '')}</small></span></div><form data-f="ten">${o('t-ten', 'tk_ten', 'text', `maxlength="40" value="${esc(u.ten)}"`)}${nutF('kk_luu')}</form><div class="two gap"><button data-tk="ban">${c('bb')}</button><button data-tk="mkmoi">${c('tk_doimk')}</button><button data-ra>${c('tk_ra')}</button></div><p class="s gap2">${c('tk_xoanote')}</p><button class="gap do" data-xoatk>${c('tk_xoa')}</button>`
      : `${dau(c('bb'))}<p class="s">${c('tk_un')}: <b>@${esc(u?.username || '')}</b></p><button class="p rong" data-moilink>${c('bb_link')}</button><form data-f="tim" class="timban"><input id="t-tim" data-gi placeholder="${c('bb_nhap')}" aria-label="${c('bb_nhap')}" autocapitalize="none" autocomplete="off" spellcheck="false" maxlength="21" required><button>${c('bb_tim')}</button></form><div id="kqtim"></div><div id="dsban"></div>`;
    for (const k in giu) if ($(k) && $(k).id != 't-ten') $(k).value = giu[k];
    if (!$('tk').open) $('tk').showModal(); $('tkbody').scrollTop = 0; veCap();
    if (man == 'ban') { veBan(); taiBan(); if (moiTu) { $('t-tim').value = moiTu; moiTu = ''; $('tkbody').querySelector('form').requestSubmit(); } }
  }
  $('tk').onclick = e => { if (e.target == $('tk')) $('tk').close(); };
  $('tk').addEventListener('submit', async e => {
    e.preventDefault(); const f = e.target, k = f.dataset.f, v = i => $(i)?.value.trim() || '', b = f.querySelector('button'), L = $('tkloi'); if (b.disabled) return; b.disabled = true; if (L) L.hidden = true;
    const noi = (t, tot) => { if ($('tkloi')) { $('tkloi').textContent = t; $('tkloi').hidden = false; $('tkloi').classList.toggle('tot', !!tot); } else bao(t); };
    try {
      if (!MANG.co) throw new Error('chua_noi');
      if (k == 'vao') { await MANG.dangNhap(v('t-em'), $('t-mk').value, layCap()); $('tk').close(); }
      if (k == 'tao') {
        const un = v('t-un').toLowerCase().replace(/^@/, ''); if (!/^[a-z0-9_.]{3,20}$/.test(un)) throw new Error('e_unsai');
        if (!await MANG.goi('con_trong', { p_username: un })) throw new Error('e_un');
        const r = await MANG.dangKy(v('t-em'), $('t-mk').value, un, v('t-ten'), layCap()); if (r.session) { $('tk').close(); bao(c('tk_chao', v('t-ten'))); } else noi(c('tk_xacnhan'), 1);
      }
      if (k == 'quen') { await MANG.quen(v('t-em'), layCap()); noi(c('tk_dagui'), 1); }
      if (k == 'mk') { await MANG.doiMK($('t-mk').value); $('t-mk').value = ''; noi(c('tk_dadoi'), 1); }
      if (k == 'ten') { const t = v('t-ten'); if (t) { await MANG.doiTen(t); T.toi.ten = t; ve(); noi(c('tk_dadoi'), 1); } }
      if (k == 'tim') { const r = await MANG.goi('tim_nguoi', { p_username: v('t-tim') }); $('kqtim').innerHTML = r.length ? r.map(dongBan).join('') : `<p class="s gap">${c('bb_khong')}</p>`; }
    } catch (x) { noi(c(loiGi(x))); }
    b.disabled = false; moiCap();
  });

  // ---- Bạn bè ----
  const nutBan = (k, id, t, p) => `<button data-bb="${k}" data-id="${id}" ${p ? 'class="p"' : ''}>${c(t)}</button>`;
  const dongBan = x => `<div class="nguoi">${av(x.ten, x.id)}<span><b>${esc(x.ten)}</b><small>@${esc(x.username)}${x.trang_thai == 'cho' && x.toi_moi ? ' · ' + c('bb_cho') : ''}</small></span><div>${!x.trang_thai ? nutBan('moi', x.id, 'bb_ketban', 1) : x.trang_thai == 'ban' ? nutBan('bo', x.id, 'bb_bo') + nutBan('chan', x.id, 'bb_chan') : x.trang_thai == 'chan' ? nutBan('gochan', x.id, 'bb_bochan') : x.toi_moi ? nutBan('huy', x.id, 'bb_huy') : nutBan('dongy', x.id, 'bb_dongy', 1) + nutBan('tuchoi', x.id, 'bb_tuchoi') + nutBan('chan', x.id, 'bb_chan')}</div></div>`;
  function veBan() {
    if (!$('dsban')) return; const k = (t, l) => l.length ? `<h3>${c(t)}</h3>${l.map(dongBan).join('')}` : '';
    $('dsban').innerHTML = k('bb_loimoi', loiMoi()) + (k('bb_ds', banToi()) || `<h3>${c('bb_ds')}</h3><p class="s">${c('bb_trong')}</p>`) + k('bb_dagui', T.ban.filter(x => x.trang_thai == 'cho' && x.toi_moi)) + k('bb_dachan', T.ban.filter(x => x.trang_thai == 'chan'));
  }
  async function taiBan() { const u = T.toi?.id; if (!u) return; try { const l = await MANG.goi('ds_ban'); if (T.toi?.id != u) return; const cu = JSON.stringify(T.ban); T.ban = l; if (cu != JSON.stringify(l)) { veBan(); veCham(); if (chonAi) chonAi = chonAi.filter(i => banToi().some(x => x.id == i)); if (tinAi && tinAi != u && !banToi().some(x => x.id == tinAi)) { tinAi = ''; taiTin(); } if (xemNao() == 'khoanh-khac') { veTren(); if (nhap) veAi(); } if (xemNao() == 'cua-toi') veTheTK(); } } catch (e) { } }
  async function lamBan(k, id, b) {
    if (['bo', 'chan'].includes(k) && !b.dataset.chac) { b.dataset.chac = 1; b.textContent = c('bb_chac'); return; } b.disabled = true;
    try { await MANG.goi({ moi: 'moi_ban', dongy: 'dong_y', bo: 'bo_ban', huy: 'bo_ban', tuchoi: 'bo_ban', gochan: 'bo_ban', chan: 'chan' }[k], { p_id: id }); if ($('kqtim')) { $('kqtim').innerHTML = ''; $('t-tim').value = ''; } await taiBan(); veBan(); taiTin(); } catch (e) { b.disabled = false; bao(c(loiGi(e))); }
  }
  async function moiLink() {
    const url = MANG.ve() + '?ban=' + encodeURIComponent(T.toi.username);
    try { if (!navigator.share) throw 0; await navigator.share({ title: c('app'), url }); } catch (e) { if (e?.name == 'AbortError') return; try { await navigator.clipboard.writeText(url); bao(c('bb_dachep')); } catch (x) { bao(url); } }
  }
  try { const q = new URLSearchParams(location.search).get('ban'); if (q && /^[a-z0-9_.]{3,20}$/i.test(q)) { moiTu = q.toLowerCase(); history.replaceState(null, '', location.pathname + location.hash); if (MANG.co) setTimeout(() => { if (!T.toi && !$('tk').open) moTK('tao'); }, 1500); } } catch (e) { }

  // ---- Bảng ảnh của bạn bè ----
  const EMO = ['❤️', '😋', '🔥', '👏'];
  const baoLau = t => { const p = Math.max(0, (Date.now() - new Date(t)) / 6e4); return p < 1 ? c('v_vua') : p < 60 ? c('v_phut', Math.floor(p)) : p < 1440 ? c('v_gio', Math.floor(p / 60)) : lucNao(+new Date(t)); };
  const moiNhat = () => TIN.find(x => x.user_id != T.toi?.id), coMoi = () => { const x = moiNhat(); return !!x && !tinAi && x.created_at > (docMay('bep-dai-thay') || ''); };
  const daThay = () => { const x = moiNhat(); if (x && x.created_at > (docMay('bep-dai-thay') || '')) { ghiMay('bep-dai-thay', x.created_at); veCham(); } };
  function veCham() { $('tabanh').classList.toggle('cham', !!T.toi && (coMoi() || loiMoi().length > 0)); }
  function veTren() {
    const n = loiMoi().length; $('ktren').hidden = !!nhap;
    $('ktren').innerHTML = T.toi ? `<select id="kloc" aria-label="${c('tin_xuong')}"><option value="">${c('tin_moi')}</option><option value="${T.toi.id}" ${tinAi == T.toi.id ? 'selected' : ''}>${c('tin_toi')}</option>${banToi().map(x => `<option value="${x.id}" ${tinAi == x.id ? 'selected' : ''}>${esc(x.ten)}</option>`).join('')}</select><button data-tk="ban">${c('bb_so', banToi().length)}${n ? `<i class="so">${n}</i>` : ''}</button>` : `<button class="p" data-tk="tao">${c('tin_vao')}</button>`;
    $('kxuong').hidden = !!nhap || !(T.toi ? TIN.length : KK.length); $('kxuong').innerHTML = `${c(T.toi ? 'tin_xuong' : 'tin_cu')}<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 9 7 7 7-7"/></svg>`;
  }
  function veAi() {
    $('kai').innerHTML = T.toi ? `<p class="lb">${c('tin_cho')}</p><div class="scroll ai">${[['', c('tin_tatca'), '∗', chonAi === null], ...banToi().map(x => [x.id, esc(x.ten), chuDau(x.ten), !!chonAi?.includes(x.id)]), ['minh', c('tin_minh'), '1', chonAi?.length === 0]].map(([k, t, d, on]) => `<button data-ai="${k}" aria-pressed="${on}"><span class="av">${d}</span>${t}</button>`).join('')}</div>` : '';
  }
  async function guiBai() {
    const x = nhap, mon = $('kmon').value, chu1 = $('kchu').value.trim(), cho = chonAi; $('kok').textContent = c('tin_dang'); $('kbo').disabled = true;
    try { await MANG.dang(x.blob, mon, chu1, cho); if (mon) { ghi(mon, nay(), new Date().getHours() < 15 ? 0 : 1); luu(); } monChup = ''; tinAi = ''; datNhap(null); await taiTin(); bao(c(cho?.length === 0 ? 'tin_darieng' : 'tin_da')); if (docMay('bep-dai-cam') && !khongCam && scrollY < 40) moCam(); }
    catch (e) { bao(c(e?.message == 'qua_nhieu' ? 'e_nhieu' : 'tin_loi')); }
    $('kbo').disabled = false; $('kok').textContent = c(T.toi ? 'tin_gui' : 'kk_luu');
  }
  async function taiTin(them) {
    const u = T.toi?.id; if (!u) return; const lan = ++tinLan;
    try {
      const l = await MANG.bangTin(them ? TIN.at(-1)?.created_at : null, tinAi); if (lan != tinLan || T.toi?.id != u) return;
      const cu = JSON.stringify(TIN); if (them) { const co = new Set(TIN.map(x => x.id)); TIN = TIN.concat(l.filter(x => !co.has(x.id))); tinHet = l.length < 20; }
      else { const cuoi = l.at(-1)?.created_at, sau = l.length == 20 ? TIN.filter(x => x.created_at < cuoi) : []; if (!sau.length) tinHet = l.length < 20; TIN = l.concat(sau); }
      if (cu != JSON.stringify(TIN) || !$('tin').children.length) veTin(); veCham();
    } catch (e) { if (them) bao(c('e_mang')); }
  }
  function veTin() {
    if (xemNao() != 'khoanh-khac') return; veTren();
    $('tin').innerHTML = !T.toi ? '' : TIN.length ? TIN.map(x => {
      const toi = x.user_id == T.toi.id, m = M[x.mon];
      return `<article class="bai trang" id="bai-${x.id}"><div class="to">${x.url ? `<img src="${esc(x.url)}" alt="${esc(m ? ten(m) : c('kk'))}" loading="lazy" decoding="async">` : ''}${x.chu ? `<span>${esc(x.chu)}</span>` : ''}</div>
        <p class="ainay">${av(x.ten, x.user_id)}<b>${toi ? c('tin_ban') : esc(x.ten)}</b><small>${baoLau(x.created_at)}${toi && x.rieng ? ' · ' + c('tin_rieng') : ''}</small></p>
        ${m ? `<button class="mon" data-mon="${m.id}">${ten(m)} ›</button>` : ''}
        ${toi ? `<p class="s phan">${x.bieu_cam?.length ? x.bieu_cam.map(r => `<span>${r.emoji} ${esc(r.ten)}</span>`).join('') : c('tin_chuatha')}</p><button data-bai="${x.id}">${c('tin_them')}</button>` : `<div class="emo">${EMO.map(k => `<button data-tha="${k}" data-id="${x.id}" aria-pressed="${x.cua_toi == k}" aria-label="${c('tin_tha', k)}">${k}</button>`).join('')}</div>`}</article>`;
    }).join('') + (tinHet ? '' : `<button data-tin-them class="rong">${c('xemthem')}</button>`) : `<p class="s trongtin">${c('tin_trong')}</p>`;
  }
  async function thaTim(id, k) {
    const x = TIN.find(t => t.id == id); if (!x) return; const cu = x.cua_toi, moi1 = cu == k ? null : k, to = () => document.querySelectorAll(`[data-tha][data-id="${id}"]`).forEach(b => b.setAttribute('aria-pressed', b.dataset.tha == x.cua_toi));
    x.cua_toi = moi1; to(); try { await MANG.tha(id, moi1); } catch (e) { x.cua_toi = cu; to(); bao(c('e_mang')); }
  }
  async function moBai(id, b) { const x = TIN.find(t => t.id == id); if (!x) return; b.disabled = true; try { const blob = await (await fetch(x.url)).blob(); moKK({ id: +new Date(x.created_at), blob, mon: M[x.mon] ? x.mon : '', chu: x.chu, bai: x }); } catch (e) { bao(c('e_mang')); } b.disabled = false; }
  document.addEventListener('change', e => { if (e.target.id == 'kloc') { tinAi = e.target.value; TIN = []; veTin(); taiTin(); } });
  setInterval(() => { if (T.toi && !document.hidden) { taiTin(); taiBan(); } }, 45e3);
  addEventListener('online', () => { dongBo(); taiTin(); });

  // ---- Điều hướng ----
  const V = { 'hom-nay': veHomNay, 'mon-an': veMon, 'khoanh-khac': () => { veKhoanh(); veTin(); }, 'di-cho': veGio, 'chi-tieu': veChi, 'cua-toi': veCuaToi, 'gia': veGia };
  const xemNao = () => V[location.hash.slice(1)] ? location.hash.slice(1) : 'hom-nay';
  function ve() {
    const v = xemNao(); if (v != 'khoanh-khac') tatCam();
    for (const k in V) $('v-' + k).hidden = k != v;
    $('otim').hidden = !['hom-nay', 'mon-an', 'gia'].includes(v); $('dautrang').classList.toggle('gon', $('otim').hidden); document.documentElement.classList.toggle('luot', v == 'khoanh-khac' && !nhap); veCham();
    document.querySelectorAll('#tabs a').forEach(a => a.hash == '#' + (v == 'gia' ? 'cua-toi' : v == 'chi-tieu' ? 'di-cho' : v) ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
    $('ppl').innerHTML = `${S.n}<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 12a4.500 4.500 0 1 0 0-9 4.500 4.500 0 0 0 0 9ZM3 21q1-7 9-7t9 7z"/></svg>`; $('ppl').setAttribute('aria-label', c('nguoi', S.n)); $('ppl').title = c('nguoi', S.n); V[v](); veCart();
  }
  function chu() {
    document.documentElement.lang = ['vi', 'zh-Hant', 'en'][S.nn]; document.documentElement.dataset.nen = S.nen;
    document.querySelectorAll('[data-t]').forEach(e => e.textContent = c(e.dataset.t));
    document.querySelectorAll('[data-p]').forEach(e => e.placeholder = c(e.dataset.p));
    document.querySelectorAll('[data-a]').forEach(e => e.setAttribute('aria-label', c(e.dataset.a)));
    $('lang').value = S.nn; if ($('tk').open) moTK(tkMan);
  }
  const di = v => { if (xemNao() == v) ve(); else location.hash = v; scrollTo(0, 0); };
  let hen;
  function bao(t, lui) { const e = $('toast'); ($('tk').open ? $('tk') : $('to').open ? $('to') : $('sheet').open ? $('sheet') : document.body).append(e); e.hidden = false; e.firstChild.textContent = t; e.lastChild.hidden = !lui; e.lastChild.onclick = () => { lui(); xoaBo(); luu(); ve(); if ($('sheet').open) veSheet(); e.hidden = true; }; clearTimeout(hen); hen = setTimeout(() => e.hidden = true, 5000); }
  const xong = (t, lui) => { luu(); ve(); if (t) bao(t, lui); };

  addEventListener('hashchange', () => { if (xemNao() == 'khoanh-khac') { taiTin(); if (docMay('bep-dai-cam') && !nhap && !khongCam) moCam(); } if (!['mon-an', 'gia'].includes(xemNao())) $('q').value = ''; ve(); scrollTo(0, 0); });
  $('q').oninput = () => { const v = xemNao(); if (v == 'gia') return veGia(); if (v != 'mon-an') { loai = nuoc = ''; const g = $('q').value; location.hash = 'mon-an'; $('q').value = g; } else veMon(); };
  $('lang').onchange = e => { S.nn = +e.target.value; luu(); chu(); ve(); };
  $('less').onclick = () => { S.n = Math.max(1, S.n - 1); xong(); };
  $('more').onclick = () => { S.n = Math.min(15, S.n + 1); xong(); };
  $('prev').onclick = () => { D0 = Math.max(0, D0 - 1); ve(); };
  $('next').onclick = () => { D0++; ve(); };
  $('buyday').onclick = () => { S.span = 1; luu(); di('di-cho'); };
  $('cooked').onclick = () => { const cu = [...S.nk], ng = iso(ngay(D0)); let n = 0; bua(D0, B0).forEach(m => n += ghi(m.id, ng, B0)); xong(c('daluubua', n), () => S.nk = cu); };
  // Random một bữa: xếp thử với hạt giống mới, tránh các món chính vừa hiện và món chính của bữa kia
  $('que').onchange = e => { const o = [S.que, S.sw, S.on, S.bqg]; S.que = e.target.value; S.sw = {}; S.on = {}; S.bqg = S.bqg.filter(k => k != S.que); xoaBo(); daQuay = []; xong(que() ? c('q_da', tNuoc(que())) : c('q_bo'), () => [S.que, S.sw, S.on, S.bqg] = o); };
  let daQuay = [];
  $('rand').onclick = () => {
    const cu = [{ ...S.sw }, { ...S.on }], hat = S.seed, giu = bo, kia = mon(D0, 1 - B0, 'm')?.id;
    const q = que(), it = coChinh(q), truoc = mon(D0, B0, 'm')?.id; vuaCo = new Set(TT.map(t => mon(D0, B0, t)?.id)); tranh = new Set([...vuaCo, ...(it && it < 4 ? [] : [kia, ...daQuay])]); S.seed = 1 + Math.random() * 1e6 | 0; bo = null; const o = xep(D0, B0);
    S.seed = hat; bo = giu; tranh = new Set(); vuaCo = new Set(); daQuay = [o.m?.id, ...daQuay].slice(0, Math.min(5, Math.max(1, it - 3)));
    TT.forEach(t => { if (o[t]) S.sw[key(D0, B0, t)] = o[t].id; else delete S.sw[key(D0, B0, t)]; delete S.on[key(D0, B0, t)]; });
    xong(q && !it ? c('q_het', tNuoc(q)) : q && o.m?.id == truoc ? c('q_it', tNuoc(q)) : c('dangau'), () => [S.sw, S.on] = cu);
    $('rand').firstElementChild.animate?.([{ transform: 'rotate(0)' }, { transform: 'rotate(360deg)' }], { duration: matchMedia('(prefers-reduced-motion:reduce)').matches ? 0 : 450, easing: 'ease-out' });
  };
  $('mix').onclick = () => { const o = [S.seed, S.sw, S.on]; S.seed = 1 + Math.random() * 1e6 | 0; S.sw = {}; S.on = {}; xoaBo(); xong(c('daxao'), () => [S.seed, S.sw, S.on] = o); };
  $('reset').onclick = () => { const o = S.gia; S.gia = {}; xong(c('dabogia'), () => S.gia = o); };
  $('qless').onclick = () => { phan = Math.max(1, phan - 1); veSheet(); };
  $('qmore').onclick = () => { phan = Math.min(15, phan + 1); veSheet(); };
  $('add').onclick = () => { const o = { ...S.gio }, id = dang.id; S.gio[id] = phan; $('sheet').close(); xong(c('dathem', ten(M[id])), () => S.gio = o); };
  $('sheet').onclick = e => { if (e.target == $('sheet')) $('sheet').close(); };

  // ---- Sao lưu ----
  const goi = () => JSON.stringify({ app: 'bep-dai', luc: nay(), S });
  $('save').onclick = () => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([goi()], { type: 'application/json' })); a.download = 'love-cooking-sao-luu-' + nay() + '.json'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1e4); };
  $('copyall').onclick = async () => { try { await navigator.clipboard.writeText(goi()); bao(c('dachepdl')); } catch (e) { bao(c('khongchep')); } };
  const nap = t => { try { const d = JSON.parse(t); if (d?.app != 'bep-dai' || !d.S) throw 0; const cu = S; S = lam(d.S); xoaBo(); D0 = homNay(); chu(); $('paste').value = ''; xong(c('dakhoiphuc'), () => { S = cu; D0 = homNay(); chu(); }); } catch (e) { bao(c('loidl')); } };
  $('load').onclick = () => nap($('paste').value);
  $('file').onchange = async e => { const f = e.target.files[0]; if (f) nap(await f.text()); e.target.value = ''; };

  document.addEventListener('click', async e => {
    const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
    if (d.mon) moMon(d.mon);
    else if (d.tim) { S.tim = S.tim.includes(d.tim) ? S.tim.filter(x => x != d.tim) : [...S.tim, d.tim]; const on = S.tim.includes(d.tim); luu(); document.querySelectorAll(`[data-tim="${d.tim}"]`).forEach(x => x.setAttribute('aria-pressed', on)); if (xemNao() == 'mon-an' && loai == 'tim') veMon(); if (xemNao() == 'cua-toi') veCuaToi(); }
    else if (d.loc == 'cuatoi') di('cua-toi');
    else if (d.loc == 'que') { loai = ''; nuoc = que(); $('q').value = ''; di('mon-an'); }
    else if (d.loc != null) { loai = d.loc; if (xemNao() != 'mon-an') nuoc = ''; $('q').value = ''; di('mon-an'); }
    else if (d.nuoc != null) { nuoc = d.nuoc; veMon(); }
    else if (d.bua) { B0 = +d.bua; ve(); }
    else if (d.xem) { S.xem = +d.xem; xong(); }
    else if (d.mo) { [D0, B0] = d.mo.split('-').map(Number); di('hom-nay'); }
    else if (d.chay || d.cay) { const k = d.chay ? 'chay' : 'cay'; S[k] = S[k] ? 0 : 1; xoaBo(); xong(); }
    else if (d.no) { S.no = S.no.includes(d.no) ? S.no.filter(x => x != d.no) : [...S.no, d.no]; xoaBo(); xong(); }
    else if (d.qg) { const x = S.bqg.includes(d.qg) ? S.bqg.filter(k => k != d.qg) : [...S.bqg, d.qg]; if (x.length == Object.keys(NUOC).length) return bao(c('itnhatnuoc')); S.bqg = x; xoaBo(); xong(); }
    else if (d.suagia) { const k = d.suagia; suaGia = suaGia == k ? '' : k; veGio(); suaGia ? $('sg1').select() : $('g1-' + k)?.focus({ preventScroll: true }); }
    else if (d.giagoc) { const o = { ...S.gia }; delete S.gia[d.giagoc]; suaGia = ''; xong(c('dc_dagoc'), () => S.gia = o); $('g1-' + d.giagoc)?.focus({ preventScroll: true }); }
    else if (d.muc) { mucChon = d.muc; veMuc(); $('cmuc').querySelector(`[data-muc="${d.muc}"]`).focus({ preventScroll: true }); }
    else if (d.chi) { const x = S.chi.find(y => y.id == d.chi); if (x) { datForm(x); veChi(); $('cform').scrollIntoView({ behavior: 'smooth', block: 'center' }); } }
    else if (d.span) { suaGia = ''; S.span = +d.span; xong(); }
    else if (d.bot || d.them) { const id = d.bot || d.them, o = { ...S.gio }; S.gio[id] = Math.min(15, S.gio[id] + (d.them ? 1 : -1)); if (S.gio[id] < 1) { delete S.gio[id]; xong(c('dabo', ten(M[id])), () => S.gio = o); } else xong(); }
    else if (d.xoa) { const o = [...S.nk]; S.nk.splice(+d.xoa, 1); xong(c('daxoa'), () => S.nk = o); }
    else if (d.sao) { const [i, n] = d.sao.split('-').map(Number); S.nk[i].s = S.nk[i].s == n ? 0 : n; luu(); b.parentNode.querySelectorAll('button').forEach((x, j) => { x.classList.toggle('y', j < S.nk[i].s); x.setAttribute('aria-pressed', j + 1 == S.nk[i].s); }); }
    else if ('chup' in d) { monChup = d.chup || bua(D0, B0)[0]?.id || ''; if ($('sheet').open) $('sheet').close(); di('khoanh-khac'); if (!nhap && !khongCam) moCam(); }
    else if (d.kk) moKK(+d.kk);
    else if ('themKk' in d) { kkN += 30; veKhoanh(); }
    else if ('dongto' in d) $('to').close();
    else if ('gui' in d) guiTam();
    else if ('tai' in d) taiTam();
    else if ('dat' in d) { const x = dangXem; dang = M[x.mon]; themAnh(x.mon, x.blob); }
    else if ('ct' in d) { const id = dangXem.mon; $('to').close(); moMon(id); }
    else if ('xoakk' in d) { if (!b.dataset.chac) { b.dataset.chac = 1; b.textContent = c('kk_xoahoi'); return; } const x = dangXem; try { if (x.bai) { await MANG.xoaBai(x.bai); TIN = TIN.filter(k => k.id != x.bai.id); veTin(); } else { await khoLam(k => k.delete(x.id)); KK = KK.filter(k => k != x); } $('to').close(); URL.revokeObjectURL(x.url); veKK(); bao(c('kk_daxoa')); } catch (e) { bao(c('loianh')); } }
    else if (d.nen) { S.nen = d.nen; luu(); chu(); veCuaToi(); }
    else if ('themNk' in d) { nkN += 30; veCuaToi(); }
    else if ('dong' in d) $('sheet').close();
    else if (d.tk) moTK(d.tk);
    else if (d.bb) lamBan(d.bb, d.id, b);
    else if (d.ai != null) { if (!d.ai) chonAi = null; else if (d.ai == 'minh') chonAi = []; else { const l = new Set(chonAi || []); l.has(d.ai) ? l.delete(d.ai) : l.add(d.ai); chonAi = [...l]; } veAi(); }
    else if (d.tha) thaTim(d.id, d.tha);
    else if (d.bai) moBai(d.bai, b);
    else if ('tinThem' in d) taiTin(true);
    else if ('ra' in d) raTK(b);
    else if ('moilink' in d) moiLink();
    else if ('xoatk' in d) xoaTK(b);
    else if ('nau' in d) { const o = [...S.nk], b1 = new Date().getHours() < 15 ? 0 : 1; ghi(dang.id, nay(), b1); luu(); ve(); veSheet(); bao(c('daluu', ten(dang)), () => S.nk = o); }
    else if ('xoaanh' in d) { const id = dang.id; (await moKho)?.transaction('anh', 'readwrite').objectStore('anh').delete(id); URL.revokeObjectURL(cuaBan[id]); delete cuaBan[id]; ve(); veSheet(); }
    else if ('dua' in d) { const o = [{ ...S.sw }, { ...S.on }], k = key(D0, B0, dang.t); S.sw[k] = dang.id; S.on[k] = 1; $('sheet').close(); xong(c('daduavao', ten(dang)), () => [S.sw, S.on] = o); }
    else if (d.copy) {
      const i = +d.copy; if (!hang.length) return bao(c('trong'));
      const t = hang.map(x => `- ${tNL(x.k, i)}: ${luong(x.k, x.a, i)}`).join('\n') + `\n${CHU.uoctinh[i]}: ${nt(tong(hang))}`;
      try { await navigator.clipboard.writeText(t); bao(c('dachep')); } catch (x) { bao(c('khongchep')); }
    }
  });
  document.addEventListener('change', e => {
    const t = e.target, d = t.dataset;
    if (t.id == 'upanh') { if (t.files[0]) themAnh(dang.id, t.files[0]); }
    else if (d.o) { if (!t.checked && bua(D0, B0).length < 2) { t.checked = true; return bao(c('itnhat')); } S.on[key(D0, B0, d.o)] = t.checked ? 1 : 0; xong(); $('o-' + d.o)?.focus({ preventScroll: true }); }
    else if (d.sw && t.value) { const o = [{ ...S.sw }, { ...S.on }], k = key(D0, B0, d.sw); if (!mon(D0, B0, d.sw)) S.on[k] = 1; S.sw[k] = t.value; xong(c('dadoi', ten(M[t.value])), () => [S.sw, S.on] = o); }
    else if (d.tick) { if (t.checked) S.tick[d.tick] = 1; else delete S.tick[d.tick]; const id = t.id; luu(); veGio(); $(id)?.focus({ preventScroll: true }); }
    else if (d.gia) { datGia(d.gia, docSo(t.value)); t.value = gia1(d.gia); luu(); }
  });
  // Ô sửa giá trong giỏ: gõ giá mỗi kg hoặc tiền đã trả đều được, ô kia tự tính theo
  document.addEventListener('input', e => {
    const f = e.target.closest('.sg'); if (!f) return; const k = f.dataset.sg, q = f.dataset.luong / (NL[k][3] == 'kg' ? 1000 : 1), v = docSo(e.target.value);
    if (e.target.id == 'sg1') $('sg2').value = v ? Math.round(v * q) : ''; else $('sg1').value = v ? le(v / q) : '';
  });
  document.addEventListener('submit', e => {
    const f = e.target.closest('.sg'); if (!f) return; e.preventDefault(); const k = f.dataset.sg, v = docSo($('sg1').value); if (!v || v >= 1e6) return bao(c('ct_saitien'));
    const o = { ...S.gia }; datGia(k, v); suaGia = ''; xong(c('dc_dasua', tNL(k)), () => S.gia = o); $('g1-' + k)?.focus({ preventScroll: true });
  });
  document.addEventListener('input', e => { const i = e.target.dataset.ghi; if (i != null && S.nk[i]) { S.nk[i].g = e.target.value; luu(); } });
  chu(); ve(); if (xemNao() == 'khoanh-khac' && docMay('bep-dai-cam')) moCam();
  if (MANG.co) MANG.theoDoi(suKien).catch(() => { T.loi = 1; });
}

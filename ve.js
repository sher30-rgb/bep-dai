/* Vẽ món ăn bằng SVG từ trường "ve" trong data.js, không dùng ảnh ngoài. */
const HINH = {
  chunk: c => `<path d="M-19-6Q-14-19 4-17 21-15 20 3 18 17 0 18-19 17-20 5Z" fill="${c}"/><path d="M-20 5Q-19 17 0 18 18 17 20 3 9 10-4 9-15 9-20 5Z" fill="#0003"/><path d="M-10-8Q-2-13 7-10" stroke="#fff7" stroke-width="3.500" fill="none" stroke-linecap="round"/>`,
  nug: c => `<path d="M-15-8Q-12-17-2-14 8-19 14-9 21 0 14 9 6 17-3 13-14 17-16 6-21 0-15-8Z" fill="${c}"/><path d="M-16 6Q-14 17-3 13 6 17 14 9 17 5 16 0 4 9-16 6Z" fill="#0002"/><path d="M-8-5l3 2M2-8l4 1M6 1l3 2M-5 4l3 1" stroke="#fff8" stroke-width="2.500" stroke-linecap="round"/>`,
  slab: c => `<rect x="-24" y="-16" width="48" height="32" rx="7" fill="${c}"/><path d="M-24 3H24V9Q24 16 17 16H-17Q-24 16-24 9Z" fill="#0003"/><path d="M-22-5H22" stroke="#fff5" stroke-width="5"/><path d="M-15-11H4" stroke="#fff7" stroke-width="3" stroke-linecap="round"/>`,
  slice: c => `<path d="M-20 2Q-14-15 2-9 15-15 21-1 15 12 2 8-12 14-20 2Z" fill="${c}"/><path d="M-13 0Q-2-7 14-2" stroke="#fff4" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M-20 2Q-12 14 2 8 15 12 21-1 10 5-20 2Z" fill="#0002"/>`,
  cube: c => `<path d="M-15-7 0-15 15-7V8L0 16-15 8Z" fill="${c}"/><path d="M-15-7 0 1V16L-15 8Z" fill="#0001"/><path d="M15-7 0 1V16L15 8Z" fill="#0002"/>`,
  coin: c => `<circle r="15" fill="#0002" cy="2"/><circle r="15" fill="${c}"/><circle r="10" fill="none" stroke="#fff7" stroke-width="2.500"/>`,
  wedge: c => `<path d="M-19-7Q0-15 19-7 15 13 0 14-15 13-19-7Z" fill="${c}"/><path d="M-19-7Q-15 13 0 14 15 13 19-7 12 6 0 6-12 6-19-7Z" fill="#0002"/><path d="M-9-5Q0-9 9-5" stroke="#fff8" stroke-width="3" fill="none" stroke-linecap="round"/>`,
  strip: c => `<path d="M-22 3Q-6-8 22-1" stroke="#0002" stroke-width="8" fill="none" stroke-linecap="round" transform="translate(0 2)"/><path d="M-22 3Q-6-8 22-1" stroke="${c}" stroke-width="7" fill="none" stroke-linecap="round"/>`,
  leaf: c => `<path d="M-26 8 6 0" stroke="#d5e6b0" stroke-width="7" stroke-linecap="round"/><path d="M-8 3Q-4-20 24-14 30 8 8 14-6 14-8 3Z" fill="${c}"/><path d="M-6 3 20-8M4-1 6-10M10 2 18 4" stroke="#fff6" stroke-width="2" fill="none"/>`,
  basil: c => `<path d="M-15 4Q-10-13 14-8 13 11-3 12-12 11-15 4Z" fill="${c}"/><path d="M-13 4 11-5" stroke="#fff7" stroke-width="1.800"/>`,
  cab: c => `<path d="M-22 2Q-20-15-6-12 4-20 14-11 26-6 21 7 12 17 0 12-14 18-22 2Z" fill="${c}"/><path d="M-16 6Q0 0 18-7M-2 2-4-9M5 0 9 9" stroke="#fffb" stroke-width="3" fill="none" stroke-linecap="round"/>`,
  ring: c => `<circle r="5" fill="none" stroke="${c}" stroke-width="3.600"/>`,
  ringb: c => `<path d="M-19-4A19 19 0 0 1 19-4L10 0A10 10 0 0 0-10 0Z" fill="${c}"/><path d="M-19-4L-10 0A10 10 0 0 1 10 0L19-4 16 4A16 13 0 0 0-16 4Z" fill="#0002"/><path d="M-13-10l4 2M0-16v4M13-10l-4 2" stroke="#fff9" stroke-width="2.500"/>`,
  chili: c => `<path d="M-13-3Q0-9 13 5-2 7-13-3Z" fill="${c}"/><path d="M-13-3l-5-3" stroke="#4f7d3c" stroke-width="3" stroke-linecap="round"/>`,
  crumb: c => `<circle r="7" fill="${c}"/><circle cx="8" cy="5" r="5.500" fill="${c}"/><circle cx="-6" cy="7" r="5" fill="${c}"/><path d="M-3-3l3-1M7 3l2 0" stroke="#fff7" stroke-width="2" stroke-linecap="round"/>`,
  ball: c => `<circle cy="2" r="13" fill="#0002"/><circle r="13" fill="${c}"/><path d="M-6-5Q-2-9 4-8" stroke="#fff9" stroke-width="3" fill="none" stroke-linecap="round"/>`,
  shrimp: c => `<path d="M15 10Q18-14-3-15-21-13-18 6-14 12-8 6-10-4-2-4 5-3 3 8L10 16Z" fill="${c}"/><path d="M-13-8l7 6M-3-15v10M9-10 2-2M15 0 5 3" stroke="#fff9" stroke-width="2.600"/><path d="M8 11l10 4-3 7-9-6Z" fill="#c9502c"/>`,
  clam: c => `<path d="M-19 3Q-16-17 0-17 16-17 19 3 8 11 0 11-8 11-19 3Z" fill="${c}"/><path d="M-13 1Q-9-10 0-10 9-10 13 1 5 6 0 6-6 6-13 1Z" fill="#fff4e2"/><ellipse cy="0" rx="7" ry="4" fill="#efb06c"/>`,
  oyster: c => `<path d="M-14 0Q-12-11 0-9 13-11 15 1 11 11 0 9-13 11-14 0Z" fill="#efe9da"/><path d="M-10 0Q-8-7 0-5 9-7 10 1 6 6 0 5-9 6-10 0Z" fill="${c}"/>`,
  egg: c => `<ellipse cy="2" rx="17" ry="14" fill="#0002"/><ellipse rx="17" ry="14" fill="#fff6e2"/><circle r="8" fill="${c}"/><path d="M-3-3l3-1" stroke="#fff9" stroke-width="2.500" stroke-linecap="round"/>`,
  mush: c => `<path d="M-6 0H6L7 14Q0 18-7 14Z" fill="#f2e5cb"/><path d="M-18 2Q-16-15 0-15 16-15 18 2 0 8-18 2Z" fill="${c}"/><path d="M-7-6 7-6M0-12V-1" stroke="#f2e5cb" stroke-width="3" stroke-linecap="round"/>`,
  enoki: c => `<path d="M-8 16-5-8M0 16V-12M8 16 6-7" stroke="${c}" stroke-width="3"/><circle cx="-5" cy="-9" r="5" fill="${c}"/><circle cy="-13" r="5" fill="${c}"/><circle cx="6" cy="-8" r="5" fill="${c}"/>`,
  nori: c => `<path d="M-18-6Q-6-14 4-8 16-12 19 1 9 12-2 7-14 12-18-6Z" fill="${c}"/><path d="M-11-3Q0-7 12-2" stroke="#fff4" stroke-width="2.500" fill="none"/>`,
  wisp: c => `<path d="M-20 4Q-10-12 0 0T20-5" stroke="${c}" stroke-width="8" fill="none" stroke-linecap="round"/><path d="M-18 2Q-9-11 0-1" stroke="#fff8" stroke-width="2.500" fill="none"/>`,
  scram: c => `<path d="M-21 2Q-19-14-6-10 2-20 12-11 25-9 20 5 13 17 1 11-14 18-21 2Z" fill="${c}"/><path d="M-21 2Q-14 18 1 11 13 17 20 5 6 7 0 3-12 8-21 2Z" fill="#c986001f"/><path d="M-10-3Q-3-9 5-6" stroke="#fffb" stroke-width="3.500" fill="none" stroke-linecap="round"/>`,
  dump: c => `<path d="M-24 9Q-22-13 0-14 22-13 24 9 0 16-24 9Z" fill="${c}"/><path d="M-24 9Q0 16 24 9 18 2 0 3-18 2-24 9Z" fill="#a6804a33"/><path d="M-13-5-10 1M-5-9-3 0M5-9 3 0M13-5 10 1" stroke="#c9ad78" stroke-width="2.500" stroke-linecap="round"/>`,
  eggpl: c => `<path d="M-19-10H13Q21-8 21 1T13 11H-19Z" fill="${c}"/><ellipse cx="-18" rx="6" ry="10.500" fill="#f0e2b6"/><path d="M-6-5H12" stroke="#fff6" stroke-width="3" stroke-linecap="round"/>`,
  banana: c => `<path d="M-32-10Q-20 20 24 11 32 8 29 1-8 6-22-16-31-18-32-10Z" fill="${c}"/><path d="M-32-10Q-20 20 24 11 32 8 29 1 22 9 0 8-24 5-32-10Z" fill="#0001"/><path d="M-30-14l3-7" stroke="#7a5c22" stroke-width="5" stroke-linecap="round"/>`,
  citrus: c => `<circle r="19" fill="${c}"/><circle r="15.500" fill="#fff3da"/><circle r="13.500" fill="${c}"/><path d="M0-14V14M-12-7 12 7M12-7-12 7" stroke="#fff3da" stroke-width="2.500"/>`,
  // Hình lớn nằm giữa đĩa
  rice: () => `<circle r="62" fill="#fff"/><g fill="none" stroke="#e3e5da" stroke-width="4" stroke-linecap="round">${Array.from({ length: 34 }, (_, i) => { const a = i * 2.4, r = 10 * Math.sqrt(i); return `<path d="M${(Math.cos(a) * r).toFixed()} ${(Math.sin(a) * r).toFixed()}l${i % 2 ? 6 : 4} ${i % 3 ? 3 : -4}"/>`; }).join('')}</g>`,
  noodle: c => `<circle r="60" fill="${c}"/><g fill="none" stroke-linecap="round"><g stroke="#a6763a55" stroke-width="3">${[54, 45, 36, 27, 18].map((r, i) => `<path d="M${-r} ${i * 3 - 4}A${r} ${r * .8} 0 1 1 ${r * .8} ${r * .5}"/>`).join('')}</g><g stroke="#fff9" stroke-width="2.500">${[50, 41, 32, 23].map((r, i) => `<path d="M${r} ${i * 4 - 8}A${r} ${r * .75} 0 1 1 ${-r * .6} ${r * .6}"/>`).join('')}</g></g>`,
  omelet: c => `<circle cy="3" r="64" fill="#0002"/><path d="M-62-6Q-56-52-8-60 46-64 60-16 68 34 24 56-28 70-54 34-66 14-62-6Z" fill="${c}"/><path d="M-40-20Q-20-44 14-42M-20 34Q10 48 38 20M-14-4Q8-16 26-2" stroke="#fff7" stroke-width="7" fill="none" stroke-linecap="round"/><path d="M-46 14Q-30 30-10 24M20-26Q36-20 40-4" stroke="#b9772a55" stroke-width="8" fill="none" stroke-linecap="round"/>`,
  sauce: c => `<path d="M-48-10Q-24-34-4-8T44-14" stroke="${c}" stroke-width="13" fill="none" stroke-linecap="round" opacity=".88"/><path d="M-36 24Q-10 4 12 24T48 20" stroke="${c}" stroke-width="11" fill="none" stroke-linecap="round" opacity=".88"/>`,
  cutlet: c => `<g transform="rotate(-18)"><path d="M-64 6Q-62-40-14-42 44-46 62-10 66 30 18 38-46 46-64 6Z" fill="#7a4313"/><path d="M-63 0Q-60-42-14-44 44-48 61-13 62 24 17 31-46 39-63 0Z" fill="${c}"/><path d="M-34-40-40 30M-10-44-14 34M14-45 12 32M38-36 38 22" stroke="#7a431399" stroke-width="4"/><g stroke="#ffe3a8" stroke-width="3.500" stroke-linecap="round"><path d="M-52-6l5 2M-28-22l6 1M-26 10l5 3M-2-14l6 2M0 14l6-1M24-24l5 2M26 6l5 2M46-10l5 2"/></g></g>`,
  fish: c => `<g transform="rotate(-14)"><path d="M48 0 74-22Q68 0 74 22Z" fill="${c}"/><path d="M-20-28Q6-46 26-24Z" fill="${c}"/><path d="M-74 2Q-50-32-8-31 30-28 56 0 30 28-8 31-52 30-74 2Z" fill="${c}"/><path d="M-70 6Q-40 26-6 24 28 20 54 1 28 28-8 31-50 30-70 6Z" fill="#eef1e8"/><path d="M-46-20Q-36 2-46 22" stroke="#0003" stroke-width="3" fill="none"/><path d="M-22-24-14 12M0-26 8 12M22-20 28 8" stroke="#fff9" stroke-width="5" stroke-linecap="round"/><circle cx="-57" cy="-4" r="5" fill="#fff"/><circle cx="-57" cy="-4" r="2.600" fill="#1d2b26"/></g>`,
  fillet: c => `<path d="M-40-12Q-20-24 8-18 34-16 42 0 26 16 0 16-32 18-40-12Z" fill="#f7ecd4"/><path d="M-38-12Q-18-22 8-17 32-15 40-2 22 6 0 5-28 6-38-12Z" fill="${c}"/><path d="M-20-14-14 2M0-16 4 3M18-14 20 1" stroke="#7a4a1a66" stroke-width="3.500"/>`,
  block: c => `<path d="M-46-22 0-44 46-22V18L0 42-46 18Z" fill="${c}"/><path d="M-46-22 0 0V42L-46 18Z" fill="#b8a77a33"/><path d="M46-22 0 0V42L46 18Z" fill="#b8a77a55"/><path d="M-20-22Q0-10 20-24L24 4 18 6 14-12 4-8V14L-3 16-6-8Z" fill="#6b3a1ccc"/>`
};
const LON = ['rice', 'noodle', 'omelet', 'cutlet', 'fish', 'block', 'sauce'], NHO = ['ring', 'chili', 'crumb', 'basil'];

// Phần bên trong một đĩa, tâm (0,0), bán kính 100
function dia(m) {
  const [kieu, nen, mieng] = m.ve.split('|');
  let z = 7; for (const ch of m.id) z = (z * 31 + ch.charCodeAt(0)) % 2147483647;
  const r = () => (z = (z * 16807 + 11) % 2147483647) / 2147483647;
  const vien = { d: ['#fff', '#d9e2da', '#A4C3A2'], b: ['#5D7B6F', '#42594f', '#D7F9FA'], p: ['#6b4a36', '#4b3224', '#8d6750'] }[kieu];
  let s = '<ellipse cx="3" cy="10" rx="99" ry="97" fill="#1d2b2633"/>';
  if (kieu == 'p') s += '<path d="M-94-17H-109V17H-94ZM94-17H109V17H94Z" fill="#4b3224" stroke="#4b3224" stroke-width="7" stroke-linejoin="round"/>';
  s += `<circle r="98" fill="${vien[1]}"/><circle r="96" fill="${vien[0]}"/>` +
    (kieu == 'd' ? `<circle r="88" fill="none" stroke="${vien[2]}" stroke-width="4"/>` : `<circle r="90" fill="none" stroke="${vien[2]}" stroke-width="3" opacity=".7"/>`) +
    `<circle r="79" fill="#0002"/><circle r="77" fill="${nen}"/><path d="M-77 0A77 77 0 0 1 77 0 80 70 0 0 0-77 0Z" fill="#0000000f"/>`;
  const lon = [], vua = [], nho = [];
  mieng.split(' ').forEach(p => { const [k, c, n] = p.split(':'); for (let i = 0; i < +n; i++)(LON.includes(k) ? lon : NHO.includes(k) ? nho : vua).push([k, c]); });
  const at = (x, y, a, k, [h, c]) => `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${a | 0}) scale(${k.toFixed(2)})">${HINH[h](c)}</g>`;
  for (let i = vua.length - 1; i > 0; i--) { const j = r() * (i + 1) | 0; [vua[i], vua[j]] = [vua[j], vua[i]]; }
  lon.filter(x => x[0] != 'sauce').forEach(x => s += at(0, 0, 0, 1, x));
  const n = vua.length, fil = vua.some(x => x[0] == 'fillet');
  if (fil) { let q = 0, e = 0; vua.sort((a, b) => (a[0] == 'fillet') - (b[0] == 'fillet')).forEach(x => s += x[0] == 'fillet' ? at(4, -34 + 33 * q++, -8, 1.15, x) : at(Math.cos(e * 1.05 + 2.2) * 58, Math.sin(e++ * 1.05 + 2.2) * 58, r() * 360, .9, x)); }
  else {
    const k = Math.min(1.75, Math.max(1, 4.6 / Math.sqrt(n + 1)));
    vua.forEach((x, i) => { const R = (lon.length ? 30 : 0) + (77 - 17 * k - (lon.length ? 30 : 0)) * Math.sqrt((n - i - .5) / n), a = i * 2.4 + r() * .4; s += at(Math.cos(a) * R, Math.sin(a) * R, r() * 360, k * (.92 + r() * .16) * (lon.length ? .9 : 1), x); });
  }
  nho.forEach((x, i) => { const R = 60 * Math.sqrt((i + .5) / nho.length), a = i * 2.4 + 1 + r(); s += at(Math.cos(a) * R, Math.sin(a) * R, r() * 360, x[0] == 'basil' ? 1.05 : 1, x); });
  lon.filter(x => x[0] == 'sauce').forEach(x => s += at(0, 0, 0, 1, x));
  if (kieu == 'b') s += '<path d="M-66-26A71 71 0 0 1-26-66" stroke="#fff9" stroke-width="5" fill="none" stroke-linecap="round"/>';
  return s;
}
const nho = {};
const hinh = m => nho[m.id] ||= `<svg viewBox="-110 -104 220 216" aria-hidden="true">${dia(m)}</svg>`;
const COM = { id: 'com', ve: 'b|#fbfaf2|rice:#ffffff:1' };

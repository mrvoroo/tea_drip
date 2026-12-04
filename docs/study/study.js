/* =====================================================================
   شاي وشباتي — الدراسة التفاعلية
   البيانات + الرسوم (SVG/HTML بدون مكتبات رسوم) + الحاسبات
   ===================================================================== */
(function () {
'use strict';
document.documentElement.classList.add('js');
const REDUCED = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const C = { s1: '#257de0', s2: '#f47230', s3: '#00b894', mute: '#b9c7d3', neg: '#ec4647', good: '#0aac23' };

/* ---------------- أدوات ---------------- */
const $ = (s, el) => (el || document).querySelector(s);
const $$ = (s, el) => Array.from((el || document).querySelectorAll(s));
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const n0 = v => Math.round(v).toLocaleString('en-US');
const n1 = v => (Math.round(v * 10) / 10).toLocaleString('en-US');
const N = v => `<span class="num">${n0(v)}</span>`;
const SAR = v => `<span class="num">${n0(v)}</span> ر.س`;
const SARs = v => n0(v) + ' ر.س';
const kfmt = v => { const a = Math.abs(v); const s = v < 0 ? '−' : ''; return a >= 1e6 ? s + n1(a / 1e6) + 'M' : a >= 1e3 ? s + n1(a / 1e3) + 'K' : s + n0(a); };
const pct = v => `<span class="num">${n1(v * 100)}%</span>`;

const ICONS = {
  home: '<path d="m3 10 9-7 9 7v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><path d="M9 22V12h6v10"/>',
  map: '<path d="M9 3 3 6v15l6-3 6 3 6-3V3l-6 3z"/><path d="M9 3v15M15 6v15"/>',
  cpu: '<rect x="4" y="4" width="16" height="16" rx="2"/><rect x="9" y="9" width="6" height="6"/><path d="M9 1v3M15 1v3M9 20v3M15 20v3M20 9h3M20 14h3M1 9h3M1 14h3"/>',
  swords: '<path d="M14.5 17.5 3 6V3h3l11.5 11.5M13 19l6-6M16 16l4 4M19 21l2-2M9.5 6.5 21 18v3h-3"/>',
  tag: '<path d="M12.6 2.6A2 2 0 0 0 11.2 2H4a2 2 0 0 0-2 2v7.2a2 2 0 0 0 .6 1.4l8.7 8.7a2.4 2.4 0 0 0 3.4 0l6.6-6.6a2.4 2.4 0 0 0 0-3.4z"/><circle cx="7.5" cy="7.5" r="1.5"/>',
  globe: '<circle cx="12" cy="12" r="10"/><path d="M2 12h20M12 2a15 15 0 0 1 0 20 15 15 0 0 1 0-20"/>',
  calc: '<rect x="4" y="2" width="16" height="20" rx="2"/><path d="M8 6h8M8 10h.01M12 10h.01M16 10h.01M8 14h.01M12 14h.01M16 14h.01M8 18h.01M12 18h.01M16 18h.01"/>',
  flag: '<path d="M4 22V4a1 1 0 0 1 .4-.8A6 6 0 0 1 8 2c3 0 5 2 8 2a6 6 0 0 0 3.6-1.2.5.5 0 0 1 .4.5V14a1 1 0 0 1-.4.8A6 6 0 0 1 16 16c-3 0-5-2-8-2a6 6 0 0 0-4 1.5"/>',
  book: '<path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20"/>',
  check: '<path d="M20 6 9 17l-5-5"/>', x: '<path d="M18 6 6 18M6 6l12 12"/>', minus: '<path d="M5 12h14"/>',
  car: '<path d="M19 17h2c.6 0 1-.4 1-1v-3c0-.9-.7-1.7-1.5-1.9C18.7 10.6 16 10 16 10s-1.3-1.4-2.2-2.3c-.5-.4-1.1-.7-1.8-.7H5c-.6 0-1.1.4-1.4.9l-1.4 2.9A3.7 3.7 0 0 0 2 12v4c0 .6.4 1 1 1h2"/><circle cx="7" cy="17" r="2"/><path d="M9 17h6"/><circle cx="17" cy="17" r="2"/>',
  zap: '<path d="M13 2 3 14h9l-1 8 10-12h-9z"/>', users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/>',
  wallet: '<path d="M19 7V4a1 1 0 0 0-1-1H5a2 2 0 0 0 0 4h15a1 1 0 0 1 1 1v4h-3a2 2 0 0 0 0 4h3a1 1 0 0 0 1-1v-2a1 1 0 0 0-1-1"/><path d="M3 5v14a2 2 0 0 0 2 2h15a1 1 0 0 0 1-1v-4"/>',
  chart: '<path d="M3 3v18h18"/><path d="M18 17V9M13 17V5M8 17v-3"/>', truck: '<path d="M14 18V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v11a1 1 0 0 0 1 1h2M15 18H9M19 18h2a1 1 0 0 0 1-1v-3.65a1 1 0 0 0-.22-.62l-3.48-4.35A1 1 0 0 0 17.52 8H14"/><circle cx="17" cy="18" r="2"/><circle cx="7" cy="18" r="2"/>',
  phone: '<rect x="5" y="2" width="14" height="20" rx="2"/><path d="M12 18h.01"/>', bell: '<path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/>',
  shield: '<path d="M20 13c0 5-3.5 7.5-7.7 9a1 1 0 0 1-.6 0C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.2-2.7a1.2 1.2 0 0 1 1.6 0C14.5 3.8 17 5 19 5a1 1 0 0 1 1 1z"/>',
  alert: '<path d="M12 9v4M12 17h.01"/><path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"/>',
  target: '<circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/>', star: '<path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>',
  receipt: '<path d="M4 2v20l2-1 2 1 2-1 2 1 2-1 2 1 2-1 2 1V2l-2 1-2-1-2 1-2-1-2 1-2-1-2 1Z"/><path d="M16 8H8M16 12H8M13 16H8"/>',
  layers: '<path d="m12 2 10 5-10 5L2 7z"/><path d="m2 17 10 5 10-5M2 12l10 5 10-5"/>', key: '<circle cx="7.5" cy="15.5" r="5.5"/><path d="M21 2l-9.6 9.6M15.5 7.5l3 3L22 7l-3-3"/>',
  clock: '<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>', trend: '<path d="m22 7-8.5 8.5-5-5L2 17"/><path d="M16 7h6v6"/>'
};
const ic = (n, sw) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${sw || 2}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[n] || ''}</svg>`;
const Y = t => `<span class="y">${ic('check', 2.6)}${t || 'نعم'}</span>`;
const Nn = t => `<span class="n">${ic('x', 2.6)}${t || 'لا'}</span>`;
const P = t => `<span class="p">${ic('minus', 2.6)}${t || 'جزئي'}</span>`;
const st = (k, t) => `<span class="st ${k}">${ic(k === 'good' ? 'check' : k === 'crit' ? 'alert' : k === 'warn' ? 'alert' : 'star', 2.4)}${t}</span>`;

/* =====================================================================
   البيانات (كل رقم له مصدر في تبويب المصادر أو افتراض مكتوب)
   ===================================================================== */
// تكلفة 3 سنوات لعربة وحدة (جهازين، 3 مستخدمين) — أدنى/أعلى تقدير من الأسعار المنشورة
const TCO = [
  { name: 'نظامنا (للعربة نفسها)', low: 0, high: 0, us: true, note: 'Google Sheets + Apps Script مجاناً، ويشتغل على جوالات الموظفين' },
  { name: 'نظامنا لو بعناه (99 ر.س/شهر)', low: 3564, high: 3564, us: true, note: '99 × 36 شهر، بدون رسوم تركيب ولا أجهزة' },
  { name: 'Loyverse', low: 3384, high: 6768, note: 'النظام مجاني + إضافة الموظفين ~94 ر.س/شهر (+ المخزون للحد الأعلى). ما لقينا تأكيد على دعم الفوترة الإلكترونية' },
  { name: 'Marn (مرن)', low: 6164, high: 16900, note: '149–400 ر.س/شهر حسب المصدر + تركيب 500–1,000 + جهاز' },
  { name: 'Wameed (وميض)', low: 8200, high: 9200, note: '200 ر.س/شهر (من موقع الشركة) + أجهزة تُشترى لحالها' },
  { name: 'Rewaa (رواء)', low: 10900, high: 14712, note: '275–367 ر.س/شهر بدفع سنوي فقط، وتركيزه على التجزئة والمخزون' },
  { name: 'Foodics (فودكس)', low: 10608, high: 19128, note: '228–423 ر.س/شهر + iPad وطابعة + رسوم تركيب ~1,500 (حسب المصدر)' }
];

// مقارنة المميزات
const FEATS = [
  ['نظامنا', 'Foodics', 'Marn', 'Rewaa', 'Loyverse'],
  ['مصمّم لطلبات السيارات (نوع السيارة واللوحة)', Y(), Nn(), Nn(), Nn(), Nn()],
  ['يتذكّر العميل باللوحة (عدد الطلبات والمدفوع)', Y(), P('ببرنامج الولاء'), P('بالجوال'), P('بالجوال'), P('بالجوال')],
  ['مندوب ↔ مطبخ لحظي بتنبيه صوتي', Y(), Y('شاشة مطبخ'), Y(), P(), P('إضافة')],
  ['ملاحظات السكر (زيادة/ستيفيا/بدون) بضغطة', Y(), P('خيارات يدوية'), P('خيارات يدوية'), P(), P('خيارات يدوية')],
  ['تحويل على حساب محدد من الأدمن', Y(), Nn(), Nn(), Nn(), Nn()],
  ['تقفيل الوردية وعدّ الكاش', Y(), Y(), Y(), Y(), Y()],
  ['أكثر من فرع/عربة بحسابات منفصلة', Y(), Y(), Y(), Y(), Y()],
  ['دخول برمز سريع (PIN)', Y(), Y(), Y(), Y(), Y()],
  ['يشتغل على أي جوال بدون أجهزة خاصة', Y(), Nn('iPad فقط'), P(), P(), Y()],
  ['واجهة باللهجة السعودية', Y(), P('عربي فصيح'), P('عربي فصيح'), P('عربي فصيح'), P('ترجمة')],
  ['الفوترة الإلكترونية (فاتورة) المرحلة 2', Nn('غير متوفر للحين'), Y(), Y(), Y(), Nn('غير مؤكد')],
  ['طباعة إيصالات', Nn('غير متوفر'), Y(), Y(), Y(), Y()],
  ['يشتغل بدون نت', Nn(), Y(), Y(), P(), Y()],
  ['ربط تطبيقات التوصيل', Nn(), Y('بمبلغ إضافي'), Y(), P(), Nn()],
  ['اشتراك شهري', '<b class="num">0</b> (أو 99 لو انباع)', '228–423', '149–400', '275+ سنوي', '0 + إضافات']
];

// منافسين العربة في الرياض
const RIVALS = [
  { n: 'سلاسل «جباتي وكرك» والشباتي', p: '7–10 ر.س كرك · 8–10 شاي', s: 'اسم معروف، منيو أوسع، توصيل', w: 'أغلى، وانتظار أطول في الذروة', e: 'سعرنا أقل بـ40–60٪ وخدمة للسيارة بدون نزول' },
  { n: 'محلات الكرك المختصة (كرك غلام، جولدن كرك…)', p: '7–12 ر.س', s: 'جودة وبراند، ولاء عالي', w: 'ثابتة بموقع واحد وإيجار عالي', e: 'نتحرّك للمواقع اللي فيها زحمة' },
  { n: 'مقاهي الدرايف ثرو', p: '10–20 ر.س', s: 'تجربة متكاملة وقهوة مختصة', w: 'أسعار أعلى بكثير، والكرك منتج جانبي', e: 'متخصصين في الشاي والشباتي وأسرع' },
  { n: 'عربات وأكشاك شاي أخرى', p: '3–7 ر.س', s: 'نفس السعر تقريباً وقريبة', w: 'بدون نظام، بدون ولاء، جودة متذبذبة', e: 'النظام يتذكّر العميل وطلبه، وسرعة أعلى' },
  { n: 'محطات الوقود والبقالات', p: '2–5 ر.س', s: 'متوفرة في كل مكان', w: 'شاي جاهز بجودة أقل وبدون شباتي', e: 'منتج طازج وتجربة أحسن بفرق سعر بسيط' }
];

// سوق خدمات الطعام في السعودية (مليار دولار) — Mordor Intelligence: 30.12 (2025) → 48.06 (2031) بنمو 8.11٪
const MARKET = [2025, 2026, 2027, 2028, 2029, 2030, 2031].map((y, i) => ({ y, v: i === 0 ? 30.12 : i === 1 ? 32.56 : +(32.56 * Math.pow(1.0811, i - 1)).toFixed(2) }));
MARKET[6].v = 48.06;
// أسعار السوق للمشروبات في الرياض (ر.س للكوب)
const PRICES = [
  { name: 'شاي وشباتي (أسعارنا الحالية)', low: 3, high: 5, us: true },
  { name: 'محطات وبقالات', low: 2, high: 5 },
  { name: 'عربات وأكشاك شاي', low: 3, high: 7 },
  { name: 'كرك في المطاعم والسلاسل', low: 7, high: 10 },
  { name: 'شاي في السلاسل (وسط/كبير)', low: 8, high: 10 },
  { name: 'مقاهي الدرايف ثرو', low: 10, high: 20 }
];
// تموضع أنظمة نقاط البيع: التكلفة الشهرية التقريبية × ملاءمة الفود ترك (تقييمنا من 10)
const POS = [
  { n: 'نظامنا', x: 99, y: 9, us: true },
  { n: 'Foodics', x: 325, y: 6.5 }, { n: 'Marn', x: 275, y: 6 }, { n: 'Rewaa', x: 320, y: 4 },
  { n: 'Wameed', x: 200, y: 5 }, { n: 'Loyverse', x: 94, y: 5.5 }, { n: 'Qoyod POS', x: 150, y: 4 }
];

/* =====================================================================
   مكتبة الرسوم الصغيرة (حسب مواصفات مهارة الرسوم)
   ===================================================================== */
function niceTicks(min, max, count) {
  if (min === max) { max = min + 1; }
  const span = max - min; const step0 = span / Math.max(1, count);
  const mag = Math.pow(10, Math.floor(Math.log10(step0))); const err = step0 / mag;
  const step = (err >= 7.5 ? 10 : err >= 3.5 ? 5 : err >= 1.5 ? 2 : 1) * mag;
  const lo = Math.floor(min / step) * step, hi = Math.ceil(max / step) * step;
  const t = []; for (let v = lo; v <= hi + step / 2; v += step) t.push(+v.toFixed(10));
  return t;
}
function tipEl(host) { let t = $('.tip', host); if (!t) { t = document.createElement('div'); t.className = 'tip'; host.appendChild(t); } return t; }
function placeTip(host, tip, x, y) {
  const W = host.clientWidth; tip.classList.add('on');
  const tw = tip.offsetWidth, th = tip.offsetHeight;
  let left = x + 14; if (left + tw > W) left = x - tw - 14; if (left < 0) left = 0;
  let top = y - th - 10; if (top < 0) top = y + 14;
  tip.style.left = left + 'px'; tip.style.top = top + 'px';
}
function hideTip(host) { const t = $('.tip', host); if (t) t.classList.remove('on'); }

/* خط: series=[{name,color,values}], labels=[] */
function cw(host) { const w = host.clientWidth || (host.closest('.card') || {}).clientWidth || 760; return Math.max(300, Math.min(900, w)); }
function lineChart(host, o) {
  const W = cw(host), sm = W < 520, H = o.h || (sm ? 240 : 300), m = { t: 16, r: sm ? 64 : 92, b: 34, l: sm ? 44 : 58 };
  const iw = W - m.l - m.r, ih = H - m.t - m.b;
  const all = o.series.flatMap(s => s.values);
  let mn = Math.min(0, ...all), mx = Math.max(...all);
  const ticks = niceTicks(mn, mx, 4); mn = ticks[0]; mx = ticks[ticks.length - 1];
  const n = o.labels.length;
  const X = i => m.l + (n === 1 ? iw / 2 : i * iw / (n - 1));
  const Yv = v => m.t + ih - (v - mn) / (mx - mn) * ih;
  let s = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(o.aria || '')}" direction="ltr">`;
  s += `<g class="grid">${ticks.map(t => `<line x1="${m.l}" x2="${m.l + iw}" y1="${Yv(t)}" y2="${Yv(t)}"/>`).join('')}</g>`;
  s += ticks.map(t => `<text x="${m.l - 8}" y="${Yv(t) + 4}" text-anchor="end">${(o.yFmt || kfmt)(t)}</text>`).join('');
  if (mn < 0) s += `<line x1="${m.l}" x2="${m.l + iw}" y1="${Yv(0)}" y2="${Yv(0)}" stroke="#9fb3c4" stroke-width="1.2"/>`;
  const every = Math.ceil(n / (o.xTicks || (sm ? 5 : 8)));
  s += o.labels.map((l, i) => ((i % every === 0 && n - 1 - i >= every * .6) || i === n - 1) ? `<text x="${X(i)}" y="${H - 10}" text-anchor="middle">${esc(l)}</text>` : '').join('');
  o.series.forEach((se, k) => {
    const d = se.values.map((v, i) => (i ? 'L' : 'M') + X(i).toFixed(1) + ' ' + Yv(v).toFixed(1)).join(' ');
    if (se.area) {
      s += `<path d="${d} L ${X(n - 1)} ${Yv(Math.max(0, mn))} L ${X(0)} ${Yv(Math.max(0, mn))} Z" fill="${se.color}" opacity=".10"/>`;
    }
    s += `<path class="ln" d="${d}" fill="none" stroke="${se.color}" stroke-width="2.25" stroke-linejoin="round" stroke-linecap="round" ${se.dash ? 'stroke-dasharray="5 5"' : ''}/>`;
    // تسمية مباشرة عند نهاية الخط
    const lv = se.values[n - 1];
    s += `<circle cx="${X(n - 1)}" cy="${Yv(lv)}" r="4" fill="${se.color}" stroke="#fff" stroke-width="2"/>`;
    s += `<text class="lbl el" data-k="${k}" x="${X(n - 1) + 9}" y="${Yv(lv) + 4}" text-anchor="start">${esc(se.short || se.name)}</text>`;
  });
  if (o.mark) { const i = o.mark.i; s += `<line x1="${X(i)}" x2="${X(i)}" y1="${m.t}" y2="${m.t + ih}" stroke="${C.good}" stroke-width="1.5" stroke-dasharray="4 4"/><text x="${X(i)}" y="${m.t - 4}" text-anchor="middle" class="lbl" style="fill:#0a6b1a">${esc(o.mark.t)}</text>`; }
  if (o.xTitle !== false) s += `<text x="${m.l + iw}" y="${H - 10}" text-anchor="start" dx="10" style="font-size:11px">الشهر</text>`;
  s += `<line class="xh" x1="0" x2="0" y1="${m.t}" y2="${m.t + ih}" stroke="#36506a" stroke-width="1" opacity="0"/>`;
  s += o.series.map((se, k) => `<circle class="hd" data-k="${k}" r="5" fill="${se.color}" stroke="#fff" stroke-width="2" opacity="0"/>`).join('');
  s += `<rect class="ov" x="${m.l}" y="${m.t}" width="${iw}" height="${ih}" fill="transparent"/></svg>`;
  host.innerHTML = s;
  // منع تداخل التسميات المباشرة
  const els = $$('.el', host).map(e => ({ e, y: +e.getAttribute('y') })).sort((a, b) => a.y - b.y);
  for (let i = 1; i < els.length; i++) if (els[i].y - els[i - 1].y < 15) { els[i].y = els[i - 1].y + 15; els[i].e.setAttribute('y', els[i].y); }
  const svg = $('svg', host), ov = $('.ov', host), xh = $('.xh', host), tip = tipEl(host);
  const move = ev => {
    const r = svg.getBoundingClientRect(); const sx = (ev.clientX - r.left) * W / r.width;
    const i = Math.max(0, Math.min(n - 1, Math.round((sx - m.l) / (iw / Math.max(1, n - 1)))));
    xh.setAttribute('x1', X(i)); xh.setAttribute('x2', X(i)); xh.setAttribute('opacity', .5);
    $$('.hd', host).forEach(c => { const se = o.series[+c.dataset.k]; c.setAttribute('cx', X(i)); c.setAttribute('cy', Yv(se.values[i])); c.setAttribute('opacity', 1); });
    tip.innerHTML = `<b>${esc(o.tipTitle ? o.tipTitle(i) : o.labels[i])}</b>` + o.series.map(se => `<div class="r"><span><i style="background:${se.color}"></i>${esc(se.name)}</span><span class="num">${(o.vFmt || SARs)(se.values[i])}</span></div>`).join('');
    placeTip(host, tip, X(i) * r.width / W, Yv(Math.max(...o.series.map(se => se.values[i]))) * r.height / H);
  };
  ov.addEventListener('pointermove', move); ov.addEventListener('pointerdown', move);
  ov.addEventListener('pointerleave', () => { xh.setAttribute('opacity', 0); $$('.hd', host).forEach(c => c.setAttribute('opacity', 0)); hideTip(host); });
  drawIn(host);
}

/* أعمدة رأسية: items=[{label, value, hl}] */
function colChart(host, o) {
  const W = cw(host), sm = W < 520, H = o.h || (sm ? 230 : 280), m = { t: 26, r: 10, b: 34, l: sm ? 40 : 54 };
  const iw = W - m.l - m.r, ih = H - m.t - m.b;
  const vals = o.items.map(d => d.value);
  let mn = Math.min(0, ...vals), mx = Math.max(...vals);
  const ticks = niceTicks(mn, mx, 4); mn = ticks[0]; mx = ticks[ticks.length - 1];
  const Yv = v => m.t + ih - (v - mn) / (mx - mn) * ih;
  const bw = iw / o.items.length, gap = Math.min(28, bw * .34);
  let s = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(o.aria || '')}" direction="ltr"><g class="grid">${ticks.map(t => `<line x1="${m.l}" x2="${m.l + iw}" y1="${Yv(t)}" y2="${Yv(t)}"/>`).join('')}</g>`;
  s += ticks.map(t => `<text x="${m.l - 8}" y="${Yv(t) + 4}" text-anchor="end">${(o.yFmt || kfmt)(t)}</text>`).join('');
  o.items.forEach((d, i) => {
    const x = m.l + i * bw + gap / 2, w = bw - gap, y0 = Yv(0), y1 = Yv(d.value);
    const top = Math.min(y0, y1), h = Math.max(1, Math.abs(y1 - y0)), col = d.color || (d.value < 0 ? C.neg : (d.hl === false ? C.mute : C.s1));
    const r = Math.min(4, w / 2, h);
    // طرف مدوّر 4px من جهة القيمة، والطرف الثاني مستقيم على خط الأساس
    const path = d.value >= 0
      ? `M${x} ${y0} V${top + r} Q${x} ${top} ${x + r} ${top} H${x + w - r} Q${x + w} ${top} ${x + w} ${top + r} V${y0} Z`
      : `M${x} ${y0} V${top + h - r} Q${x} ${top + h} ${x + r} ${top + h} H${x + w - r} Q${x + w} ${top + h} ${x + w} ${top + h - r} V${y0} Z`;
    s += `<path class="bar" data-i="${i}" d="${path}" fill="${col}"/>`;
    s += `<text class="lbl" x="${x + w / 2}" y="${d.value >= 0 ? top - 7 : top + h + 15}" text-anchor="middle">${esc((o.vLbl || kfmt)(d.value))}</text>`;
    s += `<text x="${x + w / 2}" y="${H - 10}" text-anchor="middle">${esc(d.label)}</text>`;
    s += `<rect class="hit" data-i="${i}" x="${m.l + i * bw}" y="${m.t}" width="${bw}" height="${ih}" fill="transparent"/>`;
  });
  if (mn < 0) s += `<line x1="${m.l}" x2="${m.l + iw}" y1="${Yv(0)}" y2="${Yv(0)}" stroke="#9fb3c4" stroke-width="1.2"/>`;
  host.innerHTML = s + '</svg>';
  const svg = $('svg', host), tip = tipEl(host);
  $$('.hit', host).forEach(h => {
    const show = ev => {
      const d = o.items[+h.dataset.i], r = svg.getBoundingClientRect();
      tip.innerHTML = `<b>${esc(d.label)}</b><div class="r"><span>${esc(o.name || 'القيمة')}</span><span class="num">${(o.vFmt || SARs)(d.value)}</span></div>${d.sub ? `<div class="small" style="color:#bfe3f7">${esc(d.sub)}</div>` : ''}`;
      placeTip(host, tip, ev.clientX - r.left, ev.clientY - r.top);
      $$('.bar', host).forEach(b => b.style.opacity = b.dataset.i === h.dataset.i ? 1 : .55);
    };
    h.addEventListener('pointermove', show); h.addEventListener('pointerdown', show);
    h.addEventListener('pointerleave', () => { hideTip(host); $$('.bar', host).forEach(b => b.style.opacity = 1); });
  });
  growIn(host);
}

/* أشرطة أفقية HTML (تمشي مع RTL): items=[{name, value | low+high, us, note}] */
function hbar(host, o) {
  const max = o.max || Math.max(...o.items.map(d => d.high != null ? d.high : d.value)) * 1.04 || 1;
  host.innerHTML = `<div class="hb" style="display:grid; gap:12px">${o.items.map((d, i) => {
    const lo = d.low != null ? d.low : 0, hi = d.high != null ? d.high : d.value;
    const s = lo / max * 100, w = Math.max(.8, (hi - lo) / max * 100);
    const col = d.us ? C.s1 : (o.color || '#8fa3b5');
    const val = d.low != null && d.low !== d.high ? `${(o.f || n0)(d.low)}–${(o.f || n0)(d.high)}` : (o.f || n0)(hi);
    return `<div class="hb-r" data-i="${i}" style="display:grid; grid-template-columns:minmax(118px,34%) 1fr; gap:12px; align-items:center">
      <div style="line-height:1.35"><div style="font-size:14px; font-weight:${d.us ? 700 : 600}; color:${d.us ? 'var(--sky-800)' : 'var(--ink-2)'}">${esc(d.name)}</div>
        <div style="font-size:13px; font-weight:700; color:var(--ink)"><span class="num">${val}</span>${o.unit ? ' ' + o.unit : ''}</div></div>
      <div style="position:relative; height:26px; background:#f3f7fa; border-radius:8px">
        <div class="hb-bar" style="position:absolute; top:6px; bottom:6px; right:${s}%; width:${w}%; background:${col}; border-radius:4px; transform-origin:right center"></div>
      </div></div>`;
  }).join('')}</div>`;
  const tip = tipEl(host);
  $$('.hb-r', host).forEach(r => {
    const show = ev => {
      const d = o.items[+r.dataset.i], b = host.getBoundingClientRect();
      tip.innerHTML = `<b>${esc(d.name)}</b><div class="r"><span>${esc(o.name || 'القيمة')}</span><span class="num">${d.low != null && d.low !== d.high ? (o.f || n0)(d.low) + '–' + (o.f || n0)(d.high) : (o.f || n0)(d.high != null ? d.high : d.value)}${o.unit ? ' ' + o.unit : ''}</span></div>${d.note ? `<div class="small" style="color:#bfe3f7; max-width:260px">${esc(d.note)}</div>` : ''}`;
      placeTip(host, tip, ev.clientX - b.left, ev.clientY - b.top);
    };
    r.addEventListener('pointermove', show); r.addEventListener('pointerdown', show); r.addEventListener('pointerleave', () => hideTip(host));
  });
  if (!REDUCED && window.gsap) gsap.from($$('.hb-bar', host), { scaleX: 0, duration: .7, ease: 'power3.out', stagger: .05 });
}

/* تورنادو (حساسية): items=[{name, lo, hi}] بالنسبة لربح الأساس */
function tornado(host, o) {
  const max = Math.max(...o.items.flatMap(d => [Math.abs(d.lo), Math.abs(d.hi)])) * 1.15 || 1;
  host.innerHTML = `<div class="legend"><span><i style="background:${C.s1}"></i>يزيد الربح</span><span><i style="background:${C.neg}"></i>ينقص الربح</span></div>
  <div style="display:grid; gap:10px; margin-top:6px">${o.items.map((d, i) => {
    const neg = Math.min(d.lo, d.hi), pos = Math.max(d.lo, d.hi);
    return `<div class="tr-r" data-i="${i}" style="display:grid; grid-template-columns:minmax(120px,30%) 1fr; gap:12px; align-items:center">
      <div style="font-size:14px; font-weight:600; color:var(--ink-2); line-height:1.35">${esc(d.name)}<div class="small muted">${esc(d.range)}</div></div>
      <div style="position:relative; height:34px; direction:ltr">
        <div style="position:absolute; left:50%; top:0; bottom:0; width:1.5px; background:#9fb3c4"></div>
        ${neg < 0 ? `<div class="tb" style="position:absolute; top:8px; bottom:8px; right:50%; width:${-neg / max * 50}%; background:${C.neg}; border-radius:4px 0 0 4px; transform-origin:right center"></div><span class="num" style="position:absolute; top:50%; transform:translateY(-50%); right:calc(50% + ${-neg / max * 50}% + 6px); font-size:12.5px; font-weight:700">${kfmt(neg)}</span>` : ''}
        ${pos > 0 ? `<div class="tb" style="position:absolute; top:8px; bottom:8px; left:50%; width:${pos / max * 50}%; background:${C.s1}; border-radius:0 4px 4px 0; transform-origin:left center"></div><span class="num" style="position:absolute; top:50%; transform:translateY(-50%); left:calc(50% + ${pos / max * 50}% + 6px); font-size:12.5px; font-weight:700">+${kfmt(pos)}</span>` : ''}
      </div></div>`;
  }).join('')}</div>`;
  const tip = tipEl(host);
  $$('.tr-r', host).forEach(r => {
    const show = ev => {
      const d = o.items[+r.dataset.i], b = host.getBoundingClientRect();
      tip.innerHTML = `<b>${esc(d.name)}</b><div>${esc(d.range)}</div><div class="r"><span>أسوأ</span><span class="num">${SARs(Math.min(d.lo, d.hi))}</span></div><div class="r"><span>أفضل</span><span class="num">+${SARs(Math.max(d.lo, d.hi))}</span></div>`;
      placeTip(host, tip, ev.clientX - b.left, ev.clientY - b.top);
    };
    r.addEventListener('pointermove', show); r.addEventListener('pointerdown', show); r.addEventListener('pointerleave', () => hideTip(host));
  });
  if (!REDUCED && window.gsap) gsap.from($$('.tb', host), { scaleX: 0, duration: .6, ease: 'power3.out', stagger: .04 });
}

/* نقاط التموضع */
function scatter(host, o) {
  const W = cw(host), sm = W < 520, H = sm ? 300 : 360, m = { t: 20, r: sm ? 70 : 24, b: 46, l: sm ? 40 : 56 };
  const iw = W - m.l - m.r, ih = H - m.t - m.b;
  const X = v => m.l + v / o.xMax * iw, Yv = v => m.t + ih - v / 10 * ih;
  let s = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(o.aria)}" direction="ltr">`;
  // مربع «الأفضل»: سعر أقل وملاءمة أعلى
  s += `<rect x="${m.l}" y="${m.t}" width="${iw / 2}" height="${ih / 2}" fill="#f0f9ff"/><text x="${m.l + iw / 2 - 8}" y="${m.t + 18}" class="lbl" style="fill:var(--sky-700)" direction="rtl" text-anchor="start">أرخص وأنسب للفود ترك</text>`;
  s += `<g class="grid">${[0, 2, 4, 6, 8, 10].map(t => `<line x1="${m.l}" x2="${m.l + iw}" y1="${Yv(t)}" y2="${Yv(t)}"/>`).join('')}</g>`;
  s += [0, 2, 4, 6, 8, 10].map(t => `<text x="${m.l - 8}" y="${Yv(t) + 4}" text-anchor="end">${t}</text>`).join('');
  s += [0, 100, 200, 300, 400].map(t => `<text x="${X(t)}" y="${H - 22}" text-anchor="middle">${t}</text>`).join('');
  s += `<text x="${m.l + iw / 2}" y="${H - 4}" text-anchor="middle">التكلفة الشهرية التقريبية (ر.س)</text>`;
  s += `<text transform="translate(14 ${m.t + ih / 2}) rotate(-90)" text-anchor="middle">الملاءمة للفود ترك (من 10)</text>`;
  o.items.forEach((d, i) => {
    const cx = X(d.x), cy = Yv(d.y);
    s += `<circle class="pt" data-i="${i}" cx="${cx}" cy="${cy}" r="${d.us ? 10 : 7}" fill="${d.us ? C.s1 : '#8fa3b5'}" stroke="#fff" stroke-width="2"/>`;
    s += `<text class="lbl" x="${cx + (d.us ? 15 : 11)}" y="${cy + 4}" text-anchor="start" style="${d.us ? 'fill:var(--sky-800)' : ''}">${esc(d.n)}</text>`;
    s += `<circle class="phit" data-i="${i}" cx="${cx}" cy="${cy}" r="18" fill="transparent"/>`;
  });
  host.innerHTML = s + '</svg>';
  const svg = $('svg', host), tip = tipEl(host);
  $$('.phit', host).forEach(h => {
    const show = () => { const d = o.items[+h.dataset.i], r = svg.getBoundingClientRect(); tip.innerHTML = `<b>${esc(d.n)}</b><div class="r"><span>تكلفة شهرية</span><span class="num">~${d.x} ر.س</span></div><div class="r"><span>الملاءمة</span><span class="num">${d.y}/10</span></div>`; placeTip(host, tip, X(d.x) * r.width / W, Yv(d.y) * r.height / H); };
    h.addEventListener('pointerenter', show); h.addEventListener('pointerdown', show); h.addEventListener('pointerleave', () => hideTip(host));
  });
}

function drawIn(host) {
  if (REDUCED || !window.gsap) return;
  $$('.ln', host).forEach(p => { const L = p.getTotalLength(); p.style.strokeDasharray = p.getAttribute('stroke-dasharray') ? '' : L; if (!p.getAttribute('stroke-dasharray')) gsap.fromTo(p, { strokeDashoffset: L }, { strokeDashoffset: 0, duration: 1, ease: 'power2.out' }); });
}
function growIn(host) {
  if (REDUCED || !window.gsap) return;
  gsap.from($$('.bar', host), { scaleY: 0, transformOrigin: '50% 100%', transformBox: 'fill-box', duration: .6, ease: 'power3.out', stagger: .05 });
}

/* بطاقة رسم مع زر «جدول» */
function chartCard(id, title, sub, legend, table) {
  return `<div class="card chart-card reveal">
    <div class="ch-h"><div><h3>${title}</h3>${sub ? `<p>${sub}</p>` : ''}</div>${table ? `<button class="tblbtn" data-tbl="${id}" aria-expanded="false">عرض كجدول</button>` : ''}</div>
    ${legend || ''}<div class="chart" id="${id}"></div>${table ? `<div class="ch-table tbl-wrap" id="${id}-t"></div>` : ''}</div>`;
}
function legendHTML(items) { return `<div class="legend">${items.map(([c, t, dash]) => `<span><i style="background:${dash ? `repeating-linear-gradient(90deg, ${c} 0 5px, transparent 5px 9px)` : c}"></i>${t}</span>`).join('')}</div>`; }
function tableHTML(head, rows) { return `<table><thead><tr>${head.map(h => `<th>${h}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr>${r.map(c => `<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table>`; }
function setTable(id, head, rows) { const t = $('#' + id + '-t'); if (t) t.innerHTML = tableHTML(head, rows); }

/* =====================================================================
   النماذج المالية
   ===================================================================== */
const TRUCK0 = { cars: 120, ticket: 9, cogs: 28, pack: 5, wages: 7000, rent: 3000, fuel: 1200, maint: 800, other: 1000, capex: 82500, growth: 0.5, vatIncl: false };
const T = Object.assign({}, TRUCK0);
const RAMP = [0.6, 0.75, 0.9];
const CARD_FEE = 0.006; // ~1.5٪ رسوم شبكة على ~40٪ من المبيعات

function truckModel(p, months) {
  months = months || 24;
  const net = p.vatIncl ? 1 / 1.15 : 1;
  const varPct = p.cogs / 100 + p.pack / 100 + CARD_FEE;
  const fixed = p.wages + p.rent + p.fuel + p.maint + p.other;
  const out = { rev: [], cost: [], profit: [], cum: [], cars: [] };
  let cum = -p.capex, payback = null;
  for (let mI = 0; mI < months; mI++) {
    const ramp = mI < RAMP.length ? RAMP[mI] : Math.pow(1 + p.growth / 100, mI - RAMP.length + 1);
    const cars = p.cars * ramp;
    const rev = cars * p.ticket * 30 * net;
    const cost = rev * varPct + fixed;
    const pr = rev - cost; cum += pr;
    out.rev.push(rev); out.cost.push(cost); out.profit.push(pr); out.cum.push(cum); out.cars.push(cars);
    if (payback === null && cum >= 0) payback = mI + 1;
  }
  const steadyRev = p.cars * p.ticket * 30 * net;
  const steadyProfit = steadyRev * (1 - varPct) - fixed;
  const be = fixed / ((1 - varPct) * p.ticket * 30 * net);
  const yr1 = out.rev.slice(0, 12).reduce((a, b) => a + b, 0);
  const grossYr = p.cars * p.ticket * 365;
  return Object.assign(out, { varPct, fixed, steadyRev, steadyProfit, be, payback, yr1, grossYr, margin: steadyProfit / steadyRev });
}

const SAAS0 = { price: 99, n0: 3, g: 12, churn: 3, cac: 250, fixed: 1500, varc: 8, dev: 20000, tam: 3000 };
const SA = Object.assign({}, SAAS0);
function saasModel(p, months) {
  months = months || 24;
  const o = { subs: [], mrr: [], cost: [], profit: [], cum: [] };
  let subs = 0, cum = -p.dev, be = null, payback = null;
  for (let i = 0; i < months; i++) {
    const add = p.n0 * Math.pow(1 + p.g / 100, i);
    subs = subs * (1 - p.churn / 100) + add;
    const mrr = subs * p.price;
    const cost = p.fixed + subs * p.varc + add * p.cac;
    const pr = mrr - cost; cum += pr;
    o.subs.push(subs); o.mrr.push(mrr); o.cost.push(cost); o.profit.push(pr); o.cum.push(cum);
    if (be === null && pr >= 0) be = i + 1;
    if (payback === null && cum >= 0) payback = i + 1;
  }
  return Object.assign(o, { be, payback, minCash: Math.min(-p.dev, ...o.cum) });
}

/* =====================================================================
   التابات والمحتوى
   ===================================================================== */
const TABS = [
  { id: 'summary', t: 'الملخص والقرار', i: 'home' },
  { id: 'plan', t: 'الخطة', i: 'map' },
  { id: 'system', t: 'النظام ومميزاته', i: 'cpu' },
  { id: 'rivals', t: 'المنافسين', i: 'swords' },
  { id: 'prices', t: 'مقارنة الأسعار', i: 'tag' },
  { id: 'market', t: 'دراسة السوق', i: 'globe' },
  { id: 'feas', t: 'دراسة الجدوى', i: 'calc' },
  { id: 'risk', t: 'المخاطر والتوصيات', i: 'flag' },
  { id: 'src', t: 'المصادر', i: 'book' }
];

const M = (k, t, s) => `<div class="sec-h reveal"><div><span class="eyebrow">${k}</span><h2>${t}</h2>${s ? `<p>${s}</p>` : ''}</div></div>`;
const kpi = (k, v, d, hl, id) => `<div class="card kpi ${hl ? 'hl' : ''} reveal"><div class="k">${k}</div><div class="v" ${id ? `id="${id}"` : ''}>${v}</div>${d ? `<div class="d">${d}</div>` : ''}</div>`;

function panelSummary() {
  const b = truckModel(TRUCK0);
  const avgComp = TCO.filter(d => !d.us).reduce((a, d) => a + (d.low + d.high) / 2, 0) / TCO.filter(d => !d.us).length;
  return `
  ${M('الخلاصة', 'القرار في دقيقة', 'أهم الأرقام اللي تحتاجها عشان تقرر. كل رقم هنا جاي من الحاسبات في «دراسة الجدوى» على السيناريو الأساسي.')}
  <div class="card verdict reveal">
    <div class="badge">${ic('target')}</div>
    <div><h3>التوصية: نشغّل العربة بنظامنا الحين، ونجهّز الفوترة الإلكترونية قبل ما توصل المبيعات حد الضريبة</h3>
      <p class="muted" style="margin:4px 0 0">المشروع مربح في السيناريو الأساسي ويرجّع رأس المال في حوالي <b class="num">${b.payback || '—'}</b> شهر، والنظام يوفّر تكاليف الاشتراكات بالكامل. أكبر خطر مو المنافسة، أكبر خطر هو <b>الالتزام الضريبي</b> لأن المبيعات المتوقعة تتجاوز حد التسجيل الإلزامي (375 ألف ر.س سنوياً).</p>
      <ol class="steps">
        <li>شغّل العربة الأولى بالنظام الحالي وغيّر رموز الدخول.</li>
        <li>قِس أول 30 يوم: عدد السيارات اليومي ومتوسط الفاتورة (هذي أهم رقمين في كل الدراسة).</li>
        <li>جرّب رفع السعر ريال واحد على منتج أو منتجين — أسعارنا أقل من السوق بـ40–60٪.</li>
        <li>نضيف للنظام فاتورة مبسّطة برمز QR متوافقة مع هيئة الزكاة قبل الشهر الرابع.</li>
        <li>بعد ما تثبت الأرقام: العربة الثانية، وبعدها تجربة بيع النظام لخمس عربات.</li>
      </ol></div>
  </div>
  <div class="grid g4" style="margin-top:16px">
    ${kpi('صافي الربح الشهري المتوقع', SAR(b.steadyProfit), `هامش ${pct(b.margin)} بعد التشغيل الكامل`, true)}
    ${kpi('نقطة التعادل', `${N(Math.ceil(b.be))} <small>سيارة/يوم</small>`, `من أصل ${N(TRUCK0.cars)} متوقعة — هامش أمان ${pct(1 - b.be / TRUCK0.cars)}`)}
    ${kpi('استرداد رأس المال', `${N(b.payback || 0)} <small>شهر</small>`, `رأس مال مبدئي ${SAR(TRUCK0.capex)}`)}
    ${kpi('توفير النظام خلال 3 سنوات', SAR(avgComp), 'مقارنة بمتوسط تكلفة المنافسين')}
  </div>
  <div class="grid g2" style="margin-top:16px">
    <div class="card reveal"><div class="feat"><div class="fi">${ic('trend')}</div><div><h3>السوق ينمو بسرعة</h3><p>سوق خدمات الطعام في السعودية حوالي <b class="num">30</b> مليار دولار في 2025، ويوصل <b class="num">48</b> مليار في 2031 بنمو سنوي <b class="num">8.1%</b>.</p></div></div></div>
    <div class="card reveal"><div class="feat"><div class="fi">${ic('tag')}</div><div><h3>أسعارنا أقل من السوق</h3><p>كوب الكرك في الرياض بين <b class="num">7–10</b> ر.س وأسعارنا بين <b class="num">3–5</b>. هذي ميزة جذب قوية، وفيها مجال نرفع السعر شوي بدون ما نخسر الميزة.</p></div></div></div>
    <div class="card reveal"><div class="feat"><div class="fi">${ic('cpu')}</div><div><h3>نظامنا مصمّم للفود ترك</h3><p>الوحيد في المقارنة اللي مبني على طلب السيارة واللوحة ويتذكّر العميل، وبدون أي اشتراك أو أجهزة خاصة.</p></div></div></div>
    <div class="card reveal"><div class="feat"><div class="fi" style="color:#a12020; background:#fdf2f2; border-color:#fbe0e0">${ic('shield')}</div><div><h3>الفجوة الأهم: الفوترة الإلكترونية</h3><p>المنافسين كلهم تقريباً متوافقين مع «فاتورة». لو تجاوزت مبيعاتنا 375 ألف سنوياً نحتاج تسجيل ضريبة وفواتير متوافقة. هذي أول تطوير لازم يصير.</p></div></div></div>
  </div>`;
}

function panelPlan() {
  const phases = [
    { t: 'التشغيل والتجهيز', w: 'الشهر 1', items: ['نشر النظام على Apps Script وGitHub Pages', 'تغيير رموز الدخول وإدخال المنتجات بالتكلفة الحقيقية', 'تدريب المندوب والمطبخ (ساعة وحدة تكفي)', 'إضافة حسابات التحويل والمصاريف الثابتة'], k: ['النظام شغّال على كل الأجهزة', 'أول وردية مقفّلة بدون فروقات'] },
    { t: 'تثبيت التشغيل والقياس', w: 'الشهر 1–3', items: ['متابعة عدد السيارات اليومي ومتوسط الفاتورة من اللوحة', 'قياس وقت التجهيز (الهدف أقل من 4 دقائق)', 'اختبار سعر +1 ريال على منتجين ومقارنة المبيعات', 'تفعيل ولاء العملاء: النظام يتعرّف على اللوحة ويعرض طلبه السابق'], k: ['120 سيارة/يوم', 'متوسط فاتورة 9 ر.س أو أكثر'] },
    { t: 'الالتزام الضريبي', w: 'الشهر 2–4', items: ['متابعة المبيعات مقابل حد 375 ألف ر.س (التسجيل الإلزامي)', 'إضافة فاتورة ضريبية مبسّطة برمز QR للنظام (المرحلة الأولى)', 'تجهيز الربط مع منصة «فاتورة» للمرحلة الثانية أو عبر مزوّد معتمد', 'قرار: الأسعار شاملة الضريبة أو نرفعها'], k: ['تسجيل ضريبي قبل تجاوز الحد', 'فواتير متوافقة'] },
    { t: 'التوسع للعربة الثانية', w: 'الشهر 4–6', items: ['فتح فرع جديد من النظام بحسابات منفصلة', 'تحديد الموظفين لكل عربة من «الموظفين»', 'مقارنة أداء العربتين من اللوحة', 'اختيار الموقع حسب بيانات الساعات الأكثر زحمة'], k: ['العربة الثانية تتعادل خلال 3 أشهر'] },
    { t: 'النظام كمنتج (اختياري)', w: 'الشهر 6–12', items: ['تجربة مجانية لشهرين مع خمس عربات', 'قياس الرضا ومعدل الاستمرار', 'تسعير مبدئي 99 ر.س/شهر للعربة', 'قرار استمرار أو إيقاف حسب مؤشرات واضحة'], k: ['4 من 5 عربات تكمل وتدفع', 'تكلفة اكتساب العميل أقل من 3 أشهر اشتراك'] }
  ];
  const bars = [
    ['التشغيل والتجهيز', 0, 1, 'c1'], ['تثبيت التشغيل والقياس', 0, 3, 'c1'], ['الالتزام الضريبي', 1, 4, 'c3'], ['التوسع للعربة الثانية', 3, 6, 'c2'], ['النظام كمنتج', 5, 12, 'c2']
  ];
  return `
  ${M('الخطة', 'وش بنسوي خلال 12 شهر', 'خمس مراحل واضحة، كل مرحلة لها مؤشر نجاح نقيسه قبل ما ننتقل للي بعدها.')}
  <div class="card reveal">
    <h3 style="margin-bottom:12px">الجدول الزمني</h3>
    <div class="gantt">
      <div class="ghead-l"></div><div class="gh">${Array.from({ length: 12 }, (_, i) => `<span>ش${i + 1}</span>`).join('')}</div>
      ${bars.map(([t, s, e, c]) => `<div class="gl">${t}</div><div class="gb"><div class="bar ${c}" style="inset-inline-start:${s / 12 * 100}%; width:${(e - s) / 12 * 100}%">${e - s >= 2 ? t : ''}</div></div>`).join('')}
    </div>
  </div>
  <div class="grid g2" style="margin-top:16px">
    ${phases.map((p, i) => `<div class="card reveal"><div class="phase"><div class="no">${i + 1}</div><div>
      <h3>${p.t} <span class="st info" style="margin-inline-start:6px">${p.w}</span></h3>
      <ul>${p.items.map(x => `<li>${x}</li>`).join('')}</ul>
      <div class="kp">${p.k.map(x => st('good', x)).join('')}</div></div></div></div>`).join('')}
  </div>`;
}

function panelSystem() {
  const feats = [
    ['car', 'طلب السيارة في ثواني', 'نوع السيارة واللوحة والجوال كلها اختيارية عشان السرعة. المندوب يضغط المنتجات ويرسل للمطبخ.'],
    ['users', 'يتذكّر العميل', 'كل سيارة تنحفظ كعميل. لما ترجع يطلع عدد طلباتها والمبلغ اللي دفعته وآخر طلب لها.'],
    ['bell', 'مطبخ ومندوب لحظي', 'الطلب يوصل للمطبخ بتنبيه صوتي، ولما يجهز يوصل للمندوب. وعنوان التاب يبيّن العدد.'],
    ['wallet', 'محاسبة كاملة', 'كاش وشبكة وتحويل (على حساب يحدده الأدمن)، تقفيل الوردية وعدّ الكاش، المصاريف والتكلفة والربح.'],
    ['chart', 'لوحة تقارير', 'الطلبات والإيرادات والتكلفة وصافي الربح، وأكثر المنتجات مبيعاً، والساعات الأكثر زحمة.'],
    ['truck', 'أكثر من عربة', 'كل عربة لها موظفين ومنتجات وحسابات منفصلة، والمدير العام يحدد كل موظف على أي عربة.'],
    ['key', 'دخول برمز سريع', 'كل موظف يدخل برمز 4–6 أرقام. والأدمن يقدر يشتغل كمندوب أو مطبخ بنفس حسابه.'],
    ['phone', 'أي جوال أو آيباد', 'يشتغل من المتصفح بدون تطبيق ولا أجهزة خاصة، ومضبوط للجوال والآيباد.']
  ];
  const usps = [
    ['الوحيد المبني على السيارة', 'كل المنافسين مصمّمين للمطاعم والكاشير. نظامنا مصمّم لطريقة شغل الفود ترك: مندوب عند السيارة ومطبخ داخل العربة.'],
    ['صفر اشتراك وصفر أجهزة', 'يشتغل على Google Sheets المجاني وجوالات الموظفين. المنافسين يبدأون من 149–423 ر.س شهرياً + أجهزة.'],
    ['ولاء بدون تطبيق', 'العميل ما يحتاج يسجّل ولا ينزّل تطبيق. اللوحة تكفي عشان نعرفه ونعطيه طلبه المعتاد.'],
    ['البيانات ملكك', 'كل شي في Google Sheet باسمك. تقدر تفتحه وتحلله وتصدّره في أي وقت بدون ما تطلب من أحد.']
  ];
  return `
  ${M('النظام', 'النظام ومميزاته', 'وش يسوي النظام، ووش اللي يميّزه، ووين الفجوات اللي لازم نسدّها.')}
  <div class="grid g4">${feats.map(([i, t, d]) => `<div class="card reveal"><div class="feat" style="flex-direction:column; gap:10px"><div class="fi">${ic(i)}</div><div><h3>${t}</h3><p>${d}</p></div></div></div>`).join('')}</div>
  ${M('نقاط البيع', 'ليش يختارونا؟ (Selling Points)', 'الأربع نقاط اللي نبيع فيها النظام، سواء لعربتنا أو لو قررنا نبيعه لعربات ثانية.')}
  <div class="grid g2">${usps.map(([t, d], i) => `<div class="card reveal"><div class="usp"><span class="eyebrow">${i + 1}</span><h3>${t}</h3><p class="muted" style="margin:0">${d}</p></div></div>`).join('')}</div>
  ${M('بصراحة', 'الفجوات اللي لازم نسدّها', 'عشان القرار يكون مبني على الصورة الكاملة، هذي الأشياء اللي المنافسين عندهم وإحنا لا.')}
  <div class="card reveal"><div class="tbl-wrap"><table>
    <thead><tr><th>الفجوة</th><th>الأثر</th><th>الأولوية</th><th>الحل المقترح</th></tr></thead><tbody>
    <tr><td class="b">الفوترة الإلكترونية (فاتورة)</td><td>إلزامية لو تجاوزت المبيعات 375 ألف/سنة وتم التسجيل في الضريبة</td><td>${st('crit', 'عاجلة')}</td><td>فاتورة مبسّطة برمز QR داخل النظام، وبعدها الربط مع منصة فاتورة أو مزوّد معتمد</td></tr>
    <tr><td class="b">طباعة الإيصالات</td><td>بعض العملاء يطلبون إيصال</td><td>${st('warn', 'متوسطة')}</td><td>إيصال رقمي برابط أو QR يرسله المندوب واتساب</td></tr>
    <tr><td class="b">العمل بدون نت</td><td>لو انقطع النت يتوقف تسجيل الطلبات</td><td>${st('warn', 'متوسطة')}</td><td>راوتر 5G احتياطي (~100 ر.س/شهر) وحفظ مؤقت للطلبات في الجهاز</td></tr>
    <tr><td class="b">حدود Google Apps Script</td><td>~30 تنفيذ متزامن للمستخدم الواحد</td><td>${st('info', 'منخفضة لعربة وحدة')}</td><td>كافي لعربتين أو ثلاث. لو بعناه لعشرات العربات: كل عميل على نسخة مستقلة</td></tr>
    <tr><td class="b">ربط تطبيقات التوصيل</td><td>العربة غالباً ما تعتمد على التوصيل</td><td>${st('info', 'منخفضة')}</td><td>نؤجّلها لين تطلبها البيانات</td></tr>
    </tbody></table></div></div>`;
}

function panelRivals() {
  return `
  ${M('المنافسين', 'تحليل المنافسين', 'منافسين على جهتين: عربتنا (على العميل في السيارة)، ونظامنا (لو بعناه لعربات ثانية).')}
  <div class="card reveal"><h3>1 · منافسين العربة في الرياض</h3><p class="muted small" style="margin-top:0">الأسعار من منصات التوصيل ومنيوهات منشورة، وتختلف حسب الموقع والحجم.</p>
  <div class="tbl-wrap"><table><thead><tr><th>المنافس</th><th>الأسعار</th><th>نقطة قوته</th><th>نقطة ضعفه</th><th>ميزتنا عليه</th></tr></thead><tbody>
  ${RIVALS.map(r => `<tr><td class="b">${r.n}</td><td><span class="num">${r.p}</span></td><td>${r.s}</td><td>${r.w}</td><td>${r.e}</td></tr>`).join('')}
  <tr class="us"><td class="b">شاي وشباتي (إحنا)</td><td>3–5 ر.س</td><td>أرخص سعر بجودة طازجة، وخدمة للسيارة، ونظام يتذكّر العميل</td><td>براند جديد، وموقع واحد</td><td>—</td></tr>
  </tbody></table></div></div>
  ${chartCard('ch-pos', '2 · تموضع أنظمة نقاط البيع', 'كل ما كانت النقطة أقرب لليسار وفوق كانت أرخص وأنسب للفود ترك. الملاءمة تقييمنا بناءً على جدول المميزات.', '', true)}
  <div class="card reveal" style="margin-top:16px"><h3>3 · مقارنة المميزات مع أنظمة نقاط البيع</h3>
  <div class="tbl-wrap"><table><thead><tr><th>الميزة</th>${FEATS[0].map((h, i) => `<th>${i === 0 ? `<span style="color:var(--sky-700)">${h}</span>` : h}</th>`).join('')}</tr></thead><tbody>
  ${FEATS.slice(1).map(r => `<tr><td class="b">${r[0]}</td>${r.slice(1).map(c => `<td>${c}</td>`).join('')}</tr>`).join('')}
  </tbody></table></div>
  <p class="note"><b>الخلاصة:</b> نتفوّق في كل شي يخص طريقة شغل الفود ترك والتكلفة، والمنافسين يتفوّقون في الفوترة الإلكترونية والطباعة والعمل بدون نت. أول فجوة لازم نسدّها هي الفوترة.</p></div>
  <div class="grid g3" style="margin-top:16px">
    <div class="card reveal"><h3>Foodics (فودكس)</h3><p class="muted small" style="margin:0">الأقوى في السوق للمطاعم. متكامل ومتوافق مع فاتورة، بس يحتاج iPad، وسعره من 228 لين 423 ر.س شهرياً حسب الباقة، ورسوم تركيب.</p></div>
    <div class="card reveal"><h3>Marn (مرن)</h3><p class="muted small" style="margin:0">سعوي ومنافس قوي للمطاعم الصغيرة. الأسعار مو منشورة رسمياً: من 149 ر.س (مصادر خارجية) لين 400–1,500 حسب دليل الشركة.</p></div>
    <div class="card reveal"><h3>Rewaa (رواء)</h3><p class="muted small" style="margin:0">قوي في المخزون والتجزئة أكثر من المطاعم. يبدأ من 275 ر.س شهرياً بدفع سنوي فقط، ومتوافق مع المرحلة الثانية.</p></div>
    <div class="card reveal"><h3>Loyverse</h3><p class="muted small" style="margin:0">مجاني للأساسيات والإضافات مدفوعة (إدارة الموظفين ~25$ شهرياً). ما لقينا تأكيد على توافقه مع فاتورة.</p></div>
    <div class="card reveal"><h3>Wameed (وميض)</h3><p class="muted small" style="margin:0">يقدّم نفسه كأرخص نظام، 200 ر.س شهرياً والأجهزة لحالها (حسب موقعه).</p></div>
    <div class="card reveal"><h3>Qoyod POS (قيود)</h3><p class="muted small" style="margin:0">إضافة على برنامج المحاسبة، 50 ر.س لكل مستخدم شهرياً فوق اشتراك المحاسبة.</p></div>
  </div>`;
}

function panelPrices() {
  return `
  ${M('الأسعار', 'مقارنة الأسعار', 'كم تكلّف كل خيار على عربة وحدة خلال 3 سنوات (جهازين و3 مستخدمين)، وكيف أسعار منتجاتنا مقارنة بالسوق.')}
  ${chartCard('ch-tco', 'تكلفة 3 سنوات لكل نظام', 'الشريط من أقل تقدير لأعلى تقدير حسب المصادر. مرّر على أي شريط للتفاصيل.', '', true)}
  <div class="grid g3" style="margin-top:16px" id="tco-kpis"></div>
  ${chartCard('ch-prices', 'أسعار الكوب في الرياض', 'أسعارنا الحالية مقارنة بباقي الخيارات في السوق (ر.س للكوب).', '', true)}
  <div class="card reveal" style="margin-top:16px"><div class="feat"><div class="fi">${ic('target')}</div><div><h3>وش يعني هذا للقرار؟</h3>
    <p>أسعارنا أقل من نص سعر السلاسل. رفع ريال واحد على متوسط الفاتورة (من 9 إلى 10) يزيد صافي الربح الشهري بحوالي <b id="price-uplift">—</b> في السيناريو الأساسي، ويظل سعرنا أرخص من كل المنافسين ما عدا المحطات.</p></div></div></div>`;
}

function panelMarket() {
  return `
  ${M('السوق', 'دراسة السوق', 'حجم السوق ونموه، الاتجاهات اللي تخدمنا، والأنظمة اللي لازم نلتزم فيها.')}
  <div class="grid g4">
    ${kpi('سوق خدمات الطعام 2025', `<span class="num">30.1</span> <small>مليار $</small>`, 'Mordor Intelligence')}
    ${kpi('المتوقع في 2031', `<span class="num">48.1</span> <small>مليار $</small>`, 'نمو سنوي 8.1٪', true)}
    ${kpi('الوجبات السريعة 2025', `<span class="num">10.4</span> <small>مليار $</small>`, 'توصل 15 مليار في 2031')}
    ${kpi('حد التسجيل الإلزامي في الضريبة', `<span class="num">375K</span> <small>ر.س/سنة</small>`, 'التسجيل الاختياري من 187.5K')}
  </div>
  <div style="margin-top:16px">${chartCard('ch-market', 'حجم سوق خدمات الطعام في السعودية', 'بالمليار دولار، 2025 فعلي تقديري و2026–2031 توقعات.', '', true)}</div>
  <div class="grid g2" style="margin-top:16px">
    <div class="card reveal"><h3>${ic('trend').replace('<svg', '<svg style="width:20px;display:inline;vertical-align:-4px;margin-inline-end:6px;color:var(--sky-600)"')}اتجاهات تخدمنا</h3><ul style="margin:6px 0 0; padding-inline-start:20px; color:var(--ink-2)">
      <li>ثقافة <b>الدرايف ثرو</b> منتشرة في الرياض، والناس متعودة تطلب من السيارة.</li>
      <li>الكرك صار <b>ترند</b> ومحلاته تكثر، يعني الطلب موجود.</li>
      <li>مناطق مخصصة للفود ترك في <b>المواسم والفعاليات</b> (موسم الرياض).</li>
      <li>السعودية تمثّل أكثر من نص إيرادات الشاي الجاهز في الشرق الأوسط (2025).</li></ul></div>
    <div class="card reveal"><h3>${ic('shield').replace('<svg', '<svg style="width:20px;display:inline;vertical-align:-4px;margin-inline-end:6px;color:#a12020"')}أنظمة لازم نلتزم فيها</h3><ul style="margin:6px 0 0; padding-inline-start:20px; color:var(--ink-2)">
      <li><b>رخصة بلدي</b> للعربة، والترخيص للمواطنين فقط (رخصة وحدة لكل شخص).</li>
      <li>اشتراطات 2025: <b>كاميرات مراقبة</b> و<b>منع التشغيل بعد 12 الليل</b>.</li>
      <li><b>ضريبة القيمة المضافة 15٪</b>: تسجيل إلزامي فوق 375 ألف ر.س سنوياً.</li>
      <li><b>الفوترة الإلكترونية</b>: الموجة 25 تشمل من مبيعاتهم فوق 187,500 ر.س، وآخر موعد لها 1 فبراير 2027.</li></ul></div>
  </div>
  <div class="card reveal" style="margin-top:16px"><div class="feat"><div class="fi">${ic('alert')}</div><div><h3>ملاحظة على حجم سوق الفود ترك</h3><p>التقديرات المنشورة لسوق الفود ترك في السعودية متضاربة جداً: من حوالي <b class="num">47</b> مليون دولار (2025) لين <b class="num">1.2</b> مليار دولار حسب الجهة. وما فيه رقم رسمي لعدد الرخص في الرياض. عشان كذا ما بنينا أي قرار على حجم سوق الفود ترك، وبنينا القرار على أرقام العربة نفسها اللي نقدر نقيسها.</p></div></div></div>`;
}

function panelFeas() {
  return `
  ${M('الجدوى', 'دراسة الجدوى', 'حاسبتين تفاعليتين: الأولى للعربة نفسها، والثانية لو قررنا نبيع النظام لعربات ثانية. غيّر الأرقام وكل شي يتحدّث على طول.')}
  <div class="seg subtabs reveal" role="tablist" id="fsub"><button class="on" data-f="truck">${'العربة (شاي وشباتي)'}</button><button data-f="saas">بيع النظام لعربات ثانية</button></div>
  <div id="f-truck">
    <div class="card reveal">
      <div class="row" style="display:flex; justify-content:space-between; align-items:center; gap:10px; flex-wrap:wrap; margin-bottom:12px">
        <h3 style="margin:0">الافتراضات</h3>
        <div class="seg" id="scen"><button data-s="0.67">متحفظ</button><button class="on" data-s="1">أساسي</button><button data-s="1.5">متفائل</button><button data-s="reset">إرجاع</button></div>
      </div>
      <div class="ctrls" id="tctrls"></div>
      <label style="display:flex; gap:8px; align-items:center; margin-top:12px; font-size:14px; font-weight:600; color:var(--ink-2)"><input type="checkbox" id="vatIncl"> الأسعار شاملة ضريبة 15٪ (بعد التسجيل الضريبي بدون رفع الأسعار)</label>
    </div>
    <div class="grid g4" style="margin-top:16px" id="tkpis"></div>
    <div id="vat-alert"></div>
    <div class="grid g2" style="margin-top:16px">
      ${chartCard('ch-t-month', 'الإيراد والتكاليف والربح شهرياً', 'أول 24 شهر، مع فترة البداية (60٪ ← 75٪ ← 90٪) ونمو بسيط بعدها.', legendHTML([[C.s1, 'الإيراد'], [C.s2, 'التكاليف'], [C.s3, 'صافي الربح']]), true)}
      ${chartCard('ch-t-cum', 'التدفق النقدي التراكمي', 'يبدأ بالسالب (رأس المال) والخط الأخضر يبيّن شهر الاسترداد.', '', true)}
    </div>
    <div class="grid g2" style="margin-top:16px">
      ${chartCard('ch-t-cost', 'تفصيل التكاليف الشهرية', 'بعد التشغيل الكامل. المواد الخام والرواتب أكبر بندين.', '', true)}
      ${chartCard('ch-t-scen', 'الربح الشهري حسب السيناريو', 'متحفظ = 67٪ من السيارات، متفائل = 150٪، مع ثبات باقي الافتراضات.', '', true)}
    </div>
    <div style="margin-top:16px">${chartCard('ch-t-tor', 'وش أكثر شي يأثر على الربح؟ (تحليل الحساسية)', 'تغيير كل عامل لحاله والباقي ثابت. الأطول هو اللي يستاهل تركيزك.', '', true)}</div>
  </div>
  <div id="f-saas" hidden>
    <div class="card reveal"><h3>الافتراضات</h3><p class="muted small" style="margin-top:0">نموذج اشتراك شهري لكل عربة. كل الأرقام افتراضات للتخطيط، وأهمها عدد العربات الجديدة شهرياً ومعدل الإلغاء.</p><div class="ctrls" id="sctrls"></div></div>
    <div class="grid g4" style="margin-top:16px" id="skpis"></div>
    <div class="grid g2" style="margin-top:16px">
      ${chartCard('ch-s-subs', 'عدد العربات المشتركة', 'أول 24 شهر بعد خصم الإلغاءات.', '', true)}
      ${chartCard('ch-s-mrr', 'الإيراد الشهري مقابل التكاليف', 'التكاليف تشمل الدعم وتكلفة اكتساب كل عربة جديدة.', legendHTML([[C.s1, 'الإيراد الشهري (MRR)'], [C.s2, 'التكاليف']]), true)}
    </div>
    <div class="grid g2" style="margin-top:16px">
      ${chartCard('ch-s-cum', 'التدفق النقدي التراكمي', 'يبدأ بتكلفة تطوير الفوترة الإلكترونية.', '', true)}
      <div class="card reveal"><h3>حجم الفرصة (افتراضي)</h3><p class="muted small" style="margin-top:0">ما فيه رقم رسمي لعدد العربات، فغيّر العدد المستهدف وشوف حجم السوق السنوي.</p>
        <div class="ctrl"><label>عدد العربات والأكشاك المستهدفة <output id="tam-o"></output></label><input type="range" id="tam" min="500" max="15000" step="500"></div>
        <div class="grid g2" style="margin-top:10px" id="tam-k"></div>
        <p class="note">نسبة الاستحواذ = عدد مشتركينا بعد 24 شهر ÷ العدد المستهدف.</p></div>
    </div>
  </div>`;
}

function panelRisk() {
  const risks = [
    ['تجاوز حد الضريبة بدون فواتير متوافقة', 'عالي', 'عالية', 'crit', 'فاتورة QR في النظام قبل الشهر 4، ومتابعة المبيعات شهرياً'],
    ['عدد السيارات أقل من المتوقع', 'عالي', 'متوسطة', 'warn', 'نقطة التعادل ~' + Math.ceil(truckModel(TRUCK0).be) + ' سيارة/يوم؛ تجربة مواقع مختلفة في أول شهرين'],
    ['ارتفاع تكلفة المواد الخام', 'متوسط', 'متوسطة', 'warn', 'تحديث التكلفة في النظام ومراجعة الهامش أسبوعياً'],
    ['اشتراطات البلدية (الكاميرات، منع التشغيل بعد 12)', 'متوسط', 'مؤكدة', 'warn', 'تركيب الكاميرات من البداية، والتخطيط لذروة المساء قبل 12'],
    ['انقطاع النت', 'متوسط', 'منخفضة', 'info', 'راوتر 5G احتياطي، وتسجيل يدوي مؤقت'],
    ['منافس يقلّد السعر', 'منخفض', 'متوسطة', 'info', 'الولاء باللوحة والسرعة والجودة، مو السعر بس']
  ];
  const options = [
    ['نشغّل بنظامنا + نضيف الفوترة', 9, 9, 7, 9, true],
    ['نشترك في Foodics أو Marn', 4, 7, 9, 5],
    ['نشتغل بدون نظام (دفتر وكاش)', 9, 2, 2, 3],
    ['نبيع النظام الحين قبل ما نثبّته', 6, 5, 4, 4]
  ];
  return `
  ${M('القرار', 'المخاطر والتوصيات', 'تحليل SWOT، أهم المخاطر وكيف نتعامل معها، ومقارنة الخيارات المتاحة.')}
  <div class="card reveal"><h3>مقارنة الخيارات (من 10)</h3>
  <div class="tbl-wrap"><table><thead><tr><th>الخيار</th><th>التكلفة</th><th>الملاءمة للشغل</th><th>الالتزام الضريبي</th><th>المجموع</th></tr></thead><tbody>
  ${options.map(o => { const tot = o[1] + o[2] + o[3]; return `<tr class="${o[5] ? 'us' : ''}"><td class="b">${o[0]}</td>${[o[1], o[2], o[3]].map(v => `<td><div style="display:flex; align-items:center; gap:8px"><div style="flex:1; max-width:120px; height:6px; border-radius:3px; background:#eef3f7"><div style="width:${v * 10}%; height:100%; border-radius:3px; background:${o[5] ? C.s1 : '#8fa3b5'}"></div></div><span class="num b">${v}</span></div></td>`).join('')}<td><span class="num b" style="font-size:16px">${tot}</span>/30 ${o[5] ? st('good', 'الموصى به') : ''}</td></tr>`; }).join('')}
  </tbody></table></div><p class="note">«الالتزام الضريبي» لخيارنا 7 لأنه يحتاج تطوير الفوترة. بعد ما نضيفها يصير 9.</p></div>
  <div class="card reveal" style="margin-top:16px"><h3>تحليل SWOT</h3><div class="swot">
    <div class="s"><h4>${ic('star')}نقاط القوة</h4><ul><li>أرخص سعر في السوق مع منتج طازج</li><li>نظام مصمّم للفود ترك بدون اشتراك</li><li>ولاء العملاء باللوحة بدون تطبيق</li><li>بيانات كاملة للقرارات من أول يوم</li></ul></div>
    <div class="w"><h4>${ic('alert')}نقاط الضعف</h4><ul><li>براند جديد بدون جمهور</li><li>النظام بدون فوترة إلكترونية ولا طباعة للحين</li><li>يعتمد على النت</li><li>هامش أقل بسبب السعر المنخفض</li></ul></div>
    <div class="o"><h4>${ic('trend')}الفرص</h4><ul><li>سوق ينمو 8٪ سنوياً</li><li>ترند الكرك والدرايف ثرو</li><li>المواسم والفعاليات في الرياض</li><li>بيع النظام لعربات ثانية</li></ul></div>
    <div class="t"><h4>${ic('shield')}التهديدات</h4><ul><li>متطلبات الضريبة والفوترة</li><li>اشتراطات البلدية وساعات التشغيل</li><li>تقليد السعر من المنافسين</li><li>تقلّب أسعار المواد الخام</li></ul></div>
  </div></div>
  <div class="card reveal" style="margin-top:16px"><h3>أهم المخاطر وخطة التعامل</h3>
  <div class="tbl-wrap"><table><thead><tr><th>الخطر</th><th>الأثر</th><th>الاحتمال</th><th>خطة التعامل</th></tr></thead><tbody>
  ${risks.map(r => `<tr><td class="b">${r[0]}</td><td>${st(r[3], r[1])}</td><td>${r[2]}</td><td>${r[4]}</td></tr>`).join('')}
  </tbody></table></div></div>
  <div class="grid g2" style="margin-top:16px">
    <div class="card reveal"><h3>مؤشرات نراقبها كل أسبوع</h3><ul style="margin:6px 0 0; padding-inline-start:20px; color:var(--ink-2)">
      <li>عدد السيارات اليومي (الهدف 120+)</li><li>متوسط الفاتورة (الهدف 9+ ر.س)</li><li>هامش الربح الإجمالي (الهدف 65٪+)</li><li>نسبة العملاء الراجعين (من النظام باللوحة)</li><li>وقت التجهيز (الهدف أقل من 4 دقائق)</li><li>المبيعات التراكمية مقابل حد 375 ألف</li></ul></div>
    <div class="card reveal"><h3>متى نوسّع؟ (شروط واضحة)</h3><ul style="margin:6px 0 0; padding-inline-start:20px; color:var(--ink-2)">
      <li><b>العربة الثانية:</b> لما الأولى تحقق ربح 3 أشهر متتالية فوق نقطة التعادل بـ30٪.</li>
      <li><b>بيع النظام:</b> بعد إضافة الفوترة، ولما 4 من 5 عربات تجربة تكمل وتدفع بعد الفترة المجانية.</li>
      <li><b>رفع الأسعار:</b> لو انخفضت المبيعات أقل من 5٪ بعد اختبار الريال الزيادة.</li></ul></div>
  </div>`;
}

function panelSrc() {
  const S = [
    ['أسعار Foodics (Starter/Basic/Advanced)', 'https://www.snad.io/en/blog/afdal-barnamaj-nuqat-bay-mahalat-tajzia-saudi'],
    ['مقارنة أسعار أنظمة المطاعم في السعودية', 'https://chefpin.com/sa/blog/restaurant-pos-software-pricing-saudi-arabia'],
    ['Foodics vs Marn vs Rewaa 2026', 'https://voxire.com/blog/best-pos-saudi-arabia-2026/'],
    ['أسعار Marn (مصدر طرف ثالث)', 'https://onlineemenu.com/foodics-vs-marn-vs-online-emenu-ksa-2026.html'],
    ['أسعار Loyverse الرسمية', 'https://loyverse.com/pricing'],
    ['أرخص أنظمة نقاط البيع (Wameed، Qoyod)', 'https://wameedpos.com/en/articles/cheapest-pos-saudi-small-business'],
    ['حجم سوق خدمات الطعام — Mordor Intelligence', 'https://www.mordorintelligence.com/industry-reports/saudi-arabia-foodservice-market'],
    ['سوق الوجبات السريعة — Mordor Intelligence', 'https://www.mordorintelligence.com/industry-reports/saudi-arabia-quick-service-restaurants-market'],
    ['سوق خدمات الطعام 50 مليار بحلول 2030 — MarkNtel', 'https://www.marknteladvisors.com/press-release/saudi-arabia-food-service-market-size'],
    ['سوق الفود ترك — Ken Research', 'https://www.kenresearch.com/saudi-arabia-food-truck-services-market'],
    ['سوق الفود ترك — Bonafide Research', 'https://www.bonafideresearch.com/product/6505594309/saudi-arabia-food-truck-market'],
    ['اشتراطات الفود ترك الجديدة (Saudi Gazette)', 'https://saudigazette.com.sa/article/653231'],
    ['دليل منشآت: ترخيص العربات للمواطنين', 'https://monshaat.gov.sa/en/guide/6520/9222/9227'],
    ['حدود التسجيل في ضريبة القيمة المضافة — هيئة الزكاة', 'https://zatca.gov.sa:443/en/HelpCenter/FAQs/Pages/FAQ_024.aspx'],
    ['موجة الفوترة 25 (187,500 ر.س)', 'https://www.dariba.co/zatca-e-invoicing-wave-25/'],
    ['تكاليف تشغيل عربة الطعام في السعودية', 'https://madarej.sa/food-truck-feasibility-saudi/'],
    ['أسعار الكرك في الرياض (منصة توصيل)', 'https://ananinja.com/sa/ar/restaurants/r/the-round-chapti-2121/karak-cup-134979'],
    ['منيو جباتي وكرك بالأسعار', 'https://rest-ksa.arbdar.com/chapati-karak/'],
    ['محلات الكرك في الرياض', 'https://www.listmag.com/en/eat-drink/casual/best-places-to-drink-karak-in-riyadh'],
    ['سوق الشاي في السعودية (STiR)', 'https://stir-tea-coffee.com/tea-coffee-news/saudi-tea-market-merges-tradition-with-innovation/'],
    ['حدود Google Apps Script الرسمية', 'https://developers.google.com/apps-script/guides/services/quotas']
  ];
  const A = [
    ['متوسط الفاتورة', '9 ر.س (منتجين لثلاثة بأسعار 3–5)'], ['السيارات اليومية', '120 في الأساسي'], ['أيام التشغيل', '30 يوم/شهر'],
    ['المواد الخام', '28٪ من الإيراد'], ['التغليف والأكواب', '5٪'], ['رسوم الشبكة', '~0.6٪ من الإيراد'],
    ['الرواتب', '7,000 ر.س (مندوب + مطبخ)'], ['الموقع والإيجار', '3,000 ر.س'], ['الوقود والغاز والمولّد', '1,200 ر.س'],
    ['الصيانة', '800 ر.س'], ['أخرى (رخص، نت، تسويق)', '1,000 ر.س'], ['رأس المال', '82,500 ر.س (عربة ومعدات 75K + رخص وبضاعة وأجهزة)'],
    ['فترة البداية', '60٪ ← 75٪ ← 90٪ ثم نمو 0.5٪ شهرياً']
  ];
  return `
  ${M('المصادر', 'المصادر والافتراضات', 'كل رقم في الدراسة إما من مصدر هنا أو من افتراض مكتوب تقدر تغيّره في الحاسبات.')}
  <div class="grid g2">
    <div class="card reveal"><h3>المصادر</h3><ol class="src" style="padding-inline-start:20px">${S.map(([t, u]) => `<li><a href="${u}" target="_blank" rel="noopener">${t}</a></li>`).join('')}</ol></div>
    <div class="card reveal"><h3>افتراضات حاسبة العربة</h3><div class="tbl-wrap"><table><tbody>${A.map(([k, v]) => `<tr><td class="b">${k}</td><td>${v}</td></tr>`).join('')}</tbody></table></div>
      <p class="note"><b>ملاحظة على أسعار المنافسين:</b> أغلب الشركات ما تنشر أسعار ثابتة، والمصادر الخارجية متضاربة. استخدمنا أقل وأعلى رقم منشور كمدى. تأكد من عرض سعر رسمي قبل أي قرار.</p></div>
  </div>`;
}

/* =====================================================================
   الرسم والتفاعل لكل تبويب
   ===================================================================== */
const MONTHS = Array.from({ length: 24 }, (_, i) => String(i + 1));

function initRivals() {
  scatter($('#ch-pos'), { items: POS, xMax: 420, aria: 'تموضع أنظمة نقاط البيع حسب التكلفة والملاءمة' });
  setTable('ch-pos', ['النظام', 'تكلفة شهرية تقريبية', 'الملاءمة (من 10)'], POS.map(d => [d.n, `<span class="num">~${d.x}</span> ر.س`, `<span class="num">${d.y}</span>`]));
}

function initPrices() {
  hbar($('#ch-tco'), { items: TCO, unit: 'ر.س', name: 'تكلفة 3 سنوات' });
  setTable('ch-tco', ['النظام', 'أقل تقدير', 'أعلى تقدير', 'ملاحظة'], TCO.map(d => [d.name, SAR(d.low), SAR(d.high), d.note]));
  const comp = TCO.filter(d => !d.us); const avg = comp.reduce((a, d) => a + (d.low + d.high) / 2, 0) / comp.length;
  const cheapest = comp.reduce((a, d) => d.low < a.low ? d : a);
  $('#tco-kpis').innerHTML = kpi('متوسط تكلفة المنافسين (3 سنوات)', SAR(avg), 'متوسط أقل وأعلى تقدير لكل نظام') + kpi('تكلفة نظامنا للعربة', SAR(0), 'Google مجاني + جوالات الموظفين', true) + kpi('أرخص منافس', SAR(cheapest.low), cheapest.name + ' — بدون فوترة مؤكدة');
  hbar($('#ch-prices'), { items: PRICES, unit: 'ر.س', name: 'سعر الكوب', max: 21 });
  setTable('ch-prices', ['الخيار', 'من', 'إلى'], PRICES.map(d => [d.name, SAR(d.low), SAR(d.high)]));
  const a = truckModel(TRUCK0), b = truckModel(Object.assign({}, TRUCK0, { ticket: TRUCK0.ticket + 1 }));
  $('#price-uplift').innerHTML = SAR(b.steadyProfit - a.steadyProfit);
}

function initMarket() {
  colChart($('#ch-market'), { items: MARKET.map((d, i) => ({ label: String(d.y), value: d.v, color: i === 0 ? C.s1 : '#6aabf1', sub: i === 0 ? 'تقدير فعلي' : 'توقع' })), yFmt: v => v + 'B', vLbl: v => n1(v), vFmt: v => n1(v) + ' مليار $', name: 'حجم السوق', aria: 'حجم سوق خدمات الطعام في السعودية 2025-2031' });
  setTable('ch-market', ['السنة', 'حجم السوق (مليار $)', 'النوع'], MARKET.map((d, i) => [d.y, `<span class="num">${n1(d.v)}</span>`, i === 0 ? 'تقدير فعلي' : 'توقع']));
}

/* ----- حاسبة العربة ----- */
const TCTRL = [
  ['cars', 'السيارات يومياً', 30, 300, 5, v => n0(v)],
  ['ticket', 'متوسط الفاتورة (ر.س)', 4, 20, 0.5, v => n1(v)],
  ['cogs', 'المواد الخام (٪ من الإيراد)', 15, 45, 1, v => v + '٪'],
  ['wages', 'الرواتب الشهرية (ر.س)', 3000, 15000, 500, v => n0(v)],
  ['rent', 'الموقع والإيجار (ر.س)', 0, 10000, 250, v => n0(v)],
  ['capex', 'رأس المال المبدئي (ر.س)', 30000, 200000, 2500, v => n0(v)]
];
function buildCtrls(host, defs, state, onChange) {
  host.innerHTML = defs.map(([k, l, mn, mx, stp]) => `<div class="ctrl"><label for="c-${k}">${l} <output id="o-${k}"></output></label><input type="range" id="c-${k}" min="${mn}" max="${mx}" step="${stp}" value="${state[k]}"></div>`).join('');
  defs.forEach(([k, , , , , f]) => {
    const inp = $('#c-' + k, host), out = $('#o-' + k, host);
    out.textContent = f(state[k]);
    inp.addEventListener('input', () => { state[k] = +inp.value; out.textContent = f(state[k]); onChange(k); });
  });
}
function syncCtrls(host, defs, state) { defs.forEach(([k, , , , , f]) => { const i = $('#c-' + k, host); if (i) { i.value = state[k]; $('#o-' + k, host).textContent = f(state[k]); } }); }

let tRaf = 0;
function renderTruck() {
  cancelAnimationFrame(tRaf);
  tRaf = requestAnimationFrame(() => {
    const r = truckModel(T, 24);
    $('#tkpis').innerHTML =
      kpi('صافي الربح الشهري', SAR(r.steadyProfit), `هامش ${pct(r.margin)}`, true) +
      kpi('الإيراد الشهري', SAR(r.steadyRev), `${N(T.cars)} سيارة × ${n1(T.ticket)} ر.س × 30 يوم`) +
      kpi('نقطة التعادل', `${N(Math.ceil(r.be))} <small>سيارة/يوم</small>`, r.be < T.cars ? `هامش أمان ${pct(1 - r.be / T.cars)}` : '<b style="color:#a12020">تحت نقطة التعادل</b>') +
      kpi('استرداد رأس المال', r.payback ? `${N(r.payback)} <small>شهر</small>` : '<small>أكثر من 24 شهر</small>', `إيراد السنة الأولى ${SAR(r.yr1)}`);
    const over = r.grossYr > 375000;
    $('#vat-alert').innerHTML = `<div class="card reveal" style="margin-top:16px; border-color:${over ? '#f5c2c2' : '#cdebd3'}; background:${over ? '#fff7f7' : '#f5fbf6'}"><div class="feat"><div class="fi" style="${over ? 'color:#a12020; background:#fdf2f2; border-color:#fbe0e0' : 'color:#0a6b1a; background:#e7f8ea; border-color:#cdebd3'}">${ic(over ? 'alert' : 'check')}</div><div>
      <h3>${over ? 'المبيعات السنوية تتجاوز حد التسجيل الإلزامي في الضريبة' : 'المبيعات تحت حد التسجيل الإلزامي'}</h3>
      <p>المبيعات السنوية المتوقعة ${SAR(r.grossYr)} مقابل حد ${SAR(375000)}. ${over ? 'يعني لازم نسجّل في ضريبة القيمة المضافة ونصدر فواتير متوافقة. لو ما رفعنا الأسعار، فعّل خيار «الأسعار شاملة الضريبة» فوق وشوف أثرها على الربح.' : 'ما يلزم تسجيل حالياً، بس تابع المبيعات شهرياً لأن أي زيادة ممكن توصلك للحد.'}</p></div></div></div>`;
    lineChart($('#ch-t-month'), { labels: MONTHS, series: [{ name: 'الإيراد', short: 'الإيراد', color: C.s1, values: r.rev }, { name: 'التكاليف', short: 'التكاليف', color: C.s2, values: r.cost }, { name: 'صافي الربح', short: 'الربح', color: C.s3, values: r.profit }], tipTitle: i => 'الشهر ' + (i + 1), aria: 'الإيراد والتكاليف والربح الشهري' });
    setTable('ch-t-month', ['الشهر', 'الإيراد', 'التكاليف', 'صافي الربح'], MONTHS.map((m, i) => [i + 1, SAR(r.rev[i]), SAR(r.cost[i]), SAR(r.profit[i])]));
    lineChart($('#ch-t-cum'), { labels: MONTHS, series: [{ name: 'الرصيد التراكمي', short: 'الرصيد', color: C.s1, values: r.cum, area: true }], mark: r.payback && r.payback <= 24 ? { i: r.payback - 1, t: 'الاسترداد ش' + r.payback } : null, tipTitle: i => 'الشهر ' + (i + 1), aria: 'التدفق النقدي التراكمي' });
    setTable('ch-t-cum', ['الشهر', 'الرصيد التراكمي'], MONTHS.map((m, i) => [i + 1, SAR(r.cum[i])]));
    const rev = r.steadyRev, costs = [
      ['المواد الخام', rev * T.cogs / 100], ['الرواتب', T.wages], ['الموقع والإيجار', T.rent], ['التغليف والأكواب', rev * T.pack / 100],
      ['الوقود والغاز والمولّد', T.fuel], ['أخرى (رخص، نت، تسويق)', T.other], ['الصيانة', T.maint], ['رسوم الشبكة', rev * CARD_FEE]
    ].sort((a, b) => b[1] - a[1]);
    const tot = costs.reduce((a, c) => a + c[1], 0);
    hbar($('#ch-t-cost'), { items: costs.map(([n, v]) => ({ name: n, value: v, note: `${n1(v / tot * 100)}٪ من التكاليف` })), unit: 'ر.س', name: 'شهرياً', color: '#6aabf1' });
    setTable('ch-t-cost', ['البند', 'شهرياً', 'النسبة'], costs.map(([n, v]) => [n, SAR(v), `<span class="num">${n1(v / tot * 100)}%</span>`]));
    const sc = [['متحفظ', 0.67], ['أساسي', 1], ['متفائل', 1.5]].map(([l, k]) => ({ label: l, value: truckModel(Object.assign({}, T, { cars: T.cars * k })).steadyProfit, sub: `${n0(T.cars * k)} سيارة/يوم`, color: k === 1 ? C.s1 : '#6aabf1' }));
    colChart($('#ch-t-scen'), { items: sc, name: 'صافي الربح الشهري', aria: 'الربح الشهري حسب السيناريو' });
    setTable('ch-t-scen', ['السيناريو', 'السيارات يومياً', 'صافي الربح الشهري'], sc.map(d => [d.label, d.sub, SAR(d.value)]));
    const base = r.steadyProfit, f = o => truckModel(Object.assign({}, T, o)).steadyProfit - base;
    const tor = [
      { name: 'عدد السيارات', range: '±25٪', lo: f({ cars: T.cars * .75 }), hi: f({ cars: T.cars * 1.25 }) },
      { name: 'متوسط الفاتورة', range: '±1 ريال', lo: f({ ticket: T.ticket - 1 }), hi: f({ ticket: T.ticket + 1 }) },
      { name: 'المواد الخام', range: '±5 نقاط', lo: f({ cogs: T.cogs + 5 }), hi: f({ cogs: T.cogs - 5 }) },
      { name: 'الرواتب', range: '±1,500 ر.س', lo: f({ wages: T.wages + 1500 }), hi: f({ wages: T.wages - 1500 }) },
      { name: 'الإيجار', range: '±1,500 ر.س', lo: f({ rent: T.rent + 1500 }), hi: f({ rent: Math.max(0, T.rent - 1500) }) },
      { name: 'الضريبة شاملة في السعر', range: 'نعم / لا', lo: f({ vatIncl: true }) || 0, hi: f({ vatIncl: false }) || 0 }
    ].sort((a, b) => (Math.abs(b.hi - b.lo)) - (Math.abs(a.hi - a.lo)));
    tornado($('#ch-t-tor'), { items: tor });
    setTable('ch-t-tor', ['العامل', 'المدى', 'أسوأ', 'أفضل'], tor.map(d => [d.name, d.range, SAR(Math.min(d.lo, d.hi)), SAR(Math.max(d.lo, d.hi))]));
  });
}

function initFeas() {
  buildCtrls($('#tctrls'), TCTRL, T, () => { $$('#scen button').forEach(b => b.classList.remove('on')); renderTruck(); });
  $('#vatIncl').addEventListener('change', e => { T.vatIncl = e.target.checked; renderTruck(); });
  $$('#scen button').forEach(b => b.onclick = () => {
    const s = b.dataset.s;
    if (s === 'reset') { Object.assign(T, TRUCK0); $('#vatIncl').checked = false; $$('#scen button').forEach(x => x.classList.toggle('on', x.dataset.s === '1')); }
    else { T.cars = Math.round(TRUCK0.cars * +s / 5) * 5; $$('#scen button').forEach(x => x.classList.toggle('on', x === b)); }
    syncCtrls($('#tctrls'), TCTRL, T); renderTruck();
  });
  renderTruck();
  // الاشتراكات
  const SCTRL = [
    ['price', 'سعر الاشتراك الشهري (ر.س)', 49, 299, 10, v => n0(v)],
    ['n0', 'عربات جديدة في أول شهر', 1, 20, 1, v => n0(v)],
    ['g', 'نمو الاكتساب الشهري (٪)', 0, 30, 1, v => v + '٪'],
    ['churn', 'الإلغاء الشهري (٪)', 0, 15, 0.5, v => n1(v) + '٪'],
    ['cac', 'تكلفة اكتساب العربة (ر.س)', 0, 1500, 50, v => n0(v)],
    ['fixed', 'تكاليف ثابتة شهرية (ر.س)', 0, 10000, 250, v => n0(v)],
    ['dev', 'تطوير الفوترة الإلكترونية (مرة وحدة)', 0, 80000, 2500, v => n0(v)]
  ];
  buildCtrls($('#sctrls'), SCTRL, SA, renderSaas);
  const tam = $('#tam'); tam.value = SA.tam; tam.addEventListener('input', () => { SA.tam = +tam.value; renderSaas(); });
  renderSaas();
  $$('#fsub button').forEach(b => b.onclick = () => {
    $$('#fsub button').forEach(x => x.classList.toggle('on', x === b));
    $('#f-truck').hidden = b.dataset.f !== 'truck'; $('#f-saas').hidden = b.dataset.f !== 'saas';
    (b.dataset.f === 'truck' ? renderTruck : renderSaas)();
    reveal($(b.dataset.f === 'truck' ? '#f-truck' : '#f-saas'));
  });
}

function renderSaas() {
  if ($('#f-saas').hidden && $('#skpis').innerHTML) return;
  const r = saasModel(SA, 24);
  $('#skpis').innerHTML =
    kpi('عربات مشتركة بعد 12 شهر', N(r.subs[11]), `وبعد 24 شهر ${N(r.subs[23])}`) +
    kpi('الإيراد الشهري بعد 24 شهر', SAR(r.mrr[23]), `سنوياً ${SAR(r.mrr[23] * 12)}`, true) +
    kpi('أول شهر ربح', r.be ? `${N(r.be)} <small>شهر</small>` : '<small>أكثر من 24 شهر</small>', 'الإيراد الشهري يغطي التكاليف') +
    kpi('أقصى تمويل محتاجه', SAR(-r.minCash), r.payback ? `يرجع في الشهر ${n0(r.payback)}` : 'ما يرجع خلال 24 شهر');
  lineChart($('#ch-s-subs'), { labels: MONTHS, series: [{ name: 'العربات المشتركة', short: 'المشتركين', color: C.s1, values: r.subs, area: true }], vFmt: v => n0(v) + ' عربة', yFmt: v => n0(v), tipTitle: i => 'الشهر ' + (i + 1), aria: 'عدد العربات المشتركة' });
  setTable('ch-s-subs', ['الشهر', 'العربات المشتركة'], MONTHS.map((m, i) => [i + 1, N(r.subs[i])]));
  lineChart($('#ch-s-mrr'), { labels: MONTHS, series: [{ name: 'الإيراد الشهري', short: 'الإيراد', color: C.s1, values: r.mrr }, { name: 'التكاليف', short: 'التكاليف', color: C.s2, values: r.cost }], tipTitle: i => 'الشهر ' + (i + 1), aria: 'الإيراد الشهري مقابل التكاليف' });
  setTable('ch-s-mrr', ['الشهر', 'الإيراد الشهري', 'التكاليف', 'الربح'], MONTHS.map((m, i) => [i + 1, SAR(r.mrr[i]), SAR(r.cost[i]), SAR(r.profit[i])]));
  lineChart($('#ch-s-cum'), { labels: MONTHS, series: [{ name: 'الرصيد التراكمي', short: 'الرصيد', color: C.s1, values: r.cum, area: true }], mark: r.payback ? { i: r.payback - 1, t: 'الاسترداد ش' + r.payback } : null, tipTitle: i => 'الشهر ' + (i + 1), aria: 'التدفق النقدي التراكمي لبيع النظام' });
  setTable('ch-s-cum', ['الشهر', 'الرصيد التراكمي'], MONTHS.map((m, i) => [i + 1, SAR(r.cum[i])]));
  $('#tam-o').textContent = n0(SA.tam);
  $('#tam-k').innerHTML = kpi('حجم السوق السنوي', SAR(SA.tam * SA.price * 12), `${n0(SA.tam)} عربة × ${SA.price} ر.س × 12`) + kpi('نسبة الاستحواذ بعد 24 شهر', pct(r.subs[23] / SA.tam), `${n0(r.subs[23])} من ${n0(SA.tam)}`);
}

const INIT = { rivals: initRivals, prices: initPrices, market: initMarket, feas: initFeas };
const BUILD = { summary: panelSummary, plan: panelPlan, system: panelSystem, rivals: panelRivals, prices: panelPrices, market: panelMarket, feas: panelFeas, risk: panelRisk, src: panelSrc };

/* =====================================================================
   التابات والحركة
   ===================================================================== */
const built = {};
let lenis = null;
function reveal(root) {
  const els = $$('.reveal', root).filter(e => !e.dataset.rv);
  els.forEach(e => e.dataset.rv = 1);
  if (REDUCED || !window.gsap) { els.forEach(e => { e.style.opacity = 1; e.style.transform = 'none'; }); return; }
  gsap.to(els, { opacity: 1, y: 0, duration: .55, ease: 'power3.out', stagger: .04, clearProps: 'transform' });
}
function countUp(root) {
  if (REDUCED || !window.gsap) return;
  $$('.kpi .v .num', root).forEach(el => {
    const raw = el.textContent.replace(/,/g, ''); const target = parseFloat(raw);
    if (!isFinite(target) || el.dataset.cu || /[KM%]/.test(raw)) return;
    el.dataset.cu = 1; const dec = raw.includes('.') ? 1 : 0; const o = { v: 0 };
    gsap.to(o, { v: target, duration: .9, ease: 'power2.out', onUpdate: () => { el.textContent = dec ? n1(o.v) : n0(o.v); } });
  });
}
function show(id, push) {
  if (!BUILD[id]) id = 'summary';
  $$('.tab').forEach(t => { const on = t.dataset.id === id; t.setAttribute('aria-selected', on); t.tabIndex = on ? 0 : -1; if (on) t.scrollIntoView({ block: 'nearest', inline: 'center', behavior: REDUCED ? 'auto' : 'smooth' }); });
  $$('.panel').forEach(p => p.classList.toggle('on', p.id === 'p-' + id));
  const p = $('#p-' + id);
  if (!built[id]) { p.innerHTML = BUILD[id](); built[id] = true; if (INIT[id]) INIT[id](); }
  reveal(p); countUp(p);
  if (push) history.replaceState(null, '', '#' + id);
  // لو المستخدم نازل تحت، نرجّعه لبداية المحتوى تحت شريط التابات
  const bar = $('.tabsbar'); const y = Math.max(0, $('#main').getBoundingClientRect().top + window.scrollY - bar.offsetHeight - 6);
  if (push && window.scrollY > y) { if (lenis) lenis.scrollTo(y, { immediate: REDUCED }); else window.scrollTo(0, y); }
}

function init() {
  $('#tabs').innerHTML = TABS.map(t => `<button class="tab" role="tab" id="t-${t.id}" data-id="${t.id}" aria-controls="p-${t.id}" aria-selected="false">${ic(t.i)}<span>${t.t}</span></button>`).join('');
  $('#main').innerHTML = TABS.map(t => `<section class="panel" role="tabpanel" id="p-${t.id}" aria-labelledby="t-${t.id}" tabindex="0"></section>`).join('');
  $$('.tab').forEach(t => t.addEventListener('click', () => show(t.dataset.id, true)));
  $('#tabs').addEventListener('keydown', e => {
    const tabs = $$('.tab'); const i = tabs.findIndex(t => t.getAttribute('aria-selected') === 'true');
    let j = null; if (e.key === 'ArrowLeft') j = (i + 1) % tabs.length; if (e.key === 'ArrowRight') j = (i - 1 + tabs.length) % tabs.length;
    if (e.key === 'Home') j = 0; if (e.key === 'End') j = tabs.length - 1;
    if (j !== null) { e.preventDefault(); tabs[j].focus(); show(tabs[j].dataset.id, true); }
  });
  // أزرار «عرض كجدول»
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-tbl]'); if (!b) return;
    const t = $('#' + b.dataset.tbl + '-t'); const on = !t.classList.contains('on');
    t.classList.toggle('on', on); b.setAttribute('aria-expanded', on); b.textContent = on ? 'إخفاء الجدول' : 'عرض كجدول';
  });
  // شريط التابات يلتصق
  const bar = $('.tabsbar');
  const onScroll = () => bar.classList.toggle('stuck', bar.getBoundingClientRect().top <= 0);
  window.addEventListener('scroll', onScroll, { passive: true });
  // تمرير ناعم (Lenis) مربوط بـ GSAP
  if (!REDUCED && window.Lenis && window.gsap) {
    lenis = new Lenis({ duration: 1.05, smoothWheel: true });
    gsap.ticker.add(t => lenis.raf(t * 1000)); gsap.ticker.lagSmoothing(0);
    lenis.on('scroll', onScroll);
  }
  if (!REDUCED && window.gsap) gsap.from('.hero h1, .hero .lead, .hero .meta', { y: 18, opacity: 0, duration: .8, ease: 'power3.out', stagger: .08 });
  show((location.hash || '#summary').slice(1), false);
  window.addEventListener('hashchange', () => show(location.hash.slice(1), false));
  let rz; window.addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(() => { const on = $('.panel.on'); if (!on) return; if (on.id === 'p-feas') { renderTruck(); renderSaas(); } if (on.id === 'p-rivals') initRivals(); if (on.id === 'p-market') initMarket(); }, 200); });
}
init();
})();

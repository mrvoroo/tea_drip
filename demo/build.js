// Builds a self-contained demo page: real Code.gs + real UI, with Apps Script/Sheets simulated in the browser (localStorage).
const fs = require('fs');
const SRC = require('path').join(__dirname, '..', 'apps-script') + '/';
const inc = f => fs.readFileSync(SRC + f, 'utf8');
const code = inc('Code.gs');

const mock = String.raw`
<script>
/* ---------- تخزين آمن (لو localStorage مقفول نستخدم الذاكرة) ---------- */
(function () {
  let ok = true;
  try { localStorage.setItem('__t', '1'); localStorage.removeItem('__t'); } catch (e) { ok = false; }
  if (!ok) {
    const m = {};
    const mem = { getItem: k => (k in m ? m[k] : null), setItem: (k, v) => { m[k] = String(v); }, removeItem: k => { delete m[k]; } };
    try { Object.defineProperty(window, 'localStorage', { value: mem, configurable: true }); } catch (e) { window.__mem = mem; }
  }
})();

/* ---------- محاكاة Apps Script و Google Sheets داخل المتصفح ---------- */
const GAS = (function () {
  const KEY = 'tt_demo_db_v1';
  let db;
  function load() { try { db = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) { db = null; } if (!db) db = { sheets: {}, props: {}, cache: {} }; }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(db)); } catch (e) { } }
  load();

  function fmtDate(d, tz, f) {
    const x = new Date(d.getTime() + (tz === 'UTC' ? 0 : 3) * 3600e3), p = n => String(n).padStart(2, '0');
    return f.replace('yyyy', x.getUTCFullYear()).replace('MM', p(x.getUTCMonth() + 1)).replace('dd', p(x.getUTCDate()))
      .replace('HH', p(x.getUTCHours())).replace('mm', p(x.getUTCMinutes())).replace('ss', p(x.getUTCSeconds()));
  }
  function sh(name) { return db.sheets[name]; }
  function Range(s, r, c, nr, nc) { this.s = s; this.r = r; this.c = c; this.nr = nr; this.nc = nc; }
  Range.prototype.getValues = function () {
    const out = [];
    for (let i = 0; i < this.nr; i++) { const row = this.s.data[this.r - 1 + i] || []; const o = []; for (let j = 0; j < this.nc; j++) { const v = row[this.c - 1 + j]; o.push(v === undefined || v === null ? '' : v); } out.push(o); }
    return out;
  };
  Range.prototype.setValues = function (v) {
    for (let i = 0; i < this.nr; i++) {
      const ri = this.r - 1 + i; this.s.data[ri] = this.s.data[ri] || [];
      for (let j = 0; j < this.nc; j++) {
        let val = v[i][j]; const fmt = (this.s.fmt[ri] || {})[this.c - 1 + j];
        if (fmt === '@' && val !== '' && typeof val !== 'string') val = String(val);
        if (fmt !== '@' && typeof val === 'string' && /^-?\d+(\.\d+)?$/.test(val)) val = Number(val);
        this.s.data[ri][this.c - 1 + j] = val;
      }
    }
    return this;
  };
  Range.prototype.setNumberFormats = function (f) { for (let i = 0; i < this.nr; i++) { const ri = this.r - 1 + i; this.s.fmt[ri] = this.s.fmt[ri] || {}; for (let j = 0; j < this.nc; j++) this.s.fmt[ri][this.c - 1 + j] = f[i][j]; } return this; };
  Range.prototype.setNumberFormat = function () { return this; };
  Range.prototype.setFontWeight = Range.prototype.setBackground = Range.prototype.setFontColor = function () { return this; };
  Range.prototype.createTextFinder = function (t) {
    const self = this;
    return { matchEntireCell() { return this; }, findNext() { const v = self.getValues(); for (let i = 0; i < v.length; i++) if (String(v[i][0]) === t) return { getRow: () => self.r + i }; return null; } };
  };
  function Sheet(name) { if (!db.sheets[name]) db.sheets[name] = { name, data: [], fmt: [], maxRows: 1000 }; this.d = db.sheets[name]; }
  Sheet.prototype.getLastRow = function () { const d = this.d.data; for (let i = d.length - 1; i >= 0; i--) if (d[i] && d[i].some(x => x !== '' && x !== null && x !== undefined)) return i + 1; return 0; };
  Sheet.prototype.getMaxRows = function () { return this.d.maxRows; };
  Sheet.prototype.insertRowsAfter = function (a, n) { this.d.maxRows += n; };
  Sheet.prototype.getRange = function (r, c, nr, nc) { return new Range(this.d, r, c, nr || 1, nc || 1); };
  Sheet.prototype.setRightToLeft = Sheet.prototype.setFrozenRows = function () { };
  Sheet.prototype.deleteRow = function (r) { this.d.data.splice(r - 1, 1); this.d.fmt.splice(r - 1, 1); };
  Sheet.prototype.getLastColumn = function () { return 30; };
  const ss = {
    getId: () => 'DEMO', getUrl: () => '', setSpreadsheetTimeZone() { },
    getSheetByName: n => (db.sheets[n] ? new Sheet(n) : null), insertSheet: n => new Sheet(n),
    getSheets: () => Object.keys(db.sheets).map(n => new Sheet(n)), deleteSheet() { }
  };
  function hashBytes(s) {
    const out = []; let h1 = 0x811c9dc5, h2 = 0x1234567;
    for (let k = 0; k < 32; k++) { for (let i = 0; i < s.length; i++) { h1 = Math.imul(h1 ^ s.charCodeAt(i), 16777619) >>> 0; h2 = Math.imul(h2 + s.charCodeAt(i) + k, 2246822519) >>> 0; } const b = (h1 ^ (h2 >>> 7) ^ k) & 255; out.push(b > 127 ? b - 256 : b); }
    return out;
  }
  const SpreadsheetApp = { openById: () => ss, getActiveSpreadsheet: () => ss, create: () => ss };
  const PropertiesService = { getScriptProperties: () => ({
    getProperty: k => (k in db.props ? db.props[k] : null), setProperty: (k, v) => { db.props[k] = String(v); },
    deleteProperty: k => { delete db.props[k]; }, getProperties: () => Object.assign({}, db.props) }) };
  const CacheService = { getScriptCache: () => ({
    get: k => (db.cache[k] && db.cache[k].e > Date.now() ? db.cache[k].v : null),
    put: (k, v, s) => { db.cache[k] = { v, e: Date.now() + (s || 600) * 1000 }; },
    remove: k => { delete db.cache[k]; }, removeAll: ks => ks.forEach(k => { delete db.cache[k]; }) }) };
  const LockService = { getScriptLock: () => ({ tryLock: () => true, waitLock() { }, releaseLock() { } }) };
  const Utilities = {
    formatDate: fmtDate, sleep() { }, DigestAlgorithm: { SHA_256: 1 }, Charset: { UTF_8: 1 },
    getUuid: () => 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, c => { const r = Math.random() * 16 | 0; return (c === 'x' ? r : (r & 3 | 8)).toString(16); }),
    computeDigest: (a, s) => hashBytes(s)
  };
  const Logger = { log() { } };
  const HtmlService = {};

  /* ======== Code.gs الأصلي بدون أي تعديل ======== */
  __CODE__
  /* ============================================= */

  function seed() {
    setup();
    const sup = api('login', null, { pin: '1111' }).data.token;
    const run = api('login', null, { pin: '3333' }).data.token;
    const kit = api('login', null, { pin: '4444' }).data.token;
    api('savePayAccount', sup, { label: 'الراجحي', number: '0551234567', isDefault: true });
    api('savePayAccount', sup, { label: 'STC Pay', number: '0509876543' });
    api('saveExpense', sup, { category: 'غاز', amount: 25, note: 'تعبئة أسطوانة' });
    api('saveExpense', sup, { category: 'مواد خام', amount: 40, note: 'حليب وشاي' });
    const P = api('bootstrap', run).data.products;
    const id = n => P.find(p => p.name === n).id;
    const orders = [
      { carType: 'كامري', plate: 'ر س ع 5521', phone: '0501234567', pay: { method: 'cash' }, items: [{ productId: id('كرك'), qty: 2, sugar: 'extra' }, { productId: id('شباتي جبن'), qty: 1 }], go: 'delivered' },
      { carType: 'يوكن', plate: 'ا ب ج 1234', pay: { method: 'card' }, items: [{ productId: id('شاي حليب'), qty: 3, sugar: 'stevia' }], go: 'delivered' },
      { carType: 'لاندكروزر', plate: 'ح د ط 7788', phone: '0533334444', pay: { method: 'transfer' }, items: [{ productId: id('شاي أحمر'), qty: 2, sugar: 'none' }, { productId: id('شباتي نوتيلا'), qty: 2 }], go: 'delivered' },
      { carType: 'كامري', plate: 'رسع5521', pay: { method: 'cash' }, items: [{ productId: id('كرك'), qty: 2, sugar: 'extra' }], go: 'delivered' },
      { carType: 'هايلكس', pay: { method: 'card' }, items: [{ productId: id('شاي مغربي بالنعناع'), qty: 1 }, { productId: id('شباتي زعتر'), qty: 1, note: 'حار' }], go: 'ready' },
      { carType: 'سوناتا', plate: 'م ن و 3030', pay: { method: 'cash' }, items: [{ productId: id('شاي أخضر'), qty: 2 }], go: 'preparing' },
      { pay: { method: 'transfer', transferTo: '0509876543' }, items: [{ productId: id('كرك'), qty: 1, sugar: 'stevia' }, { productId: id('شباتي لبنة'), qty: 1 }], go: 'new' }
    ];
    orders.forEach(o => {
      const r = api('createOrder', run, o).data;
      if (o.go === 'new') return;
      api('setStatus', kit, { id: r.id, status: 'preparing' });
      if (o.go === 'preparing') return;
      api('setStatus', kit, { id: r.id, status: 'ready' });
      if (o.go === 'ready') return;
      api('deliverOrder', run, { id: r.id });
    });
    ['logout'].forEach(a => { api(a, sup); api(a, run); api(a, kit); });
  }

  return {
    call(a, t, p) { load(); if (!db.props.SHEET_ID) { seed(); } const r = api(a, t, p); save(); return r; },
    reset() { try { localStorage.removeItem(KEY); localStorage.removeItem('tt_token'); localStorage.removeItem('tt_truck'); localStorage.removeItem('tt_view'); } catch (e) { } location.reload(); }
  };
})();

window.google = { script: { get run() {
  let ok = () => {}, fail = () => {};
  const r = {
    withSuccessHandler(f) { ok = f; return r; }, withFailureHandler(f) { fail = f; return r; },
    api(a, t, p) { setTimeout(() => { try { ok(JSON.parse(JSON.stringify(GAS.call(a, t, p)))); } catch (e) { console.error(e); fail(e); } }, 120); }
  };
  return r;
} } };
</script>
<style>
#demo{position:fixed; z-index:70; top:12px; left:50%; transform:translateX(-50%); width:min(94%,460px); display:none;
  background:rgba(255,255,255,.1); border:1px solid rgba(255,255,255,.16); color:#e0f2fe; border-radius:16px; padding:10px 14px; font-size:13px;
  -webkit-backdrop-filter:blur(14px); backdrop-filter:blur(14px); text-align:center; line-height:1.8}
#demo b{color:#fff; font-family:var(--f-disp); letter-spacing:1px}
#demo button{margin-top:4px; color:#bae6fd; text-decoration:underline; font-size:12px}
body:has(.login) #demo{display:block}
</style>
`;

const hint = `<div id="demo">نسخة تجريبية — جرّب الرموز:<br>
<b>1111</b> مدير عام · <b>2222</b> أدمن · <b>3333</b> مندوب · <b>4444</b> مطبخ<br>
<span style="opacity:.8">افتح المطبخ والمندوب في تبويبين عشان تشوف الطلبات توصل</span><br>
<button onclick="GAS.reset()">إعادة ضبط البيانات</button></div>`;

let html = inc('Index.html')
  .replace("<?!= include('Styles'); ?>", () => inc('Styles.html'))
  .replace('<base target="_top">', '<title>شاي وشباتي — تجربة</title>\n  <meta name="viewport" content="width=device-width, initial-scale=1">')
  .replace('<div id="toast"></div>', () => '<div id="toast"></div>\n  ' + hint)
  .replace("<?!= include('App'); ?>", () => mock.replace('__CODE__', () => code) + demoApp());
function demoApp() {
  // في التجربة: كل تبويب له دخول مستقل (sessionStorage) عشان تجرب المطبخ والمندوب مع بعض
  let a = inc('App.html');
  const n0 = (a.match(/localStorage\.(getItem|setItem|removeItem)\('tt_(token|truck|view)'/g) || []).length;
  a = a.replace(/localStorage\.(getItem|setItem|removeItem)\('tt_(token|truck|view)'/g, (m, f, k) => 'TAB.' + f + "('tt_" + k + "'");
  console.log('tab-scoped storage calls:', n0);
  return a.replace('<script>', '<script>\nconst TAB = (() => { try { sessionStorage.setItem("__t","1"); return sessionStorage; } catch (e) { const m = {}; return { getItem: k => (k in m ? m[k] : null), setItem: (k, v) => { m[k] = String(v); }, removeItem: k => { delete m[k]; } }; } })();');
}
fs.writeFileSync(__dirname + '/index.html', html);
console.log('built', html.length, 'bytes');

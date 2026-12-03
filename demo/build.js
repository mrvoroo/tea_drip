// Builds a self-contained demo page from the real Code.gs + real UI.
// Apps Script / Google Sheets are simulated in the browser. Every change (login, order, status, payment...)
// is an "operation" saved to the artifact's shared db; each device replays the same operations in the same
// order with a fixed clock and seeded randomness, so all devices compute identical data.
// Without the shared db (signed out, or no write access) it falls back to this device only.
const fs = require('fs');
const SRC = require('path').join(__dirname, '..', 'apps-script') + '/';
const inc = f => fs.readFileSync(SRC + f, 'utf8');
const code = inc('Code.gs');

const mock = String.raw`
<script>
/* ---------- تخزين آمن (لو localStorage مقفول نستخدم الذاكرة) ---------- */
const LS = (() => {
  try { localStorage.setItem('__t', '1'); localStorage.removeItem('__t'); return localStorage; }
  catch (e) { const m = {}; return { getItem: k => (k in m ? m[k] : null), setItem: (k, v) => { m[k] = String(v); }, removeItem: k => { delete m[k]; } }; }
})();

const GAS = (function () {
  const RealDate = Date, RealMath = Math;
  let FIXED = null, RNG = null;
  const clock = () => (FIXED !== null ? FIXED : RealDate.now());
  class FDate extends RealDate { constructor(...a) { if (a.length) super(...a); else super(clock()); } static now() { return clock(); } }
  FDate.UTC = RealDate.UTC; FDate.parse = RealDate.parse;
  const FMath = Object.create(RealMath);
  FMath.random = () => (RNG ? RNG() : RealMath.random());
  const mulberry = a => () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = RealMath.imul(a ^ a >>> 15, 1 | a); t = t + RealMath.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const hstr = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) h = RealMath.imul(h ^ s.charCodeAt(i), 16777619); return h >>> 0; };

  /* ---------- محاكاة Google Sheets ---------- */
  let st = { sheets: {}, props: {}, cache: {} };
  function fmtDate(d, tz, f) {
    const x = new RealDate(d.getTime() + (tz === 'UTC' ? 0 : 3) * 3600e3), p = n => String(n).padStart(2, '0');
    return f.replace('yyyy', x.getUTCFullYear()).replace('MM', p(x.getUTCMonth() + 1)).replace('dd', p(x.getUTCDate()))
      .replace('HH', p(x.getUTCHours())).replace('mm', p(x.getUTCMinutes())).replace('ss', p(x.getUTCSeconds()));
  }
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
  function Sheet(name) { if (!st.sheets[name]) st.sheets[name] = { name, data: [], fmt: [], maxRows: 1000 }; this.d = st.sheets[name]; }
  Sheet.prototype.getLastRow = function () { const d = this.d.data; for (let i = d.length - 1; i >= 0; i--) if (d[i] && d[i].some(x => x !== '' && x !== null && x !== undefined)) return i + 1; return 0; };
  Sheet.prototype.getMaxRows = function () { return this.d.maxRows; };
  Sheet.prototype.insertRowsAfter = function (a, n) { this.d.maxRows += n; };
  Sheet.prototype.getRange = function (r, c, nr, nc) { return new Range(this.d, r, c, nr || 1, nc || 1); };
  Sheet.prototype.setRightToLeft = Sheet.prototype.setFrozenRows = function () { };
  Sheet.prototype.deleteRow = function (r) { this.d.data.splice(r - 1, 1); this.d.fmt.splice(r - 1, 1); };
  const ss = {
    getId: () => 'DEMO', getUrl: () => '', setSpreadsheetTimeZone() { },
    getSheetByName: n => (st.sheets[n] ? new Sheet(n) : null), insertSheet: n => new Sheet(n),
    getSheets: () => Object.keys(st.sheets).map(n => new Sheet(n)), deleteSheet() { }
  };
  function hashBytes(s) {
    const out = []; let h1 = 0x811c9dc5, h2 = 0x1234567;
    for (let k = 0; k < 32; k++) { for (let i = 0; i < s.length; i++) { h1 = RealMath.imul(h1 ^ s.charCodeAt(i), 16777619) >>> 0; h2 = RealMath.imul(h2 + s.charCodeAt(i) + k, 2246822519) >>> 0; } const b = (h1 ^ (h2 >>> 7) ^ k) & 255; out.push(b > 127 ? b - 256 : b); }
    return out;
  }
  const SpreadsheetApp = { openById: () => ss, getActiveSpreadsheet: () => ss, create: () => ss };
  const PropertiesService = { getScriptProperties: () => ({
    getProperty: k => (k in st.props ? st.props[k] : null), setProperty: (k, v) => { st.props[k] = String(v); },
    deleteProperty: k => { delete st.props[k]; }, getProperties: () => Object.assign({}, st.props) }) };
  const CacheService = { getScriptCache: () => ({
    get: k => (st.cache[k] && st.cache[k].e > clock() ? st.cache[k].v : null),
    put: (k, v, s) => { st.cache[k] = { v, e: clock() + (s || 600) * 1000 }; },
    remove: k => { delete st.cache[k]; }, removeAll: ks => ks.forEach(k => { delete st.cache[k]; }) }) };
  const LockService = { getScriptLock: () => ({ tryLock: () => true, waitLock() { }, releaseLock() { } }) };
  const Utilities = {
    formatDate: fmtDate, sleep() { }, DigestAlgorithm: { SHA_256: 1 }, Charset: { UTF_8: 1 },
    getUuid: () => 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, c => { const r = FMath.random() * 16 | 0; return (c === 'x' ? r : (r & 3 | 8)).toString(16); }),
    computeDigest: (a, s) => hashBytes(s)
  };
  const Logger = { log() { } };
  const HtmlService = {};

  /* ======== Code.gs الأصلي بدون أي تعديل (الوقت والعشوائية متحكَّم فيهم عشان كل الأجهزة تطلع نفس النتيجة) ======== */
  const G = (function (Date, Math) {
    __CODE__
    return { api, setup };
  })(FDate, FMath);
  /* ============================================================================================================ */

  function seed() {
    G.setup();
    const api = G.api;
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
      { carType: 'هايلكس', pay: { method: 'card' }, items: [{ productId: id('شاي مغربي بالنعناع'), qty: 1 }, { productId: id('شباتي زعتر'), qty: 1, note: 'حار' }], go: 'ready' }
    ];
    orders.forEach(o => {
      const r = api('createOrder', run, o).data;
      api('setStatus', kit, { id: r.id, status: 'preparing' });
      api('setStatus', kit, { id: r.id, status: 'ready' });
      if (o.go === 'delivered') api('deliverOrder', run, { id: r.id });
    });
    api('logout', sup); api('logout', run); api('logout', kit);
  }

  /* ---------- محرّك العمليات ---------- */
  const READ = new Set(['bootstrap', 'active', 'lookupCustomer', 'shiftPreview', 'listShifts', 'dashboard', 'listUsers',
    'listProducts', 'listPayAccounts', 'listExpenses', 'listCustomers', 'listLog', 'listTrucks']);
  let epoch = null, applied = [], lastTs = 0, remote = [];
  const pending = new Map();
  let MODE = 'loading', dbc = null, canWrite = true, unsubOps = null, started = false, readyResolve;
  const ready = new Promise(r => { readyResolve = r; });

  function within(ts, seedNum, fn) { FIXED = ts; RNG = mulberry(seedNum); try { return fn(); } finally { FIXED = null; RNG = null; } }
  function rebuild() {
    if (!epoch) return;
    const list = [{ id: '__seed' }].concat(remote.concat([...pending.values()].filter(o => o.e === epoch.n && !remote.some(r => r.id === o.id)))
      .sort((a, b) => (a.ts - b.ts) || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0)));
    const prefixOk = applied.length > 0 && applied.length <= list.length && applied.every((id, i) => list[i].id === id);
    if (!prefixOk) {
      st = { sheets: {}, props: {}, cache: {} };
      within(epoch.ts, epoch.n * 7919 + 1, seed);
      applied = ['__seed']; lastTs = epoch.ts;
    }
    for (let i = applied.length; i < list.length; i++) {
      const op = list[i];
      within(op.ts, hstr(op.id), () => G.api(op.a, op.t, op.p));
      applied.push(op.id); lastTs = Math.max(lastTs, op.ts);
    }
  }
  function kick() { try { if (typeof S !== 'undefined' && S.token) { S.ver = ''; poll(); } } catch (e) { } }
  function setStatus(text) { const el = document.getElementById('demo-sync'); if (el) el.textContent = text; }

  function call(a, t, p) {
    if (READ.has(a)) return G.api(a, t, p);
    const ts = Math.max(RealDate.now(), lastTs + 1);
    const op = { id: ts.toString(36) + RealMath.random().toString(36).slice(2, 8), e: epoch.n, ts, a, t: t || null, p: JSON.parse(JSON.stringify(p || {})) };
    const res = within(op.ts, hstr(op.id), () => G.api(a, t, p));
    if (!res || !res.ok) { rebuild(); return res; }   // ما نحفظ العمليات اللي فشلت
    pending.set(op.id, op); applied.push(op.id); lastTs = ts;
    persist(op);
    return res;
  }
  function persist(op) {
    if (MODE === 'shared' && canWrite) {
      dbc.collection('ops').doc(op.id).set(op).catch(e => {
        if (e && e.code === 'invalid_argument') { canWrite = false; setStatus('تقدر تشوف البيانات المشتركة، بس تغييراتك تبقى على جهازك'); saveLocal(); }
      });
    } else saveLocal();
  }

  /* ---------- وضع الجهاز الواحد ---------- */
  const LKEY = 'tt_demo_ops_v2';
  function saveLocal() {
    if (MODE === 'shared') return;
    try { LS.setItem(LKEY, JSON.stringify({ epoch, ops: [...pending.values()] })); } catch (e) { }
  }
  function loadLocal() {
    let saved = null; try { saved = JSON.parse(LS.getItem(LKEY) || 'null'); } catch (e) { }
    epoch = (saved && saved.epoch) || { n: 1, ts: RealDate.now() };
    pending.clear(); ((saved && saved.ops) || []).forEach(o => pending.set(o.id, o));
    remote = []; applied = []; rebuild();
  }
  function startLocal(why) {
    if (started) return;
    started = true; MODE = 'local';
    if (unsubOps) unsubOps();
    loadLocal(); saveLocal();
    setStatus(why === 'signed-out' ? 'على هذا الجهاز فقط — سجّل دخولك في Claude عشان التزامن بين الأجهزة' : 'على هذا الجهاز فقط');
    window.addEventListener('storage', e => { if (e.key === LKEY) { loadLocal(); kick(); } });
    readyResolve();
  }

  /* ---------- وضع التزامن بين الأجهزة ---------- */
  function subscribeOps() {
    if (unsubOps) unsubOps();
    remote = []; applied = [];
    unsubOps = dbc.collection('ops').where('e', '==', epoch.n).onSnapshot(q => {
      remote = q.docs.map(d => d.data());
      remote.forEach(o => pending.delete(o.id));
      rebuild();
      if (!started) { started = true; MODE = 'shared'; setStatus('متزامن بين الأجهزة ✓'); readyResolve(); }
      else kick();
    }, () => startLocal('error'));
  }
  async function init() {
    try { dbc = await window.claude.use('db'); } catch (e) { dbc = null; }
    if (!dbc) return startLocal('signed-out');
    const timer = setTimeout(() => startLocal('timeout'), 10000);
    const epRef = dbc.doc('meta/epoch');
    epRef.onSnapshot(s => {
      if (!s.exists) {
        if (!s.metadata.fromCache) epRef.set({ n: 1, ts: RealDate.now() }).catch(() => { clearTimeout(timer); startLocal('ro'); });
        return;
      }
      clearTimeout(timer);
      const ep = s.data();
      if (MODE === 'local') return;
      if (!epoch || ep.n !== epoch.n) {
        const changed = !!epoch;
        epoch = { n: ep.n, ts: ep.ts };
        pending.clear();
        subscribeOps();
        if (changed) kick();
      }
    }, () => { clearTimeout(timer); startLocal('error'); });
  }
  if (window.claude && window.claude.use) init(); else startLocal('signed-out');

  async function reset() {
    const next = { n: (epoch ? epoch.n : 0) + 1, ts: RealDate.now() };
    try { ['tt_token', 'tt_truck', 'tt_view'].forEach(k => TAB.removeItem(k)); } catch (e) { }
    if (MODE === 'shared' && canWrite) { try { await dbc.doc('meta/epoch').set(next); } catch (e) { } }
    else { try { LS.setItem(LKEY, JSON.stringify({ epoch: next, ops: [] })); } catch (e) { } }
    location.reload();
  }

  return { call, ready, reset };
})();

window.google = { script: { get run() {
  let ok = () => {}, fail = () => {};
  const r = {
    withSuccessHandler(f) { ok = f; return r; }, withFailureHandler(f) { fail = f; return r; },
    api(a, t, p) { GAS.ready.then(() => setTimeout(() => { try { ok(JSON.parse(JSON.stringify(GAS.call(a, t, p)))); } catch (e) { console.error(e); fail(e); } }, 60)); }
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
#demo-sync{display:inline-block; margin-top:2px; padding:1px 10px; border-radius:999px; background:rgba(255,255,255,.12); color:#fff; font-weight:600}
body:has(.login) #demo{display:block}
</style>
`;

const hint = `<div id="demo">نسخة تجريبية — جرّب الرموز:<br>
<b>1111</b> مدير عام · <b>2222</b> أدمن · <b>3333</b> مندوب · <b>4444</b> مطبخ<br>
<span id="demo-sync">جاري الاتصال…</span><br>
<button onclick="GAS.reset()">إعادة ضبط البيانات</button></div>`;

function demoApp() {
  // كل تبويب/جهاز له دخول مستقل (sessionStorage)
  let a = inc('App.html');
  a = a.replace(/localStorage\.(getItem|setItem|removeItem)\('tt_(token|truck|view)'/g, (m, f, k) => 'TAB.' + f + "('tt_" + k + "'");
  a = a.split('localStorage.getItem(modeKey())').join('TAB.getItem(modeKey())').split('localStorage.setItem(modeKey()').join('TAB.setItem(modeKey()');
  return a.replace('<script>', '<script>\nconst TAB = (() => { try { sessionStorage.setItem("__t","1"); return sessionStorage; } catch (e) { const m = {}; return { getItem: k => (k in m ? m[k] : null), setItem: (k, v) => { m[k] = String(v); }, removeItem: k => { delete m[k]; } }; } })();');
}

// TAB is needed by GAS.reset, so the App script (which defines it) must load first is not required: reset runs on click.
let html = inc('Index.html')
  .replace("<?!= include('Styles'); ?>", () => inc('Styles.html'))
  .replace('<base target="_top">', '<title>شاي وشباتي — تجربة</title>\n  <meta name="viewport" content="width=device-width, initial-scale=1">')
  .replace('<div id="toast"></div>', () => '<div id="toast"></div>\n  ' + hint)
  .replace("<?!= include('App'); ?>", () => mock.replace('__CODE__', () => code) + demoApp());
const out = process.argv[2] || require('path').join(__dirname, 'index.html');
fs.writeFileSync(out, html);
console.log('built', html.length, 'bytes ->', out);

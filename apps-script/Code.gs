/**
 * نظام الفود ترك — شاي وشباتي
 * الباك اند: Google Apps Script
 * قاعدة البيانات: Google Sheets
 *
 * أول مرة: شغّل الدالة setup() من المحرر، وبعدين انشر المشروع كـ Web App.
 * تنبيه: لا تغيّر ترتيب الأعمدة في الشيت، النظام يقرأ الأعمدة بالترتيب.
 */

const TZ = 'Asia/Riyadh';

/* ============================== الجداول ============================== */

const SCHEMA = {
  Trucks:      ['id', 'name', 'active', 'createdAt'],
  Users:       ['id', 'truckId', 'name', 'role', 'pinHash', 'active', 'createdAt'],
  Sessions:    ['token', 'userId', 'createdAt'],
  Products:    ['id', 'truckId', 'name', 'price', 'cost', 'sugar', 'active', 'sort', 'createdAt'],
  Customers:   ['id', 'truckId', 'carType', 'plate', 'plateKey', 'phone', 'name', 'ordersCount', 'totalSpent', 'firstAt', 'lastAt', 'lastItems'],
  Orders:      ['id', 'truckId', 'dayNo', 'date', 'createdAt', 'status', 'customerId', 'carType', 'plate', 'phone',
                'itemsText', 'itemsJson', 'total', 'cost', 'paid', 'payMethod', 'transferTo', 'paidAt', 'paidById', 'paidByName',
                'runnerId', 'runnerName', 'kitchenId', 'kitchenName', 'startedAt', 'readyAt', 'deliveredAt', 'cancelReason', 'cancelledBy'],
  OrderItems:  ['orderId', 'truckId', 'date', 'productId', 'name', 'qty', 'price', 'cost', 'sugar', 'note'],
  PayAccounts: ['id', 'truckId', 'label', 'number', 'isDefault', 'active'],
  Expenses:    ['id', 'truckId', 'date', 'category', 'amount', 'note', 'userName', 'createdAt'],
  Shifts:      ['id', 'truckId', 'userId', 'userName', 'fromAt', 'closedAt', 'ordersCount', 'cashExpected', 'cashActual', 'diff', 'cardTotal', 'transferTotal', 'note'],
  Settings:    ['truckId', 'key', 'value'],
  Log:         ['ts', 'truckId', 'userName', 'action', 'details']
};

const SHEET_NAMES = {
  Trucks: 'الفروع', Users: 'المستخدمين', Sessions: 'الجلسات', Products: 'المنتجات',
  Customers: 'العملاء', Orders: 'الطلبات', OrderItems: 'تفاصيل_الطلبات', PayAccounts: 'حسابات_التحويل',
  Expenses: 'المصاريف', Shifts: 'الورديات', Settings: 'الإعدادات', Log: 'السجل'
};

const LABELS = {
  id: 'المعرّف', truckId: 'الفرع', name: 'الاسم', active: 'مفعّل', createdAt: 'تاريخ الإضافة',
  role: 'الصلاحية', pinHash: 'الرمز (مشفّر)', token: 'الجلسة', userId: 'المستخدم',
  price: 'سعر البيع', cost: 'التكلفة', sugar: 'خيارات السكر', sort: 'الترتيب',
  carType: 'نوع السيارة', plate: 'اللوحة', plateKey: 'مفتاح اللوحة', phone: 'الجوال',
  ordersCount: 'عدد الطلبات', totalSpent: 'إجمالي المدفوع', firstAt: 'أول زيارة', lastAt: 'آخر زيارة', lastItems: 'آخر طلب',
  dayNo: 'رقم الطلب', date: 'التاريخ', status: 'الحالة', customerId: 'العميل',
  itemsText: 'الطلب', itemsJson: 'بيانات الطلب', total: 'الإجمالي', paid: 'مدفوع', payMethod: 'طريقة الدفع',
  transferTo: 'محوّل على', paidAt: 'وقت الدفع', paidById: 'استلم الفلوس (معرّف)', paidByName: 'استلم الفلوس',
  runnerId: 'أخذ الطلب (معرّف)', runnerName: 'أخذ الطلب', kitchenId: 'جهّزه (معرّف)', kitchenName: 'جهّزه',
  startedAt: 'بدأ التجهيز', readyAt: 'جاهز', deliveredAt: 'تم التسليم', cancelReason: 'سبب الإلغاء', cancelledBy: 'ألغاه',
  orderId: 'رقم الطلب', productId: 'المنتج', qty: 'الكمية', note: 'ملاحظة',
  label: 'اسم الحساب', number: 'رقم الحساب', isDefault: 'افتراضي',
  category: 'البند', amount: 'المبلغ', userName: 'المستخدم',
  fromAt: 'من', closedAt: 'تم التقفيل', cashExpected: 'الكاش المفروض', cashActual: 'الكاش الفعلي', diff: 'الفرق',
  cardTotal: 'شبكة', transferTotal: 'تحويل', key: 'الإعداد', value: 'القيمة', ts: 'الوقت', action: 'العملية', details: 'التفاصيل'
};

// أعمدة تتخزن كنص (عشان أصفار الجوال والتواريخ ما تتغيّر)
const TEXT_COLS = {
  id: 1, truckId: 1, userId: 1, customerId: 1, orderId: 1, productId: 1, token: 1, pinHash: 1,
  date: 1, createdAt: 1, startedAt: 1, readyAt: 1, deliveredAt: 1, paidAt: 1, firstAt: 1, lastAt: 1,
  closedAt: 1, fromAt: 1, ts: 1, phone: 1, plate: 1, plateKey: 1, number: 1, transferTo: 1,
  paidById: 1, runnerId: 1, kitchenId: 1, key: 1, value: 1, lastItems: 1, itemsJson: 1
};

const ROLES = { super: 'مدير عام', admin: 'أدمن', runner: 'مندوب السيارات', kitchen: 'المطبخ' };
const SUGAR = { '': 'سكر عادي', extra: 'سكر زيادة', stevia: 'ستيفيا', none: 'بدون سكر' };
const PAY = { cash: 'كاش', card: 'شبكة', transfer: 'تحويل' };
const STATUS = { new: 'جديد', preparing: 'يتجهز', ready: 'جاهز', delivered: 'تم التسليم', cancelled: 'ملغي' };
const EXPENSE_CATS = ['مواد خام', 'غاز', 'فحم', 'بنزين', 'إيجار', 'رواتب', 'صيانة', 'تغليف وأكواب', 'أخرى'];

/* ============================== الواجهة ============================== */

function doGet() {
  return HtmlService.createTemplateFromFile('Index').evaluate()
    .setTitle('شاي وشباتي')
    .addMetaTag('viewport', 'width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no')
    .addMetaTag('mobile-web-app-capable', 'yes')
    .addMetaTag('apple-mobile-web-app-capable', 'yes')
    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
}

function include(file) {
  return HtmlService.createHtmlOutputFromFile(file).getContent();
}

/* ============================== التجهيز ============================== */

/**
 * شغّلها مرة وحدة من المحرر.
 * تسوي الشيتات وتضيف بيانات البداية، وما تمسح أي بيانات موجودة.
 */
function setup() {
  const props = PropertiesService.getScriptProperties();
  let ss = null;
  const savedId = props.getProperty('SHEET_ID');
  if (savedId) ss = SpreadsheetApp.openById(savedId);
  if (!ss) {
    try { ss = SpreadsheetApp.getActiveSpreadsheet(); } catch (e) { ss = null; }
  }
  if (!ss) ss = SpreadsheetApp.create('قاعدة بيانات الفود ترك');
  props.setProperty('SHEET_ID', ss.getId());
  if (!props.getProperty('SALT')) props.setProperty('SALT', Utilities.getUuid());
  ss.setSpreadsheetTimeZone(TZ);
  ss_.c = ss;

  Object.keys(SCHEMA).forEach(function (key) { ensureSheet_(ss, key); });

  if (readAll_('Trucks').length === 0) {
    const tid = 'T1';
    append_('Trucks', { id: tid, name: 'شاي وشباتي', active: true, createdAt: now_() });
    const users = [
      { name: 'الأدمن الأول', role: 'super', pin: '1111' },
      { name: 'الأدمن الثاني', role: 'admin', pin: '2222' },
      { name: 'مندوب السيارات', role: 'runner', pin: '3333' },
      { name: 'المطبخ', role: 'kitchen', pin: '4444' }
    ];
    appendRows_('Users', users.map(function (u) {
      return { id: id_('U'), truckId: tid, name: u.name, role: u.role, pinHash: hash_(u.pin), active: true, createdAt: now_() };
    }));
    const products = [
      ['شاي أحمر', 3, 0.7, true], ['شاي حليب', 5, 1.5, true], ['كرك', 5, 1.5, true],
      ['شاي أخضر', 4, 1, true], ['شاي مغربي بالنعناع', 5, 1.2, true],
      ['شباتي جبن', 8, 3, false], ['شباتي زعتر', 7, 2.5, false],
      ['شباتي لبنة', 8, 3, false], ['شباتي نوتيلا', 10, 4, false]
    ];
    appendRows_('Products', products.map(function (p, i) {
      return { id: id_('P'), truckId: tid, name: p[0], price: p[1], cost: p[2], sugar: p[3], active: true, sort: i + 1, createdAt: now_() };
    }));
    appendRows_('Settings', [{ truckId: tid, key: 'alertMinutes', value: '7' }]);
  }

  const def = ss.getSheetByName('Sheet1') || ss.getSheetByName('ورقة1');
  if (def && ss.getSheets().length > 1 && def.getLastRow() === 0) ss.deleteSheet(def);
  CacheService.getScriptCache().removeAll(Object.keys(SCHEMA).map(function (k) { return 't_' + k; }));
  Logger.log('تم التجهيز ✅ رابط الشيت: ' + ss.getUrl());
  Logger.log('رموز الدخول: 1111 (مدير عام) — 2222 (أدمن) — 3333 (مندوب) — 4444 (مطبخ). غيّرها من لوحة الإدارة.');
}

function ensureSheet_(ss, key) {
  const name = SHEET_NAMES[key];
  const cols = SCHEMA[key];
  let s = ss.getSheetByName(name);
  if (!s) s = ss.insertSheet(name);
  s.setRightToLeft(true);
  const head = s.getRange(1, 1, 1, cols.length);
  head.setValues([cols.map(function (c) { return LABELS[c] || c; })]);
  head.setFontWeight('bold').setBackground('#0ea5e9').setFontColor('#ffffff');
  s.setFrozenRows(1);
  cols.forEach(function (c, i) {
    if (TEXT_COLS[c]) s.getRange(2, i + 1, Math.max(s.getMaxRows() - 1, 1), 1).setNumberFormat('@');
  });
  return s;
}

/* ============================== أدوات عامة ============================== */

function ss_() {
  if (ss_.c) return ss_.c;
  const id = PropertiesService.getScriptProperties().getProperty('SHEET_ID');
  if (!id) throw err_('النظام ما تجهّز للحين. شغّل الدالة setup من محرر Apps Script أول.');
  ss_.c = SpreadsheetApp.openById(id);
  return ss_.c;
}

function sh_(key) {
  const s = ss_().getSheetByName(SHEET_NAMES[key]);
  if (!s) throw err_('الشيت «' + SHEET_NAMES[key] + '» مو موجود. شغّل setup مرة ثانية.');
  return s;
}

function err_(msg) { const e = new Error(msg); e.userMsg = msg; return e; }
function authErr_() { const e = err_('انتهت الجلسة، سجّل دخولك مرة ثانية'); e.auth = true; return e; }

function now_() { return Utilities.formatDate(new Date(), TZ, 'yyyy-MM-dd HH:mm:ss'); }
function today_() { return Utilities.formatDate(new Date(), TZ, 'yyyy-MM-dd'); }
function dayShift_(date, days) {
  const p = date.split('-');
  const d = new Date(Date.UTC(+p[0], p[1] - 1, +p[2] + days));
  return Utilities.formatDate(d, 'UTC', 'yyyy-MM-dd');
}

/** يحوّل نص الوقت (بتوقيت الرياض) لميلي ثانية */
function ms_(s) {
  if (!s) return 0;
  if (s instanceof Date) return s.getTime();
  const m = String(s).match(/^(\d{4})-(\d{2})-(\d{2})[ T](\d{2}):(\d{2})(?::(\d{2}))?/);
  if (!m) return 0;
  return Date.UTC(+m[1], m[2] - 1, +m[3], +m[4] - 3, +m[5], +(m[6] || 0));
}

function num_(v) { const n = Number(v); return isFinite(n) ? n : 0; }
function r2_(n) { return Math.round(num_(n) * 100) / 100; }
function bool_(v) { return v === true || v === 'TRUE' || v === 'true' || v === 1 || v === '1'; }
function str_(v) { return v === null || v === undefined ? '' : String(v); }
function clean_(v, max) { return str_(v).replace(/[\r\n\t]+/g, ' ').trim().slice(0, max || 100); }
function id_(prefix) {
  return prefix + Date.now().toString(36).toUpperCase() + Math.random().toString(36).slice(2, 6).toUpperCase();
}
function validDate_(d) { return /^\d{4}-\d{2}-\d{2}$/.test(str_(d)); }

function digits_(s) {
  return str_(s).replace(/[٠-٩]/g, function (d) { return String(d.charCodeAt(0) - 1632); })
    .replace(/[۰-۹]/g, function (d) { return String(d.charCodeAt(0) - 1776); });
}
function normPlate_(s) {
  return digits_(s).replace(/[\s\-_.]+/g, '').replace(/[أإآٱ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي')
    .replace(/[\u064B-\u0652\u0640]/g, '').toUpperCase();
}
function normPhone_(s) {
  let p = digits_(s).replace(/\D/g, '');
  if (p.indexOf('00966') === 0) p = p.slice(5);
  if (p.indexOf('966') === 0) p = p.slice(3);
  if (p.length === 9 && p.charAt(0) === '5') p = '0' + p;
  return p;
}

function hash_(pin) {
  const salt = PropertiesService.getScriptProperties().getProperty('SALT') || '';
  const bytes = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, salt + ':' + pin, Utilities.Charset.UTF_8);
  return bytes.map(function (b) { return ('0' + (b & 255).toString(16)).slice(-2); }).join('');
}

function withLock_(fn) {
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(20000)) throw err_('النظام مشغول شوي، جرّب مرة ثانية');
  try { return fn(); } finally { lock.releaseLock(); }
}

/* ============================== قراءة وكتابة الشيت ============================== */

function normCell_(v) {
  if (v instanceof Date) return Utilities.formatDate(v, TZ, 'yyyy-MM-dd HH:mm:ss').replace(' 00:00:00', '');
  return v;
}

function toObj_(cols, row, rowNum) {
  const o = { _row: rowNum };
  for (let j = 0; j < cols.length; j++) o[cols[j]] = normCell_(row[j]);
  return o;
}

function readAll_(key) {
  const s = sh_(key);
  const last = s.getLastRow();
  if (last < 2) return [];
  const cols = SCHEMA[key];
  return s.getRange(2, 1, last - 1, cols.length).getValues()
    .map(function (r, i) { return toObj_(cols, r, i + 2); })
    .filter(function (o) { return str_(o[cols[0]]) !== ''; });
}

function readTail_(key, count) {
  const s = sh_(key);
  const last = s.getLastRow();
  if (last < 2) return [];
  const start = Math.max(2, last - count + 1);
  const cols = SCHEMA[key];
  return s.getRange(start, 1, last - start + 1, cols.length).getValues()
    .map(function (r, i) { return toObj_(cols, r, start + i); })
    .filter(function (o) { return str_(o[cols[0]]) !== ''; });
}

function appendRows_(key, objs) {
  if (!objs.length) return;
  const s = sh_(key);
  const cols = SCHEMA[key];
  const start = s.getLastRow() + 1;
  const need = start + objs.length - 1;
  if (need > s.getMaxRows()) s.insertRowsAfter(s.getMaxRows(), Math.max(500, need - s.getMaxRows()));
  const rng = s.getRange(start, 1, objs.length, cols.length);
  const fmt = cols.map(function (c) { return TEXT_COLS[c] ? '@' : 'General'; });
  rng.setNumberFormats(objs.map(function () { return fmt; }));
  rng.setValues(objs.map(function (o) {
    return cols.map(function (c) { return o[c] === undefined || o[c] === null ? '' : o[c]; });
  }));
  bust_(key);
}

function append_(key, obj) { appendRows_(key, [obj]); }

function findRow_(key, id) {
  const s = sh_(key);
  const last = s.getLastRow();
  if (last < 2 || !id) return null;
  const cell = s.getRange(2, 1, last - 1, 1).createTextFinder(String(id)).matchEntireCell(true).findNext();
  if (!cell) return null;
  const r = cell.getRow();
  const cols = SCHEMA[key];
  return toObj_(cols, s.getRange(r, 1, 1, cols.length).getValues()[0], r);
}

function update_(key, rowNum, patch) {
  const s = sh_(key);
  const cols = SCHEMA[key];
  const rng = s.getRange(rowNum, 1, 1, cols.length);
  const cur = rng.getValues()[0];
  cols.forEach(function (c, j) { if (patch.hasOwnProperty(c)) cur[j] = patch[c]; });
  rng.setValues([cur]);
  bust_(key);
}

function deleteRow_(key, rowNum) { sh_(key).deleteRow(rowNum); bust_(key); }

// كاش للجداول الصغيرة (المستخدمين والمنتجات والإعدادات…)
const CACHED = { Trucks: 1, Users: 1, Products: 1, PayAccounts: 1, Settings: 1 };

function cached_(key) {
  if (!CACHED[key]) return readAll_(key);
  const c = CacheService.getScriptCache();
  const hit = c.get('t_' + key);
  if (hit) return JSON.parse(hit);
  const data = readAll_(key);
  try { c.put('t_' + key, JSON.stringify(data), 600); } catch (e) { /* كبير على الكاش */ }
  return data;
}

function bust_(key) { if (CACHED[key]) CacheService.getScriptCache().remove('t_' + key); }

function log_(ctx, action, details) {
  try {
    append_('Log', { ts: now_(), truckId: ctx.truckId, userName: ctx.user.name, action: action, details: clean_(details, 300) });
  } catch (e) { /* السجل ما يوقف الشغل */ }
}

/* ============================== الدخول والصلاحيات ============================== */

const R_ALL = ['admin', 'runner', 'kitchen'];
const R_RUN = ['admin', 'runner'];
const R_KIT = ['admin', 'kitchen'];
const R_ADM = ['admin'];
const R_SUP = [];

/** نقطة الدخول الوحيدة اللي تكلمها الواجهة */
function api(action, token, payload) {
  try {
    const p = payload || {};
    if (action === 'login') return { ok: true, data: login_(p) };
    const ctx = auth_(token, p.truckId);
    const a = ACTIONS[action];
    if (!a) throw err_('طلب غير معروف');
    if (ctx.user.role !== 'super' && a.roles.indexOf(ctx.user.role) < 0) throw err_('ما عندك صلاحية لهذي العملية');
    return { ok: true, data: a.run(ctx, p, token) };
  } catch (e) {
    return { ok: false, error: e.userMsg || ('صار خطأ: ' + e.message), auth: !!e.auth };
  }
}

function login_(p) {
  const pin = digits_(p.pin).trim();
  if (!/^\d{4,6}$/.test(pin)) throw err_('الرمز لازم يكون من 4 إلى 6 أرقام');
  const h = hash_(pin);
  const user = cached_('Users').filter(function (u) { return u.pinHash === h && bool_(u.active); })[0];
  if (!user) { Utilities.sleep(900); throw err_('الرمز غلط، جرّب مرة ثانية'); }
  const truck = cached_('Trucks').filter(function (t) { return t.id === user.truckId; })[0];
  if (user.role !== 'super' && (!truck || !bool_(truck.active))) throw err_('الفرع موقوف، كلّم الأدمن');
  const token = Utilities.getUuid().replace(/-/g, '') + Math.random().toString(36).slice(2, 10);
  append_('Sessions', { token: token, userId: user.id, createdAt: now_() });
  CacheService.getScriptCache().put('s_' + token, user.id, 21600);
  log_({ truckId: user.truckId, user: user }, 'دخول', ROLES[user.role]);
  return { token: token };
}

function auth_(token, truckId) {
  if (!token) throw authErr_();
  const c = CacheService.getScriptCache();
  let uid = c.get('s_' + token);
  if (!uid) {
    const s = findRow_('Sessions', token);
    if (!s) throw authErr_();
    uid = s.userId;
    c.put('s_' + token, uid, 21600);
  }
  const user = cached_('Users').filter(function (u) { return u.id === uid; })[0];
  if (!user || !bool_(user.active)) throw authErr_();
  let tid = user.truckId;
  if (user.role === 'super' && truckId && truckId !== tid) {
    const t = cached_('Trucks').filter(function (x) { return x.id === truckId; })[0];
    if (t) tid = t.id;
  }
  if (user.role !== 'super') {
    const truck = cached_('Trucks').filter(function (t) { return t.id === tid; })[0];
    if (!truck || !bool_(truck.active)) throw authErr_();
  }
  // المدير العام يتعامل كأدمن داخل أي فرع
  return { user: user, truckId: tid, isAdmin: user.role === 'admin' || user.role === 'super' };
}

/* ============================== بيانات مساعدة ============================== */

function settings_(tid) {
  const s = { alertMinutes: 7 };
  cached_('Settings').forEach(function (r) {
    if (r.truckId === tid) s[r.key] = r.value;
  });
  s.alertMinutes = Math.max(1, num_(s.alertMinutes) || 7);
  return s;
}

function products_(tid, all) {
  return cached_('Products')
    .filter(function (p) { return p.truckId === tid && (all || bool_(p.active)); })
    .sort(function (a, b) { return num_(a.sort) - num_(b.sort); })
    .map(function (p) {
      return { id: p.id, name: p.name, price: num_(p.price), cost: num_(p.cost), sugar: bool_(p.sugar), active: bool_(p.active), sort: num_(p.sort) };
    });
}

function payAccounts_(tid, all) {
  return cached_('PayAccounts')
    .filter(function (a) { return a.truckId === tid && (all || bool_(a.active)); })
    .map(function (a) { return { id: a.id, label: a.label, number: str_(a.number), isDefault: bool_(a.isDefault), active: bool_(a.active) }; });
}

function itemsText_(lines) {
  return lines.map(function (l) {
    return l.qty + '× ' + l.name + (l.sugar ? ' (' + SUGAR[l.sugar] + ')' : '') + (l.note ? ' — ' + l.note : '');
  }).join(' | ');
}

function slimOrder_(o) {
  let items = [];
  try { items = JSON.parse(o.itemsJson || '[]'); } catch (e) { items = []; }
  items = items.map(function (it) { return { productId: it.productId, name: it.name, qty: it.qty, price: it.price, sugar: it.sugar, note: it.note }; });
  return {
    id: o.id, dayNo: num_(o.dayNo), date: o.date, createdAt: o.createdAt, createdMs: ms_(o.createdAt),
    status: o.status, carType: str_(o.carType), plate: str_(o.plate), phone: str_(o.phone), customerId: str_(o.customerId),
    items: items, total: num_(o.total), paid: bool_(o.paid), payMethod: str_(o.payMethod), transferTo: str_(o.transferTo),
    paidByName: str_(o.paidByName), runnerId: str_(o.runnerId), runnerName: str_(o.runnerName), kitchenName: str_(o.kitchenName),
    startedMs: ms_(o.startedAt), readyMs: ms_(o.readyAt), deliveredMs: ms_(o.deliveredAt), cancelReason: str_(o.cancelReason)
  };
}

function bumpOrders_(tid) {
  const c = CacheService.getScriptCache();
  c.put('ver_' + tid, String(Date.now()), 21600);
  c.remove('act_' + tid);
}

function ordersVer_(tid) {
  const c = CacheService.getScriptCache();
  let v = c.get('ver_' + tid);
  if (!v) { v = String(Date.now()); c.put('ver_' + tid, v, 21600); }
  return v;
}

function getOrder_(ctx, id) {
  const o = findRow_('Orders', id);
  if (!o || o.truckId !== ctx.truckId) throw err_('الطلب مو موجود');
  return o;
}

function nextDayNo_(tid, date) {
  const props = PropertiesService.getScriptProperties();
  const key = 'n_' + tid + '_' + date;
  const cur = props.getProperty(key);
  if (!cur) {
    // تنظيف عدّادات الأيام القديمة
    const all = props.getProperties();
    Object.keys(all).forEach(function (k) {
      if (k.indexOf('n_' + tid + '_') === 0 && k !== key) props.deleteProperty(k);
    });
  }
  const n = num_(cur) + 1;
  props.setProperty(key, String(n));
  return n;
}

function findCustomer_(tid, plateKey, phone) {
  if (!plateKey && !phone) return null;
  const all = readAll_('Customers').filter(function (c) { return c.truckId === tid; });
  let c = null;
  if (plateKey) c = all.filter(function (x) { return x.plateKey === plateKey; })[0];
  if (!c && phone) c = all.filter(function (x) { return str_(x.phone) === phone && (!plateKey || !x.plateKey); })[0];
  return c || null;
}

function customerOut_(c) {
  if (!c) return null;
  let last = [];
  try { last = JSON.parse(c.lastItems || '[]'); } catch (e) { last = []; }
  return {
    id: c.id, carType: str_(c.carType), plate: str_(c.plate), phone: str_(c.phone), name: str_(c.name),
    ordersCount: num_(c.ordersCount), totalSpent: r2_(c.totalSpent), firstAt: c.firstAt, lastAt: c.lastAt, lastItems: last
  };
}

function addCustomerSpend_(customerId, total, sign) {
  if (!customerId) return;
  const c = findRow_('Customers', customerId);
  if (!c) return;
  update_('Customers', c._row, {
    ordersCount: Math.max(0, num_(c.ordersCount) + sign),
    totalSpent: Math.max(0, r2_(num_(c.totalSpent) + sign * total))
  });
}

function validPay_(ctx, method, transferTo) {
  if (!PAY[method]) throw err_('اختر طريقة الدفع');
  let to = '';
  if (method === 'transfer') {
    to = clean_(digits_(transferTo), 40);
    if (!to) {
      const def = payAccounts_(ctx.truckId).filter(function (a) { return a.isDefault; })[0];
      if (def) to = def.number;
    }
    if (!to) throw err_('اكتب الرقم اللي تم التحويل عليه');
  }
  return to;
}

/* ============================== العمليات ============================== */

const ACTIONS = {

  bootstrap: { roles: R_ALL, run: function (ctx) {
    const truck = cached_('Trucks').filter(function (t) { return t.id === ctx.truckId; })[0] || { id: ctx.truckId, name: '' };
    return {
      me: { id: ctx.user.id, name: ctx.user.name, role: ctx.user.role, roleName: ROLES[ctx.user.role] },
      truck: { id: truck.id, name: truck.name },
      trucks: ctx.user.role === 'super'
        ? cached_('Trucks').map(function (t) { return { id: t.id, name: t.name, active: bool_(t.active) }; }) : [],
      products: products_(ctx.truckId),
      payAccounts: payAccounts_(ctx.truckId),
      settings: settings_(ctx.truckId),
      sugar: SUGAR, pay: PAY, status: STATUS, roles: ROLES, expenseCats: EXPENSE_CATS,
      sheetUrl: ctx.isAdmin ? ss_().getUrl() : '',
      serverNow: Date.now()
    };
  } },

  logout: { roles: R_ALL, run: function (ctx, p, token) {
    CacheService.getScriptCache().remove('s_' + token);
    const s = findRow_('Sessions', token);
    if (s) deleteRow_('Sessions', s._row);
    return true;
  } },

  changeMyPin: { roles: R_ALL, run: function (ctx, p) {
    const pin = digits_(p.pin).trim();
    if (!/^\d{4,6}$/.test(pin)) throw err_('الرمز لازم يكون من 4 إلى 6 أرقام');
    const h = hash_(pin);
    if (cached_('Users').some(function (u) { return u.pinHash === h && u.id !== ctx.user.id; })) throw err_('هذا الرمز مستخدم، اختر رمز ثاني');
    const u = findRow_('Users', ctx.user.id);
    update_('Users', u._row, { pinHash: h });
    log_(ctx, 'تغيير الرمز', ctx.user.name);
    return true;
  } },

  /* ---------- الطلبات ---------- */

  lookupCustomer: { roles: R_RUN, run: function (ctx, p) {
    return customerOut_(findCustomer_(ctx.truckId, normPlate_(p.plate), normPhone_(p.phone)));
  } },

  createOrder: { roles: R_RUN, run: function (ctx, p) {
    const prods = products_(ctx.truckId);
    const lines = (p.items || []).map(function (i) {
      const pr = prods.filter(function (x) { return x.id === i.productId; })[0];
      if (!pr) throw err_('فيه منتج مو متوفر، حدّث الصفحة');
      const qty = Math.max(1, Math.min(99, parseInt(i.qty, 10) || 1));
      const sugar = pr.sugar && SUGAR.hasOwnProperty(i.sugar) ? i.sugar : '';
      return { productId: pr.id, name: pr.name, qty: qty, price: pr.price, cost: pr.cost, sugar: sugar, note: clean_(i.note, 80) };
    });
    if (!lines.length) throw err_('اختر منتج واحد على الأقل');
    const total = r2_(lines.reduce(function (s, l) { return s + l.qty * l.price; }, 0));
    const cost = r2_(lines.reduce(function (s, l) { return s + l.qty * l.cost; }, 0));
    const carType = clean_(p.carType, 40);
    const plate = clean_(digits_(p.plate), 20);
    const plateKey = normPlate_(plate);
    const phone = normPhone_(p.phone).slice(0, 15);
    if (!p.pay || !p.pay.method) throw err_('اختر طريقة الدفع: كاش أو شبكة أو تحويل');
    const pay = { method: p.pay.method, to: validPay_(ctx, p.pay.method, p.pay.transferTo) };
    const lastItems = JSON.stringify(lines.map(function (l) { return { productId: l.productId, qty: l.qty, sugar: l.sugar, note: l.note }; }));

    const out = withLock_(function () {
      const date = today_();
      const ts = now_();
      const dayNo = nextDayNo_(ctx.truckId, date);
      let customerId = '';
      let cust = findCustomer_(ctx.truckId, plateKey, phone);
      if (cust) {
        customerId = cust.id;
        const patch = { lastAt: ts, lastItems: lastItems };
        if (carType) patch.carType = carType;
        if (phone) patch.phone = phone;
        if (plate && !cust.plateKey) { patch.plate = plate; patch.plateKey = plateKey; }
        if (pay) { patch.ordersCount = num_(cust.ordersCount) + 1; patch.totalSpent = r2_(num_(cust.totalSpent) + total); }
        update_('Customers', cust._row, patch);
      } else if (plateKey || phone) {
        customerId = id_('C');
        append_('Customers', {
          id: customerId, truckId: ctx.truckId, carType: carType, plate: plate, plateKey: plateKey, phone: phone, name: '',
          ordersCount: pay ? 1 : 0, totalSpent: pay ? total : 0, firstAt: ts, lastAt: ts, lastItems: lastItems
        });
      }
      const order = {
        id: id_('O'), truckId: ctx.truckId, dayNo: dayNo, date: date, createdAt: ts, status: 'new', customerId: customerId,
        carType: carType, plate: plate, phone: phone, itemsText: itemsText_(lines),
        itemsJson: JSON.stringify(lines.map(function (l) { return { productId: l.productId, name: l.name, qty: l.qty, price: l.price, cost: l.cost, sugar: l.sugar, note: l.note }; })),
        total: total, cost: cost, paid: !!pay, payMethod: pay ? pay.method : '', transferTo: pay ? pay.to : '',
        paidAt: pay ? ts : '', paidById: pay ? ctx.user.id : '', paidByName: pay ? ctx.user.name : '',
        runnerId: ctx.user.id, runnerName: ctx.user.name
      };
      append_('Orders', order);
      appendRows_('OrderItems', lines.map(function (l) {
        return { orderId: order.id, truckId: ctx.truckId, date: date, productId: l.productId, name: l.name, qty: l.qty, price: l.price, cost: l.cost, sugar: l.sugar ? SUGAR[l.sugar] : '', note: l.note };
      }));
      return order;
    });
    bumpOrders_(ctx.truckId);
    log_(ctx, 'طلب جديد', '#' + out.dayNo + ' — ' + out.itemsText + ' — ' + total + ' ر.س');
    return slimOrder_(out);
  } },

  active: { roles: R_ALL, run: function (ctx, p) {
    const ver = ordersVer_(ctx.truckId);
    if (p.ver && String(p.ver) === ver) return { same: true, ver: ver, serverNow: Date.now() };
    const c = CacheService.getScriptCache();
    const hit = c.get('act_' + ctx.truckId);
    let orders;
    if (hit) orders = JSON.parse(hit);
    else {
      const today = today_();
      orders = readTail_('Orders', 700).filter(function (o) {
        return o.truckId === ctx.truckId && (o.date === today || (o.status !== 'delivered' && o.status !== 'cancelled'));
      }).map(slimOrder_);
      try { c.put('act_' + ctx.truckId, JSON.stringify(orders), 21600); } catch (e) { /* كبير */ }
    }
    return { ver: ver, orders: orders, serverNow: Date.now() };
  } },

  setStatus: { roles: R_KIT, run: function (ctx, p) {
    const res = withLock_(function () {
      const o = getOrder_(ctx, p.id);
      const ts = now_();
      if (p.status === 'preparing') {
        if (o.status !== 'new') throw err_('الطلب حالته تغيّرت، حدّث الشاشة');
        update_('Orders', o._row, { status: 'preparing', startedAt: ts, kitchenId: ctx.user.id, kitchenName: ctx.user.name });
      } else if (p.status === 'ready') {
        if (o.status !== 'new' && o.status !== 'preparing') throw err_('الطلب حالته تغيّرت، حدّث الشاشة');
        update_('Orders', o._row, { status: 'ready', readyAt: ts, startedAt: o.startedAt || ts, kitchenId: ctx.user.id, kitchenName: ctx.user.name });
      } else if (p.status === 'back' && ctx.isAdmin) {
        if (o.status !== 'ready') throw err_('ينفع بس للطلب الجاهز');
        update_('Orders', o._row, { status: 'preparing', readyAt: '' });
      } else throw err_('حالة غير معروفة');
      return o;
    });
    bumpOrders_(ctx.truckId);
    return { id: res.id };
  } },

  payOrder: { roles: R_RUN, run: function (ctx, p) {
    const to = validPay_(ctx, p.method, p.transferTo);
    const o = withLock_(function () {
      const o = getOrder_(ctx, p.id);
      if (o.status === 'cancelled') throw err_('الطلب ملغي');
      if (bool_(o.paid)) throw err_('الطلب مدفوع من قبل');
      const ts = now_();
      const patch = { paid: true, payMethod: p.method, transferTo: to, paidAt: ts, paidById: ctx.user.id, paidByName: ctx.user.name };
      if (p.deliver) {
        if (o.status !== 'ready' && !ctx.isAdmin) throw err_('الطلب ما جهز للحين');
        patch.status = 'delivered'; patch.deliveredAt = ts;
      }
      update_('Orders', o._row, patch);
      addCustomerSpend_(o.customerId, num_(o.total), 1);
      return o;
    });
    bumpOrders_(ctx.truckId);
    log_(ctx, 'دفع', '#' + o.dayNo + ' — ' + PAY[p.method] + (to ? ' على ' + to : '') + ' — ' + o.total + ' ر.س');
    return true;
  } },

  deliverOrder: { roles: R_RUN, run: function (ctx, p) {
    withLock_(function () {
      const o = getOrder_(ctx, p.id);
      if (!bool_(o.paid)) throw err_('أكّد الدفع أول');
      if (o.status === 'cancelled' || o.status === 'delivered') throw err_('الطلب حالته تغيّرت، حدّث الشاشة');
      if (o.status !== 'ready' && !ctx.isAdmin) throw err_('الطلب ما جهز للحين');
      update_('Orders', o._row, { status: 'delivered', deliveredAt: now_() });
    });
    bumpOrders_(ctx.truckId);
    return true;
  } },

  cancelOrder: { roles: R_RUN, run: function (ctx, p) {
    const reason = clean_(p.reason, 120);
    if (reason.length < 2) throw err_('اكتب سبب الإلغاء');
    const o = withLock_(function () {
      const o = getOrder_(ctx, p.id);
      if (o.status === 'cancelled') throw err_('الطلب ملغي من قبل');
      if (!ctx.isAdmin) {
        if (o.runnerId !== ctx.user.id) throw err_('تقدر تلغي طلباتك بس');
        if (bool_(o.paid) || o.status === 'delivered') throw err_('الطلب مدفوع أو مسلّم، الإلغاء من الأدمن بس');
      }
      update_('Orders', o._row, { status: 'cancelled', cancelReason: reason, cancelledBy: ctx.user.name });
      if (bool_(o.paid)) addCustomerSpend_(o.customerId, num_(o.total), -1);
      return o;
    });
    bumpOrders_(ctx.truckId);
    log_(ctx, 'إلغاء طلب', '#' + o.dayNo + ' — ' + o.total + ' ر.س — السبب: ' + reason);
    return true;
  } },

  /* ---------- الوردية ---------- */

  shiftPreview: { roles: R_RUN, run: function (ctx) { return shiftCalc_(ctx); } },

  closeShift: { roles: R_RUN, run: function (ctx, p) {
    const actualRaw = digits_(p.cashActual).trim();
    if (actualRaw === '' || !isFinite(Number(actualRaw))) throw err_('اكتب الكاش اللي معك');
    const s = shiftCalc_(ctx);
    const actual = r2_(actualRaw);
    const row = {
      id: id_('S'), truckId: ctx.truckId, userId: ctx.user.id, userName: ctx.user.name, fromAt: s.fromAt, closedAt: now_(),
      ordersCount: s.ordersCount, cashExpected: s.cash, cashActual: actual, diff: r2_(actual - s.cash),
      cardTotal: s.card, transferTotal: s.transfer, note: clean_(p.note, 200)
    };
    append_('Shifts', row);
    log_(ctx, 'تقفيل وردية', 'المفروض ' + s.cash + ' — الفعلي ' + actual + ' — الفرق ' + row.diff);
    return row;
  } },

  listShifts: { roles: R_RUN, run: function (ctx) {
    return readTail_('Shifts', 1500).filter(function (s) {
      return s.truckId === ctx.truckId && (ctx.isAdmin || s.userId === ctx.user.id);
    }).reverse().slice(0, 60);
  } },

  /* ---------- اللوحة ---------- */

  dashboard: { roles: R_ADM, run: function (ctx, p) { return dashboard_(ctx, p); } },

  /* ---------- الإدارة ---------- */

  listUsers: { roles: R_ADM, run: function (ctx, p) {
    // المدير العام يقدر يشوف موظفين كل الفروع مع اسم الفرع اللي شغالين عليه
    const all = !!(p && p.all) && ctx.user.role === 'super';
    const names = {};
    cached_('Trucks').forEach(function (t) { names[t.id] = t.name; });
    return cached_('Users').filter(function (u) { return all || u.truckId === ctx.truckId; }).map(function (u) {
      return { id: u.id, name: u.name, role: u.role, roleName: ROLES[u.role], active: bool_(u.active), createdAt: u.createdAt,
        truckId: u.truckId, truckName: names[u.truckId] || '' };
    });
  } },

  saveUser: { roles: R_ADM, run: function (ctx, p) {
    const name = clean_(p.name, 40);
    if (!name) throw err_('اكتب الاسم');
    if (!ROLES[p.role]) throw err_('اختر الصلاحية');
    if (p.role === 'super' && ctx.user.role !== 'super') throw err_('صلاحية المدير العام يعطيها المدير العام بس');
    const users = cached_('Users');
    const pin = digits_(p.pin).trim();
    let h = '';
    if (pin) {
      if (!/^\d{4,6}$/.test(pin)) throw err_('الرمز لازم يكون من 4 إلى 6 أرقام');
      h = hash_(pin);
      if (users.some(function (u) { return u.pinHash === h && u.id !== p.id; })) throw err_('هذا الرمز مستخدم، اختر رمز ثاني');
    }
    const active = p.active !== false;
    const isSup = ctx.user.role === 'super';
    // الفود ترك اللي يشتغل عليها الموظف: المدير العام يختار أي فرع، والأدمن فرعه بس
    const trucks = cached_('Trucks');
    let target = ctx.truckId;
    if (isSup && p.userTruck) {
      if (!trucks.some(function (t) { return t.id === p.userTruck; })) throw err_('الفرع مو موجود');
      target = p.userTruck;
    }
    const truckName = function (id) { const t = trucks.filter(function (x) { return x.id === id; })[0]; return t ? t.name : ''; };
    let res, moved = '';
    withLock_(function () {
      if (p.id) {
        const u = findRow_('Users', p.id);
        if (!u || (!isSup && u.truckId !== ctx.truckId)) throw err_('المستخدم مو موجود');
        if (u.role === 'super' && !isSup) throw err_('ما تقدر تعدّل المدير العام');
        const dest = (isSup && p.userTruck) ? target : u.truckId;
        const after = users.map(function (x) { return x.id === u.id ? { truckId: dest, role: p.role, active: active } : x; });
        const admins = after.filter(function (x) { return x.truckId === u.truckId && (x.role === 'admin' || x.role === 'super') && bool_(x.active); });
        if (!admins.length) throw err_('لازم يبقى أدمن واحد على الأقل في «' + truckName(u.truckId) + '»');
        const patch = { name: name, role: p.role, active: active };
        if (h) patch.pinHash = h;
        if (dest !== u.truckId) { patch.truckId = dest; moved = truckName(dest); }
        update_('Users', u._row, patch);
        res = u.id;
      } else {
        if (!h) throw err_('اكتب رمز الدخول');
        res = id_('U');
        append_('Users', { id: res, truckId: target, name: name, role: p.role, pinHash: h, active: active, createdAt: now_() });
        if (target !== ctx.truckId) moved = truckName(target);
      }
    });
    log_(ctx, p.id ? 'تعديل مستخدم' : 'إضافة مستخدم', name + ' — ' + ROLES[p.role] + (moved ? ' — على «' + moved + '»' : '') + (active ? '' : ' (موقوف)'));
    return res;
  } },

  listProducts: { roles: R_ADM, run: function (ctx) { return products_(ctx.truckId, true); } },

  saveProduct: { roles: R_ADM, run: function (ctx, p) {
    const name = clean_(p.name, 40);
    if (!name) throw err_('اكتب اسم المنتج');
    const price = r2_(digits_(p.price));
    const cost = r2_(digits_(p.cost));
    if (price <= 0) throw err_('اكتب سعر صحيح');
    if (cost < 0) throw err_('التكلفة غلط');
    const data = { name: name, price: price, cost: cost, sugar: !!p.sugar, active: p.active !== false, sort: num_(p.sort) || 99 };
    if (p.id) {
      const pr = findRow_('Products', p.id);
      if (!pr || pr.truckId !== ctx.truckId) throw err_('المنتج مو موجود');
      update_('Products', pr._row, data);
    } else {
      data.id = id_('P'); data.truckId = ctx.truckId; data.createdAt = now_();
      append_('Products', data);
    }
    log_(ctx, p.id ? 'تعديل منتج' : 'إضافة منتج', name + ' — بيع ' + price + ' / تكلفة ' + cost);
    return true;
  } },

  listPayAccounts: { roles: R_ADM, run: function (ctx) { return payAccounts_(ctx.truckId, true); } },

  savePayAccount: { roles: R_ADM, run: function (ctx, p) {
    const label = clean_(p.label, 40);
    const number = clean_(digits_(p.number), 40);
    if (!label || !number) throw err_('اكتب اسم الحساب والرقم');
    withLock_(function () {
      if (p.isDefault) {
        cached_('PayAccounts').forEach(function (a) {
          if (a.truckId === ctx.truckId && bool_(a.isDefault) && a.id !== p.id) update_('PayAccounts', a._row, { isDefault: false });
        });
      }
      const data = { label: label, number: number, isDefault: !!p.isDefault, active: p.active !== false };
      if (p.id) {
        const a = findRow_('PayAccounts', p.id);
        if (!a || a.truckId !== ctx.truckId) throw err_('الحساب مو موجود');
        update_('PayAccounts', a._row, data);
      } else {
        data.id = id_('A'); data.truckId = ctx.truckId;
        append_('PayAccounts', data);
      }
    });
    log_(ctx, 'حساب تحويل', label + ' — ' + number);
    return true;
  } },

  deletePayAccount: { roles: R_ADM, run: function (ctx, p) {
    const a = findRow_('PayAccounts', p.id);
    if (!a || a.truckId !== ctx.truckId) throw err_('الحساب مو موجود');
    deleteRow_('PayAccounts', a._row);
    log_(ctx, 'حذف حساب تحويل', a.label + ' — ' + a.number);
    return true;
  } },

  listExpenses: { roles: R_ADM, run: function (ctx, p) {
    const r = range_(p);
    return readAll_('Expenses').filter(function (e) {
      return e.truckId === ctx.truckId && e.date >= r.from && e.date <= r.to;
    }).map(function (e) {
      return { id: e.id, date: e.date, category: e.category, amount: num_(e.amount), note: str_(e.note), userName: e.userName };
    }).reverse();
  } },

  saveExpense: { roles: R_ADM, run: function (ctx, p) {
    const amount = r2_(digits_(p.amount));
    if (amount <= 0) throw err_('اكتب المبلغ');
    const date = validDate_(p.date) ? p.date : today_();
    const category = clean_(p.category, 30) || 'أخرى';
    append_('Expenses', { id: id_('E'), truckId: ctx.truckId, date: date, category: category, amount: amount, note: clean_(p.note, 120), userName: ctx.user.name, createdAt: now_() });
    log_(ctx, 'مصروف', category + ' — ' + amount + ' ر.س');
    return true;
  } },

  deleteExpense: { roles: R_ADM, run: function (ctx, p) {
    const e = findRow_('Expenses', p.id);
    if (!e || e.truckId !== ctx.truckId) throw err_('المصروف مو موجود');
    deleteRow_('Expenses', e._row);
    log_(ctx, 'حذف مصروف', e.category + ' — ' + e.amount + ' ر.س');
    return true;
  } },

  listCustomers: { roles: R_ADM, run: function (ctx, p) {
    const q = normPlate_(p.q || '');
    return readAll_('Customers').filter(function (c) {
      if (c.truckId !== ctx.truckId) return false;
      if (!q) return true;
      return (str_(c.plateKey) + ' ' + normPlate_(c.phone) + ' ' + normPlate_(c.carType) + ' ' + normPlate_(c.name)).indexOf(q) >= 0;
    }).map(customerOut_).sort(function (a, b) { return b.totalSpent - a.totalSpent; }).slice(0, 300);
  } },

  saveCustomer: { roles: R_ADM, run: function (ctx, p) {
    const c = findRow_('Customers', p.id);
    if (!c || c.truckId !== ctx.truckId) throw err_('العميل مو موجود');
    update_('Customers', c._row, { name: clean_(p.name, 40), phone: normPhone_(p.phone), carType: clean_(p.carType, 40) });
    return true;
  } },

  saveSettings: { roles: R_ADM, run: function (ctx, p) {
    withLock_(function () {
      const name = clean_(p.truckName, 40);
      if (name) {
        const t = findRow_('Trucks', ctx.truckId);
        if (t) update_('Trucks', t._row, { name: name });
      }
      const vals = { alertMinutes: String(Math.max(1, Math.min(60, parseInt(digits_(p.alertMinutes), 10) || 7))) };
      const rows = cached_('Settings');
      Object.keys(vals).forEach(function (k) {
        const r = rows.filter(function (x) { return x.truckId === ctx.truckId && x.key === k; })[0];
        if (r) update_('Settings', r._row, { value: vals[k] });
        else append_('Settings', { truckId: ctx.truckId, key: k, value: vals[k] });
      });
    });
    log_(ctx, 'الإعدادات', 'تم التعديل');
    return true;
  } },

  listLog: { roles: R_ADM, run: function (ctx) {
    return readTail_('Log', 1500).filter(function (l) { return l.truckId === ctx.truckId; })
      .reverse().slice(0, 200).map(function (l) { return { ts: l.ts, userName: l.userName, action: l.action, details: l.details }; });
  } },

  /* ---------- الفروع (المدير العام) ---------- */

  listTrucks: { roles: R_SUP, run: function () {
    const users = cached_('Users');
    return cached_('Trucks').map(function (t) {
      return { id: t.id, name: t.name, active: bool_(t.active), createdAt: t.createdAt,
        users: users.filter(function (u) { return u.truckId === t.id && bool_(u.active); }).length };
    });
  } },

  saveTruck: { roles: R_SUP, run: function (ctx, p) {
    const name = clean_(p.name, 40);
    if (!name) throw err_('اكتب اسم الفرع');
    if (p.id) {
      const t = findRow_('Trucks', p.id);
      if (!t) throw err_('الفرع مو موجود');
      if (p.active === false && t.id === ctx.user.truckId) throw err_('ما تقدر توقف فرعك الأساسي');
      update_('Trucks', t._row, { name: name, active: p.active !== false });
      log_(ctx, 'تعديل فرع', name);
      return t.id;
    }
    const adminName = clean_(p.adminName, 40);
    const pin = digits_(p.adminPin).trim();
    if (!adminName) throw err_('اكتب اسم أدمن الفرع');
    if (!/^\d{4,6}$/.test(pin)) throw err_('رمز الأدمن لازم يكون من 4 إلى 6 أرقام');
    const h = hash_(pin);
    if (cached_('Users').some(function (u) { return u.pinHash === h; })) throw err_('رمز الأدمن مستخدم، اختر رمز ثاني');
    const tid = id_('T');
    withLock_(function () {
      append_('Trucks', { id: tid, name: name, active: true, createdAt: now_() });
      append_('Users', { id: id_('U'), truckId: tid, name: adminName, role: 'admin', pinHash: h, active: true, createdAt: now_() });
      append_('Settings', { truckId: tid, key: 'alertMinutes', value: '7' });
      if (p.copyProducts) {
        appendRows_('Products', products_(ctx.truckId, true).map(function (pr) {
          return { id: id_('P'), truckId: tid, name: pr.name, price: pr.price, cost: pr.cost, sugar: pr.sugar, active: pr.active, sort: pr.sort, createdAt: now_() };
        }));
      }
    });
    log_(ctx, 'فرع جديد', name + ' — أدمن: ' + adminName);
    return tid;
  } }
};

/* ============================== الحسابات ============================== */

function range_(p) {
  const today = today_();
  let from = validDate_(p.from) ? p.from : today;
  let to = validDate_(p.to) ? p.to : today;
  if (from > to) { const t = from; from = to; to = t; }
  return { from: from, to: to };
}

function shiftCalc_(ctx) {
  const last = readTail_('Shifts', 1500).filter(function (s) {
    return s.truckId === ctx.truckId && s.userId === ctx.user.id;
  }).pop();
  const fromAt = last ? str_(last.closedAt) : '';
  const res = { fromAt: fromAt, ordersCount: 0, cash: 0, card: 0, transfer: 0, transfers: {} };
  readTail_('Orders', 3000).forEach(function (o) {
    if (o.truckId !== ctx.truckId || o.paidById !== ctx.user.id || !bool_(o.paid) || o.status === 'cancelled') return;
    if (fromAt && str_(o.paidAt) <= fromAt) return;
    const t = num_(o.total);
    res.ordersCount++;
    if (o.payMethod === 'cash') res.cash += t;
    else if (o.payMethod === 'card') res.card += t;
    else if (o.payMethod === 'transfer') {
      res.transfer += t;
      res.transfers[o.transferTo] = r2_((res.transfers[o.transferTo] || 0) + t);
    }
  });
  res.cash = r2_(res.cash); res.card = r2_(res.card); res.transfer = r2_(res.transfer);
  return res;
}

function dashboard_(ctx, p) {
  const r = range_(p);
  const orders = readAll_('Orders').filter(function (o) {
    return o.truckId === ctx.truckId && o.date >= r.from && o.date <= r.to;
  });
  const expenses = readAll_('Expenses').filter(function (e) {
    return e.truckId === ctx.truckId && e.date >= r.from && e.date <= r.to;
  });

  const d = {
    from: r.from, to: r.to, orders: 0, revenue: 0, cost: 0, gross: 0, expenses: 0, net: 0, avg: 0,
    cancelled: 0, cancelledValue: 0, openUnpaid: 0, openUnpaidValue: 0, avgPrepMin: 0, items: 0,
    pay: { cash: { count: 0, total: 0 }, card: { count: 0, total: 0 }, transfer: { count: 0, total: 0 } },
    transfers: {}, products: {}, hours: {}, days: {}, runners: {}, kitchen: {}, expenseCats: {},
    customers: { withCar: 0, newOnes: 0, returning: 0, top: [] }
  };
  let prepSum = 0, prepN = 0;
  const custAgg = {};

  orders.forEach(function (o) {
    const total = num_(o.total);
    if (o.status === 'cancelled') { d.cancelled++; d.cancelledValue += total; return; }
    if (!bool_(o.paid)) { d.openUnpaid++; d.openUnpaidValue += total; return; }
    const cost = num_(o.cost);
    d.orders++; d.revenue += total; d.cost += cost;
    const pm = d.pay[o.payMethod] || (d.pay[o.payMethod] = { count: 0, total: 0 });
    pm.count++; pm.total += total;
    if (o.payMethod === 'transfer') d.transfers[o.transferTo || '—'] = (d.transfers[o.transferTo || '—'] || 0) + total;

    const hour = str_(o.createdAt).slice(11, 13);
    if (hour) {
      const h = d.hours[hour] || (d.hours[hour] = { count: 0, total: 0 });
      h.count++; h.total += total;
    }
    const day = d.days[o.date] || (d.days[o.date] = { count: 0, total: 0, profit: 0 });
    day.count++; day.total += total; day.profit += total - cost;

    const rn = o.runnerName || '—';
    const ru = d.runners[rn] || (d.runners[rn] = { count: 0, total: 0 });
    ru.count++; ru.total += total;

    if (o.kitchenName) {
      const k = d.kitchen[o.kitchenName] || (d.kitchen[o.kitchenName] = { count: 0, prepSum: 0, prepN: 0 });
      k.count++;
      const prep = (ms_(o.readyAt) - ms_(o.createdAt)) / 60000;
      if (prep > 0 && prep < 240) { prepSum += prep; prepN++; k.prepSum += prep; k.prepN++; }
    }

    let items = [];
    try { items = JSON.parse(o.itemsJson || '[]'); } catch (e) { items = []; }
    const costRatio = total > 0 ? cost / total : 0;
    items.forEach(function (it) {
      const pr = d.products[it.name] || (d.products[it.name] = { qty: 0, total: 0, profit: 0 });
      const lineTotal = num_(it.qty) * num_(it.price);
      const lineCost = it.cost !== undefined ? num_(it.qty) * num_(it.cost) : lineTotal * costRatio;
      pr.qty += num_(it.qty); pr.total += lineTotal; pr.profit += lineTotal - lineCost;
      d.items += num_(it.qty);
    });

    if (o.customerId) {
      d.customers.withCar++;
      const ca = custAgg[o.customerId] || (custAgg[o.customerId] = { id: o.customerId, carType: o.carType, plate: o.plate, phone: o.phone, count: 0, total: 0 });
      ca.count++; ca.total += total;
    }
  });

  Object.keys(d.products).forEach(function (n) {
    const x = d.products[n];
    x.total = r2_(x.total); x.profit = r2_(x.profit); x.qty = r2_(x.qty);
  });

  expenses.forEach(function (e) {
    const a = num_(e.amount);
    d.expenses += a;
    d.expenseCats[e.category] = r2_((d.expenseCats[e.category] || 0) + a);
  });

  if (Object.keys(custAgg).length) {
    const custs = readAll_('Customers').filter(function (c) { return c.truckId === ctx.truckId; });
    const byId = {};
    custs.forEach(function (c) { byId[c.id] = c; });
    Object.keys(custAgg).forEach(function (id) {
      const c = byId[id];
      if (c && str_(c.firstAt).slice(0, 10) >= r.from) d.customers.newOnes++; else d.customers.returning++;
      if (c) { custAgg[id].name = str_(c.name); custAgg[id].lifetimeCount = num_(c.ordersCount); custAgg[id].lifetimeTotal = r2_(c.totalSpent); }
    });
    d.customers.top = Object.keys(custAgg).map(function (k) { return custAgg[k]; })
      .sort(function (a, b) { return b.total - a.total; }).slice(0, 10)
      .map(function (c) { c.total = r2_(c.total); return c; });
  }

  d.revenue = r2_(d.revenue); d.cost = r2_(d.cost); d.expenses = r2_(d.expenses);
  d.gross = r2_(d.revenue - d.cost); d.net = r2_(d.gross - d.expenses);
  d.avg = d.orders ? r2_(d.revenue / d.orders) : 0;
  d.cancelledValue = r2_(d.cancelledValue); d.openUnpaidValue = r2_(d.openUnpaidValue);
  d.avgPrepMin = prepN ? Math.round(prepSum / prepN * 10) / 10 : 0;
  Object.keys(d.kitchen).forEach(function (k) {
    const x = d.kitchen[k];
    x.avgPrep = x.prepN ? Math.round(x.prepSum / x.prepN * 10) / 10 : 0;
    delete x.prepSum; delete x.prepN;
  });
  ['pay', 'hours', 'days', 'runners'].forEach(function (g) {
    Object.keys(d[g]).forEach(function (k) {
      const x = d[g][k];
      Object.keys(x).forEach(function (f) { x[f] = r2_(x[f]); });
    });
  });
  Object.keys(d.transfers).forEach(function (k) { d.transfers[k] = r2_(d.transfers[k]); });
  return d;
}

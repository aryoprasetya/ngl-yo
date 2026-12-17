/**
 * SEPUCUK SURAT — Google Apps Script backend
 * Run setupDatabase() once, then deploy as a Web App.
 */
const DB_PROPERTY = 'SEPUCUK_SURAT_SPREADSHEET_ID';
const SHEETS = {
  hopes: { name: 'Harapan', headers: ['id', 'createdAt', 'name', 'message', 'category', 'theme', 'isPublic', 'status'] },
  menfess: { name: 'Menfess', headers: ['id', 'createdAt', 'sender', 'recipient', 'title', 'message', 'category', 'theme', 'isPublic', 'status'] },
  letters: { name: 'Surat', headers: ['id', 'createdAt', 'sender', 'recipient', 'title', 'message', 'theme', 'token', 'openedAt', 'openCount', 'status'] }
};

function setupDatabase() {
  const props = PropertiesService.getScriptProperties();
  let id = props.getProperty(DB_PROPERTY);
  let ss;
  if (id) {
    try { ss = SpreadsheetApp.openById(id); } catch (err) { ss = null; }
  }
  if (!ss) {
    ss = SpreadsheetApp.create('Database Sepucuk Surat');
    props.setProperty(DB_PROPERTY, ss.getId());
  }
  Object.keys(SHEETS).forEach(key => {
    const spec = SHEETS[key];
    let sh = ss.getSheetByName(spec.name);
    if (!sh) sh = ss.insertSheet(spec.name);
    if (sh.getLastRow() === 0) {
      sh.appendRow(spec.headers);
      sh.setFrozenRows(1);
      sh.getRange(1, 1, 1, spec.headers.length).setFontWeight('bold').setBackground('#f5e8e6');
      sh.autoResizeColumns(1, spec.headers.length);
    }
  });
  const defaultSheet = ss.getSheetByName('Sheet1');
  if (defaultSheet && ss.getSheets().length > 1 && defaultSheet.getLastRow() === 0) ss.deleteSheet(defaultSheet);
  Logger.log('Database URL: ' + ss.getUrl());
  return ss.getUrl();
}

function doGet(e) {
  const p = (e && e.parameter) || {};
  const action = String(p.action || 'ping');
  let result;
  try {
    const ss = getDb_();
    if (action === 'ping') result = { ok: true, message: 'Sepucuk Surat siap menerima pesan.' };
    else if (action === 'publicHopes') result = { ok: true, data: readPublic_(ss, 'hopes').slice(-100).reverse() };
    else if (action === 'searchMenfess') result = { ok: true, data: searchMenfess_(ss, String(p.q || '').trim()).slice(0, 100) };
    else if (action === 'getLetter') result = getLetter_(ss, String(p.token || '').trim());
    else result = { ok: false, error: 'Permintaan tidak dikenali.' };
  } catch (err) {
    result = { ok: false, error: 'Database belum siap. Hubungi pengelola website.' };
  }
  const json = JSON.stringify(result);
  const callback = String(p.callback || '');
  if (callback && /^[a-zA-Z_$][0-9a-zA-Z_$\.\[\]]*$/.test(callback)) {
    return ContentService.createTextOutput(callback + '(' + json + ');').setMimeType(ContentService.MimeType.JAVASCRIPT);
  }
  return ContentService.createTextOutput(json).setMimeType(ContentService.MimeType.JSON);
}

function doPost(e) {
  let result = { ok: false, error: 'Pesan tidak dapat diproses.' };
  let nonce = '';
  try {
    const p = (e && e.parameter) || {};
    nonce = String(p.nonce || '');
    const payload = JSON.parse(String(p.payload || '{}'));
    const action = String(payload.action || '');
    const ss = getDb_();
    if (action === 'submitHope') result = submitHope_(ss, payload);
    else if (action === 'submitMenfess') result = submitMenfess_(ss, payload);
    else if (action === 'createLetter') result = createLetter_(ss, payload);
    else result = { ok: false, error: 'Jenis pesan tidak dikenali.' };
  } catch (err) {
    result = { ok: false, error: 'Terjadi kendala saat menyimpan pesan. Periksa koneksi dan konfigurasi database.' };
  }
  const packet = JSON.stringify({ type: 'SEPUSURAT_RESULT', nonce: nonce, result: result }).replace(/</g, '\\u003c');
  return HtmlService.createHtmlOutput('<!doctype html><html><head><meta charset="utf-8"></head><body><script>window.parent.postMessage(' + packet + ', "*");</script>Pesan diproses.</body></html>')
    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
}

function getDb_() {
  const id = PropertiesService.getScriptProperties().getProperty(DB_PROPERTY);
  if (!id) throw new Error('Jalankan setupDatabase() terlebih dahulu.');
  return SpreadsheetApp.openById(id);
}
function sheet_(ss, key) { return ss.getSheetByName(SHEETS[key].name); }
function makeId_() { return Utilities.getUuid(); }
function clean_(value, max) { return String(value == null ? '' : value).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '').trim().slice(0, max); }
function truthy_(v) { return v === true || String(v).toLowerCase() === 'true' || String(v) === '1' || String(v).toLowerCase() === 'yes'; }
function append_(ss, key, row) {
  const lock = LockService.getScriptLock(); lock.waitLock(10000);
  try { sheet_(ss, key).appendRow(row); } finally { lock.releaseLock(); }
}
function rowsAsObjects_(ss, key) {
  const sh = sheet_(ss, key); const values = sh.getDataRange().getValues();
  if (values.length < 2) return [];
  const headers = values[0].map(String);
  return values.slice(1).map(row => { const o = {}; headers.forEach((h, i) => o[h] = row[i]); return o; });
}
function readPublic_(ss, key) {
  return rowsAsObjects_(ss, key).filter(x => String(x.status).toUpperCase() !== 'HIDDEN' && truthy_(x.isPublic));
}
function submitHope_(ss, p) {
  const name = clean_(p.name || 'Seseorang', 50);
  const message = clean_(p.message, 1000);
  if (!message || message.length < 3) return { ok: false, error: 'Tuliskan harapanmu terlebih dahulu.' };
  append_(ss, 'hopes', [makeId_(), new Date(), name || 'Seseorang', message, clean_(p.category, 40), clean_(p.theme, 24), truthy_(p.isPublic), 'PUBLIC']);
  return { ok: true, message: 'Harapanmu sudah dititipkan. Terima kasih sudah berbagi hal baik.' };
}
function submitMenfess_(ss, p) {
  const recipient = clean_(p.recipient, 70), message = clean_(p.message, 1800);
  if (!recipient) return { ok: false, error: 'Nama penerima perlu diisi.' };
  if (!message || message.length < 3) return { ok: false, error: 'Isi pesanmu masih kosong.' };
  append_(ss, 'menfess', [makeId_(), new Date(), clean_(p.sender || 'Rahasia', 50) || 'Rahasia', recipient, clean_(p.title || 'Sepucuk pesan', 90), message, clean_(p.category, 40), clean_(p.theme, 24), truthy_(p.isPublic), 'PUBLIC']);
  return { ok: true, message: 'Menfess berhasil dikirim dan sudah bisa ditemukan.' };
}
function searchMenfess_(ss, query) {
  const q = query.toLocaleLowerCase('id-ID');
  if (q.length < 2) return [];
  return readPublic_(ss, 'menfess').reverse().filter(x => String(x.recipient || '').toLocaleLowerCase('id-ID').includes(q))
    .map(x => ({ sender: x.sender, recipient: x.recipient, title: x.title, message: x.message, category: x.category, theme: x.theme, createdAt: x.createdAt }));
}
function createLetter_(ss, p) {
  const recipient = clean_(p.recipient, 70), message = clean_(p.message, 5000);
  if (!recipient) return { ok: false, error: 'Nama penerima perlu diisi.' };
  if (!message || message.length < 3) return { ok: false, error: 'Suratmu masih kosong.' };
  const token = Utilities.getUuid().replace(/-/g, '').slice(0, 16).toLowerCase();
  append_(ss, 'letters', [makeId_(), new Date(), clean_(p.sender || 'Seseorang', 50), recipient, clean_(p.title || 'Sebuah surat untukmu', 100), message, clean_(p.theme, 24), token, '', 0, 'ACTIVE']);
  return { ok: true, token: token, message: 'Suratmu sudah siap dibagikan.' };
}
function getLetter_(ss, token) {
  if (!/^[a-z0-9]{16}$/.test(token)) return { ok: false, error: 'Kode surat tidak valid.' };
  const sh = sheet_(ss, 'letters'); const values = sh.getDataRange().getValues();
  if (values.length < 2) return { ok: false, error: 'Surat ini belum ditemukan.' };
  const headers = values[0].map(String); const tokenCol = headers.indexOf('token');
  for (let i = values.length - 1; i >= 1; i--) {
    if (String(values[i][tokenCol]) === token && String(values[i][headers.indexOf('status')]) === 'ACTIVE') {
      const obj = {}; headers.forEach((h, j) => obj[h] = values[i][j]);
      const openedCol = headers.indexOf('openedAt'), countCol = headers.indexOf('openCount');
      sh.getRange(i + 1, openedCol + 1).setValue(new Date());
      sh.getRange(i + 1, countCol + 1).setValue(Number(values[i][countCol] || 0) + 1);
      return { ok: true, data: { sender: obj.sender, recipient: obj.recipient, title: obj.title, message: obj.message, theme: obj.theme, createdAt: obj.createdAt } };
    }
  }
  return { ok: false, error: 'Surat ini tidak ditemukan atau sudah tidak tersedia.' };
}

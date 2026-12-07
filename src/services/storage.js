// 存储 adapter（X6 Pro 真机实测）：
//   getStorage({key}) → {data:string}；setStorage({key, data}) 才落盘
//   传 value/content 会落盘空串；字符串形态 setStorage(k,v) 的 promise 永不 settle
// 统一对象形态 + 3000ms 超时保护；失败时保留内存态（MEMORY 回退）。

const MEMORY = {};

export const KEYS = {
  password: 'pomo_password',
  hiddenApps: 'pomo_hidden_apps',
  lastTimer: 'pomo_last_timer'
};

function store() {
  const f = typeof $falcon !== 'undefined' ? $falcon : null;
  const s = f && f.jsapi && f.jsapi.storage;
  if (s && typeof s.getStorage === 'function' && typeof s.setStorage === 'function') return s;
  return null;
}

function withTimeout(p, ms) {
  let timer = 0;
  const timeout = new Promise((resolve) => {
    timer = setTimeout(() => resolve({ __timeout: true }), ms);
  });
  return Promise.race([p, timeout]).then(
    (v) => {
      clearTimeout(timer);
      return v;
    },
    (e) => {
      clearTimeout(timer);
      throw e;
    }
  );
}

export async function getString(key, fallback) {
  const s = store();
  if (!s) return MEMORY[key] !== undefined ? MEMORY[key] : fallback;
  try {
    const r = await withTimeout(Promise.resolve(s.getStorage({ key: key })), 3000);
    if (!r || r.__timeout) return MEMORY[key] !== undefined ? MEMORY[key] : fallback;
    let v = '';
    if (typeof r === 'object') v = typeof r.data === 'string' ? r.data : '';
    else if (typeof r === 'string') v = r;
    if (!v) return fallback === undefined ? '' : fallback;
    return v;
  } catch (e) {
    return MEMORY[key] !== undefined ? MEMORY[key] : fallback;
  }
}

export async function setString(key, value) {
  const v = value == null ? '' : String(value);
  MEMORY[key] = v;
  const s = store();
  if (!s) return true;
  try {
    await withTimeout(Promise.resolve(s.setStorage({ key: key, data: v })), 3000);
    return true;
  } catch (e) {
    return false;
  }
}

export async function getJSON(key, fallback) {
  const raw = await getString(key, '');
  if (!raw) return fallback;
  try {
    return JSON.parse(raw);
  } catch (e) {
    return fallback;
  }
}

export async function setJSON(key, value) {
  let text = '';
  try {
    text = JSON.stringify(value);
  } catch (e) {
    text = '';
  }
  return setString(key, text);
}

// 密码：{ h, m, s }（目标番茄钟时刻），未设置返回 null
export async function getPassword() {
  const obj = await getJSON(KEYS.password, null);
  if (!obj || typeof obj !== 'object') return null;
  if (typeof obj.h !== 'number' || typeof obj.m !== 'number' || typeof obj.s !== 'number') return null;
  return obj;
}

export async function setPassword(pw) {
  if (!pw || typeof pw !== 'object') return false;
  return setJSON(KEYS.password, { h: pw.h, m: pw.m, s: pw.s });
}

// 被隐藏应用列表：[{ appid, name, backupPath, iconFullPath, hiddenAt }]
export async function getHiddenApps() {
  const arr = await getJSON(KEYS.hiddenApps, []);
  return Array.isArray(arr) ? arr : [];
}

export async function setHiddenApps(list) {
  const arr = Array.isArray(list) ? list : [];
  return setJSON(KEYS.hiddenApps, arr);
}

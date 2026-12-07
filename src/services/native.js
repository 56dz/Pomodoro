// pomonative 原生模块加载器（QuickJS 动态 import，库为 libs/libjsapi_pomonative.so）
// 兼容 mod 本体带函数或 mod.default 带函数两种导出形态。

const state = {
  mod: null,
  tried: false,
  err: ''
};

function pick(m, names) {
  if (!m) return null;
  if (typeof m === 'object' && names.some((n) => typeof m[n] === 'function')) return m;
  const d = m.default;
  if (d && typeof d === 'object' && names.some((n) => typeof d[n] === 'function')) return d;
  return null;
}

export async function loadNative() {
  if (state.tried) return state.mod;
  state.tried = true;
  try {
    const m = await import('pomonative');
    const mod = pick(m, ['ping', 'readPackagesJson', 'fileExists', 'hideAppIcon', 'restoreAppIcon', 'launchApp']);
    if (!mod) {
      state.err = 'pomonative 未导出预期函数';
      try { console.error('[pomo][native] ' + state.err); } catch (e) {}
      return null;
    }
    state.mod = mod;
  } catch (e) {
    state.err = (e && e.message) || String(e);
    try { console.error('[pomo][native] pomonative 加载失败: ' + state.err); } catch (e2) {}
  }
  return state.mod;
}

// 同步调用 helper：native 返回 JSON 字符串，这里解析成对象
export function callJSON(mod, fn, args) {
  if (!mod || typeof mod[fn] !== 'function') return { ok: false, error: 'native fn missing: ' + fn };
  let raw;
  try {
    raw = mod[fn].apply(mod, args || []);
  } catch (e) {
    return { ok: false, error: (e && e.message) || String(e) };
  }
  if (raw == null) return null;
  if (typeof raw === 'object') return raw;
  try {
    return JSON.parse(raw);
  } catch (e) {
    return { ok: false, error: 'bad json from native', raw: raw };
  }
}

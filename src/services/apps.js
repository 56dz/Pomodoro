// 应用清单 / 图标隐藏 / 启动 服务层
// 依赖 pomonative native 模块与 storage 服务。
import { loadNative, callJSON } from './native.js';
import { getHiddenApps, setHiddenApps } from './storage.js';

export const SELF_APPID = '8002026120600001';
// 系统词典笔桌面：隐藏它会让设备失去主界面入口，一律过滤
const DESKTOP_APPID = '8080222437664451';
// 系统桌面隐藏软件的真正机制：把 packages.json 中对应应用的
// props.addDesktop 所有平台设为 false（删除图标文件会留下空白图标）。
const HIDDEN_ADD_DESKTOP = {
  almond_platform: false, apollo_platform: false, cherry_platform: false,
  coco_platform: false, d2_platform: false, d3_platform: false,
  exam_platform: false, hermes_platform: false, hermes_plus_platform: false,
  kiwi_platform: false, mango_platform: false, melon_platform: false,
  olive_platform: false, orange_platform: false, p6_platform: false,
  peach_platform: false, pear_platform: false, pineapple_platform: false,
  plum_platform: false, popcorn_platform: false, x3s_platform: false,
  y02_1_platform: false, y02_platform: false, y03_platform: false,
  y05_platform: false, y06_platform: false, y07_platform: false,
  y08_platform: false, y09_platform: false, y09p_platform: false,
  y11_platform: false, y16_platform: false, y24_platform: false
};
// 系统设置 appid（供桌面右上角齿轮入口取官方图标）
const SETTINGS_APPID = '8080272425914438';
const SETTINGS_ICON_FALLBACK = 'file:///userdisk/miniapp/data/mini_app/pkg/8080272425914438/a/app_icon.png';

// 中文截断：超过 max 个字符加省略号
export function clipName(name, max) {
  const n = max || 6;
  const s = String(name == null ? '' : name);
  const chars = Array.from(s);
  if (chars.length <= n) return s;
  return chars.slice(0, n).join('') + '…';
}

function safeFileExists(mod, path) {
  if (!mod || typeof mod.fileExists !== 'function' || !path) return false;
  try {
    const r = callJSON(mod, 'fileExists', [path]);
    return !!(r && r.ok && r.exists);
  } catch (e) {
    return false;
  }
}

// 读取已安装应用清单：
//   过滤自身 / 系统桌面 / 已隐藏 / 无图标或图标文件不存在的项；
//   用户第三方软件（flag === 0）排前面，系统软件排后面。
export async function loadInstalledApps() {
  const mod = await loadNative();
  if (!mod || typeof mod.readPackagesJson !== 'function') {
    console.warn('[apps] loadInstalledApps: pomonative 不可用');
    return [];
  }
  const r = callJSON(mod, 'readPackagesJson', []);
  if (!r || !r.ok) {
    console.warn('[apps] loadInstalledApps: readPackagesJson 失败:', (r && r.error) || 'unknown');
    return [];
  }
  let pkg;
  try {
    pkg = JSON.parse(r.raw);
  } catch (e) {
    console.warn('[apps] loadInstalledApps: packages.json 解析失败');
    return [];
  }
  const list = (pkg && Array.isArray(pkg.packages)) ? pkg.packages : [];
  const hidden = await getHiddenApps();
  const hiddenIds = {};
  hidden.forEach((h) => { if (h && h.appid) hiddenIds[h.appid] = true; });

  const apps = [];
  for (let i = 0; i < list.length; i++) {
    const item = list[i] || {};
    const appid = String(item.appid || item.id || '');
    if (!appid) continue;
    if (appid === SELF_APPID) continue;
    if (appid === DESKTOP_APPID) continue;
    if (hiddenIds[appid]) continue;
    const icon = item.icon;
    const installPath = item.installPath || item.path || '';
    if (!icon || !installPath) continue;
    const iconFullPath = installPath + icon;
    if (!safeFileExists(mod, iconFullPath)) continue;
    apps.push({
      appid: appid,
      name: String(item.name || appid),
      shortName: clipName(item.name, 6),
      icon: icon,
      installPath: installPath,
      iconFullPath: iconFullPath,
      iconSrc: 'file://' + iconFullPath,
      flag: typeof item.flag === 'number' ? item.flag : 1,
      version: String(item.version || '')
    });
  }
  // 用户第三方（flag === 0）在前，系统软件在后；组内按名称稳定排序
  const userApps = apps.filter((a) => a.flag === 0);
  const sysApps = apps.filter((a) => a.flag !== 0);
  const byName = (a, b) => (a.name < b.name ? -1 : a.name > b.name ? 1 : 0);
  userApps.sort(byName);
  sysApps.sort(byName);
  return userApps.concat(sysApps);
}

// 已隐藏应用列表（补齐展示字段）
export async function loadHiddenApps() {
  const hidden = await getHiddenApps();
  return hidden.map((h) => ({
    appid: h.appid,
    name: h.name || h.appid,
    shortName: clipName(h.name || h.appid, 6),
    backupPath: h.backupPath || '',
    iconFullPath: h.iconFullPath || '',
    iconSrc: (h.backupPath || h.iconFullPath) ? 'file://' + (h.backupPath || h.iconFullPath) : '',
    hiddenAt: h.hiddenAt || 0
  }));
}

// 隐藏一个应用：改写 packages.json 的 props.addDesktop 全 false，
// 系统桌面不再显示该应用（无空白图标、无残留名称）。
export async function hideApp(app) {
  if (!app || !app.appid) {
    return { ok: false, error: '参数不完整' };
  }
  const mod = await loadNative();
  if (!mod || typeof mod.readPackagesJson !== 'function' || typeof mod.writePackagesJson !== 'function') {
    return { ok: false, error: 'pomonative 不可用' };
  }
  const r = callJSON(mod, 'readPackagesJson', []);
  if (!r || !r.ok) {
    return { ok: false, error: (r && r.error) || 'readPackagesJson 失败' };
  }
  let pkg;
  try {
    pkg = JSON.parse(r.raw);
  } catch (e) {
    return { ok: false, error: 'packages.json 解析失败' };
  }
  const list = (pkg && Array.isArray(pkg.packages)) ? pkg.packages : [];
  let entry = null;
  for (let i = 0; i < list.length; i++) {
    const it = list[i] || {};
    if (String(it.appid || it.id || '') === app.appid) { entry = it; break; }
  }
  if (!entry) {
    return { ok: false, error: 'packages.json 中未找到该应用' };
  }
  const hadAddDesktop = !!(entry.props && Object.prototype.hasOwnProperty.call(entry.props, 'addDesktop'));
  const origAddDesktop = hadAddDesktop ? entry.props.addDesktop : null;
  if (!entry.props || typeof entry.props !== 'object') entry.props = {};
  entry.props.addDesktop = Object.assign({}, HIDDEN_ADD_DESKTOP);
  const w = callJSON(mod, 'writePackagesJson', [JSON.stringify(pkg)]);
  if (!w || !w.ok) {
    return { ok: false, error: (w && w.error) || 'writePackagesJson 失败' };
  }
  const hidden = await getHiddenApps();
  const next = hidden.filter((h) => h.appid !== app.appid);
  next.push({
    appid: app.appid,
    name: app.name || app.appid,
    icon: app.icon || '',
    installPath: app.installPath || '',
    iconFullPath: app.iconFullPath || '',
    hadAddDesktop: hadAddDesktop,
    origAddDesktop: origAddDesktop,
    backupPath: '',
    hiddenAt: Date.now()
  });
  const saved = await setHiddenApps(next);
  if (!saved) {
    return { ok: false, error: 'packages.json 已改写但记录保存失败' };
  }
  return { ok: true };
}

// 恢复一个应用：还原 packages.json 的 props.addDesktop 原值；
// 兼容旧版：若记录带 backupPath 且文件还在，顺带把旧版移走的图标放回。
export async function restoreApp(app) {
  if (!app || !app.appid) {
    return { ok: false, error: '参数不完整' };
  }
  const mod = await loadNative();
  if (!mod || typeof mod.readPackagesJson !== 'function' || typeof mod.writePackagesJson !== 'function') {
    return { ok: false, error: 'pomonative 不可用' };
  }
  const r = callJSON(mod, 'readPackagesJson', []);
  if (!r || !r.ok) {
    return { ok: false, error: (r && r.error) || 'readPackagesJson 失败' };
  }
  let pkg;
  try {
    pkg = JSON.parse(r.raw);
  } catch (e) {
    return { ok: false, error: 'packages.json 解析失败' };
  }
  const list = (pkg && Array.isArray(pkg.packages)) ? pkg.packages : [];
  let entry = null;
  for (let i = 0; i < list.length; i++) {
    const it = list[i] || {};
    if (String(it.appid || it.id || '') === app.appid) { entry = it; break; }
  }
  if (!entry) {
    return { ok: false, error: 'packages.json 中未找到该应用' };
  }
  if (app.hadAddDesktop) {
    if (!entry.props || typeof entry.props !== 'object') entry.props = {};
    entry.props.addDesktop = app.origAddDesktop;
  } else if (entry.props) {
    delete entry.props.addDesktop;
  }
  const w = callJSON(mod, 'writePackagesJson', [JSON.stringify(pkg)]);
  if (!w || !w.ok) {
    return { ok: false, error: (w && w.error) || 'writePackagesJson 失败' };
  }
  if (app.backupPath && app.iconFullPath && safeFileExists(mod, app.backupPath)) {
    callJSON(mod, 'restoreAppIcon', [app.backupPath, app.iconFullPath]);
  }
  const hidden = await getHiddenApps();
  const next = hidden.filter((h) => h.appid !== app.appid);
  const saved = await setHiddenApps(next);
  if (!saved) {
    return { ok: false, error: 'packages.json 已恢复但记录保存失败' };
  }
  return { ok: true };
}

// 系统设置图标地址（供桌面齿轮入口），读不到时用官方路径兜底
export async function getSettingsIconSrc() {
  try {
    const mod = await loadNative();
    if (mod && typeof mod.readPackagesJson === 'function') {
      const r = callJSON(mod, 'readPackagesJson', []);
      if (r && r.ok) {
        const pkg = JSON.parse(r.raw);
        const list = (pkg && Array.isArray(pkg.packages)) ? pkg.packages : [];
        for (let i = 0; i < list.length; i++) {
          const it = list[i] || {};
          if (String(it.appid || it.id || '') === SETTINGS_APPID && it.installPath && it.icon) {
            return 'file://' + it.installPath + it.icon;
          }
        }
      }
    }
  } catch (e) {
    console.warn('[apps] getSettingsIconSrc fallback:', e && e.message);
  }
  return SETTINGS_ICON_FALLBACK;
}

// 启动另一个小程序
export async function launchApp(appid) {
  if (!appid) {
    return { ok: false, error: 'appid 为空' };
  }
  const mod = await loadNative();
  if (!mod || typeof mod.launchApp !== 'function') {
    return { ok: false, error: 'pomonative 不可用' };
  }
  const r = callJSON(mod, 'launchApp', [appid]);
  if (!r || !r.ok) {
    return { ok: false, error: (r && r.error) || 'launchApp 失败' };
  }
  return { ok: true };
}

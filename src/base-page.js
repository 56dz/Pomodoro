// 统一资源回收的页面基类：
// 跟踪 $falcon.on token、timeout、interval，在 onUnload 的 finally 中释放。
// onShow/onHide/onUnload 转发给根 Vue 组件（this.$root），页面级钩子真机
// 实测可能不回调，双保险转发。
class BasePage extends $falcon.Page {
  constructor() {
    super();
    this.falconOnTokens = [];
    this.timeoutTokens = new Set();
    this.intervalTokens = new Set();
  }

  on(name, callback) {
    const token = $falcon.on(name, callback);
    this.falconOnTokens.push([token, name]);
    return token;
  }

  off(name, callbackOrToken) {
    $falcon.off(name, callbackOrToken);
    this.falconOnTokens = this.falconOnTokens.filter((item) => item[0] !== callbackOrToken);
  }

  setTimeout(callback, delay) {
    const token = setTimeout(() => {
      this.timeoutTokens.delete(token);
      callback();
    }, delay);
    this.timeoutTokens.add(token);
    return token;
  }

  clearTimeout(token) {
    clearTimeout(token);
    this.timeoutTokens.delete(token);
  }

  setInterval(callback, delay) {
    const token = setInterval(callback, delay);
    this.intervalTokens.add(token);
    return token;
  }

  clearInterval(token) {
    clearInterval(token);
    this.intervalTokens.delete(token);
  }

  sleep(delay) {
    return new Promise((resolve) => this.setTimeout(resolve, delay));
  }

  release() {
    this.falconOnTokens.forEach((item) => $falcon.off(item[1], item[0]));
    this.falconOnTokens = [];
    this.timeoutTokens.forEach((token) => clearTimeout(token));
    this.intervalTokens.forEach((token) => clearInterval(token));
    this.timeoutTokens.clear();
    this.intervalTokens.clear();
  }

  onLoad(options) {
    super.onLoad(options);
    this.options = options || {};
  }

  onNewOptions(options) {
    super.onNewOptions(options);
    this.options = options || {};
  }

  // Vue 2 顶层钩子可能挂在 this.$root 或 this.$root.$options 上，双路径兼容转发
  _callRootHook(name) {
    const r = this.$root;
    if (!r) return;
    if (typeof r[name] === 'function') {
      r[name]();
    } else if (r.$options && typeof r.$options[name] === 'function') {
      r.$options[name].call(r);
    }
  }

  onShow() {
    super.onShow();
    this._callRootHook('onShow');
  }

  onHide() {
    super.onHide();
    this._callRootHook('onHide');
  }

  onUnload() {
    try {
      super.onUnload();
      this._callRootHook('onUnload');
    } finally {
      this.release();
    }
  }

  beforeVueInstantiate(Vue) {
    if (super.beforeVueInstantiate) super.beforeVueInstantiate(Vue);
    Vue.prototype.$workspace = globalThis.$workspace;
    Vue.prototype.$appid = globalThis.$appid;
  }
}

export { BasePage };

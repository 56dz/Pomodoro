// 番茄钟 App 入口（有道词典笔 X6 Pro，Falcon/QuickJS）
// 逻辑画布：X6 Pro Falcon UI 合成面横向条带 960x266（物理面板 480x960，direction=270）。
// setViewPort(960) 把 960 个设计像素铺满合成面宽度；写别的值整页会被等比缩放
// 且纵向裁掉底部，因此这里直接写死 960。
import { BasePage } from './base-page.js';

class App extends $falcon.App {
  constructor() {
    super();
  }

  onLaunch(options) {
    super.onLaunch(options);
    this.setViewPort(960);
    $falcon.useDefaultBasePageClass(BasePage);
    try {
      console.error('[pomo][life] app onLaunch viewport=960');
    } catch (e) {}
  }

  onShow() {
    super.onShow();
    try {
      console.error('[pomo][life] app onShow');
    } catch (e) {}
  }

  onHide() {
    super.onHide();
    try {
      console.error('[pomo][life] app onHide');
    } catch (e) {}
  }

  onDestroy() {
    super.onDestroy();
    try {
      console.error('[pomo][life] app onDestroy');
    } catch (e) {}
  }
}

export default App;

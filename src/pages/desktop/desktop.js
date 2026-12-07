import DesktopComponent from './desktop.vue';
import { BasePage } from '../../base-page.js';

class PageDesktop extends BasePage {
  constructor() {
    super();
  }

  onLoad(options) {
    super.onLoad(options);
    this.setRootComponent(DesktopComponent);
  }

  onNewOptions(options) {
    super.onNewOptions(options);
  }
}

export default PageDesktop;

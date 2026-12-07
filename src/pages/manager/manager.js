import ManagerComponent from './manager.vue';
import { BasePage } from '../../base-page.js';

class PageManager extends BasePage {
  constructor() {
    super();
  }

  onLoad(options) {
    super.onLoad(options);
    this.setRootComponent(ManagerComponent);
  }

  onNewOptions(options) {
    super.onNewOptions(options);
  }
}

export default PageManager;

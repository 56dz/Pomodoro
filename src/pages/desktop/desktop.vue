<template>
  <div class="page">
    <div class="dk-top">
      <div class="dk-back" @click="goBack">
        <text class="dk-back-text">← 返回</text>
      </div>
      <text v-if="toastText" class="dk-toast">{{ toastText }}</text>
      <text v-else class="dk-count">{{ countText }}</text>
    </div>
    <scroller scroll-direction="horizontal" show-scrollbar="false" class="dk-scroller">
      <div class="dk-row">
        <div class="dk-card" @click="openManager">
          <div class="dk-icon">
            <image v-if="settingsIconSrc" class="dk-icon-img" :src="settingsIconSrc" :width="110" :height="110"></image>
            <text v-else class="dk-icon-fallback">管</text>
          </div>
          <text class="dk-name">软件管理</text>
        </div>
        <div v-for="item in hiddenApps" :key="item.appid" class="dk-card" @click="openApp(item)">
          <div class="dk-icon">
            <image v-if="item.iconSrc" class="dk-icon-img" :src="item.iconSrc" :width="110" :height="110"></image>
            <text v-else class="dk-icon-fallback">{{ item.firstChar }}</text>
          </div>
          <text class="dk-name">{{ item.shortName }}</text>
        </div>
        <text v-if="hiddenApps.length === 0" class="dk-empty">还没有已添加的软件，点「软件管理」添加</text>
      </div>
    </scroller>
  </div>
</template>
<script>
import { loadHiddenApps, launchApp, getSettingsIconSrc } from '../../services/apps.js';

export default {
  data() {
    return {
      hiddenApps: [],
      countText: '共 0 项',
      toastText: '',
      settingsIconSrc: 'file:///userdisk/miniapp/data/mini_app/pkg/8080272425914438/a/app_icon.png'
    };
  },
  mounted() {
    this.refresh();
    this.loadSettingsIcon();
  },
  methods: {
    onShow() {
      // 每次回到隐藏桌面都重新扫描，保证从「软件管理」添加/恢复后立即同步
      this.refresh();
    },
    async loadSettingsIcon() {
      try {
        const src = await getSettingsIconSrc();
        if (src) {
          this.settingsIconSrc = src;
        }
      } catch (e) {
        // 保留 data() 中的默认路径
      }
    },
    async refresh() {
      try {
        const apps = await loadHiddenApps();
        const list = Array.isArray(apps) ? apps : (apps && apps.apps) || [];
        const out = [];
        for (let i = 0; i < list.length; i++) {
          const it = list[i] || {};
          const n = it.shortName || it.name || '';
          it.firstChar = n ? n.charAt(0) : '?';
          out.push(it);
        }
        this.hiddenApps = out;
        this.countText = '共 ' + out.length + ' 项';
      } catch (e) {
        this.hiddenApps = [];
        this.countText = '共 0 项';
      }
    },
    showToast(text) {
      this.toastText = text;
      if (this._toastTimer) clearTimeout(this._toastTimer);
      this._toastTimer = setTimeout(() => {
        this.toastText = '';
      }, 2000);
    },
    goBack() {
      // 本固件没有 $falcon.navBack，只能按页面名关闭
      this.$falcon.closePageByName('desktop');
    },
    openManager() {
      this.$falcon.navTo('manager');
    },
    async openApp(item) {
      if (!item || !item.appid) return;
      this.showToast('正在打开 ' + (item.shortName || '') + '...');
      try {
        const r = await launchApp(item.appid);
        if (r && r.ok === false) {
          this.showToast('打开失败：' + (r.error || '未知错误'));
        }
      } catch (e) {
        this.showToast('打开失败');
      }
    }
  }
};
</script>
<style lang="less" scoped>
@import "base.less";

.dk-top {
  height: 15vh;
  flex-direction: row;
  justify-content: space-between;
  align-items: center;
  padding-left: 2.5vw;
  padding-right: 2.5vw;
}
.dk-back {
  height: 3vw;
  padding-left: 3.4vw;
  padding-right: 3.4vw;
  justify-content: center;
  align-items: center;
  background-color: @surface;
  border-radius: 1.5vw;
}
.dk-back:active {
  background-color: @surface-hi;
}
.dk-back-text {
  font-size: 1.6vw;
  line-height: 2.2vw;
  color: @text;
}
.dk-toast {
  font-size: 1.6vw;
  line-height: 2.2vw;
  color: @accent;
}
.dk-count {
  font-size: 1.6vw;
  line-height: 2.2vw;
  color: @text-dim;
}
.dk-scroller {
  width: 100vw;
  flex-grow: 1;
  flex-shrink: 1;
  flex-basis: 0%;
}
.dk-row {
  flex-direction: row;
  align-items: center;
  padding-left: 5vw;
  padding-right: 5vw;
  animation-name: dkSlideIn;
  animation-duration: 520ms;
  animation-timing-function: ease-out;
}
.dk-card {
  width: 16vw;
  margin-right: 4.5vw;
  align-items: center;
  justify-content: center;
}
.dk-card:active {
  opacity: 0.7;
}
.dk-icon {
  width: 11.5vw;
  height: 11.5vw;
  border-radius: 2.4vw;
  background-color: @surface;
  align-items: center;
  justify-content: center;
  overflow: hidden;
}
.dk-icon-img {
  width: 11.5vw;
  height: 11.5vw;
}
.dk-icon-fallback {
  font-size: 2.6vw;
  line-height: 3.4vw;
  color: @text;
}
.dk-name {
  margin-top: 1.2vh;
  width: 16vw;
  height: 2.4vw;
  font-size: 1.5vw;
  line-height: 2.0vw;
  color: @text;
  text-align: center;
}
.dk-empty {
  width: 70vw;
  font-size: 1.6vw;
  line-height: 2.2vw;
  color: @text-dim;
  text-align: center;
}
@keyframes dkSlideIn {
  from {
    transform: translateX(7vw);
    opacity: 0;
  }
  to {
    transform: translateX(0);
    opacity: 1;
  }
}
</style>

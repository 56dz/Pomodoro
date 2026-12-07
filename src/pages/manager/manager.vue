<template>
  <div class="page">
    <!-- 主列表视图 -->
    <div v-if="modalMode === ''" class="mg-main">
      <div class="mg-top">
        <div class="mg-back" @click="goBack">
          <text class="mg-back-text">← 返回</text>
        </div>
        <text class="mg-title">{{ pageTitle }}</text>
        <div class="mg-actions">
          <div class="mg-action" @click="toggleTab">
            <text class="mg-action-text">{{ toggleBtnText }}</text>
          </div>
          <div class="mg-action" @click="openSetPassword">
            <text class="mg-action-text">设置入口密码</text>
          </div>
        </div>
      </div>
      <text v-if="toastText" class="mg-toast">{{ toastText }}</text>
      <text v-else class="mg-subtitle">{{ subtitleText }}</text>
      <scroller scroll-direction="vertical" show-scrollbar="false" class="mg-scroller">
        <div v-if="loading">
          <text class="mg-empty">正在扫描已安装软件...</text>
        </div>
        <div v-else-if="tabMode === 'installed'">
          <div v-if="installedRows.length === 0">
            <text class="mg-empty">暂无可添加的软件</text>
          </div>
          <div v-for="(row, ri) in installedRows" :key="ri" class="mg-row">
            <div v-for="item in row" :key="item.appid" class="mg-card" @click="pickAdd(item)">
              <div class="mg-icon">
                <image v-if="item.iconSrc" class="mg-icon-img" :src="item.iconSrc" :width="110" :height="110"></image>
                <text v-else class="mg-icon-fallback">{{ item.firstChar }}</text>
              </div>
              <text class="mg-name">{{ item.shortName }}</text>
            </div>
          </div>
        </div>
        <div v-else>
          <div v-if="addedRows.length === 0">
            <text class="mg-empty">暂未添加任何软件</text>
          </div>
          <div v-for="(row, ri) in addedRows" :key="ri" class="mg-row">
            <div v-for="item in row" :key="item.appid" class="mg-card" @click="pickRestore(item)">
              <div class="mg-icon">
                <image v-if="item.iconSrc" class="mg-icon-img" :src="item.iconSrc" :width="110" :height="110"></image>
                <text v-else class="mg-icon-fallback">{{ item.firstChar }}</text>
              </div>
              <text class="mg-name">{{ item.shortName }}</text>
            </div>
          </div>
        </div>
      </scroller>
    </div>

    <!-- 添加确认弹窗 -->
    <div v-else-if="modalMode === 'confirmAdd'" class="mg-modal">
      <div class="mg-box">
        <text class="mg-modal-title">是否添加软件</text>
        <text class="mg-modal-desc">{{ confirmDescText }}</text>
        <div class="mg-btn-row">
          <div class="mg-btn-cancel" @click="closeModal">
            <text class="mg-btn-cancel-text">取消</text>
          </div>
          <div class="mg-btn-main" @click="doAdd">
            <text class="mg-btn-main-text">确认添加</text>
          </div>
        </div>
      </div>
    </div>

    <!-- 恢复确认弹窗 -->
    <div v-else-if="modalMode === 'confirmRestore'" class="mg-modal">
      <div class="mg-box">
        <text class="mg-modal-title">确认恢复至桌面</text>
        <text class="mg-modal-desc">{{ confirmDescText }}</text>
        <div class="mg-btn-row">
          <div class="mg-btn-cancel" @click="closeModal">
            <text class="mg-btn-cancel-text">取消</text>
          </div>
          <div class="mg-btn-main" @click="doRestore">
            <text class="mg-btn-main-text">确认恢复</text>
          </div>
        </div>
      </div>
    </div>

    <!-- 设置入口密码弹窗 -->
    <div v-else class="mg-modal">
      <div class="mg-box-pw">
        <text class="mg-modal-title">设置入口密码</text>
        <text class="mg-modal-desc">在番茄钟界面输入该时间即可进入隐藏桌面</text>
        <div class="mg-wheels">
          <div class="mg-wheel-vp" @touchstart="onPwTouchStart('h', $event)" @touchmove="onPwTouchMove('h', $event)" @touchend="onPwTouchEnd('h')">
            <div class="mg-wheel-track" :style="hTrackStyle">
              <div class="mg-wheel-item" @click="wheelTap('h', -2)"><text class="mg-wheel-dim">{{ hPrev2 }}</text></div>
              <div class="mg-wheel-item" @click="wheelTap('h', -1)"><text class="mg-wheel-dim">{{ hPrev1 }}</text></div>
              <div class="mg-wheel-item-cur"><text class="mg-wheel-cur">{{ hCur }}</text></div>
              <div class="mg-wheel-item" @click="wheelTap('h', 1)"><text class="mg-wheel-dim">{{ hNext1 }}</text></div>
              <div class="mg-wheel-item" @click="wheelTap('h', 2)"><text class="mg-wheel-dim">{{ hNext2 }}</text></div>
            </div>
          </div>
          <text class="mg-wheel-colon">:</text>
          <div class="mg-wheel-vp" @touchstart="onPwTouchStart('m', $event)" @touchmove="onPwTouchMove('m', $event)" @touchend="onPwTouchEnd('m')">
            <div class="mg-wheel-track" :style="mTrackStyle">
              <div class="mg-wheel-item" @click="wheelTap('m', -2)"><text class="mg-wheel-dim">{{ mPrev2 }}</text></div>
              <div class="mg-wheel-item" @click="wheelTap('m', -1)"><text class="mg-wheel-dim">{{ mPrev1 }}</text></div>
              <div class="mg-wheel-item-cur"><text class="mg-wheel-cur">{{ mCur }}</text></div>
              <div class="mg-wheel-item" @click="wheelTap('m', 1)"><text class="mg-wheel-dim">{{ mNext1 }}</text></div>
              <div class="mg-wheel-item" @click="wheelTap('m', 2)"><text class="mg-wheel-dim">{{ mNext2 }}</text></div>
            </div>
          </div>
          <text class="mg-wheel-colon">:</text>
          <div class="mg-wheel-vp" @touchstart="onPwTouchStart('s', $event)" @touchmove="onPwTouchMove('s', $event)" @touchend="onPwTouchEnd('s')">
            <div class="mg-wheel-track" :style="sTrackStyle">
              <div class="mg-wheel-item" @click="wheelTap('s', -2)"><text class="mg-wheel-dim">{{ sPrev2 }}</text></div>
              <div class="mg-wheel-item" @click="wheelTap('s', -1)"><text class="mg-wheel-dim">{{ sPrev1 }}</text></div>
              <div class="mg-wheel-item-cur"><text class="mg-wheel-cur">{{ sCur }}</text></div>
              <div class="mg-wheel-item" @click="wheelTap('s', 1)"><text class="mg-wheel-dim">{{ sNext1 }}</text></div>
              <div class="mg-wheel-item" @click="wheelTap('s', 2)"><text class="mg-wheel-dim">{{ sNext2 }}</text></div>
            </div>
          </div>
        </div>
        <div class="mg-btn-row-pw">
          <div class="mg-btn-cancel" @click="closeModal">
            <text class="mg-btn-cancel-text">取消</text>
          </div>
          <div class="mg-btn-main" @click="doSavePassword">
            <text class="mg-btn-main-text">保存密码</text>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
<script>
import { loadInstalledApps, loadHiddenApps, hideApp, restoreApp } from '../../services/apps.js';
import { getPassword, setPassword } from '../../services/storage.js';

const PW_ITEM_H = 36;
const PW_BASE_Y = -36;

export default {
  data() {
    return {
      modalMode: '',
      tabMode: 'installed',
      loading: true,
      installedApps: [],
      hiddenApps: [],
      installedRows: [],
      addedRows: [],
      selectedApp: null,
      confirmDescText: '',
      toastText: '',
      pageTitle: '软件管理',
      subtitleText: '点击软件图标添加到隐藏桌面',
      toggleBtnText: '已经添加的软件',
      pwH: 0,
      pwM: 0,
      pwS: 0,
      hPrev2: '--', hPrev1: '--', hCur: '00', hNext1: '--', hNext2: '--',
      mPrev2: '--', mPrev1: '--', mCur: '00', mNext1: '--', mNext2: '--',
      sPrev2: '--', sPrev1: '--', sCur: '00', sNext1: '--', sNext2: '--',
      hOffsetY: 0, mOffsetY: 0, sOffsetY: 0,
      hTrackStyle: { transform: 'translateY(' + PW_BASE_Y + 'px)' },
      mTrackStyle: { transform: 'translateY(' + PW_BASE_Y + 'px)' },
      sTrackStyle: { transform: 'translateY(' + PW_BASE_Y + 'px)' }
    };
  },
  mounted() {
    this.refresh();
  },
  methods: {
    onShow() {
      this.refresh();
    },
    async refresh() {
      this.loading = true;
      try {
        const installed = await loadInstalledApps();
        const hidden = await loadHiddenApps();
        const instList = Array.isArray(installed) ? installed : (installed && installed.apps) || [];
        const hidList = Array.isArray(hidden) ? hidden : (hidden && hidden.apps) || [];
        this.installedApps = this.decorate(instList);
        this.hiddenApps = this.decorate(hidList);
        this.installedRows = this.chunkRows(this.installedApps);
        this.addedRows = this.chunkRows(this.hiddenApps);
      } catch (e) {
        this.installedApps = [];
        this.hiddenApps = [];
        this.installedRows = [];
        this.addedRows = [];
      }
      this.loading = false;
    },
    decorate(list) {
      const out = [];
      for (let i = 0; i < (list || []).length; i++) {
        const it = list[i] || {};
        const n = it.shortName || it.name || '';
        it.firstChar = n ? n.charAt(0) : '?';
        out.push(it);
      }
      return out;
    },
    chunkRows(list) {
      const rows = [];
      const size = 4;
      for (let i = 0; i < (list || []).length; i += size) {
        rows.push(list.slice(i, i + size));
      }
      return rows;
    },
    showToast(text) {
      this.toastText = text;
      if (this._toastTimer) clearTimeout(this._toastTimer);
      this._toastTimer = setTimeout(() => {
        this.toastText = '';
      }, 2000);
    },
    toggleTab() {
      if (this.tabMode === 'installed') {
        this.tabMode = 'added';
        this.pageTitle = '已添加的软件';
        this.subtitleText = '点击软件图标恢复到系统桌面';
        this.toggleBtnText = '可添加的软件';
      } else {
        this.tabMode = 'installed';
        this.pageTitle = '软件管理';
        this.subtitleText = '点击软件图标添加到隐藏桌面';
        this.toggleBtnText = '已经添加的软件';
      }
    },
    goBack() {
      // 已添加子视图先切回未添加列表；否则关闭本页回隐藏桌面
      if (this.tabMode === 'added') {
        this.tabMode = 'installed';
        this.pageTitle = '软件管理';
        this.subtitleText = '点击软件图标添加到隐藏桌面';
        this.toggleBtnText = '已经添加的软件';
        return;
      }
      // 本固件没有 $falcon.navBack，只能按页面名关闭
      this.$falcon.closePageByName('manager');
    },
    pickAdd(item) {
      this.selectedApp = item;
      this.confirmDescText = '将「' + (item.shortName || item.name || '') + '」添加到隐藏桌面并从系统桌面隐藏？（隐藏/恢复需重启词典笔后生效）';
      this.modalMode = 'confirmAdd';
    },
    pickRestore(item) {
      this.selectedApp = item;
      this.confirmDescText = '将「' + (item.shortName || item.name || '') + '」恢复显示到系统桌面？（重启词典笔后生效）';
      this.modalMode = 'confirmRestore';
    },
    closeModal() {
      this.clearWheelTimers();
      this.modalMode = '';
      this.selectedApp = null;
    },
    async doAdd() {
      if (!this.selectedApp) { this.closeModal(); return; }
      try {
        const r = await hideApp(this.selectedApp);
        if (r && r.ok === false) {
          this.showToast('添加失败：' + (r.error || '未知错误'));
        } else {
          this.showToast('已隐藏并添加，重启词典笔后生效');
        }
      } catch (e) {
        this.showToast('添加失败');
      }
      this.closeModal();
      this.refresh();
    },
    async doRestore() {
      if (!this.selectedApp) { this.closeModal(); return; }
      try {
        const r = await restoreApp(this.selectedApp);
        if (r && r.ok === false) {
          this.showToast('恢复失败：' + (r.error || '未知错误'));
        } else {
          this.showToast('已恢复至系统桌面，重启词典笔后生效');
        }
      } catch (e) {
        this.showToast('恢复失败');
      }
      this.closeModal();
      this.refresh();
    },
    async openSetPassword() {
      try {
        const pw = await getPassword();
        if (pw) {
          this.pwH = pw.h || 0;
          this.pwM = pw.m || 0;
          this.pwS = pw.s || 0;
        } else {
          this.pwH = 0;
          this.pwM = 0;
          this.pwS = 0;
        }
      } catch (e) {
        this.pwH = 0;
        this.pwM = 0;
        this.pwS = 0;
      }
      this.hOffsetY = 0;
      this.mOffsetY = 0;
      this.sOffsetY = 0;
      this.syncAllWheels();
      this.modalMode = 'setPassword';
    },
    pad2(v) {
      const n = Number(v) || 0;
      return (n < 10 ? '0' : '') + n;
    },
    wheelMax(field) {
      return field === 'h' ? 23 : 59;
    },
    wheelValue(field, delta) {
      const max = this.wheelMax(field);
      let v = (Number(this['pw' + field.toUpperCase()]) || 0) + delta;
      if (v < 0) v += max + 1;
      if (v > max) v -= max + 1;
      return this.pad2(v);
    },
    syncWheelTexts(field) {
      // 5 行轨道文本全部存 data()，不在模板调方法；上为减、下为加
      const u = field.toUpperCase();
      this[field + 'Prev2'] = this.wheelValue(field, -2);
      this[field + 'Prev1'] = this.wheelValue(field, -1);
      this[field + 'Cur'] = this.pad2(this['pw' + u]);
      this[field + 'Next1'] = this.wheelValue(field, 1);
      this[field + 'Next2'] = this.wheelValue(field, 2);
    },
    syncAllWheels() {
      this.syncWheelTexts('h');
      this.syncWheelTexts('m');
      this.syncWheelTexts('s');
    },
    setTrackStyle(field) {
      const off = Number(this[field + 'OffsetY']) || 0;
      this[field + 'TrackStyle'] = { transform: 'translateY(' + (PW_BASE_Y + off) + 'px)' };
    },
    wheelStep(field, delta) {
      const max = this.wheelMax(field);
      const u = field.toUpperCase();
      let v = (Number(this['pw' + u]) || 0) + (delta > 0 ? 1 : -1); // delta<0 减 1，delta>0 加 1
      if (v < 0) v = max;
      if (v > max) v = 0;
      this['pw' + u] = v;
      this[field + 'OffsetY'] = 0;
      this.setTrackStyle(field);
      this.syncWheelTexts(field);
    },
    wheelTap(field, delta) {
      // 点击上下项：卷绕一格并平滑复位轨道
      this.wheelStep(field, delta);
    },
    onPwTouchStart(field, e) {
      try {
        const t = e.changedTouches && e.changedTouches[0];
        if (t) this['_pwY_' + field] = t.pageY;
        this.clearWheelTimers();
      } catch (err) { /* ignore */ }
    },
    onPwTouchMove(field, e) {
      try {
        const t = e.changedTouches && e.changedTouches[0];
        if (!t) return;
        const last = this['_pwY_' + field];
        if (last === undefined || last === null) return;
        const dy = t.pageY - last;
        this['_pwY_' + field] = t.pageY;
        // 1:1 跟手实时位移
        let off = (Number(this[field + 'OffsetY']) || 0) + dy;
        // 超过 ±36px：循环卷绕一格，轨道位置回卷
        while (off >= PW_ITEM_H) {
          this.shiftValue(field, -1);
          off -= PW_ITEM_H;
        }
        while (off <= -PW_ITEM_H) {
          this.shiftValue(field, 1);
          off += PW_ITEM_H;
        }
        this[field + 'OffsetY'] = off;
        this.setTrackStyle(field);
      } catch (err) { /* ignore */ }
    },
    shiftValue(field, delta) {
      const max = this.wheelMax(field);
      const u = field.toUpperCase();
      let v = (Number(this['pw' + u]) || 0) + delta;
      if (v < 0) v = max;
      if (v > max) v = 0;
      this['pw' + u] = v;
      this.syncWheelTexts(field);
    },
    onPwTouchEnd(field) {
      // 超过 35%（约 12.6px）吸附过格；下滑过格取 -1，上滑过格取 +1
      let off = Number(this[field + 'OffsetY']) || 0;
      if (off > PW_ITEM_H * 0.35) {
        this.shiftValue(field, -1);
        off -= PW_ITEM_H;
      } else if (off < -PW_ITEM_H * 0.35) {
        this.shiftValue(field, 1);
        off += PW_ITEM_H;
      }
      // 16ms x 8 帧弹性衰减到 0
      let frame = 0;
      let cur = off;
      this['_pwTick_' + field] = setInterval(() => {
        frame++;
        cur = cur * 0.72;
        if (frame >= 8 || Math.abs(cur) < 1) {
          cur = 0;
          this[field + 'OffsetY'] = 0;
          this.setTrackStyle(field);
          this.clearWheelTimers();
          return;
        }
        this[field + 'OffsetY'] = cur;
        this.setTrackStyle(field);
      }, 16);
    },
    clearWheelTimers() {
      const fields = ['h', 'm', 's'];
      for (let i = 0; i < fields.length; i++) {
        const f = fields[i];
        if (this['_pwTick_' + f]) {
          clearInterval(this['_pwTick_' + f]);
          this['_pwTick_' + f] = null;
        }
      }
    },
    async doSavePassword() {
      this.clearWheelTimers();
      try {
        await setPassword({ h: this.pwH, m: this.pwM, s: this.pwS });
        this.showToast('入口密码已更新');
      } catch (e) {
        this.showToast('保存失败');
      }
      this.closeModal();
    }
  }
};
</script>
<style lang="less" scoped>
@import "base.less";

.mg-main {
  width: 100vw;
  height: 100vh;
  flex-direction: column;
}
.mg-top {
  height: 17vh;
  flex-direction: row;
  justify-content: space-between;
  align-items: center;
  padding-left: 2.5vw;
  padding-right: 2.5vw;
}
.mg-back {
  height: 3vw;
  padding-left: 3.4vw;
  padding-right: 3.4vw;
  justify-content: center;
  align-items: center;
  background-color: @surface;
  border-radius: 1.5vw;
}
.mg-back:active {
  background-color: @surface-hi;
}
.mg-back-text {
  font-size: 1.6vw;
  line-height: 2.2vw;
  color: @text;
}
.mg-title {
  font-size: 2.0vw;
  line-height: 2.6vw;
  color: @text;
}
.mg-actions {
  flex-direction: row;
  align-items: center;
}
.mg-action {
  height: 3vw;
  margin-left: 2vw;
  padding-left: 3vw;
  padding-right: 3vw;
  justify-content: center;
  align-items: center;
  background-color: @accent-soft;
  border-radius: 1.5vw;
}
.mg-action:active {
  background-color: @accent-dark;
}
.mg-action-text {
  font-size: 1.6vw;
  line-height: 2.2vw;
  color: @text;
}
.mg-toast {
  width: 94vw;
  margin-left: 3vw;
  font-size: 1.6vw;
  line-height: 2.2vw;
  color: @accent;
}
.mg-subtitle {
  width: 94vw;
  margin-left: 3vw;
  font-size: 1.6vw;
  line-height: 2.2vw;
  color: @text-dim;
}
.mg-scroller {
  width: 100vw;
  height: 74vh;
  flex-grow: 1;
  flex-shrink: 1;
  flex-basis: 0%;
  padding-left: 3vw;
  padding-right: 3vw;
}
.mg-row {
  width: 94vw;
  flex-direction: row;
  align-items: center;
  justify-content: flex-start;
}
.mg-card {
  width: 23.5vw;
  margin-top: 2vh;
  margin-bottom: 2vh;
  align-items: center;
  justify-content: center;
}
.mg-card:active {
  opacity: 0.7;
}
.mg-icon {
  width: 11.5vw;
  height: 11.5vw;
  border-radius: 2.4vw;
  background-color: @surface;
  align-items: center;
  justify-content: center;
  overflow: hidden;
}
.mg-icon-img {
  width: 11.5vw;
  height: 11.5vw;
}
.mg-icon-fallback {
  font-size: 2.6vw;
  line-height: 3.4vw;
  color: @text;
}
.mg-name {
  margin-top: 1.2vh;
  width: 22vw;
  height: 2.4vw;
  font-size: 1.5vw;
  line-height: 2.0vw;
  color: @text;
  text-align: center;
}
.mg-empty {
  margin-top: 8vh;
  width: 90vw;
  font-size: 1.6vw;
  line-height: 2.2vw;
  color: @text-dim;
  text-align: center;
}
.mg-modal {
  width: 100vw;
  height: 100vh;
  justify-content: center;
  align-items: center;
  background-color: @bg;
  animation-name: mgFadeIn;
  animation-duration: 200ms;
  animation-timing-function: ease-out;
}
.mg-box {
  width: 56vw;
  padding-left: 4vw;
  padding-right: 4vw;
  padding-top: 4vh;
  padding-bottom: 4vh;
  border-radius: 3vw;
  background-color: @surface;
  align-items: center;
  animation-name: mgPopIn;
  animation-duration: 320ms;
  animation-timing-function: ease-out;
}
.mg-box-pw {
  width: 66vw;
  height: 92vh;
  padding-left: 3vw;
  padding-right: 3vw;
  padding-top: 2.5vh;
  padding-bottom: 2.5vh;
  border-radius: 2.4vw;
  background-color: @surface;
  align-items: center;
  justify-content: space-between;
  animation-name: mgPopIn;
  animation-duration: 320ms;
  animation-timing-function: ease-out;
}
.mg-modal-title {
  font-size: 2.0vw;
  line-height: 2.6vw;
  color: @text;
}
.mg-modal-desc {
  margin-top: 1.5vh;
  width: 56vw;
  font-size: 1.5vw;
  line-height: 2.2vw;
  color: @text-dim;
  text-align: center;
}
.mg-btn-row {
  margin-top: 4vh;
  flex-direction: row;
  align-items: center;
  justify-content: center;
}
.mg-btn-row-pw {
  margin-top: 0;
  flex-direction: row;
  align-items: center;
  justify-content: center;
}
.mg-btn-cancel {
  width: 22vw;
  height: 3vw;
  margin-right: 3vw;
  justify-content: center;
  align-items: center;
  background-color: @surface-hi;
  border-radius: 1.5vw;
}
.mg-btn-cancel:active {
  opacity: 0.7;
}
.mg-btn-cancel-text {
  font-size: 1.6vw;
  line-height: 2.2vw;
  color: @text;
}
.mg-btn-main {
  width: 22vw;
  height: 3vw;
  justify-content: center;
  align-items: center;
  background-color: @accent;
  border-radius: 1.5vw;
}
.mg-btn-main:active {
  background-color: @accent-dark;
}
.mg-btn-main-text {
  font-size: 1.6vw;
  line-height: 2.2vw;
  color: @white;
}
.mg-wheels {
  flex-direction: row;
  align-items: center;
  justify-content: center;
}
.mg-wheel-vp {
  width: 14vw;
  height: 40.6vh;
  overflow: hidden;
  flex-direction: column;
  align-items: center;
}
.mg-wheel-track {
  width: 14vw;
  flex-direction: column;
  align-items: center;
}
.mg-wheel-item {
  width: 14vw;
  height: 13.53vh;
  justify-content: center;
  align-items: center;
}
.mg-wheel-item-cur {
  width: 14vw;
  height: 13.53vh;
  justify-content: center;
  align-items: center;
  background-color: @accent-soft;
  border-radius: 1vw;
}
.mg-wheel-dim {
  font-size: 2.0vw;
  line-height: 2.6vw;
  color: @text-dim;
  text-align: center;
}
.mg-wheel-cur {
  font-size: 3.2vw;
  line-height: 3.8vw;
  color: @text;
  text-align: center;
}
.mg-wheel-colon {
  width: 3vw;
  font-size: 2.6vw;
  line-height: 3.2vw;
  color: @text-dim;
  text-align: center;
}
@keyframes mgFadeIn {
  from { opacity: 0; }
  to { opacity: 1; }
}
@keyframes mgPopIn {
  0% {
    transform: scale(0.86);
    opacity: 0;
  }
  65% {
    transform: scale(1.04);
    opacity: 1;
  }
  100% {
    transform: scale(1);
    opacity: 1;
  }
}
</style>
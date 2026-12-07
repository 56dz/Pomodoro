<template>
  <!-- 视图态 1：首次进入密码设置弹窗（整页替换，无 absolute） -->
  <div v-if="viewMode === 'setup'" class="pm-setup-page">
    <div class="pm-modal-box">
      <text class="pm-setup-title">设置进入桌面密码</text>
      <text class="pm-setup-sub">滑动滚轮设定 时:分:秒 组合，点击计时输入相同时间即可进入</text>
      <div class="pm-wheel-row">
        <div class="pm-wheel" @touchstart="wheelTouchStart($event, 'sh')" @touchmove="wheelTouchMove($event, 'sh')" @touchend="wheelTouchEnd($event, 'sh')">
          <div class="pm-wheel-view-sm">
            <div class="pm-wheel-track" :style="{ transform: setupHTrack }">
              <div class="pm-wheel-cell-sm"><text class="pm-wheel-dim">{{ setupHP2 }}</text></div>
              <div class="pm-wheel-cell-sm" @click="wheelTap('sh', -1)"><text class="pm-wheel-dim">{{ setupHP1 }}</text></div>
              <div class="pm-wheel-cell-sm pm-wheel-cell-cur-sm"><text class="pm-wheel-cur-text">{{ setupHCur }}</text></div>
              <div class="pm-wheel-cell-sm" @click="wheelTap('sh', 1)"><text class="pm-wheel-dim">{{ setupHN1 }}</text></div>
              <div class="pm-wheel-cell-sm"><text class="pm-wheel-dim">{{ setupHN2 }}</text></div>
            </div>
          </div>
        </div>
        <div class="pm-colon-box-sm"><text class="pm-colon">:</text></div>
        <div class="pm-wheel" @touchstart="wheelTouchStart($event, 'sm')" @touchmove="wheelTouchMove($event, 'sm')" @touchend="wheelTouchEnd($event, 'sm')">
          <div class="pm-wheel-view-sm">
            <div class="pm-wheel-track" :style="{ transform: setupMTrack }">
              <div class="pm-wheel-cell-sm"><text class="pm-wheel-dim">{{ setupMP2 }}</text></div>
              <div class="pm-wheel-cell-sm" @click="wheelTap('sm', -1)"><text class="pm-wheel-dim">{{ setupMP1 }}</text></div>
              <div class="pm-wheel-cell-sm pm-wheel-cell-cur-sm"><text class="pm-wheel-cur-text">{{ setupMCur }}</text></div>
              <div class="pm-wheel-cell-sm" @click="wheelTap('sm', 1)"><text class="pm-wheel-dim">{{ setupMN1 }}</text></div>
              <div class="pm-wheel-cell-sm"><text class="pm-wheel-dim">{{ setupMN2 }}</text></div>
            </div>
          </div>
        </div>
        <div class="pm-colon-box-sm"><text class="pm-colon">:</text></div>
        <div class="pm-wheel" @touchstart="wheelTouchStart($event, 'ss')" @touchmove="wheelTouchMove($event, 'ss')" @touchend="wheelTouchEnd($event, 'ss')">
          <div class="pm-wheel-view-sm">
            <div class="pm-wheel-track" :style="{ transform: setupSTrack }">
              <div class="pm-wheel-cell-sm"><text class="pm-wheel-dim">{{ setupSP2 }}</text></div>
              <div class="pm-wheel-cell-sm" @click="wheelTap('ss', -1)"><text class="pm-wheel-dim">{{ setupSP1 }}</text></div>
              <div class="pm-wheel-cell-sm pm-wheel-cell-cur-sm"><text class="pm-wheel-cur-text">{{ setupSCur }}</text></div>
              <div class="pm-wheel-cell-sm" @click="wheelTap('ss', 1)"><text class="pm-wheel-dim">{{ setupSN1 }}</text></div>
              <div class="pm-wheel-cell-sm"><text class="pm-wheel-dim">{{ setupSN2 }}</text></div>
            </div>
          </div>
        </div>
      </div>
      <div class="pm-setup-btn" @click="confirmSetup"><text class="pm-setup-btn-text">确认设置</text></div>
    </div>
  </div>

  <!-- 视图态 2：番茄钟滚轮调时主界面 -->
  <div v-else-if="viewMode === 'idle'" class="pm-idle-page">
    <div class="pm-idle-left">
      <div class="pm-wheel-row">
        <div class="pm-wheel" @touchstart="wheelTouchStart($event, 'ih')" @touchmove="wheelTouchMove($event, 'ih')" @touchend="wheelTouchEnd($event, 'ih')">
          <div class="pm-wheel-view">
            <div class="pm-wheel-track" :style="{ transform: idleHTrack }">
              <div class="pm-wheel-cell"><text class="pm-wheel-dim">{{ idleHP2 }}</text></div>
              <div class="pm-wheel-cell" @click="wheelTap('ih', -1)"><text class="pm-wheel-dim">{{ idleHP1 }}</text></div>
              <div class="pm-wheel-cell pm-wheel-cell-cur"><text class="pm-wheel-cur-text">{{ idleHCur }}</text></div>
              <div class="pm-wheel-cell" @click="wheelTap('ih', 1)"><text class="pm-wheel-dim">{{ idleHN1 }}</text></div>
              <div class="pm-wheel-cell"><text class="pm-wheel-dim">{{ idleHN2 }}</text></div>
            </div>
          </div>
        </div>
        <div class="pm-colon-box"><text class="pm-colon">:</text></div>
        <div class="pm-wheel" @touchstart="wheelTouchStart($event, 'im')" @touchmove="wheelTouchMove($event, 'im')" @touchend="wheelTouchEnd($event, 'im')">
          <div class="pm-wheel-view">
            <div class="pm-wheel-track" :style="{ transform: idleMTrack }">
              <div class="pm-wheel-cell"><text class="pm-wheel-dim">{{ idleMP2 }}</text></div>
              <div class="pm-wheel-cell" @click="wheelTap('im', -1)"><text class="pm-wheel-dim">{{ idleMP1 }}</text></div>
              <div class="pm-wheel-cell pm-wheel-cell-cur"><text class="pm-wheel-cur-text">{{ idleMCur }}</text></div>
              <div class="pm-wheel-cell" @click="wheelTap('im', 1)"><text class="pm-wheel-dim">{{ idleMN1 }}</text></div>
              <div class="pm-wheel-cell"><text class="pm-wheel-dim">{{ idleMN2 }}</text></div>
            </div>
          </div>
        </div>
        <div class="pm-colon-box"><text class="pm-colon">:</text></div>
        <div class="pm-wheel" @touchstart="wheelTouchStart($event, 'is')" @touchmove="wheelTouchMove($event, 'is')" @touchend="wheelTouchEnd($event, 'is')">
          <div class="pm-wheel-view">
            <div class="pm-wheel-track" :style="{ transform: idleSTrack }">
              <div class="pm-wheel-cell"><text class="pm-wheel-dim">{{ idleSP2 }}</text></div>
              <div class="pm-wheel-cell" @click="wheelTap('is', -1)"><text class="pm-wheel-dim">{{ idleSP1 }}</text></div>
              <div class="pm-wheel-cell pm-wheel-cell-cur"><text class="pm-wheel-cur-text">{{ idleSCur }}</text></div>
              <div class="pm-wheel-cell" @click="wheelTap('is', 1)"><text class="pm-wheel-dim">{{ idleSN1 }}</text></div>
              <div class="pm-wheel-cell"><text class="pm-wheel-dim">{{ idleSN2 }}</text></div>
            </div>
          </div>
        </div>
      </div>
    </div>
    <div class="pm-idle-right">
      <text class="pm-idle-title">专注番茄钟</text>
      <div class="pm-preset-row">
        <div class="pm-preset" @click="setPreset(25)"><text class="pm-preset-text">25分</text></div>
        <div class="pm-preset" @click="setPreset(15)"><text class="pm-preset-text">15分</text></div>
        <div class="pm-preset" @click="setPreset(5)"><text class="pm-preset-text">5分</text></div>
      </div>
      <div class="pm-start-btn" @click="pressStart"><text class="pm-start-btn-text">开始计时</text></div>
      <text v-if="toastText" class="pm-toast">{{ toastText }}</text>
    </div>
  </div>

  <!-- 视图态 3：倒计时进行中 / 暂停 -->
  <div v-else-if="viewMode === 'running'" class="pm-run-page">
    <text class="pm-run-label">{{ runningLabel }}</text>
    <text class="pm-run-time">{{ countdownText }}</text>
    <div class="pm-progress-track">
      <div class="pm-progress-fill" :style="{ width: progressVw }"></div>
    </div>
    <div class="pm-run-btn-row">
      <div class="pm-run-btn" @click="togglePause"><text class="pm-run-btn-text">{{ pauseBtnText }}</text></div>
      <div class="pm-run-btn pm-run-btn-ghost" @click="resetTimer"><text class="pm-run-btn-ghost-text">重置</text></div>
    </div>
  </div>

  <!-- 视图态 4：超时提醒（四周白色跑马灯 + 中间超时时间） -->
  <div v-else class="pm-ot-page">
    <div class="pm-ot-edge-h">
      <div class="pm-ot-bar-h pm-ot-bar-top"></div>
    </div>
    <div class="pm-ot-mid">
      <div class="pm-ot-edge-v">
        <div class="pm-ot-bar-v pm-ot-bar-left"></div>
      </div>
      <div class="pm-ot-center">
        <text class="pm-ot-label">计时已结束 · 已超时</text>
        <text class="pm-ot-time">{{ overtimeText }}</text>
        <div class="pm-ot-stop" @click="stopOvertime"><text class="pm-ot-stop-text">结束提醒</text></div>
      </div>
      <div class="pm-ot-edge-v">
        <div class="pm-ot-bar-v pm-ot-bar-right"></div>
      </div>
    </div>
    <div class="pm-ot-edge-h">
      <div class="pm-ot-bar-h pm-ot-bar-bottom"></div>
    </div>
  </div>
</template>

<script>
import { getPassword, setPassword } from '../../services/storage.js';

function pad2(n) {
  n = Math.floor(n);
  if (n < 0) n = 0;
  return (n < 10 ? '0' : '') + n;
}

function fmtHMS(total) {
  const h = Math.floor(total / 3600);
  const m = Math.floor((total - h * 3600) / 60);
  const s = total - h * 3600 - m * 60;
  return pad2(h) + ':' + pad2(m) + ':' + pad2(s);
}

// 滚轮注册表：id -> { prefix: data 字段前缀, max: 循环卷绕上限, itemH: 每行高(逻辑px) }
// 弹窗滚轮行高 38px（视口 42.8vh），主界面滚轮行高 54px（视口 60.9vh）
const WHEELS = {
  sh: { prefix: 'setupH', max: 23, itemH: 38 },
  sm: { prefix: 'setupM', max: 59, itemH: 38 },
  ss: { prefix: 'setupS', max: 59, itemH: 38 },
  ih: { prefix: 'idleH', max: 23, itemH: 54 },
  im: { prefix: 'idleM', max: 59, itemH: 54 },
  is: { prefix: 'idleS', max: 59, itemH: 54 }
};

function wheelRestTrack(w) {
  return 'translateY(' + (-w.itemH) + 'px)';
}

export default {
  data() {
    return {
      viewMode: 'idle',
      savedPassword: null,
      toastText: '',
      // setup 滚轮（时 00-23 / 分 00-59 / 秒 00-59），5 行滑动轨道：P2/P1/Cur/N1/N2 + Track 位移
      setupHVal: 0, setupHP2: '22', setupHP1: '23', setupHCur: '00', setupHN1: '01', setupHN2: '02', setupHOffset: 0, setupHTrack: 'translateY(-38px)',
      setupMVal: 0, setupMP2: '58', setupMP1: '59', setupMCur: '00', setupMN1: '01', setupMN2: '02', setupMOffset: 0, setupMTrack: 'translateY(-38px)',
      setupSVal: 0, setupSP2: '58', setupSP1: '59', setupSCur: '00', setupSN1: '01', setupSN2: '02', setupSOffset: 0, setupSTrack: 'translateY(-38px)',
      // idle 滚轮（默认 00:00:00）
      idleHVal: 0, idleHP2: '22', idleHP1: '23', idleHCur: '00', idleHN1: '01', idleHN2: '02', idleHOffset: 0, idleHTrack: 'translateY(-54px)',
      idleMVal: 0, idleMP2: '58', idleMP1: '59', idleMCur: '00', idleMN1: '01', idleMN2: '02', idleMOffset: 0, idleMTrack: 'translateY(-54px)',
      idleSVal: 0, idleSP2: '58', idleSP1: '59', idleSCur: '00', idleSN1: '01', idleSN2: '02', idleSOffset: 0, idleSTrack: 'translateY(-54px)',
      // running
      runningLabel: '专注计时中',
      countdownText: '00:00:00',
      pauseBtnText: '暂停',
      progressVw: '48.00vw',
      totalSeconds: 0,
      remainSeconds: 0,
      paused: false,
      // overtime
      overtimeText: '+00:00:00',
      overtimeSeconds: 0
    };
  },

  mounted() {
    this._snapTimers = {};
    this.refreshPassword();
  },

  onUnload() {
    this.cleanupAll();
  },

  beforeDestroy() {
    this.cleanupAll();
  },

  methods: {
    // 页面生命周期：每次回到前台重读密码（软件管理里可能已修改）
    onShow() {
      this.refreshPassword();
    },

    // ---------- 密码 ----------
    async refreshPassword() {
      let pw = null;
      try { pw = await getPassword(); } catch (e) { pw = null; }
      this.savedPassword = (pw && typeof pw.h === 'number' && typeof pw.m === 'number' && typeof pw.s === 'number') ? pw : null;
      if (!this.savedPassword) {
        // 首次进入（或密码被清空）：弹密码设置；计时中不打断
        if (this.viewMode !== 'running' && this.viewMode !== 'overtime') {
          this.viewMode = 'setup';
        }
      } else if (this.viewMode === 'setup') {
        this.viewMode = 'idle';
        this.setIdle(0, 0, 0);
      }
    },

    async confirmSetup() {
      const pw = { h: this.setupHVal, m: this.setupMVal, s: this.setupSVal };
      try { await setPassword(pw); } catch (e) {}
      this.savedPassword = pw;
      this.setIdle(0, 0, 0);
      this.viewMode = 'idle';
    },

    // ---------- 滚轮（5 行滑动轨道） ----------
    // 更新某列 5 个数字文本（循环卷绕），不改位移
    syncWheelTexts(w, val) {
      const m = w.max + 1;
      this[w.prefix + 'P2'] = pad2((val - 2 + m) % m);
      this[w.prefix + 'P1'] = pad2((val - 1 + m) % m);
      this[w.prefix + 'Cur'] = pad2(val);
      this[w.prefix + 'N1'] = pad2((val + 1) % m);
      this[w.prefix + 'N2'] = pad2((val + 2) % m);
    },

    // 写出该列轨道位移样式（baseY = -itemH，静止时 prev1/cur/next1 落在 3 行视口内）
    applyTrack(w, offset) {
      this[w.prefix + 'Offset'] = offset;
      this[w.prefix + 'Track'] = 'translateY(' + (Math.round((-w.itemH + offset) * 100) / 100) + 'px)';
    },

    // 整列复位到静止态（数值 + 文本 + 位移归零）
    syncWheel(w, val) {
      this.syncWheelTexts(w, val);
      this[w.prefix + 'Val'] = val;
      this.applyTrack(w, 0);
    },

    // 点击上一项/下一项：数值先变，位移置为整行，再弹性滑回 0
    wheelTap(id, delta) {
      const w = WHEELS[id];
      if (!w) return;
      this.stopSnap(id);
      const val = (this[w.prefix + 'Val'] + delta + w.max + 1) % (w.max + 1);
      this[w.prefix + 'Val'] = val;
      this.syncWheelTexts(w, val);
      this.applyTrack(w, delta < 0 ? -w.itemH : w.itemH);
      this.startSnap(id);
    },

    wheelTouchStart(e, id) {
      const w = WHEELS[id];
      if (!w) return;
      this.stopSnap(id);
      const y = e.changedTouches[0].pageY;
      this._wheelTouch = { id: id, lastY: y };
    },

    wheelTouchMove(e, id) {
      const t = this._wheelTouch;
      const w = WHEELS[id];
      if (!t || !w || t.id !== id) return;
      const y = e.changedTouches[0].pageY;
      const dy = y - t.lastY;
      t.lastY = y;
      const ih = w.itemH;
      let offset = this[w.prefix + 'Offset'] + dy;
      let val = this[w.prefix + 'Val'];
      // 手指下滑过一整格 → 数值 -1（循环卷绕）；上滑过一整格 → 数值 +1
      while (offset >= ih) { val = (val - 1 + w.max + 1) % (w.max + 1); offset -= ih; }
      while (offset <= -ih) { val = (val + 1) % (w.max + 1); offset += ih; }
      this[w.prefix + 'Val'] = val;
      this.syncWheelTexts(w, val);
      this.applyTrack(w, offset);
    },

    wheelTouchEnd(e, id) {
      const w = WHEELS[id];
      this._wheelTouch = null;
      if (!w) return;
      let offset = this[w.prefix + 'Offset'];
      let val = this[w.prefix + 'Val'];
      // 松手超过 35% 行高 → 吸附到相邻格，剩余位移交给回弹动画归零
      if (offset >= w.itemH * 0.35) {
        val = (val - 1 + w.max + 1) % (w.max + 1);
        offset -= w.itemH;
      } else if (offset <= -w.itemH * 0.35) {
        val = (val + 1) % (w.max + 1);
        offset += w.itemH;
      }
      this[w.prefix + 'Val'] = val;
      this.syncWheelTexts(w, val);
      this.applyTrack(w, offset);
      this.startSnap(id);
    },

    // 16ms 帧动画：先向归零方向轻微过冲 12%，再平滑回到 0（Q 弹回弹）
    startSnap(id) {
      const w = WHEELS[id];
      if (!w) return;
      this.stopSnap(id);
      if (!this._snapTimers) this._snapTimers = {};
      const start = this[w.prefix + 'Offset'];
      const overshoot = -start * 0.12;
      let frame = 0;
      const timer = setInterval(() => {
        frame = frame + 1;
        let next;
        if (frame <= 9) {
          const t = frame / 9;
          const ease = 1 - (1 - t) * (1 - t) * (1 - t);
          next = start + (overshoot - start) * ease;
        } else if (frame < 12) {
          const t = (frame - 9) / 3;
          next = overshoot * (1 - t);
        } else {
          next = 0;
        }
        if (frame >= 12) {
          clearInterval(timer);
          this._snapTimers[id] = 0;
        }
        this.applyTrack(w, next);
      }, 16);
      this._snapTimers[id] = timer;
    },

    stopSnap(id) {
      if (!this._snapTimers) this._snapTimers = {};
      const t = this._snapTimers[id];
      if (t) {
        clearInterval(t);
        this._snapTimers[id] = 0;
      }
    },

    // ---------- idle ----------
    setIdle(h, m, s) {
      this.syncWheel(WHEELS.ih, h);
      this.syncWheel(WHEELS.im, m);
      this.syncWheel(WHEELS.is, s);
    },

    setPreset(minutes) {
      this.setIdle(0, minutes, 0);
    },

    pressStart() {
      const pw = this.savedPassword;
      if (pw && this.idleHVal === pw.h && this.idleMVal === pw.m && this.idleSVal === pw.s) {
        // 密码命中：静默进入隐藏桌面，不启动计时、不弹任何提示
        try { $falcon.navTo('desktop'); } catch (e) {}
        return;
      }
      const total = this.idleHVal * 3600 + this.idleMVal * 60 + this.idleSVal;
      if (total <= 0) {
        this.showToast('请先设定倒计时时间');
        return;
      }
      this.totalSeconds = total;
      this.remainSeconds = total;
      this.paused = false;
      this.pauseBtnText = '暂停';
      this.runningLabel = '专注计时中';
      this.countdownText = fmtHMS(total);
      this.progressVw = '48.00vw';
      this.viewMode = 'running';
      this.startTick();
    },

    // ---------- running ----------
    startTick() {
      this.stopTick();
      this._tickTimer = setInterval(() => {
        this.tick();
      }, 1000);
    },

    stopTick() {
      if (this._tickTimer) {
        clearInterval(this._tickTimer);
        this._tickTimer = 0;
      }
    },

    tick() {
      if (this.viewMode !== 'running' || this.paused) return;
      this.remainSeconds = this.remainSeconds - 1;
      if (this.remainSeconds <= 0) {
        // 静默结束：无声，切换到超时跑马灯视图，开始累计超时时间
        this.remainSeconds = 0;
        this.countdownText = fmtHMS(0);
        this.stopTick();
        this.overtimeSeconds = 0;
        this.overtimeText = '+00:00:00';
        this.viewMode = 'overtime';
        this._tickTimer = setInterval(() => {
          this.overtick();
        }, 1000);
        return;
      }
      this.countdownText = fmtHMS(this.remainSeconds);
      const ratio = this.totalSeconds > 0 ? (this.remainSeconds / this.totalSeconds) : 0;
      this.progressVw = (ratio * 48).toFixed(2) + 'vw';
    },

    overtick() {
      this.overtimeSeconds = this.overtimeSeconds + 1;
      this.overtimeText = '+' + fmtHMS(this.overtimeSeconds);
    },

    togglePause() {
      this.paused = !this.paused;
      this.pauseBtnText = this.paused ? '继续' : '暂停';
      this.runningLabel = this.paused ? '已暂停' : '专注计时中';
    },

    resetTimer() {
      this.stopTick();
      this.viewMode = 'idle';
    },

    stopOvertime() {
      this.stopTick();
      this.viewMode = 'idle';
    },

    // ---------- toast / 清理 ----------
    showToast(text) {
      this.toastText = text;
      if (this._toastTimer) {
        clearTimeout(this._toastTimer);
        this._toastTimer = 0;
      }
      this._toastTimer = setTimeout(() => {
        this.toastText = '';
        this._toastTimer = 0;
      }, 1600);
    },

    cleanupAll() {
      this.stopTick();
      if (this._toastTimer) {
        clearTimeout(this._toastTimer);
        this._toastTimer = 0;
      }
      this.stopSnap('sh');
      this.stopSnap('sm');
      this.stopSnap('ss');
      this.stopSnap('ih');
      this.stopSnap('im');
      this.stopSnap('is');
      this._wheelTouch = null;
    }
  }
};
</script>

<style lang="less" scoped>
@import "base.less";

/* ================= 视图态 1：setup 弹窗 ================= */
.pm-setup-page {
  width: 100vw;
  height: 100vh;
  background-color: @bg;
  flex-direction: column;
  justify-content: center;
  align-items: center;
}

.pm-modal-box {
  width: 66vw;
  height: 92vh;
  background-color: @surface;
  border-width: 0.1vw;
  border-color: @border;
  border-radius: 2.4vh;
  flex-direction: column;
  align-items: center;
  padding-top: 2vh;
  padding-bottom: 2vh;
  animation-name: pmPop;
  animation-duration: 0.35s;
  animation-timing-function: ease-out;
  animation-fill-mode: forwards;
}

.pm-setup-title {
  font-size: 2.1vw;
  line-height: 2.6vw;
  color: @white;
  font-weight: 700;
  text-align: center;
}

.pm-setup-sub {
  font-size: 1.5vw;
  line-height: 2.2vw;
  color: @text-dim;
  text-align: center;
  margin-top: 0.6vh;
}

.pm-setup-btn {
  width: 26vw;
  height: 11vh;
  background-color: @accent;
  border-radius: 5.5vh;
  justify-content: center;
  align-items: center;
  margin-top: 1.6vh;
}

.pm-setup-btn:active {
  transform: scale(0.95);
  background-color: @accent-dark;
}

.pm-setup-btn-text {
  font-size: 2.2vw;
  line-height: 2.6vw;
  color: @white;
  font-weight: 700;
  text-align: center;
}

/* ================= 滚轮公共（5 行滑动轨道） ================= */
/* 主界面：行高 54px，视口 3 行 = 60.9vh；弹窗：行高 38px，视口 3 行 = 42.8vh */
.pm-wheel-row {
  flex-direction: row;
  justify-content: center;
  align-items: center;
  margin-top: 1.2vh;
}

.pm-wheel {
  width: 12vw;
  flex-direction: column;
  justify-content: center;
  align-items: center;
}

.pm-wheel-view {
  width: 12vw;
  height: 60.9vh;
  overflow: hidden;
}

.pm-wheel-view-sm {
  width: 12vw;
  height: 42.8vh;
  overflow: hidden;
}

.pm-wheel-track {
  width: 12vw;
  flex-direction: column;
}

.pm-wheel-cell {
  width: 12vw;
  height: 54px;
  justify-content: center;
  align-items: center;
}

.pm-wheel-cell-sm {
  width: 12vw;
  height: 38px;
  justify-content: center;
  align-items: center;
}

.pm-wheel-cell-cur {
  background-color: @accent-soft;
  border-radius: 2.6vh;
}

.pm-wheel-cell-cur-sm {
  background-color: @accent-soft;
  border-radius: 2vh;
}

.pm-wheel-dim {
  font-size: 2.4vw;
  line-height: 3vw;
  color: @text-dim;
  text-align: center;
}

.pm-wheel-cur-text {
  font-size: 3.6vw;
  line-height: 4.4vw;
  color: @white;
  font-weight: 700;
  text-align: center;
}

.pm-colon-box {
  width: 4vw;
  height: 60.9vh;
  flex-direction: column;
  justify-content: center;
  align-items: center;
}

.pm-colon-box-sm {
  width: 4vw;
  height: 42.8vh;
  flex-direction: column;
  justify-content: center;
  align-items: center;
}

.pm-colon {
  font-size: 3vw;
  line-height: 3.6vw;
  color: @text-dim;
  text-align: center;
}

/* ================= 视图态 2：idle 主界面 ================= */
.pm-idle-page {
  width: 100vw;
  height: 100vh;
  background-color: @bg;
  flex-direction: row;
  align-items: center;
  padding-left: 2vw;
  padding-right: 2vw;
}

.pm-idle-left {
  width: 60vw;
  height: 100vh;
  flex-direction: column;
  justify-content: center;
  align-items: center;
}

.pm-idle-right {
  width: 34vw;
  height: 100vh;
  flex-direction: column;
  justify-content: center;
  align-items: center;
}

.pm-idle-title {
  font-size: 1.9vw;
  line-height: 2.4vw;
  color: @text;
  font-weight: 700;
  text-align: center;
}

.pm-preset-row {
  flex-direction: row;
  justify-content: center;
  align-items: center;
  margin-top: 1.6vh;
}

.pm-preset {
  width: 8vw;
  height: 9vh;
  background-color: @surface;
  border-width: 0.1vw;
  border-color: @border;
  border-radius: 4.5vh;
  justify-content: center;
  align-items: center;
  margin-left: 0.6vw;
  margin-right: 0.6vw;
}

.pm-preset:active {
  transform: scale(0.94);
  background-color: @surface-hi;
}

.pm-preset-text {
  font-size: 1.7vw;
  line-height: 2.2vw;
  color: @text;
  text-align: center;
}

.pm-start-btn {
  width: 24vw;
  height: 14vh;
  background-color: #FF5A4E;
  border-radius: 7vh;
  justify-content: center;
  align-items: center;
  margin-top: 2.2vh;
}

.pm-start-btn:active {
  transform: scale(0.94);
  background-color: #E14A3F;
}

.pm-start-btn-text {
  font-size: 2.6vw;
  line-height: 3.2vw;
  color: @white;
  font-weight: 700;
  text-align: center;
}

.pm-toast {
  font-size: 1.6vw;
  line-height: 2.3vw;
  color: @text-dim;
  text-align: center;
  margin-top: 1.4vh;
  animation-name: pmFade;
  animation-duration: 0.2s;
  animation-timing-function: ease-out;
  animation-fill-mode: forwards;
}

/* ================= 视图态 3：running ================= */
.pm-run-page {
  width: 100vw;
  height: 100vh;
  background-color: @bg;
  flex-direction: column;
  justify-content: center;
  align-items: center;
}

.pm-run-label {
  font-size: 1.8vw;
  line-height: 2.4vw;
  color: @text-dim;
  text-align: center;
}

.pm-run-time {
  font-size: 8.6vw;
  line-height: 9.4vw;
  color: @white;
  font-weight: 700;
  text-align: center;
  margin-top: 0.4vh;
}

.pm-progress-track {
  width: 48vw;
  height: 1.8vh;
  background-color: @surface-hi;
  border-radius: 0.9vh;
  margin-top: 1.8vh;
  flex-direction: row;
}

.pm-progress-fill {
  height: 1.8vh;
  background-color: #FF5A4E;
  border-radius: 0.9vh;
}

.pm-run-btn-row {
  flex-direction: row;
  justify-content: center;
  align-items: center;
  margin-top: 2.4vh;
}

.pm-run-btn {
  width: 16vw;
  height: 12vh;
  background-color: @accent;
  border-radius: 6vh;
  justify-content: center;
  align-items: center;
  margin-left: 1.2vw;
  margin-right: 1.2vw;
}

.pm-run-btn:active {
  transform: scale(0.94);
  background-color: @accent-dark;
}

.pm-run-btn-text {
  font-size: 2vw;
  line-height: 2.6vw;
  color: @white;
  font-weight: 700;
  text-align: center;
}

.pm-run-btn-ghost {
  background-color: @surface;
  border-width: 0.1vw;
  border-color: @border;
}

.pm-run-btn-ghost:active {
  transform: scale(0.94);
  background-color: @surface-hi;
}

.pm-run-btn-ghost-text {
  font-size: 2vw;
  line-height: 2.6vw;
  color: @text;
  font-weight: 700;
  text-align: center;
}

/* ================= 视图态 4：overtime 跑马灯 ================= */
.pm-ot-page {
  width: 100vw;
  height: 100vh;
  background-color: #08090C;
  flex-direction: column;
}

.pm-ot-edge-h {
  width: 100vw;
  height: 2.2vh;
  overflow: hidden;
  flex-direction: row;
}

.pm-ot-bar-h {
  width: 36vw;
  height: 2.2vh;
  background-color: #FFFFFF;
  border-radius: 1.1vh;
}

.pm-ot-bar-top {
  animation-name: pmMarqueeTop;
  animation-duration: 1.8s;
  animation-timing-function: linear;
  animation-iteration-count: infinite;
}

.pm-ot-bar-bottom {
  animation-name: pmMarqueeBottom;
  animation-duration: 1.8s;
  animation-timing-function: linear;
  animation-iteration-count: infinite;
}

.pm-ot-mid {
  width: 100vw;
  flex-grow: 1;
  flex-shrink: 1;
  flex-basis: 0%;
  flex-direction: row;
}

.pm-ot-edge-v {
  width: 0.65vw;
  height: 95.6vh;
  overflow: hidden;
  flex-direction: column;
}

.pm-ot-bar-v {
  width: 0.65vw;
  height: 36vh;
  background-color: #FFFFFF;
  border-radius: 0.33vw;
}

.pm-ot-bar-left {
  animation-name: pmMarqueeLeft;
  animation-duration: 1.8s;
  animation-timing-function: linear;
  animation-iteration-count: infinite;
}

.pm-ot-bar-right {
  animation-name: pmMarqueeRight;
  animation-duration: 1.8s;
  animation-timing-function: linear;
  animation-iteration-count: infinite;
}

.pm-ot-center {
  flex-grow: 1;
  flex-shrink: 1;
  flex-basis: 0%;
  flex-direction: column;
  justify-content: center;
  align-items: center;
}

.pm-ot-label {
  font-size: 1.8vw;
  line-height: 2.4vw;
  color: @text-dim;
  text-align: center;
}

.pm-ot-time {
  font-size: 10.5vw;
  line-height: 11.5vw;
  color: #FFFFFF;
  font-weight: 700;
  text-align: center;
  margin-top: 0.6vh;
  animation-name: pmPulse;
  animation-duration: 1.6s;
  animation-timing-function: ease-in-out;
  animation-iteration-count: infinite;
}

.pm-ot-stop {
  width: 20vw;
  height: 11vh;
  background-color: @surface;
  border-width: 0.1vw;
  border-color: @border;
  border-radius: 5.5vh;
  justify-content: center;
  align-items: center;
  margin-top: 2vh;
}

.pm-ot-stop:active {
  transform: scale(0.94);
  background-color: @surface-hi;
}

.pm-ot-stop-text {
  font-size: 2.2vw;
  line-height: 2.8vw;
  color: @white;
  font-weight: 700;
  text-align: center;
}

/* ================= 动画 ================= */
@keyframes pmPop {
  0% { transform: scale(0.5); opacity: 0; }
  55% { transform: scale(1.06); opacity: 1; }
  78% { transform: scale(0.97); opacity: 1; }
  100% { transform: scale(1); opacity: 1; }
}

@keyframes pmFade {
  0% { opacity: 0; }
  100% { opacity: 1; }
}

@keyframes pmPulse {
  0% { transform: scale(1); opacity: 1; }
  50% { transform: scale(1.06); opacity: 0.85; }
  100% { transform: scale(1); opacity: 1; }
}

@keyframes pmMarqueeTop {
  0% { transform: translateX(-36vw); }
  100% { transform: translateX(100vw); }
}

@keyframes pmMarqueeBottom {
  0% { transform: translateX(100vw); }
  100% { transform: translateX(-36vw); }
}

@keyframes pmMarqueeLeft {
  0% { transform: translateY(95.6vh); }
  100% { transform: translateY(-36vh); }
}

@keyframes pmMarqueeRight {
  0% { transform: translateY(-36vh); }
  100% { transform: translateY(95.6vh); }
}
</style>

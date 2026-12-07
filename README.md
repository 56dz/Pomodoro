# Pomodoro（有道词典笔 X6 Pro 番茄钟）

适用于网易有道词典笔 X6 Pro（RK3562 / Falcon + QuickJS）的极简番茄钟小程序，支持通过自定义时分秒密码进入隐藏桌面并管理已安装应用的系统桌面显示状态。

## 主要功能

- **极简番茄钟**：5 行平滑跟手滑动滚轮（时/分/秒，默认 `00:00:00`），支持快捷预设与无声倒计时；计时结束后通过屏幕四周白色循环跑马灯 + 中央超时计时提示。
- **时间密码入口**：首次启动弹窗设置 `时:分:秒` 组合作为入口密码；主界面输入相同时间点击「开始计时」即可静默进入隐藏桌面。
- **隐藏桌面**：仿词典笔默认单行横向滑动布局，默认包含「软件管理」（使用系统设置图标），支持直接启动已添加软件。
- **软件管理**：4 列居中二维网格上下滚动浏览已安装应用；支持将应用隐藏/恢复（通过原生模块原子写入 `packages.json` 的 `props.addDesktop`，重启词典笔后生效），以及随时修改入口密码。

## 构建说明

需先在父目录 `../env/` 准备好 `node18`、`aiot-vue-cli`、`pyzig`，并将 SDK 头文件与 `libquickjs.so` stub 放置于 `native/iot-miniapp-sdk/` 与 `native/stubs-aarch64/`：

```powershell
# 1. 交叉编译原生模块 libs/libjsapi_pomonative.so (aarch64-linux-gnu.2.17)
npm run native

# 2. 构建并打包 QuickJS .amr 安装包
npm run build
```

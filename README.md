<div align="center">

<img src="assets/banner.jpg" alt="狐神抚 · 灵枢" width="100%" />

<br/>

<img src="assets/icon.jpg" alt="灵枢图标" width="84" />

# 狐神抚 · 灵枢（V20）

**SillyTavern 外置网关启动器 · Windows 桌面端 & Android 移动端官方发布页**

[![Latest Release](https://img.shields.io/github/v/release/ljjiloveilove-hash/V20hushenfu-releases?label=最新版本&color=2b7a78)](https://github.com/ljjiloveilove-hash/V20hushenfu-releases/releases/latest)
[![Platform](https://img.shields.io/badge/支持平台-Windows%20x64%20%7C%20Android%20arm64-3a506b)](#下载与安装)

[前往最新下载页](https://github.com/ljjiloveilove-hash/V20hushenfu-releases/releases/latest) · [Windows 上手指南](#windows-端使用说明) · [Android 上手指南](#android-端使用说明) · [自动更新与镜像](#自动更新与国内镜像)

</div>

---

## 下载与安装

打开 **[Releases 最新版本页面](https://github.com/ljjiloveilove-hash/V20hushenfu-releases/releases/latest)**，按你的设备选择对应的安装包：

| 适用设备 | 安装包文件名 | 形态说明 | 推荐人群 |
| :--- | :--- | :--- | :--- |
| **Windows 10 / 11（64 位）** | `LingShu-v*-win-x64-setup.exe` | **安装版（Setup）** | 常用电脑、希望自动创建桌面与开始菜单快捷方式的用户 |
| **Windows 10 / 11（64 位）** | `LingShu-v*-win-x64-portable.zip` | **绿色便携版（Portable）** | 放在 U 盘 / 移动硬盘随插随用、全部数据留在同目录的用户 |
| **Android 手机（64 位）** | `LingShu-v*-android-arm64-v8a.apk` | **安卓安装包（ARM64）** | 主流 64 位安卓手机（支持本机独立运行或连接电脑续聊） |

> 注：`latest.json` 为启动器自动更新检测清单，普通玩家无需手动下载。

---

## Windows 端使用说明

### 1. 安装或解压启动
- **安装版**：双击 `LingShu-v*-win-x64-setup.exe`，默认安装到当前用户目录（无需管理员权限），安装完成后自动启动。
- **便携版**：解压 `LingShu-v*-win-x64-portable.zip` 到任意文件夹，双击里面的 `LingShu.exe` 即可运行。

### 2. 托盘与基本操作
- 启动后会自动在默认浏览器打开**灵枢启动器**控制页，同时在桌面右下角任务栏生成雪狐托盘图标：
  - **左键 / 双击托盘图标**：重新打开启动器页面。
  - **右键托盘图标**：可快捷执行「打开启动器」、「打开灵枢工作台」、「启动/停止服务」、「退出启动器」。
- 首次使用时：
  1. 确认并启动本机 SillyTavern（默认地址 `http://127.0.0.1:8000`，可在启动器内修改端口）。
  2. 在启动器点击 **启动服务**，就绪后点击 **打开酒馆** 或 **打开灵枢工作台** 配置模型方案与预设。

### 3. 数据存储位置（升级不丢失）
- **安装版**：配置与数据库保存在 `%LOCALAPPDATA%\LingShu\data\`（例如 `lingshu.db`、`launcher.json`）。
- **便携版**：配置与数据库保存在程序同级 `data\` 文件夹内。
- 无论通过软件内自动更新，还是手动下载新版本覆盖，上述 `data\` 目录都会保留，不会覆盖你的模型方案、聊天记录与模块设置。

---

## Android 端使用说明

### 1. 安装 APK
- 在手机下载 `LingShu-v*-android-arm64-v8a.apk` 后点击安装（如系统提示，请允许浏览器或文件管理器「安装未知应用」）。
- 应用内置完整 Python 运行时与灵枢后端服务，无需手动装环境即可独立启停。

### 2. 两种使用方式
- **本机独立运行**：在手机本机（如 Termux）运行 SillyTavern 后，打开「狐神抚」App 点击 **启动服务**，就绪后点击 **打开酒馆** 即可使用（运行期间通知栏常驻「本机灵枢服务」，可随时一键停止）。
- **连接电脑 / NAS 续聊**：
  1. 在电脑启动器的 **远程连接 -> 共享这台设备** 中开启局域网连接并点击 **生成配对码**（也支持 Tailscale 等私人组网或自有 HTTPS 域名穿透）。
  2. 在手机 App 切到 **远程连接 -> 连接其他主机**，点击 **扫码** 扫描电脑二维码完成配对，即可在同一聊天存档上无缝续聊。

---

## 自动更新与国内镜像

Windows 启动器与 Android App 均已内置自动更新检测：

1. **开机后台检查**：启动时会在后台静默检查最新版本（网络不通时自动跳过，不会卡住启动）。
2. **更新提示**：发现新版本时，顶栏会亮起 **发现更新** 按钮；点击可查看更新日志，支持选择 **跳过此版本** 或 **下载并更新**。
3. **SHA-256 强制校验**：所有更新包下载后都会自动核对 `SHA-256` 校验码，校验通过后才会自动替换并重启（Android 端自动调起系统安装界面覆盖更新，保留应用内数据库）。
4. **国内网络镜像设置**：若直连 GitHub 较慢，可点击启动器右上角 **设置 -> 更新**，在「镜像加速前缀」中填入可用的 GitHub 下载加速前缀（例如 `https://ghproxy.net/`），立即生效。

---

## 常见问题

<details>
<summary>Windows 提示「Windows 已保护你的电脑」（SmartScreen 拦截）怎么办？</summary>

安装包当前未购买商业代码签名证书，Windows 首次运行新版本时可能出现蓝框提示。点击弹窗左侧的 **更多信息**，再点击 **仍要运行** 即可正常启动。

</details>

<details>
<summary>Android 端内点「下载并更新」后提示需要安装权限怎么办？</summary>

这是 Android 8 及以上系统的安全要求。按提示进入系统设置开启「允许来自此来源的应用」后返回 App，系统会自动继续拉起安装界面；覆盖安装不会清除现有数据库（切勿先卸载再装）。

</details>

<details>
<summary>如何从旧版手工打包迁移数据到安装版或新版便携版？</summary>

先停止正在运行的服务，将原 `data/lingshu.db`（以及 `launcher.json`）完整复制到新版的 `data/` 目录中（安装版路径为 `%LOCALAPPDATA%\LingShu\data\`），重新启动即可。

</details>

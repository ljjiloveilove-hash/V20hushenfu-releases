# LingShu Bridge（灵枢桥接扩展）

面向 TauriTavern 等无法通过监听酒馆进程注入脚本的 SillyTavern 兼容前端的纯前端第三方扩展。

## 安装方式（三选一）

### 方式一：Windows 桌面端一键安装（推荐）

1. 先安装并打开一次 TauriTavern（让它生成数据目录），然后关闭或保持运行均可。
2. 打开灵枢 Windows 启动器，检测到 TauriTavern 后首页会出现 **安装 TT 桥接** 按钮，点击即可自动复制到：
   ```text
   <TauriTavern数据目录>/default-user/extensions/lingshu-bridge/
   ```
3. 重启或刷新 TauriTavern，在扩展面板中确认已启用 **LingShu Bridge (灵枢桥接)**。
4. 后续版本更新时，按钮会变为 **更新 TT 桥接**，点击即可一键覆盖更新。

### 方式二：从独立分支在线导入（PC / 手机均可）

本扩展已同步维护在公开仓库的独立分支 `tt-bridge`（分支根目录直接包含 `manifest.json` 与 `index.js`，可供兼容 Git 导入的前端直接拉取）：

- 分支地址：`https://github.com/ljjiloveilove-hash/V20hushenfu-releases/tree/tt-bridge`
- 克隆地址：`https://github.com/ljjiloveilove-hash/V20hushenfu-releases.git`（分支：`tt-bridge`）

### 方式三：Android 手动解压安装

受限于 Android 系统分区存储规则，灵枢 App 无法自动写入其他应用的 `Android/data` 目录。如果在线导入不可用，可按以下步骤手动安装：

1. 下载公开仓库 `tt-bridge` 分支的 ZIP 包（`https://github.com/ljjiloveilove-hash/V20hushenfu-releases/archive/refs/heads/tt-bridge.zip`），或从主仓库 ZIP 中提取 `extensions/lingshu-bridge/` 目录。
2. 使用支持访问 `Android/data` 的文件管理器（如 MT 管理器 / ZArchiver），将 `manifest.json`、`index.js`、`README.md` 解压到：
   ```text
   /storage/emulated/0/Android/data/com.tauritavern.client/data/extensions/third-party/lingshu-bridge/
   ```
   确保 `lingshu-bridge` 目录下直接就是 `manifest.json` 和 `index.js`，不要多套一层文件夹。
3. 重启 TauriTavern，在扩展列表中启用 **LingShu Bridge (灵枢桥接)**。

## 连接配置

1. 先启动灵枢（默认后端地址 `http://127.0.0.1:8787`）。
2. 打开 TauriTavern 扩展设置抽屉中的 **LingShu Bridge (灵枢桥接)**：
   - 确认状态显示「已连接并加载 bridge.js」。
   - 若灵枢运行在其他端口或地址，修改 **LingShu 后端地址（不含 /v1）**，需要口令时填入 **访问口令**，点击 **保存并重连** 后刷新页面。
3. 在 TauriTavern 的 **API 连接设置** 中配置网关（否则仅同步聊天记录，生成请求不会经过灵枢）：
   - **API 类型**：选择 **自定义（OpenAI 兼容）**（`custom`）。
   - **自定义端点**：填入 `http://127.0.0.1:8787/v1`（可点「复制网关地址」）。
   - **API Key**：灵枢未设访问口令时填任意非空字符（如 `lingshu`）；已设口令时填该口令。
   - **模型**：填任意占位模型名即可（实际路由由灵枢决定）。
4. 发送一条消息测试，即可在灵枢工作台的 **请求记录** 中看到记录。

## 常见问题

- **修改后端地址后未生效**：若桥接脚本已加载，保存后会提示刷新页面，手动刷新或重启 TauriTavern 即可。
- **Android 正式版无法连接 `http://192.168.x.x:8787`**：Android 正式版 WebView 默认拦截非本机的明文 HTTP 请求。推荐在手机同机安装灵枢 Android 版并填 `http://127.0.0.1:8787`；如需跨设备连接电脑或云服务器，请为灵枢配置 `https://` 反向代理，并在本扩展填写对应访问口令。
- **上游返回 502**：通常为上游模型服务超时、未响应或中途断连（部分长思考模型耗时较长）。建议排查上游线路稳定性或适当提高超时。

# LingShu Bridge（灵枢前端桥接扩展）

面向 **TauriTavern** 等无法通过「监听酒馆进程」注入脚本的 SillyTavern 兼容前端的**纯前端第三方扩展**。

## 运作方式与原理

1. **为什么不用 MCP？**
   以 TauriTavern 为例，宿主内置的 MCP 仅是 **MCP Client**（用于让 AI 模型调用外部 Streamable HTTP MCP Server 的工具），不支持向外部程序推送聊天事件、楼层变化或 `pre_hook` 生命周期。
2. **复用 LingShu 已有通道，无需修改宿主或写 Rust 插件**
   - LingShu 后端本身已提供 `GET /bridge.js` 前端桥接脚本，且 `CORSMiddleware` / `PathNormalizeAndAuthMiddleware` 已放行 `http://tauri.localhost`、`https://tauri.localhost`、`tauri://localhost` 并返回 `Access-Control-Allow-Private-Network: true`。
   - 本扩展在等待宿主与 `SillyTavern.getContext().eventSource` 就绪后，先探测 `<backend>/api/ui_prefs/style`，确认后端在线后动态注入 `<backend>/bridge.js`，始终使用当前运行中的 LingShu 版本。
3. **两条独立链路**
   - **同步与界面链路**：由本扩展加载的 `/bridge.js` 负责监听酒馆前端事件并向 LingShu 同步 `chat_snapshots`、提供悬浮控制面板与各模块 UI。
   - **请求接管链路**：由用户在客户端 **API 连接设置** 中将源设为「自定义（OpenAI 兼容）」（`custom`）并把端点指向 `http://127.0.0.1:8787/v1`。`/bridge.js` 只有在检测到 `custom_url` 指向 LingShu 网关且 `chat_completion_source === 'custom'`（或为空）时，才会注入 `X-Lingshu-Meta` 并由 LingShu 网关记录与接管请求。

## 使用方法（以 TauriTavern 为例）

1. 将整个 `lingshu-bridge/` 文件夹复制到 TauriTavern 的 local 扩展目录（推荐，优先级高于 global，不会被更新覆盖）：
   ```text
   <TauriTavern数据目录>/data/default-user/extensions/lingshu-bridge/
   ```
   （也可以放在 global 目录 `data/extensions/third-party/lingshu-bridge/`。）
2. 先启动 `LingShu.exe`（默认网关地址 `http://127.0.0.1:8787`）。
3. 重启或刷新 TauriTavern，在 **Extensions（扩展）** 面板中确认已启用 **LingShu Bridge (灵枢桥接)**。
   - 打开扩展设置抽屉可以看到状态显示「已连接并加载 bridge.js」。
   - 如果 LingShu 跑在其他端口，在面板中修改「LingShu 后端地址（不含 /v1）」后点击 **保存并重连**。
4. 在 TauriTavern 的 **API 连接设置** 中配置网关（否则聊天快照会同步，但生成请求不会进入 LingShu 的请求界面）：
   - **API 类型 / Chat Completion Source**：选择 **自定义（OpenAI 兼容）**（`custom`）。
   - **自定义端点（Custom Endpoint）**：填入 `http://127.0.0.1:8787/v1`（可直接在扩展面板点「复制网关地址」）。
   - **API Key**：LingShu 未设置访问令牌时填任意非空占位符（如 `lingshu`）；设置了就填对应令牌。
   - **模型**：填任意占位模型名或你需要的模型名（实际路由由 LingShu 决定）。
5. 发送一条消息测试，即可在 LingShu 的 **请求界面** 看到对应记录。

## 注意事项

- 若在桥接脚本已加载后修改后端地址，点击「保存并重连」会保存新地址并提示刷新页面后生效。
- 上游模型服务返回 **502**（Bad Gateway：上游未及时响应、超时或中途断开连接）时，部分 `thinking` 类模型耗时较长容易触发超时。建议先排查上游服务稳定性、适当提高超时或更换线路；仅在排障对比时临时切换为 API 直连（直连会绕过灵枢网关及全部模块功能）。

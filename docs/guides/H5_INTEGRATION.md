# H5 移动端与第三方集成指南（MVP）

## 目标

- 为第三方应用提供可嵌入的 AI 能力（包含动作活体鉴权、证件 OCR、人脸比对等），兼容移动端浏览器与内嵌 WebView。

## 集成模式

- 直链嵌入（iframe 或 Webview）
  - URL 模式 A (活体专属)：`#/action-liveness?embed=true&token=<STS_TOKEN>`
  - URL 模式 B (通用 Playground)：`#/playground/<feature_id>?embed=true&token=<STS_TOKEN>`
    - `embed=true`: 必选参数，用于启用 H5 极简沉浸式模式（隐藏控制台导航、Sidebar 等）。
    - `token`: **必选**（当前生产方案），使用由后端 STS (Security Token Service) 签发的短效 JWT。
  - 通信：`postMessage`（父子窗口事件），约定 `event.type` 与数据结构，并严格使用 `targetOrigin`
  - 目标源（targetOrigin）：通过环境变量 `VITE_EMBED_TARGET_ORIGIN` 配置允许的目标源；发送消息时使用该值，不建议使用 `'*'`
- SDK 封装（后续迭代）
  - 封装录制/上传/轮询与事件回调；内部基于 iframe/postMessage 或直链API

## 硬件与设备支持

- **智能摄像头调度**：
  - `facingMode` 自动适配：当请求证件 OCR 或通用文档时，H5 将默认调用设备的**后置摄像头 (`environment`)** 并开启连续自动对焦 (`focusMode: continuous`)。
  - 当请求人脸比对或活体检测时，H5 将默认调用设备的**前置摄像头 (`user`)**。
- **UI 适配**：
  - 在 H5/Embed 模式下，系统采用 Paging（单页切换）视图，用户完成输入后，输入区将隐藏并全屏展示结果，提供原生的移动端体验。
  - 移除了所有不必要的系统级浮窗（如 VeriBot AI），确保沉浸式体验。

## 参数与安全

- 来源白名单与 CSP/X-Frame-Options：必须在服务端正确配置 `Content-Security-Policy: frame-ancestors` 或 `X-Frame-Options`，确保页面被允许在指定第三方域名中以 iframe 方式嵌入；同时在前端与父窗口的 `postMessage` 交互中避免使用通配 `'*'`，改为明确的 `targetOrigin`
- 鉴权：JWT 或签名参数（短时效），后端验证并绑定组织上下文与配额
- 回调：第三方可提供结果回调 URL 或通过 postMessage 接收 `{status,result,score,action_consistency}` 数据

## 交互流程（嵌入页）

- **身份验证**：
  - 前端检测到 `token` 参数后，自动跳过登录校验并初始化 API 客户端。
  - Token 包含 OrgID 上下文，确保计费逻辑正确。
- **动作引导与权限申请**（用户手势触发）。
- **录制**（仅支持实时摄像头录制，已移除文件上传兜底）。
- **上传**（单文件 multipart），返回 `task_id`。
- **轮询状态**（退避策略），结果通过 postMessage 或回调 API 返回。
- **导航安全**：
  - 在 H5 模式下，点击“返回”按钮将重置状态并清理缓存。
  - **防止循环**：通过 `isManualBack` 状态位拦截 H5 返回时的自动 Demo 触发逻辑。

## 事件约定（postMessage）

- 事件示例：
  - `{type:"liveness:start"}`
  - `{type:"liveness:uploaded", taskId:"xxx"}`
  - `{type:"liveness:status", status:"processing", progress:0.4}`
  - `{type:"liveness:done", result:"pass", score:0.93, actionConsistency:{...}}`
  - `{type:"liveness:error", code:"UPLOAD_FAILED", message:"..."}`

## 配置项（环境变量）

- `VITE_EMBED_TARGET_ORIGIN`：用于 `postMessage` 的目标源配置；嵌入页发送事件时应使用该值作为 `targetOrigin`，不建议使用 `'*'`
- `VITE_EMBED_ALLOW_PUBLIC`：在嵌入模式下旁路受保护路由（ProtectedRoute）的开关；需要设为 `true`
- `embed_token`：嵌入模式下的鉴权令牌（未来将由 STS Token 替代）；与 `VITE_EMBED_ALLOW_PUBLIC=true` 共同使用以旁路 ProtectedRoute

示例（子页面发送事件到父窗口）：

```js
window.parent.postMessage(
  { type: "liveness:start" },
  import.meta.env.VITE_EMBED_TARGET_ORIGIN,
);
```

示例（父窗口接收并校验来源）：

```js
window.addEventListener("message", (event) => {
  if (event.origin !== EXPECTED_ORIGIN) return;
  const { type, ...payload } = event.data || {};
  // 处理 liveness:start / liveness:uploaded / liveness:status / liveness:done / liveness:error
});
```

## 取舍与迭代

- MVP：直链嵌入 + postMessage；不实现分片/断点续传/SDK 封装
- 迭代：SDK（NPM 包）、分片与断点续传、SSE/WebSocket 推送、权限与白名单管理界面

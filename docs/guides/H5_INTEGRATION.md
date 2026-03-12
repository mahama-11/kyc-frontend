# H5 活体鉴权第三方集成指南（MVP）

## 目标

- 为第三方应用提供可嵌入的“动作活体鉴权”能力，兼容移动端浏览器与内嵌 WebView。

## 集成模式

- 直链嵌入（iframe）
  - URL：`#/action-liveness?embed=true&embed_token=<API_KEY>`
    - `embed=true`: 必选参数，用于启用 H5 极简模式。
    - `embed_token`: **必选**（当前 MVP 方案），直接传递 API Key 进行鉴权。请注意不要在公网暴露高权限 Key，建议使用受限 Key。
  - 通信：`postMessage`（父子窗口事件），约定 `event.type` 与数据结构，并严格使用 `targetOrigin`
  - 目标源（targetOrigin）：通过环境变量 `VITE_EMBED_TARGET_ORIGIN` 配置允许的目标源；发送消息时使用该值，不建议使用 `'*'`
- SDK 封装（后续迭代）
  - 封装录制/上传/轮询与事件回调；内部基于 iframe/postMessage 或直链API
- 深链（Deep Link）
  - 在移动端通过 URL scheme 拉起指定页面与会话参数（如 `session_id` 或短令牌）

## 参数与安全

- 来源白名单与 CSP/X-Frame-Options：必须在服务端正确配置 `Content-Security-Policy: frame-ancestors` 或 `X-Frame-Options`，确保页面被允许在指定第三方域名中以 iframe 方式嵌入；同时在前端与父窗口的 `postMessage` 交互中避免使用通配 `'*'`，改为明确的 `targetOrigin`
- 鉴权：JWT 或签名参数（短时效），后端验证并绑定组织上下文与配额
- 回调：第三方可提供结果回调 URL 或通过 postMessage 接收 `{status,result,score,action_consistency}` 数据

## 交互流程（嵌入页）

- 动作引导与权限申请（用户手势触发）
- 录制（仅支持实时摄像头录制，已移除文件上传兜底）
- 上传（单文件 multipart），返回 `task_id`
- 轮询状态（退避策略），结果通过 postMessage 或回调API返回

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

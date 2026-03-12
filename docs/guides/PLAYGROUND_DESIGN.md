# Playground 活体检测设计（MVP）

## 目标

- 在控制台内通过 Playground 演示并联调“动作活体检测”流程，复用受保护路由、登录态与组织上下文。

## 入口

- 路径：`#/playground` 或按 `featureId` 分发至 `#/playground/action-liveness`
- 页面：`pages/ActionLiveness/index.tsx`
  - 模式 A (Embed/H5)：通过 `#/action-liveness?embed=true` 访问，仅展示核心流程，适合移动端/Iframe。
  - 模式 B (Playground)：嵌入在控制台 Playground 页面中，提供完整的调试环境（API Key 选择、配额展示等）。

## 功能特性

- **动作活体 (Action Liveness)**：
  - 实时动作指令引导（点头、眨眼、摇头等）。
  - 实时摄像头录制与预览。
  - **移除特性**：不再支持 RGB 静默活体（已废弃）和 视频文件上传兜底（强制要求摄像头）。

- **移动端演示 (Mobile Demo)**：
  - 在 Playground 中提供二维码生成功能。
  - 允许用户通过手机扫描二维码，快速在移动端体验 H5 模式的活体检测流程。

## 交互流程（简化）

- 动作引导与权限申请（构图/光线/收音）
- 录制（MediaRecorder；仅支持实时摄像头）
- 上传（单文件 multipart 至后端动作活体接口）
- 接收 `task_id` 并退避轮询状态（3s→6s→10s）
- 展示结果（`status/result/score/action_consistency/progress`）

## 后端契约对齐

- 上传：`POST /api/v1/kyc/liveness/action/upload`（multipart：video + 可选 session_id/timeline/device_meta）
- 查询：`POST /api/v1/kyc/liveness/action/verify`（body：task_id 或 session_id）

## 取舍与迭代

- MVP：单文件上传 + 退避轮询；不做分片/断点续传/裁剪
- 迭代：分片与断点续传、SSE/WebSocket推送、录制能力增强与优化

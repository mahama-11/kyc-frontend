# Playground 设计与架构（MVP）

## 目标

- 在控制台内通过 Playground 演示并联调各项 AI 能力（包括动作活体检测、证件 OCR、人脸比对等），复用受保护路由、登录态与组织上下文。

## 入口

- 路径：`#/playground` 或按 `featureId` 分发至 `#/playground/<feature_id>`
- 页面：`pages/Playground.tsx` (通用入口) / `pages/ActionLiveness/index.tsx` (活体专属入口)
  - 模式 A (Embed/H5)：通过 `?embed=true` 访问，启用沉浸式单页 (Paging) 视图，隐藏侧边栏与 VeriBot，适合移动端扫码体验。
  - 模式 B (Console)：嵌入在 PC 端控制台中，提供完整的调试环境（API Key 校验、配额展示、双栏对比等）。

## 功能特性

- **通用 AI 测试沙盒**：
  - 支持动态配置输入表单（单图、双图、视频等）。
  - 支持基于 `facingMode` 智能调度的摄像头采集（证件调用后置并自动对焦，人脸调用前置）。
  - **样例画廊 (Example Gallery)**：支持内置 5 张左右的 Demo 图片，提供单选、自动加载、结果缓存以及横向 Snap 滚动效果。
- **动作活体 (Action Liveness)**：
  - 实时动作指令引导（点头、眨眼、摇头等）。
  - 实时摄像头录制与预览。
- **多语言支持 (i18n)**：
  - 完整适配 EN, ZH, TH, ID 四种语言，包括结果展示、错误提示和上传引导。
- **移动端演示 (Mobile Demo Modal)**：
  - 在所有 Playground 模块中提供统一的二维码生成功能（基于 `featureId`）。
  - 允许用户通过手机扫描二维码，快速在移动端体验对应模块的 H5 沉浸式测试。

## 交互流程（H5 Embed 模式）

- PC 端点击“Mobile Demo”，生成带有 `embed=true` & `embed_token` 的短链二维码。
- 手机扫码进入，无需二次登录（通过 token 鉴权放行）。
- **单页切换 (Paging)**：展示全屏输入区 -> 提交处理 -> 隐藏输入区，全屏展示响应结果 -> 点击 `< 返回` 重新测试。
- **安全保障**：通过 `isManualBack` 状态防止 H5 模式下返回输入页时自动触发 Demo 导致的循环。

## 取舍与迭代

- 当前版本：已全面对接 STS (Security Token Service)，前端通过当前登录态向后端换取 15 分钟沙盒专属 JWT 替代真实的 API Key，实现彻底的无状态安全。
- 存储方案：后端采用策略路由映射，支持 Nginx `X-Accel-Redirect` 加速图片下发。

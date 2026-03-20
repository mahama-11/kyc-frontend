# 安全令牌服务 (STS) 架构设计方案

## 1. 背景与问题

当前系统使用 `embed_token`（即长期有效的 API Key）直接嵌入到 URL 中以支持无登录态访问（如 H5 嵌入、第三方集成）。这种方式存在严重安全隐患：

- **泄露风险高**：URL 易被缓存、截获或分享。
- **权限不可控**：持有 API Key 等同于拥有租户全部权限。
- **无法撤销**：难以针对单次会话进行吊销。

## 2. 目标架构：STS (Security Token Service)

引入临时会话令牌机制，实现“一次一密、最小权限、短时效”。

### 2.1 核心流程

1.  **申请 (Server-to-Server)**: 租户后端调用平台接口，申请一个临时 Token。
2.  **分发**: 租户后端将 Token 下发给前端（H5/App）。
3.  **使用**: 前端使用该 Token 调用平台业务接口（如活体检测）。
4.  **失效**: Token 过期或使用后自动失效。

### 2.2 接口设计

#### 申请临时令牌

- **Endpoint**: `POST /api/v1/sts/token`
- **Auth**: Bearer Token (长期 API Key)
- **Request**:
  ```json
  {
    "action": "liveness.action", // 权限范围
    "reference_id": "order_123456", // 业务关联ID
    "ttl_seconds": 300 // 有效期 (默认 5分钟)
  }
  ```
- **Response**:
  ```json
  {
    "session_token": "eyJhbGciOiJIUzI1Ni...", // JWT
    "expires_at": 1773145000
  }
  ```

### 2.3 前端改造

- **URL 参数**: `embed_token` -> `token` (或 `session_token`)
- **逻辑**:
  - 优先从 URL 获取 `token`。
  - 使用该 `token` 初始化 `ApiClient`。
  - 处理 `401 Unauthorized`：提示“会话已过期”，引导用户重新获取。

---

## 3. 过渡期方案（快速演示/MVP）

在 STS 尚未完全实现前，为了方便内部演示和快速验证 H5 效果，采用以下折衷方案：

### 3.1 演示便利性工具：Playground QR Code

在 PC 端 `Playground` 页面增加“生成二维码”功能。

- **功能**:
  - 用户在 PC 端配置好参数（选择 API Key）。
  - 点击“Generate Mobile Demo”。
  - 系统生成一个包含 `embed=true` 和 `embed_token=CURRENT_KEY` 的二维码。
  - 手机扫码即可直接体验 H5 活体检测流程。

- **安全提示**:
  - 界面上需显著提示“此二维码包含敏感 Key，仅限演示使用，请勿泄露”。
  - 建议使用测试环境的 API Key。

### 3.2 局域网访问问题

- **痛点**: 手机扫码 `localhost:3000` 无法访问。
- **解决**:
  - 前端显示二维码时，自动获取本机局域网 IP（如 `192.168.1.x`）。
  - 或者提示用户手动替换为 PC 的 IP 地址。
  - **最佳实践**: 使用 `vite --host` 启动前端，并在控制台输出 Network URL。

## 4. 实施路线图

1.  [x] **Phase 1**: 路由层支持 `allowEmbed` 控制（已完成）。
2.  [x] **Phase 2**: Playground 增加二维码生成功能（已完成，Mobile Demo Modal 已泛化到所有模块）。
3.  [x] **Phase 2.1**: H5 页面交互优化，支持前/后置摄像头自动对焦与单页流转视图（已完成）。
4.  [ ] **Phase 3**: 后端实现 STS 接口与 JWT 签发（待开发）。
5.  [ ] **Phase 4**: 前端对接 STS Token，废弃 `embed_token` 传 API Key 的不安全模式（待开发）。

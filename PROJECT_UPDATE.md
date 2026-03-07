# 项目更新记录（v-frontend）

- 日期：2026-03-07
- 目标：记录当前本地项目的结构、技术栈与运行构建信息，便于后续协作与维护

> 工作区操作约定与本地命令请参阅仓库根指南：[WORKSPACE_GUIDE.md](file:///Users/bytedance/Documents/project/go/v/WORKSPACE_GUIDE.md)

## 基本信息

- 项目名：verilocale---ai-e-kyc-platform（见 [package.json](file:///Users/bytedance/Documents/project/go/v/v-frontend/package.json#L2)）
- 版本：0.0.0（见 [package.json](file:///Users/bytedance/Documents/project/go/v/v-frontend/package.json#L4)）
- 技术栈：React + Vite + TypeScript
- 包管理器：npm（存在 [package-lock.json](file:///Users/bytedance/Documents/project/go/v/v-frontend/package-lock.json)）

## 入口与目录结构

- 入口页面：[index.html](file:///Users/bytedance/Documents/project/go/v/v-frontend/index.html#L89-L92)（挂载点：#root）
- 应用入口：[index.tsx](file:///Users/bytedance/Documents/project/go/v/v-frontend/index.tsx#L1-L15) 渲染 [App.tsx](file:///Users/bytedance/Documents/project/go/v/v-frontend/App.tsx)
- 主要目录：
  - [pages](file:///Users/bytedance/Documents/project/go/v/v-frontend/pages) 页面模块
  - [components](file:///Users/bytedance/Documents/project/go/v/v-frontend/components) 通用组件
  - [services](file:///Users/bytedance/Documents/project/go/v/v-frontend/services) 服务与接口
  - [lib](file:///Users/bytedance/Documents/project/go/v/v-frontend/lib) 工具与库
  - [locales](file:///Users/bytedance/Documents/project/go/v/v-frontend/locales) 多语言资源
  - [res](file:///Users/bytedance/Documents/project/go/v/v-frontend/res) 静态资源
- Vite 配置与别名：[vite.config.ts](file:///Users/bytedance/Documents/project/go/v/v-frontend/vite.config.ts#L12-L26)（host: 0.0.0.0、端口: 3000、React 插件、@ 指向项目根）

## 脚本与构建

- 开发：`npm run dev`（Vite 开发服务器）
- 类型检查：`npm run typecheck`
- 构建：`npm run build`
- 预览：`npm run preview`
- CI 快速/全量：`npm run ci:quick` / `npm run ci:all`
- 本地 e2e 开发：`npm run dev:playwright`
- e2e 测试：`npm run test:e2e`
- 详细脚本见 [package.json scripts](file:///Users/bytedance/Documents/project/go/v/v-frontend/package.json#L6-L15)

## 依赖概览

- 生产依赖（见 [package.json dependencies](file:///Users/bytedance/Documents/project/go/v/v-frontend/package.json#L16-L23)）：
  - @google/genai, lucide-react, react, react-dom, react-markdown, react-router-dom
- 开发依赖（见 [package.json devDependencies](file:///Users/bytedance/Documents/project/go/v/v-frontend/package.json#L24-L30)）：
  - @playwright/test, @types/node, @vitejs/plugin-react, typescript, vite

## 测试现状

- 已引入 Playwright e2e 能力（@playwright/test、test:e2e 脚本）
- 仓库内暂未检出测试用例目录或配置文件，后续可按需补充

## 关键文件引用

- 配置与元数据：
  - [package.json](file:///Users/bytedance/Documents/project/go/v/v-frontend/package.json)
  - [package-lock.json](file:///Users/bytedance/Documents/project/go/v/v-frontend/package-lock.json)
  - [vite.config.ts](file:///Users/bytedance/Documents/project/go/v/v-frontend/vite.config.ts)
  - [tsconfig.json](file:///Users/bytedance/Documents/project/go/v/v-frontend/tsconfig.json)
  - [.env.example](file:///Users/bytedance/Documents/project/go/v/v-frontend/.env.example)
- 应用入口与核心：
  - [index.html](file:///Users/bytedance/Documents/project/go/v/v-frontend/index.html)
  - [index.tsx](file:///Users/bytedance/Documents/project/go/v/v-frontend/index.tsx)
  - [App.tsx](file:///Users/bytedance/Documents/project/go/v/v-frontend/App.tsx)
- 代码目录：
  - [pages](file:///Users/bytedance/Documents/project/go/v/v-frontend/pages)
  - [components](file:///Users/bytedance/Documents/project/go/v/v-frontend/components)
  - [services](file:///Users/bytedance/Documents/project/go/v/v-frontend/services)
  - [lib](file:///Users/bytedance/Documents/project/go/v/v-frontend/lib)
  - [locales](file:///Users/bytedance/Documents/project/go/v/v-frontend/locales)
  - [res](file:///Users/bytedance/Documents/project/go/v/v-frontend/res)
- CI/脚本与其他：
  - [.github/workflows](file:///Users/bytedance/Documents/project/go/v/v-frontend/.github/workflows)
  - [scripts](file:///Users/bytedance/Documents/project/go/v/v-frontend/scripts)
  - Docker/部署相关（如存在）：README、nginx.conf、entrypoint.sh 等

## 运行与构建指南

- 本地开发：`npm install` 后执行 `npm run dev`，浏览器访问 http://localhost:3000/
- 生产构建：`npm run build` 生成产物，使用 `npm run preview` 本地预览

## 监控与反向隧道（BOE）

- 监控栈说明与部署：见仓库根 [monitoring/README.md](file:///Users/bytedance/Documents/project/go/v/monitoring/README.md)
- 本地后端指标采集（方案二）：
  - 建立隧道（本机）：`ssh -N -f -o ExitOnForwardFailure=yes -o ServerAliveInterval=60 -o ServerAliveCountMax=3 -R 127.0.0.1:18082:localhost:8082 boe`
  - 后端常驻运行：`cd v-backend && go run ./cmd/server -config config.local`
  - Prometheus（BOE）抓取 `127.0.0.1:18082/metrics`（host 网络），Grafana 数据源为 `http://10.37.39.21:9090`
  - 验证：`kyc-service` target 为 `up`，Grafana 面板可查询与展示

---

本记录基于当前本地项目扫描结果生成，后续如有变更请更新本文档。

# AetherView | 以太视图

基于 Vue 3 + TypeScript + ECharts 的教学型数据可视化大屏项目。

## 项目预览

![核心指标与销售趋势](docs/screenshots/dashboard-metrics.png)

顶部标题栏、核心指标卡片（销售额、用户数、项目进度、活跃度）、销售额趋势折线图、用户分布饼图。

![以太数据中枢与实时监控](docs/screenshots/dashboard-hub.png)

以太数据中枢（12 个业务节点联动图，使用 ECharts effectScatter + lines 渲染）与实时监控仪表盘。

## 项目简介

AetherView（以太视图）是一个面向前端初学者和数据可视化学习者的教学型项目。它从零搭建了一个完整的数据大屏页面，覆盖了从项目结构到图表配置、从 mock 数据到状态管理、从实时模拟到测试工具链的全过程，便于课堂讲解和动手实践。

本项目面向以下学习者：

- 正在学习 Vue 3 和 TypeScript 的前端初学者
- 想了解数据大屏如何从 0 到 1 搭建的学生
- 对 ECharts 图表配置和数据可视化感兴趣的开发者
- 想学习前端工程化、测试和代码质量工具的开发者
- AI 辅助编程课堂的实践案例使用者

## 核心特性

- 完整的数据大屏页面布局，适合直接作为教学脚手架
- 基于 ECharts 的图表封装，支持多图表组合展示
- 以太数据中枢：通过 effectScatter 和 lines 展示 12 个业务节点的联动关系
- 实时数据模拟器：基于上一帧数据生成下一帧，不同模块采用不同变化频率
- Pinia 状态管理，数据与视图分离
- Service 层抽象，mock / 真实 API 可切换（当前默认走 mock）
- TypeScript 类型覆盖，严格检查
- Vitest 单元测试框架已接入，包含模拟器专项测试
- ESLint + Prettier + oxlint 代码质量检查链路
- husky + lint-staged 提交前自动检查

## 技术栈

### 框架与语言

- Vue 3.5（Composition API + `<script setup>`）
- Vite 8（构建与开发服务）
- TypeScript 6

### 数据可视化

- ECharts 6.1
- vue-echarts 8

### UI 与状态

- Element Plus 2.14
- Pinia 3（状态管理）
- Vue Router 5

### 数据请求

- Axios 1.18
- Mock Dashboard Service（纯前端 mock，无需后端）

### 测试

- Vitest 4（单元测试）
- @vue/test-utils + @testing-library/vue

### 代码质量

- ESLint 10
- Prettier 3.8
- oxlint
- husky 9 + lint-staged 17

## 页面内容

当前大屏页面包含以下模块：

- 顶部标题栏：项目名称、当前时间、刷新数据按钮、主题切换按钮
- 核心指标卡片：总销售额、总用户数、项目平均进度、活跃度
- 销售额趋势：折线图，展示 1 月到 7 月的 online / offline 对比
- 用户分布：饼图，展示 5 个流量来源的占比
- 以太数据中枢：12 个业务节点及其联动关系，使用 ECharts effectScatter + lines 绘制
- 项目进度：展示需求分析、UI 设计、前后端开发、测试、上线等阶段的进度与状态
- 系统实时指标：CPU、内存、磁盘、网络的模拟负载数据

## 实时数据模拟

项目已实现一个前端实时数据模拟器（`src/services/mock/realtimeSimulator.ts`），用于生成持续变化的数据。它的设计思路：

- **基于上一帧生成下一帧**：每个模块的新数据由当前数据派生，而非每次随机生成
- **帧计数器控制刷新节奏**：不同模块采用不同的变化频率，高频的指标每帧更新，低频的项目进度每 30 帧更新一次
- **数据边界保护**：所有数值经过夹紧（clamp）处理，避免出现不合理的值（例如 CPU 保持 30-90，项目进度只升不降）
- **各模块变化规则**：
  - 系统实时指标：每帧更新，小幅波动
  - 以太数据中枢：每 2 帧更新一次，节点 value 在 40-100 区间内波动
  - 销售额趋势、用户分布：每 6 帧更新一次，缓慢变化
  - 地区热度：每 10 帧更新一次
  - 项目进度：每 30 帧更新一次，单调推进（完成后自动循环）

**刷新方式**：当前为手动刷新——点击页面右上角「刷新数据」按钮即推进一帧。如果需要自动刷新，可在 [stores/dashboard.ts](src/stores/dashboard.ts) 中调用 `store.startRealtime(intervalMs)`。

Vitest 单元测试中已包含对模拟器各模块边界条件和单调性的专项测试。

## 项目结构

```
AetherView/
├── src/
│   ├── views/
│   │   └── Dashboard.vue              # 主大屏页面
│   ├── stores/
│   │   ├── dashboard.ts               # 大屏数据状态管理与实时刷新
│   │   └── index.ts                   # store 入口
│   ├── services/
│   │   ├── factory.ts                 # service 工厂（mock / api 切换）
│   │   ├── api/
│   │   │   ├── dashboard.ts           # 数据服务接口定义
│   │   │   └── types/                 # 参数与返回类型
│   │   ├── mock/
│   │   │   ├── dashboard.mock.ts      # mock 数据实现（接入模拟器）
│   │   │   └── realtimeSimulator.ts   # 实时数据模拟器核心
│   │   └── http/                       # Axios 封装（保留供未来接入 API）
│   ├── types/
│   │   └── chart.d.ts                 # 数据模型类型定义
│   ├── components/
│   │   ├── charts/BaseChart.vue       # ECharts 通用封装
│   │   ├── widgets/StatCard.vue       # 指标卡片组件
│   │   └── common/                    # Loading / ErrorBoundary / EmptyState
│   ├── plugins/                        # echarts、element-plus 注册
│   ├── composables/                    # useTheme、useResize
│   ├── utils/                          # constants、formatters
│   ├── router/                         # Vue Router 配置
│   ├── assets/styles/                  # 全局样式与变量（霓虹紫/青赛博风）
│   └── __tests__/                      # Vitest 测试（含模拟器专项测试）
├── docs/
│   └── 提示词/                         # 教学与改造提示词文档
├── index.html
├── package.json
├── vite.config.ts
├── tsconfig.json
├── vitest.config.ts
└── eslint.config.ts
```

## 快速开始

### 环境要求

- Node.js `^22.18.0 || >=24.12.0`（见 package.json engines）
- npm

### 安装依赖

```bash
npm install
```

### 启动开发服务

开发服务统一使用 10001 端口：

```bash
npm run dev -- --host 127.0.0.1 --port 10001
```

### 浏览器访问

启动成功后，在浏览器中访问：

```text
http://127.0.0.1:10001/
```

## 常用命令

以下命令均来自 package.json scripts，可直接使用：

```bash
# 启动开发服务（默认模式）
npm run dev

# 启动开发服务（mock 开发模式）
npm run dev:mock

# 类型检查 + 生产构建
npm run build

# 仅执行 Vite 构建
npm run build-only

# 预览构建产物
npm run preview

# 运行全部 lint 检查（oxlint + eslint）
npm run lint

# Prettier 格式化 src 目录
npm run format

# Vitest 单元测试
npm run test:unit

# Vitest 单元测试并生成覆盖率报告
npm run test:coverage

# vue-tsc 类型检查
npm run type-check
```

## 数据源说明

当前项目默认使用纯前端 mock 数据，无需任何后端服务即可运行。

切换机制位于 `src/services/factory.ts`：

```ts
const useMock = import.meta.env.VITE_USE_MOCK !== 'false'
```

- 默认（或 `VITE_USE_MOCK=true`）：返回 MockDashboardService 实例
- 当 `VITE_USE_MOCK=false`：目前仍回落到 mock（真实 API 服务实现留作后续接入）

如果需要接入真实后端 API，可以在 `src/services/http/` 基础上实现 `IDashboardService` 接口，并让 factory 在 `useMock === false` 时返回该实现。切换后页面代码无需改动。

## 测试与质量保障

项目已包含以下自动化检查：

- **TypeScript 类型检查**：`npm run type-check`（vue-tsc）
- **ESLint**：`npm run lint:eslint`
- **oxlint**：`npm run lint:oxlint`
- **Prettier 格式检查**：`npm run format`
- **Vitest 单元测试**：`npm run test:unit`
- **提交前检查**：husky + lint-staged 会在提交时自动对暂存文件运行 lint 和 format

完整验证可通过以下命令组合执行：

```bash
npm run lint
npm run test:unit
npm run build
```

## 适合学习什么

通过这个项目，你可以学习到：

- Vue 3 Composition API 与 `<script setup>` 的实际使用
- 数据大屏的布局思路：标题栏、指标卡、图表网格、响应式容器
- ECharts 图表的封装与配置：折线图、饼图、effectScatter、lines、仪表盘
- 实时数据模拟器的设计思路：帧计数器、边界保护、基于状态生成下一帧
- Pinia 状态管理与数据流向：views → stores → services → mock / api
- Service 层抽象与 mock/api 可切换设计
- TypeScript 类型定义与严格模式的使用
- Vitest 单元测试在 Vue 项目中的接入方式（含模拟数据的专项测试）
- ESLint / Prettier / husky / lint-staged 组成的代码质量链路
- Vite 多环境配置（development / preview / production）

## 后续计划

以下为合理规划，尚未完成：

- 接入真实 API 服务的 HttpDashboardService 实现
- 为核心图表增加更多单元测试与图表渲染测试
- Playwright E2E 测试（目前仅有 Vitest）
- 自动化截图脚本，输出到 `docs/screenshots/`
- 更多主题与配色方案
- 部署示例（GitHub Pages 或 Vercel）
- 视觉回归测试（基于 Playwright 或类似方案）

## License

本项目计划采用 MIT 协议。LICENSE 文件将在后续提交中添加。

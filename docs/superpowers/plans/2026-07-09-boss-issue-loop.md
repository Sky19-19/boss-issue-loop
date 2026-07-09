# Boss Issue Loop Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 构建可部署到 GitHub Pages 的 Boss 战体验反馈与研发问题闭环高保真 Demo。

**Architecture:** 单个 React 应用持有共享问题状态，七个独立页面视图消费同一份 Mock 数据；详情抽屉、摘要弹窗和 Toast 作为全局覆盖层。状态流转、筛选、风险指标和 CSV 导出均在浏览器端完成。

**Tech Stack:** Vite、React、TypeScript、原生 CSS、localStorage、Clipboard API

---

## File Map

- `boss-issue-loop/package.json`: 依赖与运行脚本。
- `boss-issue-loop/index.html`: Vite 入口与页面元信息。
- `boss-issue-loop/vite.config.ts`: GitHub Pages 相对路径构建配置。
- `boss-issue-loop/tsconfig.json`: TypeScript 编译配置。
- `boss-issue-loop/src/main.tsx`: React 启动入口。
- `boss-issue-loop/src/types.ts`: 问题、页面和状态类型。
- `boss-issue-loop/src/data/mockData.ts`: 12 条问题与分析、协作、风险 Mock 数据。
- `boss-issue-loop/src/App.tsx`: 页面、状态流转、筛选、抽屉、弹窗、导出与通知。
- `boss-issue-loop/src/styles.css`: 响应式东方暗色视觉系统。
- `boss-issue-loop/README.md`: 使用、部署与面试展示说明。

### Task 1: Scaffold and domain model

**Files:**
- Create: `boss-issue-loop/package.json`
- Create: `boss-issue-loop/index.html`
- Create: `boss-issue-loop/vite.config.ts`
- Create: `boss-issue-loop/tsconfig.json`
- Create: `boss-issue-loop/src/types.ts`
- Create: `boss-issue-loop/src/main.tsx`

- [ ] **Step 1: Add Vite configuration**

创建 React 入口、严格 TypeScript 配置，并在 `vite.config.ts` 设置 `base: './'`。

- [ ] **Step 2: Define the Issue contract**

定义 `IssueSource`、`IssueType`、`Severity`、`IssueStatus`、`IssueLog`、`Issue` 与 `ViewKey`，字段与规格完全一致，并增加可选 `resources: string[]`。

- [ ] **Step 3: Install dependencies**

Run: `npm install`

Expected: 依赖安装完成，退出码为 0。

### Task 2: Create complete mock data

**Files:**
- Create: `boss-issue-loop/src/data/mockData.ts`

- [ ] **Step 1: Add 12 complete issues**

每条记录包含描述、复现步骤、证据、反馈、建议、验收标准和操作日志；数据覆盖五种状态及主要角色、类型和模块。

- [ ] **Step 2: Add dashboard and analysis constants**

导出死亡原因、阶段分布、反馈关键词、聚类数据、协作矩阵、角色待办、风险模板和复盘摘要。

- [ ] **Step 3: Verify type checking**

Run: `npm run build`

Expected: Vite 构建成功，无 TypeScript 错误。

### Task 3: Implement application behavior

**Files:**
- Create: `boss-issue-loop/src/App.tsx`

- [ ] **Step 1: Implement shell and navigation**

建立固定侧栏、顶部版本栏和七个视图切换；“复盘摘要”入口打开摘要弹窗。

- [ ] **Step 2: Implement overview and issue board**

渲染指标、洞察和五列问题状态看板。用映射表约束合法操作：

```ts
const transitions: Record<IssueStatus, Partial<Record<IssueAction, IssueStatus>>> = {
  待确认: { confirm: '已确认' },
  已确认: { start: '修复中' },
  修复中: { submit: '待验证' },
  待验证: { pass: '已关闭', reopen: '修复中' },
  已关闭: { reopen: '修复中' },
};
```

- [ ] **Step 3: Implement searchable issue table**

组合关键词及五类筛选条件，使用 `useMemo` 产生实时结果；空结果提供清除筛选按钮。

- [ ] **Step 4: Implement analysis, collaboration, and risk views**

用 CSS 宽度实现条形图，用当前 issues 派生 P0/P1、待验证和未关闭数量，确保状态改变后风险同步更新。

- [ ] **Step 5: Implement overlays and browser APIs**

实现问题详情抽屉、摘要弹窗、复制回退、CSV 下载与 Toast；问题状态通过受保护的 JSON 解析从 `localStorage` 恢复。

### Task 4: Build the visual system

**Files:**
- Create: `boss-issue-loop/src/styles.css`

- [ ] **Step 1: Add tokens and atmospheric background**

建立墨黑、岩灰、暗金、朱砂、青灰色板；使用渐变、伪元素、低对比噪点和符文圆环形成原创背景。

- [ ] **Step 2: Apply typography**

标题与关键叙事使用：

```css
font-family: KaiTi, STKaiti, "楷体", serif;
```

表格、筛选控件和小字号数字使用系统无衬线字体，保证现场投屏清晰。

- [ ] **Step 3: Style all components**

覆盖侧栏、顶栏、指标卡、状态列、问题卡、标签、表格、图表、矩阵、抽屉、弹窗、Toast 和空状态。

- [ ] **Step 4: Add responsive states**

在 1280px、900px 和 640px 断点调整侧栏、网格、状态看板、表格和抽屉；增加 `prefers-reduced-motion`。

### Task 5: Documentation and verification

**Files:**
- Create: `boss-issue-loop/README.md`

- [ ] **Step 1: Write README**

包含项目简介、产品定位、核心功能、本地命令、GitHub Pages 手动与 Actions 部署方式，以及用户指定的六项面试展示重点。

- [ ] **Step 2: Run production build**

Run: `npm run build`

Expected: `dist/` 生成，命令退出码为 0。

- [ ] **Step 3: Inspect the running app**

Run: `npm run dev -- --host 127.0.0.1`

Expected: 浏览器可打开应用；逐项验证导航、看板流转、详情抽屉、筛选、复制、CSV 导出和响应式布局。

- [ ] **Step 4: Review requirement coverage**

逐项核对设计规格十个章节，确认无版权素材、界面使用“问题状态看板”、12 条完整数据、七个导航入口和 GitHub Pages 配置均已覆盖。

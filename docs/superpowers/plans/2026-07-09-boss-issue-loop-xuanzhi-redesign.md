# Boss Issue Loop Xuanzhi Redesign Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 将 Boss Issue Loop 从大面积暗黑视觉改为深墨侧栏与暖白宣纸主体的清雅研发工具界面。

**Architecture:** 保留 React 结构、数据模型与交互逻辑，只重构全局 CSS 设计令牌及组件表现。通过单一样式文件统一总览、状态看板、表格、分析、协作、风险、抽屉和弹窗，并用浏览器回归关键交互与响应式。

**Tech Stack:** React、TypeScript、原生 CSS、Vite

---

### Task 1: Replace global visual tokens and shell

**Files:**
- Modify: `boss-issue-loop/src/styles.css`

- [ ] **Step 1: Replace dark theme tokens**

将背景、表面、边框、正文与强调色改为暖白宣纸、墨色、朱砂、旧金与青黛，并删除雾气光晕。

- [ ] **Step 2: Restyle sidebar and topbar**

保留深墨侧栏；顶部栏改为浅米灰细栏；900px 以下保持深色横向导航。

- [ ] **Step 3: Run build**

Run: `npm.cmd run build`

Expected: Vite build exits 0 with no TypeScript errors.

### Task 2: Restyle all content surfaces

**Files:**
- Modify: `boss-issue-loop/src/styles.css`

- [ ] **Step 1: Restyle overview**

总览标题区使用宣纸主体；英雄区成为唯一深墨横幅；指标卡、洞察和下方信息面板扁平化。

- [ ] **Step 2: Restyle workflow pages**

问题状态看板、问题卡、筛选器、表格、分析图表、协作矩阵与风险卡使用纸白容器、淡墨分隔和朱砂状态。

- [ ] **Step 3: Restyle overlays**

详情抽屉、复盘弹窗与 Toast 使用浅色纸张、墨色文字和朱砂主操作。

- [ ] **Step 4: Verify responsive rules**

确保看板和表格在自身容器横向滚动，页面根节点无水平溢出。

### Task 3: Browser regression and completion

**Files:**
- Modify: `boss-issue-loop/src/styles.css` only if visual verification reveals defects.

- [ ] **Step 1: Verify 1440×900**

确认暖白主体占主要面积、深色面积低于 25%，总览信息层级清晰。

- [ ] **Step 2: Verify interactions**

依次验证导航、状态流转、详情抽屉、问题搜索、摘要复制和导出提示。

- [ ] **Step 3: Verify 820px viewport**

确认顶部导航可横向滚动，页面根节点无横向溢出。

- [ ] **Step 4: Run final production build**

Run: `npm.cmd run build`

Expected: Vite build exits 0 and creates `dist/`.

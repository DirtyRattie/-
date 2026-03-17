# CLAUDE.md

本文件为 Claude Code (claude.ai/code) 在本仓库中工作时提供指引。

## 核心理念：随机性是创造的驱动力

LLM 天然倾向于生成"合理"的内容。要产生真正出人意料的幽默，必须在 LLM **之外**引入随机性——通过代码层面的随机抽取和强制组合互不相关的元素。这是本项目不可动摇的根基：

- **内容列举 + 代码随机排列组合**是打破 LLM 确定性的核心机制
- 素材池（古代神话 × 现代时事）的存在意义就是为随机组合器提供弹药
- Prompt 强制要求 AI 使用所有随机抽取的元素——不允许挑选
- 每一个功能和设计决策都必须强化这一点：意外来自随机性，而非 AI 自身的创造力

修改或扩展本项目时，必须时刻体现这一原则。

## 项目概述

「传说×现代 — 解构主义段子引擎」— React 单页应用，从古代传说和现代时事素材池中随机排列组合，将强制拼接的元素交给 LLM 生成黑色幽默段子。

## 常用命令

```bash
npm install        # 安装依赖
npm run dev        # 启动开发服务器 http://localhost:3000
npm run build      # 生产构建，产物在 dist/
npm run preview    # 本地预览生产构建
```

未配置测试框架或 lint 工具。

## 架构

**技术栈：** React 18 + Vite 6，无状态管理库，无路由。行内样式 + 单一 CSS 文件 (`src/App.css`)。

**数据流：**
1. `src/data/ancient.js` 和 `src/data/modern.js` 导出原始素材池（分类 + 配色 + 条目数组）
2. `src/utils/storage.js` 将原始数据转为带 `enabled` 标记的配置格式，持久化到 localStorage（素材配置 key: `legend-remix-config`，API 配置 key: `legend-remix-api-config`）
3. `src/App.jsx` 持有所有配置状态（素材配置 + API 配置），自动保存，向下传递
4. `src/utils/random.js` — `generateCombo(config)` 从每个素材池中随机抽取 N 个不同类别，每个类别再随机取一条，确保跨类别碰撞
5. `src/utils/prompt.js` — `buildPrompt(combo)` 构建中文 prompt；`generate(combo, apiConfig)` 根据 provider 分发到 Anthropic 或 OpenAI Compatible 后端（直接 fetch，无 SDK）

**组件：**
- `App.jsx` — 素材配置 + API 配置状态管理，页面布局
- `ApiConfigPanel.jsx` — API 设置的编辑/保存（协议、端点、密钥、模型）
- `ConfigPanel.jsx` — 素材的启用/禁用、增删类别和条目、调节抽取数量
- `Generator.jsx` — 摇骰子、调用 API 生成、历史记录（最近 30 条）
- `Tags.jsx` — 彩色标签展示

## API 配置

通过 `ApiConfigPanel` 支持两种协议：
- **Anthropic 原生** — `POST /v1/messages`，`x-api-key` 认证
- **OpenAI Compatible** — `POST /v1/chat/completions`，`Authorization: Bearer` 认证（兼容任何 OpenAI 兼容端点）

设置项（协议、端点、API Key、模型）可在 UI 中编辑并持久化到 localStorage。默认：Anthropic + `claude-sonnet-4-20250514`。

## 关键设计决策

- 所有 UI 文案和发送给 LLM 的 prompt 均为中文
- 现代素材基于 2025-2026 年真实事件策划，添加时应包含具体数字和细节而非笼统描述
- 随机引擎刻意从**不同类别**中抽取，最大化不相关性——这种跨类别碰撞是打破 LLM 确定性的核心机制

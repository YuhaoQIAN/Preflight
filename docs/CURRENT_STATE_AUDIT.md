# Preflight 现有代码库审计报告

## 1. 总体诊断

当前仓库是一个基于 Next.js 16 / React 19 / TypeScript / Tailwind CSS 4 的技术可行原型（prototype），由旧版产品简报（`PROJECT_BRIEF.md`）驱动生成。**不应将其视为最终产品的基础架构**。

### 构建状态

- `next build`: ✅ 通过（Turbopack，静态生成正常）
- `eslint`: ✅ 无报错
- TypeScript strict mode: ✅ 已启用

### 核心问题

原型的**技术栈选择正确**，但**产品数据模型、交付物表示方式、策略系统、模板集成和 UI 视觉体系**均与新 PRD（`03_PREFLIGHT_V1_PRD.md`）存在根本性差异。问题不在于代码质量差，而在于它忠实地实现了一份过时的简报。

---

## 2. 文件级分类

### 2.1 保留（Keep）

| 文件/目录 | 分类 | 理由 |
|---|---|---|
| `package.json` | Keep | 依赖选择合理（Next.js 16, React 19, Zustand, Framer Motion, Lucide）；需追加少量新依赖 |
| `tsconfig.json` | Keep | 路径别名 `@/*` 已配置，strict mode 已启用 |
| `next.config.ts` | Keep | 基础配置，后续按需扩展 |
| `.gitignore` | Keep + 追加 | 需增加 `private-assets/`、`generated/`、`tmp/` 规则 |
| `AGENTS.md` | Keep | Next.js 版本警告有实际价值 |
| `eslint.config.mjs` | Keep | lint 正常通过 |

### 2.2 重构（Refactor）

| 文件 | 分类 | 当前问题 | 重构方向 |
|---|---|---|---|
| `app/page.tsx` | Refactor | 236 行巨型页面组件，所有状态集中在页面级别；三栏固定布局；使用 `DeliverableTab[]` + `string[]` 作为核心数据模型 | 拆分为 workspace 布局；引入 `ArtifactProject` 状态模型；分离 intake/outline/preview 阶段 |
| `app/layout.tsx` | Refactor | 使用 Geist 字体；需替换为 Noto Sans（或后续 EY Interstate） | 更换字体配置 |
| `app/globals.css` | Refactor | 通用 indigo 色系（`--ring: #4f46e5`），与 EY 品牌完全不符 | 替换为 EY 品牌色 token 系统 |
| `components/composer/InputComposer.tsx` | Refactor | 包含自由文本 `Template style` 字段；硬编码下拉选项；props 接口过于耦合页面状态 | 移除 template style 自由文本；改用模板注册表选择器；简化 props |
| `components/composer/StructureWidget.tsx` | Refactor | 核心数据模型是 `string[]`；所有交付物共享同一 textarea 编辑 | 改为结构化 outline 编辑器，按 artifact family 区分渲染 |
| `components/composer/OutputPanel.tsx` | Refactor | 所有输出都是 `<pre>` 纯文本；使用 `DeliverableTab` 扁平结构；`window.confirm` 做 placeholder 安全 | 按 artifact family 实现专属预览组件；引入结构化 `MissingField` 面板 |
| `components/composer/PreflightTag.tsx` | Refactor | 静态文本数组，无法反映实际验证结果 | 改为动态验证结果摘要组件 |
| `components/composer/PlaceholderWarning.tsx` | Refactor | 接受 `string[]`，无法区分 blocking/warning 级别 | 改为接受 `MissingField[]` 结构化数据 |
| `lib/ai/provider.ts` | Refactor | 接口方法签名基于旧数据模型（`string[]` outline, `DeliverableTab` output） | 按新 `AIProvider` 接口重新定义 |
| `lib/ai/mockProvider.ts` | Refactor | 返回硬编码纯文本；无结构化 artifact 数据；rewrite 是字符串替换 | 改为返回 fixture-based 结构化数据 |
| `lib/ai/promptBuilder.ts` | Refactor | 仅生成 deck prompt 字符串；无品牌/包容性策略注入 | 重构为策略感知的 prompt 构建器 |
| `types/deliverables.ts` | Refactor | `DeliverableKind` 使用 `"deck"` 而非 `"slides"`；缺少 artifact schema | 扩展为完整域类型系统 |
| `types/ai.ts` | Refactor | `StructureOutput.sections: string[]`；`DeliverableTab.content: string` | 替换为结构化 outline/artifact 类型 |
| `data/sampleInputs.ts` | Refactor | 仅 4 条示例 | 扩充为多语言、多场景 fixture 数据 |

### 2.3 替换（Replace）

| 文件/概念 | 分类 | 理由 |
|---|---|---|
| `components/landing/Hero.tsx` | Replace | 文案和视觉方向需要按新 PRD 重写；当前是通用 landing hero |
| `components/landing/DeliverableCards.tsx` | Replace | indigo 选中态（`border-indigo-400`, `bg-indigo-500/10`）与 EY 品牌冲突；需要改为 artifact family 选择器 |
| 通用 indigo 视觉体系 | Replace | 所有选中态、按钮、标签均使用 indigo，需全面替换为 EY Yellow + 中性色系统 |
| `string[]` outline 模型 | Replace | 无法承载 `SlidePlan`、`DocumentSection`、`MessageSection` 等结构化数据 |
| `DeliverableTab` 纯文本输出 | Replace | 所有交付物都表示为 `content: string`，无法区分 Message/Document/Slides 的不同交付体验 |
| `window.confirm` 安全机制 | Replace | 浏览器原生弹窗，无法提供结构化 missing-field 解决流程 |
| 本地字符串替换伪装 AI 修改 | Replace | `replaceAll("transformative journey", "practical update")` 不是真正的 revision 能力 |

### 2.4 删除/归档（Delete / Archive）

| 文件/概念 | 分类 | 理由 |
|---|---|---|
| `PROJECT_BRIEF.md`（作为活跃指导文档） | Archive | 与新 PRD 存在根本冲突（如将 PPTX 生成排除在 V1 之外、将品牌配置推迟） |
| `CLAUDE.md` | Archive | 仅引用 `AGENTS.md`，可用新 agent 指令替代 |
| Mock 逻辑中的硬编码纯文本 | Delete | 被 fixture-based mock provider 替代后删除 |

---

## 3. 关键差距分析

### 3.1 数据模型差距

| 维度 | 当前状态 | 目标状态 |
|---|---|---|
| Outline | `string[]` | `ArtifactOutline` 含 `SlidePlan[]` / `DocumentSection[]` / `MessageSection[]` |
| 交付物 | `DeliverableTab { key, label, content: string }` | `MessageArtifact` / `DocumentArtifact` / `SlidesArtifact` 各自独立 schema |
| 缺失信息 | `string[]` + `window.confirm` | `MissingField { id, label, severity, artifactLocation, value? }` |
| 验证 | 不存在 | `ValidationReport { status, issues: ValidationIssue[] }` |
| 模板 | JSON 硬编码结构列表 | `TemplateProfile` + `LayoutFamilyProfile` + 注册表 |
| 策略 | 字符串常量数组 | `PolicyRule { id, domain, scope, severity, validator?, autofix? }` |
| 组织档案 | 不存在 | `OrganizationProfile` 含品牌/包容/无障碍策略集引用 |

### 3.2 架构差距

| 维度 | 当前状态 | 目标状态 |
|---|---|---|
| 状态管理 | `page.tsx` 中 12 个 `useState` | `ArtifactProject` 状态 + Zustand store |
| AI 边界 | 页面级 `MockAIProvider` 实例 | 服务端 AI 服务层 + JSON schema 验证 |
| 策略引擎 | 3 个字符串常量文件 | 可执行策略管线（选择 → 约束 → 验证 → 修复 → 报告） |
| 模板系统 | `deckTemplates.ts` 硬编码 | 模板注册表 + `.potx` 检查 + 布局映射 |
| PPTX 生成 | 不存在 | 服务端适配器（复制 → 检查 → 填充 → 保存） |
| 导出 | `navigator.clipboard.writeText` | 按 artifact family 的专属导出（copy/PPTX/DOCX） |

### 3.3 UI/UX 差距

| 维度 | 当前状态 | 目标状态 |
|---|---|---|
| 视觉语言 | 通用 indigo SaaS 风格 | EY 品牌对齐（Yellow 强调 + 中性色面 + Spectrum 选择性使用） |
| 布局 | 固定三栏 `xl:grid-cols-[1.1fr_1fr_1fr]` | 渐进式工作区（intake → outline → preview），响应式 |
| 交付物预览 | 统一 `<pre>` 纯文本 | Message: 邮件/Teams 样式预览；Document: 文档预览；Slides: 缩略图 + 详情 |
| Outline 编辑 | 单一 textarea | 结构化卡片编辑器（按 artifact family 差异化） |
| 无障碍 | 基本 focus-visible | 完整键盘导航、ARIA、reduced-motion、非色彩状态指示 |
| 字体 | Geist / Geist Mono | Noto Sans（后续切换 EY Interstate） |

---

## 4. EY 模板文件检查结果

### 4.1 可用文件

| 文件 | 大小 | 位置 |
|---|---|---|
| `EY-Light-global-widescreen-presentation-template-v2.5.potx` | ~8.08 MB | 项目根目录 |
| `EY-Dark-global-widescreen-presentation-template-v2.5.potx` | ~9.56 MB | 项目根目录 |

### 4.2 当前问题

- 模板文件位于项目根目录，**未按 `05_TEMPLATE_ASSET_SETUP.md` 要求放入 `private-assets/templates/ey/slides/` 目录**
- 版本号为 v2.5，而文档示例使用 v2.4 — 需更新 profile 引用
- **未进行任何程序化检查**（`.potx` 包内容、布局、占位符、主题色等均未提取）
- 未创建 `template-profile.json` 或 `layout-map.json`

### 4.3 待执行

- 需要将 `.potx` 文件移入 `private-assets/` 结构
- 需要使用 PPTX 解析工具检查包内容（masters、layouts、placeholders、theme colors、fonts）
- 需要生成 template inspection reports

---

## 5. 可复用的组件和概念

以下现有概念值得保留，但需要重新实现：

1. **AI Provider 抽象**：`AIProvider` 接口设计方向正确，需更新方法签名
2. **三族交付物区分**：`message` / `deck` / `document` 分类存在，但需重命名为 `slides`
3. **可跳过的 outline 概念**：结构和交互意图正确，但数据模型需升级
4. **缺失信息安全意图**：`detectMissingDetails` 逻辑方向正确，需结构化
5. **Preflight Tag 概念**：Signal/Action/Access 标签设计方向正确，需改为动态验证驱动
6. **示例输入按钮**：作为灵感引导的交互方式可保留
7. **Tone/Audience/Language 选择器**：概念正确，需简化为渐进式披露

---

## 6. 总结

当前原型是一个**技术栈正确、代码质量可接受、但产品模型根本错误**的起点。

迁移的核心不是 UI 重设计，而是：
1. **替换数据模型**（从 string 到结构化 schema）
2. **引入策略引擎**（从字符串常量到可执行规则）
3. **建立模板注册表**（从硬编码到 `.potx` 感知）
4. **重建交付体验**（从纯文本到 artifact-specific 预览和导出）
5. **对齐品牌系统**（从 indigo 到 EY）

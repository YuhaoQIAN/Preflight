# Preflight V1 — 决策与假设记录

本文档记录在 Phase 0 和 Phase 1 实施过程中做出的假设和决策。
仅包含非阻塞性的判断；阻塞性决策已记录在 `RISKS_AND_OPEN_QUESTIONS.md` 中。

---

## 已确认决策

| # | 决策 | 来源 | 日期 |
|---|---|---|---|
| D.4 | 三个 artifact family（Message、Document、Slides）同时交付 | 产品负责人确认 | Phase 0 |
| D.6 | 仓库未来可能推送到 remote，必须从 Phase 0 起严格执行 `.gitignore` | 产品负责人确认 | Phase 0 |

---

## Phase 0 假设

### A.1 — `.potx` 文件复制而非移动

**假设**：将 `.potx` 文件复制到 `private-assets/` 而不是移动，因为根目录的原始文件可能在其他地方被引用。
**理由**：保守做法，避免破坏任何可能引用根目录文件的流程。后续可清理根目录副本。

### A.2 — `.potx` 版本为 v2.5

**假设**：实际模板版本为 v2.5（文件名 `EY-Light/Dark-global-widescreen-presentation-template-v2.5.potx`），文档中的 v2.4 示例已过时。
**理由**：以实际文件为准。

### A.3 — `docs/archive/` 被 gitignore

**假设**：将 `docs/archive/` 加入 `.gitignore`，因为归档的旧简报不需要版本追踪。
**理由**：保持主仓库干净；如果需要追溯旧文档，可以从 Git 历史中找回。

---

## Phase 1 假设

### A.4 — `src/` 目录与现有 `lib/`、`components/` 并存

**假设**：新建 `src/` 目录存放核心域逻辑，但不立即删除或重构 `lib/`、`components/` 中的现有代码。两套代码暂时并存。
**理由**：渐进式迁移，确保每步可编译。旧代码在后续 Phase 中逐步替换。

### A.5 — `ArtifactFamily` 使用 `"slides"` 而非 `"deck"`

**假设**：新类型系统中使用 `"slides"` 替代旧代码中的 `"deck"`，以与 PRD 一致。
**理由**：PRD（`03_PREFLIGHT_V1_PRD.md`）明确使用 "Slides" 作为 artifact family 名称。

### A.6 — `organization-profiles/ey/profile.ts` 中的策略集 ID 为占位符

**假设**：`brandPolicySetId`、`inclusionPolicySetId` 等 ID 使用占位符值（如 `"ey-brand-v1"`），待 Phase 2 策略引擎实现后替换为真实引用。
**理由**：类型结构先行，实现细节后续填充。

### A.7 — EY 品牌色值需从 `.potx` 主题验证

**假设**：`brandColors.ts` 中的色值来自 `02_EY_BRAND_INCLUSION_RULES.md` 提供的 JSON token，但标注了"需从 .potx 主题验证"。
**理由**：文档中明确警告"Do not trust OCR when RGB and hexadecimal values conflict"。

### A.8 — 旧类型文件标记 `@deprecated` 而非删除

**假设**：`types/deliverables.ts` 和 `types/ai.ts` 中的旧类型添加 `@deprecated` JSDoc 标签，但保留代码不删除。
**理由**：现有 `page.tsx` 和组件仍引用这些类型。删除会导致编译失败。后续 Phase 替换完引用后清理。

### A.9 — `path alias` 扩展为包含 `src/`

**假设**：`tsconfig.json` 中的 `@/*` 路径别名已覆盖 `src/` 目录（因为它映射到 `./*`，而 `src/` 在项目根目录下）。
**理由**：无需修改 `tsconfig.json`，`@/src/core/...` 路径自动生效。

### A.10 — AI Provider 接口使用 `import()` 动态类型引用

**假设**：`validation/types.ts` 中的 `ValidationContext` 使用 `import("@/src/core/project/types")` 内联类型引用来避免循环依赖。
**理由**：防止 validation → project → validation 的循环导入问题。

---

## Phase 2 假设

### A.11 — 策略规则 ID 使用 kebab-case

**假设**：所有策略规则 ID 使用 kebab-case 命名（如 `brand-yellow-highlight-only`），便于日志和 UI 展示。
**理由**：业界惯例，与 CSS 类和 URL slug 风格一致。

### A.12 — 自动修复系统 V1 暂不实现

**假设**：`applyAutoFixes()` 函数返回空修复列表，仅预留接口。实际修复逻辑在后续 Phase 实现。
**理由**：自动修复需要深入理解 artifact 结构，V1 优先保证检测和报告的正确性。

### A.13 — 中文禁用短语列表基于 PROJECT_BRIEF.md

**假设**：中文 AI 套话列表直接取自 `PROJECT_BRIEF.md §4.6` 提供的 7 个示例，后续可扩充。
**理由**：以文档为准，避免主观添加。

---

## Phase 3 假设

### A.14 — .potx layout 映射基于启发式规则

**假设**：layout 映射使用启发式规则（基于 placeholder 数量和 layout 名称推断 density/background），而非精确解析 .potx XML。
**理由**：精确解析需要完整的 OOXML schema 支持，V1 使用近似映射即可满足需求。后续可精化。

### A.15 — Light/Dark 模板共享 layout 结构

**假设**：Light 和 Dark 模板使用相同的 layout family 列表，仅 background 字段不同。
**理由**：spike test 显示两套模板的 layout 名称基本一致。

### A.16 — 排除 guidance-only layouts

**假设**：`Blank`、`Boilerplate`、`Team`、`Teams`、`Agenda`、`1_Content and Image` 被排除在生成之外。
**理由**：这些 layout 要么无占位符（Blank/Boilerplate），要么过于特殊（Team 60 个占位符），不适合作为生成目标。

### A.17 — jszip 用于 .potx 读取

**假设**：使用 `jszip` npm 包读取 .potx 文件内容（.potx 是 ZIP 格式的 OOXML 归档）。
**理由**：jszip 是成熟的纯 JS 库，无 native 依赖，适合 Next.js 服务端使用。

---

## Phase 4 假设

### A.18 — Mock AI Provider 使用关键词匹配推断

**假设**：Mock AI Provider 的 `inferRequest` 通过简单的关键词匹配（email/message → message, briefing/report → document, training/deck → slides）推断 artifact family。
**理由**：Mock 不需要真实的 AI 推理，只需返回合理的结构化数据用于开发和测试。

### A.19 — Mock fixture 数据基于 EY 场景

**假设**：所有 mock fixture 数据使用 EY 相关的场景（季度回顾、项目管理、金融服务）。
**理由**：与实际产品使用场景一致，便于验证 UI 和功能。

### A.20 — jszip 和 tsx 为新增依赖

**假设**：安装 `jszip`（运行时依赖，读取 .potx）和 `tsx`（开发依赖，运行脚本）作为新依赖。
**理由**：jszip 是成熟的纯 JS 库；tsx 是 TypeScript 执行器，用于开发脚本。

---

## Phase 5 假设

### A.21 — Zustand store 暂不替换现有 page.tsx 状态

**假设**：新建 `src/store/preflightStore.ts` 但不立即修改 `app/page.tsx` 中的 useState。两套状态管理暂时并存。
**理由**：渐进式迁移。Phase 7 UI 重构时将切换到新 store。

---

## 待验证假设

以下假设需要在后续 Phase 中验证：

1. ~~**pptxgenjs 是否能保留 `.potx` 的 master graphics**~~ — **已解决：不需要 pptxgenjs**。Phase 8 采用 OpenXML/JSZip 方案，直接克隆 .potx 并注入 slide XML，100% 保留 master graphics、footer、logo、主题色和字体。
2. **EY Interstate web font 是否有可用 CDN** — Phase 7 开始前确认
3. **中文包容性语言规则是否需要独立策略集** — Phase 2 已实现 GreaterChina 区域规则
4. **Next.js 16 route handler 的 `params` 是 Promise** — 已确认（从本地文档读取），Phase 6 实施时遵循

## Phase 8 新增假设

- **A.22** 使用 OpenXML 方案替代 pptxgenjs，避免了 JS 库对 .potx master/placeholder 支持不足的问题。
- **A.23** Light 模板前 24 个 layout 是干净的内容布局，后续为指导副本；Dark 模板全部 58 个布局均可用。
- **A.24** 生成的 .pptx 文件通过 base64 编码返回给浏览器下载。未来可优化为流式传输或预签名 URL。
- **A.25** Slide master 中的 footer/date/page-number 通过 layout 继承自动保留，无需在 slide XML 中显式定义。

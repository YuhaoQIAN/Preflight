# Preflight V1 逐文件迁移计划

## 迁移原则

1. **不做一次性重写**：按阶段控制，每阶段结束验证 build/lint
2. **保留 Git 历史**：在当前仓库内操作
3. **先建基础后建上层**：类型 → 策略 → 模板 → UI
4. **每步可编译**：每次修改后 `next build` 必须通过

---

## Phase 0：快照与准备

在开始代码修改之前：

```bash
git add .
git commit -m "chore: snapshot prototype before product reset"
git tag prototype-before-v1-reset
git switch -c refactor/preflight-v1
```

### 任务

| # | 操作 | 文件 | 说明 |
|---|---|---|---|
| 0.1 | 创建 | `docs/archive/PROJECT_BRIEF_V0.md` | 将当前 `PROJECT_BRIEF.md` 归档 |
| 0.2 | 修改 | `.gitignore` | 追加 `/private-assets/`、`/generated/`、`/tmp/`、`/.preflight-cache/` |
| 0.3 | 创建 | `private-assets/templates/ey/slides/light/` | 目录结构 |
| 0.4 | 创建 | `private-assets/templates/ey/slides/dark/` | 目录结构 |
| 0.5 | 移动 | `.potx` 文件 | 从根目录移入对应 light/dark 目录，重命名为 `EY_Global_Light_v2.5.potx` / `EY_Global_Dark_v2.5.potx` |
| 0.6 | 创建 | `docs/templates/` | 模板检查报告目录 |

---

## Phase 1：基础类型与 Schema

目标：替换数据模型，使所有代码面向新类型编译。

| # | 操作 | 源文件 | 目标文件 | 说明 |
|---|---|---|---|---|
| 1.1 | 新建 | — | `src/core/deliverables/message.ts` | `MessageArtifact`、`MessageSection`、`DescriptiveLink` 类型定义 |
| 1.2 | 新建 | — | `src/core/deliverables/document.ts` | `DocumentArtifact`、`DocumentSection`、`StructuredTable`、`ActionItem` 类型定义 |
| 1.3 | 新建 | — | `src/core/deliverables/slides.ts` | `SlidesArtifact`、`GeneratedSlide`、`SlideBlock`、`AltTextItem` 类型定义 |
| 1.4 | 新建 | — | `src/core/outlines/types.ts` | `ArtifactOutline`、`OutlineNode` 通用类型 |
| 1.5 | 新建 | — | `src/core/outlines/slidePlan.ts` | `SlidePlan` 类型（含 pacingRole、density、layoutFamily、accessibilityRequirements） |
| 1.6 | 新建 | — | `src/core/outlines/outlineUtils.ts` | Outline 操作工具（reorder、remove、update） |
| 1.7 | 新建 | — | `src/core/project/types.ts` | `ArtifactProject`、`ArtifactRequest`、`UploadedAsset`、`RevisionEvent` |
| 1.8 | 新建 | — | `src/core/validation/types.ts` | `ValidationIssue`、`ValidationReport` |
| 1.9 | 新建 | — | `src/core/project/missingField.ts` | `MissingField` 类型 |
| 1.10 | 替换 | `types/deliverables.ts` | `types/deliverables.ts` | 更新 `DeliverableKind` 为 `ArtifactFamily`（`"deck"` → `"slides"`）；保留 ToneOption/AudienceOption/LanguageOption 但标记 deprecated |
| 1.11 | 替换 | `types/ai.ts` | `types/ai.ts` | 更新 `StructureOutput` 使用 `ArtifactOutline`；替换 `DeliverableTab` 为 `GeneratedArtifact`；新增 `MissingField[]` |
| 1.12 | 新建 | — | `src/core/templates/types.ts` | `TemplateProfile`、`LayoutFamilyProfile`、`TemplateRegistry` 接口 |
| 1.13 | 新建 | — | `src/core/policies/types.ts` | `PolicyRule` 接口 |

**验收标准**：`next build` 通过；新类型文件全部存在；旧类型文件标记 deprecated 但仍可编译。

---

## Phase 2：策略引擎基础

目标：建立可执行策略系统，替代字符串常量。

| # | 操作 | 源文件 | 目标文件 | 说明 |
|---|---|---|---|---|
| 2.1 | 新建 | — | `src/core/policies/pipeline.ts` | 策略管线主逻辑：selectPolicies → addConstraints → runValidators → applyFixes → generateReport |
| 2.2 | 新建 | — | `src/core/policies/brand/colorPolicy.ts` | EY 颜色使用规则（Yellow 限制、色步、对比度） |
| 2.3 | 新建 | — | `src/core/policies/brand/typographyPolicy.ts` | 字体层级、多语言回退链 |
| 2.4 | 新建 | — | `src/core/policies/brand/logoPolicy.ts` | Logo/tagline 正确性规则 |
| 2.5 | 新建 | — | `src/core/policies/inclusion/languagePolicy.ts` | 包容性语言规则（全局 + 区域标注） |
| 2.6 | 新建 | — | `src/core/policies/accessibility/slideA11y.ts` | 幻灯片无障碍规则（唯一标题、alt text、阅读顺序） |
| 2.7 | 新建 | — | `src/core/policies/accessibility/contentA11y.ts` | 内容无障碍规则（标题层级、链接描述、段落密度） |
| 2.8 | 新建 | — | `src/core/policies/tone/tonePolicy.ts` | 语气规则 + 禁用短语检测 |
| 2.9 | 重构 | `lib/rules/toneRules.ts` | — | 保留 `bannedPhrases` 数据，但接入 `tonePolicy.ts` |
| 2.10 | 重构 | `lib/rules/accessibilityRules.ts` | — | 保留规则文本，但接入策略引擎 |
| 2.11 | 重构 | `lib/rules/preflightRules.ts` | — | 保留 tag 文案，PreflightTag 改为验证驱动 |
| 2.12 | 新建 | — | `src/core/validation/runner.ts` | 验证执行器 |
| 2.13 | 新建 | — | `src/core/validation/validators/` | 各域验证器（fact、brand、accessibility、inclusion、layout、template） |
| 2.14 | 新建 | — | `src/organization-profiles/ey/profile.ts` | EY `OrganizationProfile` 定义 |
| 2.15 | 新建 | — | `src/organization-profiles/ey/brandColors.ts` | EY 颜色 token（从 `.potx` 验证后填入） |
| 2.16 | 新建 | — | `src/organization-profiles/ey/typography.ts` | EY 字体配置 |

**验收标准**：策略管线可独立测试；至少能检测到：未批准颜色使用、缺失幻灯片标题、模糊链接、仅靠颜色传达含义、禁用短语。

---

## Phase 3：模板检查与注册

目标：完成 `.potx` 程序化检查，建立模板注册表。

| # | 操作 | 目标文件 | 说明 |
|---|---|---|---|
| 3.1 | 新建 | `private-assets/templates/ey/slides/light/template-profile.json` | Light 模板 profile |
| 3.2 | 新建 | `private-assets/templates/ey/slides/dark/template-profile.json` | Dark 模板 profile |
| 3.3 | 新建 | `private-assets/templates/ey/slides/light/layout-map.json` | Light 布局映射（从 .potx 检查生成） |
| 3.4 | 新建 | `private-assets/templates/ey/slides/dark/layout-map.json` | Dark 布局映射 |
| 3.5 | 新建 | `docs/templates/EY_LIGHT_TEMPLATE_INSPECTION.md` | Light 模板检查报告 |
| 3.6 | 新建 | `docs/templates/EY_DARK_TEMPLATE_INSPECTION.md` | Dark 模板检查报告 |
| 3.7 | 新建 | `src/core/templates/registry.ts` | 模板注册表实现 |
| 3.8 | 新建 | `src/core/templates/layoutSelector.ts` | 布局选择逻辑（SlidePlan → layout family） |
| 3.9 | 删除 | `lib/templates/deckTemplates.ts` | 被模板注册表替代 |
| 3.10 | 删除 | `lib/templates/documentTemplates.ts` | 被结构化 template 替代 |
| 3.11 | 删除 | `lib/templates/messageTemplates.ts` | 被结构化 template 替代 |

**验收标准**：系统能列出可用模板 profile 和映射的布局族，且不修改源 `.potx` 文件。

---

## Phase 4：AI Provider 重构

目标：升级 AI 抽象层以面向新数据模型。

| # | 操作 | 源文件 | 目标文件 | 说明 |
|---|---|---|---|---|
| 4.1 | 重构 | `lib/ai/provider.ts` | `src/adapters/ai/types.ts` | 新 `AIProvider` 接口：`inferRequest`、`generateOutline`、`generateArtifact`、`reviseArtifact`、`generateAltText` |
| 4.2 | 重构 | `lib/ai/mockProvider.ts` | `src/adapters/ai/mockProvider.ts` | 返回 fixture-based 结构化数据（`MessageArtifact` / `DocumentArtifact` / `SlidesArtifact`）；`MissingField[]` 替代 `string[]` |
| 4.3 | 重构 | `lib/ai/promptBuilder.ts` | `src/adapters/ai/promptBuilder.ts` | 策略感知 prompt 构建器（注入策略约束、品牌规则、artifact schema） |
| 4.4 | 新建 | — | `src/adapters/ai/schemaValidator.ts` | AI 输出 JSON schema 验证 + 重试修复 |
| 4.5 | 新建 | — | `data/fixtures/message/` | Message fixture 数据（训练邀请场景） |
| 4.6 | 新建 | — | `data/fixtures/document/` | Document fixture 数据（管理层简报场景） |
| 4.7 | 新建 | — | `data/fixtures/slides/` | Slides fixture 数据（内部培训场景） |

**验收标准**：mock provider 返回结构化 artifact 数据；当前 app 可编译；fixture 数据覆盖英语/中文/双语场景。

---

## Phase 5：状态管理重构

目标：从页面级 `useState` 迁移到结构化 store。

| # | 操作 | 目标文件 | 说明 |
|---|---|---|---|
| 5.1 | 新建 | `src/core/project/store.ts` | Zustand `ProjectStore`（ArtifactProject 状态 + stage 管理） |
| 5.2 | 新建 | `src/engines/message/generator.ts` | Message 生成引擎（调用 AI provider + 策略管线） |
| 5.3 | 新建 | `src/engines/document/generator.ts` | Document 生成引擎 |
| 5.4 | 新建 | `src/engines/slides/generator.ts` | Slides 生成引擎（含 layoutMapper） |
| 5.5 | 新建 | `src/engines/slides/layoutMapper.ts` | SlidePlan → layout 映射 |

**验收标准**：store 可独立测试；引擎可通过 mock provider 运行完整流程。

---

## Phase 6：API Routes

目标：将 AI 调用和生成逻辑迁移到服务端。

| # | 操作 | 目标文件 | 说明 |
|---|---|---|---|
| 6.1 | 新建 | `app/api/infer/route.ts` | 意图推断 |
| 6.2 | 新建 | `app/api/outline/route.ts` | Outline 生成 |
| 6.3 | 新建 | `app/api/generate/route.ts` | Artifact 生成 |
| 6.4 | 新建 | `app/api/revise/route.ts` | 对话式修改 |
| 6.5 | 新建 | `app/api/validate/route.ts` | 验证 |
| 6.6 | 新建 | `app/api/export/route.ts` | 导出（PPTX/copy） |

**验收标准**：API routes 可独立调用；客户端不再直接实例化 AI provider。

---

## Phase 7：UI 重建

目标：替换通用 indigo 界面为 EY 品牌对齐的渐进式工作区。

| # | 操作 | 源文件 | 目标文件 | 说明 |
|---|---|---|---|---|
| 7.1 | 重构 | `app/globals.css` | `app/globals.css` | 替换为 EY 品牌 token 系统 |
| 7.2 | 重构 | `app/layout.tsx` | `app/layout.tsx` | 替换字体为 Noto Sans |
| 7.3 | 替换 | `components/landing/Hero.tsx` | `components/landing/Hero.tsx` | 按新 PRD 重写 |
| 7.4 | 替换 | `components/landing/DeliverableCards.tsx` | `src/features/intake/ArtifactFamilySelector.tsx` | Artifact family 选择器（EY 品牌色） |
| 7.5 | 重构 | `components/composer/InputComposer.tsx` | `src/features/intake/InputComposer.tsx` | 移除 template style 自由文本；简化 props；EY 品牌色 |
| 7.6 | 替换 | `components/composer/StructureWidget.tsx` | `src/features/outline-editor/OutlineView.tsx` | 结构化 outline 编辑器 |
| 7.7 | 新建 | — | `src/features/outline-editor/MessageOutline.tsx` | Message outline 编辑 |
| 7.8 | 新建 | — | `src/features/outline-editor/DocumentOutline.tsx` | Document outline 编辑 |
| 7.9 | 新建 | — | `src/features/outline-editor/SlidesOutline.tsx` | Slides outline 编辑（含 SlideCard） |
| 7.10 | 新建 | — | `src/features/outline-editor/SlideCard.tsx` | 幻灯片 outline 卡片 |
| 7.11 | 替换 | `components/composer/OutputPanel.tsx` | `src/features/artifact-preview/PreviewView.tsx` | 按 family 路由到专属预览 |
| 7.12 | 新建 | — | `src/features/artifact-preview/MessagePreview.tsx` | Outlook/Teams 样式预览 |
| 7.13 | 新建 | — | `src/features/artifact-preview/DocumentPreview.tsx` | 文档样式预览 |
| 7.14 | 新建 | — | `src/features/artifact-preview/SlidesPreview.tsx` | 幻灯片缩略图 + 详情 |
| 7.15 | 新建 | — | `src/features/artifact-preview/RevisionPanel.tsx` | 对话式修改面板 |
| 7.16 | 新建 | — | `src/features/validation/ValidationPanel.tsx` | 验证结果面板 |
| 7.17 | 重构 | `components/composer/PlaceholderWarning.tsx` | `src/features/validation/MissingFieldPanel.tsx` | 接受 `MissingField[]`，支持 inline 填写 |
| 7.18 | 重构 | `components/composer/PreflightTag.tsx` | `src/features/validation/PreflightSummary.tsx` | 验证驱动的动态摘要 |
| 7.19 | 新建 | — | `src/features/export/ExportBar.tsx` | 导出操作栏 |
| 7.20 | 新建 | — | `components/ui/` | 通用 UI 组件（Button、Card、Tag 等，EY 品牌） |
| 7.21 | 重构 | `app/page.tsx` | `app/page.tsx` | 重写为渐进式工作区，使用 Zustand store |

**验收标准**：UI 不再使用 indigo 色系；布局不再是固定三栏；所有状态通过 store 管理；键盘可用；selected/error 状态不依赖颜色。

---

## Phase 8：PPTX 生成与导出

目标：实现官方模板 PPTX 生成。

| # | 操作 | 目标文件 | 说明 |
|---|---|---|---|
| 8.1 | 新建 | `src/adapters/pptx/types.ts` | `PPTXAdapter` 接口 |
| 8.2 | 新建 | `src/adapters/pptx/pptxAdapter.ts` | PPTX 生成实现（选择库后实现） |
| 8.3 | 新建 | `src/adapters/pptx/layoutMap.ts` | 布局映射数据（从模板检查报告提取） |
| 8.4 | 新建 | `src/adapters/docx/types.ts` | DOCX 适配器接口（预留） |

**验收标准**：可从官方 `.potx` 生成 PPTX；源模板未被修改；所有幻灯片有唯一标题；无硬 placeholder 残留。

---

## 清理任务

| # | 操作 | 文件 | 说明 |
|---|---|---|---|
| C.1 | 归档 | `PROJECT_BRIEF.md` → `docs/archive/` | 不再作为活跃指导文档 |
| C.2 | 归档 | `CLAUDE.md` → `docs/archive/` | 替换为新 agent 指令 |
| C.3 | 删除 | `lib/templates/` | Phase 3 完成后删除整个目录 |
| C.4 | 删除 | `lib/rules/` 中的旧文件 | Phase 2 完成后，策略已迁移到 `src/core/policies/` |
| C.5 | 清理 | `lib/ai/` | Phase 4 完成后，已迁移到 `src/adapters/ai/` |
| C.6 | 清理 | 旧 `types/` 文件 | Phase 1 完成后，已迁移到 `src/core/` |

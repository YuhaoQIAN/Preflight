# Preflight V1 风险与未决问题

## 1. 技术风险

### 1.1 PPTX 生成库选择（高风险）

**问题**：JavaScript 生态中没有一个库被广泛验证可以**可靠地从 `.potx` 模板生成 PPTX，同时完整保留 slide masters、footer、logo、theme colors 和 embedded graphics**。

**候选方案**：

| 库 | 优势 | 风险 |
|---|---|---|
| `pptxgenjs` | Node.js 原生、API 丰富、活跃维护 | 基于模板生成时对 master/placeholder 的支持有限；可能无法保留 `.potx` 中的锁定图形 |
| `python-pptx`（Python 服务） | 模板支持最成熟、placeholder 操作精确 | 需要额外 Python 运行时；增加部署复杂度 |
| `officegen` | 轻量 | 模板支持极弱，不适合此场景 |
| OpenXML 手动操作 | 完全控制 | 开发成本极高、维护负担重 |

**待决策**：
1. 是否需要独立的 Python 微服务来处理 PPTX？
2. 是否可以先用 `pptxgenjs` 实现一个受限版本，后续切换到更可靠的方案？
3. EY `.potx` 中的 master graphics 和 locked elements 能否通过 JS 库正确保留？

**建议**：在 Phase 3 模板检查阶段确定 `.potx` 包结构后，用两个候选库各做一个 spike test，对比输出质量后再做最终决定。

---

### 1.2 Next.js 16 兼容性（中风险）

**问题**：`AGENTS.md` 明确警告当前 Next.js 版本存在 breaking changes。`node_modules/next/dist/docs/` 目录尚未检查。

**风险**：
- API routes 的写法可能与训练数据中的 Next.js 14/15 不同
- App Router 的某些约定可能已变化
- Server Components / Client Components 边界规则可能更新

**缓解措施**：
- Phase 6（API Routes）实现前必须阅读 `node_modules/next/dist/docs/` 中的相关文档
- 当前 build 已通过，说明基础约定正确，但高级功能需逐一验证

---

### 1.3 `.potx` 模板版本不一致（低风险）

**问题**：文档中使用 v2.4 作为示例，实际文件为 v2.5。

**影响**：需要更新所有 profile 引用中的版本号；确保布局映射基于实际 v2.5 文件生成。

**缓解措施**：Phase 3 模板检查时以实际文件为准。

---

### 1.4 AI Provider 未确定（中风险）

**问题**：V1 需要真实的 AI provider 来生成结构化数据（JSON schema 输出），但当前仅有 mock provider。

**待决策**：
1. 使用哪个 AI provider？（OpenAI、Azure OpenAI、内部 EY AI 服务？）
2. 是否支持 structured output（JSON mode / function calling）？
3. API key 如何管理？环境变量还是密钥管理服务？
4. 是否有数据驻留要求（不能将 EY 内部内容发送到外部 API）？

**建议**：mock provider 必须先做到足够真实，使 UI 开发不被阻塞。真实 provider 集成可在后续阶段接入。

---

### 1.5 中文/双语支持（中风险）

**问题**：产品需要支持 English / Chinese / Bilingual 输出，但：
- AI 生成中文结构化内容的质量取决于 provider
- 中文排版（字体回退、换行、字号）与英文不同
- 双语输出的格式规范尚未定义

**待决策**：
1. 中文输出使用什么字体回退？（Noto Sans SC？思源黑体？）
2. 双语输出的呈现方式是什么？（并列？分段？）
3. 中文包容性语言规则与英文规则差异如何处理？

---

## 2. 产品风险

### 2.1 V1 范围管理（高风险）

**问题**：PRD 要求三个 artifact family 各一个完整的 vertical slice，同时要求：
- 策略引擎
- 模板注册表
- PPTX 生成
- 对话式修改
- 缺失信息安全
- 验证系统
- 无障碍 UI

这是一个相当大的 V1 范围。

**风险**：
- 如果所有功能都浅层实现，产品不可信
- 如果某些功能深入实现，时间线可能失控

**建议**：
- 优先级 1：Message vertical slice（最快展示产品价值，不依赖 PPTX）
- 优先级 2：Document vertical slice（结构化输出，不依赖 PPTX）
- 优先级 3：Slides vertical slice（依赖 PPTX 生成，技术风险最高）
- 策略引擎和验证系统可以从简单的规则开始，逐步丰富

---

### 2.2 Outline 的 UX 平衡（中风险）

**问题**：Outline 是"可跳过的质量增强组件"，不是强制 wizard step。但：
- 如果太多用户跳过 outline，生成质量可能下降
- 如果 outline 编辑太复杂，用户会感到负担

**待决策**：
1. 系统如何判断"outline review 会显著提升质量"并建议用户审查？
2. Outline 编辑器的交互复杂度在 V1 中应该到什么程度？
3. 对话式 outline 修改（如"make the deck more practical"）如何在结构化数据上实现？

---

### 2.3 对话式修改 vs 结构化编辑的边界（中风险）

**问题**：PRD 同时支持直接编辑和自然语言修改。两者的交互模型不同：
- 直接编辑：修改 title、移动 slide、删除 section
- 自然语言："Make slide 3 more practical"

**风险**：
- 自然语言修改可能丢失用户之前的手动编辑
- 修改范围如何界定？（局部 vs 全局）
- 修改历史如何追踪和回退？

**建议**：V1 中自然语言修改主要用于内容层面的调整，结构性修改通过直接操作完成。

---

### 2.4 Preflight 验证的用户感知（低风险）

**问题**：验证系统需要在不显得"说教"的前提下提供有价值的反馈。

**风险**：
- 太多 warning 会让用户感到被审查
- 太少 warning 会让验证失去价值
- blocking error 的判定标准需要仔细校准

**建议**：V1 先实现少量高确定性规则（如缺失标题、硬 placeholder、颜色对比度），逐步扩展。

---

## 3. 组织与资产风险

### 3.1 EY 品牌资产访问（高风险）

**问题**：
- `.potx` 文件在项目根目录，需要移入 `private-assets/` 并加入 `.gitignore`
- 品牌颜色 token 需要从 `.potx` theme 中提取并验证，不能仅靠 OCR
- EY Interstate 字体是否可用于 web 端尚未确认

**待决策**：
1. 仓库是否会推送到公开 remote？如果是，`private-assets/` 必须在第一次 push 之前完成 `.gitignore` 配置
2. EY Interstate web font 是否有 CDN 或内部托管？如果没有，V1 使用 Noto Sans 作为替代是否被批准？
3. EY 品牌指南中是否有数字产品专用的补充规则？

---

### 3.2 模板文件完整性验证（中风险）

**问题**：没有源文件 hash 来验证 `.potx` 是否被意外修改。

**缓解措施**：Phase 3 检查时记录 SHA-256 hash，存入 template profile。

---

### 3.3 Source materials 可用性（低风险）

**问题**：`05_TEMPLATE_ASSET_SETUP.md` 提到 `private-assets/source-materials/` 目录，但目前 EY 品牌参考材料（PDF 文件）位于 `EY Code/` 目录中。

**待决策**：
1. 是否需要将 `EY Code/` 中的 PDF 文件移入 `private-assets/source-materials/ey/`？
2. 这些 PDF 是否应被程序化解析以提取品牌规则？还是人工转录即可？

---

## 4. 未决的产品决策

以下问题需要产品负责人在实施前或实施过程中做出决策：

| # | 问题 | 影响范围 | 建议时机 |
|---|---|---|---|
| D.1 | AI provider 选择和部署方式 | Phase 4、6 | Phase 4 开始前 |
| D.2 | PPTX 生成库选择（JS vs Python） | Phase 3、8 | Phase 3 spike test 后 |
| D.3 | EY Interstate web font 可用性 | Phase 7 | Phase 7 开始前 |
| D.4 | V1 是否要求三个 artifact family 同时上线 | 整体时间线 | 立即 |
| **D.4 决策** | **已确认：三个 artifact family（Message、Document、Slides）同时交付，不分阶段** | — | — |
| D.5 | 对话式修改是否使用 AI 还是有状态机 | Phase 5、6 | Phase 5 开始前 |
| D.6 | 仓库是否公开（影响 private-assets 策略） | Phase 0 | 立即 |
| **D.6 决策** | **已确认：仓库未来可能推送到 remote。必须从 Phase 0 起严格执行 `private-assets/` 的 `.gitignore` 规则，确保 EY 模板和品牌材料永远不被提交** | — | — |
| D.7 | 中文包容性语言规则的区域范围 | Phase 2 | Phase 2 实施时 |
| D.8 | 双语输出的格式规范 | Phase 4、7 | Phase 4 开始前 |
| D.9 | DOCX 导出是否在 V1 范围内还是仅预留接口 | Phase 8 | Phase 8 开始前 |
| D.10 | Outline 跳过率和质量的关系是否需要数据支持 | Phase 7 | V1 上线后 |

---

## 5. 已识别的缓解策略

### 5.1 并行交付策略

由于 D.4 已确认三个 artifact family 同时交付，实施策略为：

- **基础层（类型 + 策略 + store）先行**：Message、Document、Slides 的 schema 和策略引擎同步建设
- **引擎层并行开发**：三个 artifact engine 共用同一策略管线和 mock provider
- **UI 层按 family 差异化实现**：三种预览组件在同一阶段完成
- **Slides 的 PPTX 导出可略晚于 Message/Document 的 copy 导出**，但 UI 预览必须同时就绪

### 5.2 Mock-first 开发

- mock provider 返回 fixture 数据，使 UI 开发不被 AI 集成阻塞
- demo 模式无需 API key 即可运行

### 5.3 渐进式策略丰富

- Phase 2 先实现 5-10 条高确定性规则
- 后续逐步添加更多规则和自动修复

### 5.4 模板检查先行

- Phase 3 的模板检查在 PPTX 生成之前完成
- spike test 两个库后再选方案
- 如果 JS 库无法满足需求，有 Python 备选方案

---

## 6. 建议的下一步

1. ~~审阅以上四份文档~~ ✅ 已完成
2. ~~确认 D.4（V1 范围优先级）和 D.6（仓库可见性）~~ ✅ 已确认：同时交付 + 仓库可能公开
3. 执行 Phase 0 Git 快照和分支创建
4. 开始 Phase 1 基础类型与 schema 建设

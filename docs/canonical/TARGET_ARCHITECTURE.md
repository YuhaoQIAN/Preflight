# Preflight V1 目标架构

## 1. 架构原则

1. **数据模型驱动**：所有功能围绕结构化 artifact schema 构建，不使用纯文本表示交付物
2. **策略即代码**：品牌、包容性、无障碍规则是可执行的 `PolicyRule` 对象，不是 prompt 中的句子
3. **模板不可变**：`.potx` 源文件永远不被修改，所有生成基于工作副本
4. **交付物差异化**：Message、Document、Slides 拥有独立的 schema、预览组件和导出路径
5. **渐进式工作区**：UI 从 intake 到 outline 到 preview 渐进展开，不是固定三栏布局
6. **服务端智能**：AI 调用、PPTX 生成、策略验证均在服务端执行

---

## 2. 目标目录结构

```text
preflight/
├── app/
│   ├── layout.tsx                    # 根布局（EY 字体 + 元数据）
│   ├── page.tsx                      # 入口页面（intake 阶段）
│   ├── globals.css                   # EY 品牌 token + 全局样式
│   └── api/
│       ├── infer/route.ts            # 意图推断 API
│       ├── outline/route.ts          # Outline 生成 API
│       ├── generate/route.ts         # Artifact 生成 API
│       ├── revise/route.ts           # 对话式修改 API
│       ├── validate/route.ts         # 验证 API
│       └── export/route.ts           # 导出 API（PPTX/copy）
│
├── src/
│   ├── core/
│   │   ├── deliverables/
│   │   │   ├── message.ts            # MessageArtifact schema + 工具函数
│   │   │   ├── document.ts           # DocumentArtifact schema + 工具函数
│   │   │   └── slides.ts             # SlidesArtifact schema + 工具函数
│   │   ├── outlines/
│   │   │   ├── types.ts              # ArtifactOutline 通用类型
│   │   │   ├── slidePlan.ts          # SlidePlan 类型和工具
│   │   │   └── outlineUtils.ts       # Outline 操作工具
│   │   ├── policies/
│   │   │   ├── types.ts              # PolicyRule 接口
│   │   │   ├── pipeline.ts           # 策略管线（选择→约束→验证→修复→报告）
│   │   │   ├── brand/
│   │   │   │   ├── colorPolicy.ts    # EY 颜色规则
│   │   │   │   ├── typographyPolicy.ts
│   │   │   │   ├── logoPolicy.ts
│   │   │   │   └── graphicsPolicy.ts
│   │   │   ├── inclusion/
│   │   │   │   ├── languagePolicy.ts # 包容性语言规则
│   │   │   │   └── imageryPolicy.ts  # 包容性图像规则
│   │   │   ├── accessibility/
│   │   │   │   ├── slideA11y.ts      # 幻灯片无障碍规则
│   │   │   │   └── contentA11y.ts    # 内容无障碍规则
│   │   │   ├── tone/
│   │   │   │   └── tonePolicy.ts     # 语气规则 + 禁用短语
│   │   │   └── artifact/
│   │   │       ├── messagePolicy.ts  # Message 特定规则
│   │   │       ├── documentPolicy.ts # Document 特定规则
│   │   │       └── slidesPolicy.ts   # Slides 特定规则
│   │   ├── templates/
│   │   │   ├── registry.ts           # 模板注册表
│   │   │   ├── types.ts              # TemplateProfile + LayoutFamilyProfile
│   │   │   └── layoutSelector.ts     # 布局选择逻辑
│   │   ├── validation/
│   │   │   ├── types.ts              # ValidationIssue + ValidationReport
│   │   │   ├── runner.ts             # 验证执行器
│   │   │   └── validators/           # 各域验证器
│   │   └── project/
│   │       ├── types.ts              # ArtifactProject + ArtifactRequest
│   │       └── store.ts              # Zustand 项目状态管理
│   │
│   ├── engines/
│   │   ├── message/
│   │   │   ├── generator.ts          # Message 生成引擎
│   │   │   └── renderer.ts           # Message 预览渲染数据
│   │   ├── document/
│   │   │   ├── generator.ts          # Document 生成引擎
│   │   │   └── renderer.ts           # Document 预览渲染数据
│   │   └── slides/
│   │       ├── generator.ts          # Slides 生成引擎
│   │       ├── layoutMapper.ts       # SlidePlan → layout 映射
│   │       └── renderer.ts           # Slides 预览渲染数据
│   │
│   ├── features/
│   │   ├── intake/
│   │   │   ├── IntakeView.tsx        # 输入阶段视图
│   │   │   ├── ArtifactFamilySelector.tsx
│   │   │   └── InputComposer.tsx     # 重构后的输入组件
│   │   ├── outline-editor/
│   │   │   ├── OutlineView.tsx       # Outline 阶段视图
│   │   │   ├── MessageOutline.tsx
│   │   │   ├── DocumentOutline.tsx
│   │   │   ├── SlidesOutline.tsx
│   │   │   └── SlideCard.tsx
│   │   ├── artifact-preview/
│   │   │   ├── PreviewView.tsx       # 预览阶段视图
│   │   │   ├── MessagePreview.tsx    # Outlook/Teams 样式预览
│   │   │   ├── DocumentPreview.tsx   # 文档样式预览
│   │   │   ├── SlidesPreview.tsx     # 幻灯片缩略图 + 详情
│   │   │   └── RevisionPanel.tsx     # 对话式修改面板
│   │   ├── validation/
│   │   │   ├── ValidationPanel.tsx   # 验证结果面板
│   │   │   └── MissingFieldPanel.tsx # 缺失字段解决面板
│   │   └── export/
│   │       ├── ExportBar.tsx         # 导出操作栏
│   │       └── CopyAction.tsx
│   │
│   ├── adapters/
│   │   ├── ai/
│   │   │   ├── types.ts              # AIProvider 接口
│   │   │   ├── mockProvider.ts       # Fixture-based mock
│   │   │   ├── promptBuilder.ts      # 策略感知 prompt 构建
│   │   │   └── schemaValidator.ts    # AI 输出 JSON schema 验证
│   │   ├── pptx/
│   │   │   ├── types.ts              # PPTXAdapter 接口
│   │   │   ├── pptxAdapter.ts        # PPTX 生成适配器
│   │   │   └── layoutMap.ts          # 布局映射数据
│   │   └── docx/
│   │       └── types.ts              # DOCX 适配器接口（V1 预留）
│   │
│   └── organization-profiles/
│       └── ey/
│           ├── profile.ts            # EY OrganizationProfile
│           ├── brandColors.ts        # EY 颜色 token
│           ├── typography.ts         # EY 字体配置
│           └── policies.ts           # EY 策略集引用
│
├── components/
│   └── ui/                           # 通用 UI 组件（Button, Card, Tag 等）
│
├── private-assets/
│   ├── templates/
│   │   └── ey/
│   │       └── slides/
│   │           ├── light/
│   │           │   ├── EY_Global_Light.potx
│   │           │   ├── template-profile.json
│   │           │   └── layout-map.json
│   │           └── dark/
│   │               ├── EY_Global_Dark.potx
│   │               ├── template-profile.json
│   │               └── layout-map.json
│   └── source-materials/
│       └── ey/
│
├── types/                            # 共享类型（逐步迁移到 src/core）
├── data/                             # Fixture 和示例数据
├── docs/                             # 项目文档
├── tests/                            # 测试文件
├── generated/                        # 生成的 PPTX/DOCX（gitignored）
└── tmp/                              # 临时工作文件（gitignored）
```

---

## 3. 核心数据流

```text
用户输入
  │
  ▼
[意图推断] ─→ ArtifactRequest（family, scenario, audience, language...）
  │
  ▼
[Outline 生成] ─→ ArtifactOutline（SlidePlan[] | DocumentSection[] | MessageSection[]）
  │
  ├─→ [用户可选编辑 / 对话式调整 / 跳过]
  │
  ▼
[Artifact 生成] ─→ MessageArtifact | DocumentArtifact | SlidesArtifact
  │                  + MissingField[]
  │                  + 策略约束注入
  │
  ▼
[验证管线] ─→ ValidationReport
  │             ├─ 事实缺失检查
  │             ├─ 品牌合规检查
  │             ├─ 包容性语言检查
  │             ├─ 无障碍检查
  │             ├─ 内容密度检查
  │             ├─ 模板完整性检查
  │             └─ 溢出检查
  │
  ├─→ [自动修复] ─→ 安全修复直接应用
  ├─→ [人工确认] ─→ 需要用户决策的 warnings
  │
  ▼
[预览 + 修改] ─→ 对话式 revision 循环
  │
  ▼
[导出] ─→ copy / PPTX / DOCX（blocking issues 未解决时阻止导出）
```

---

## 4. 关键类型系统

### 4.1 核心域类型

```typescript
export type ArtifactFamily = "message" | "document" | "slides";

export interface ArtifactRequest {
  id: string;
  family?: ArtifactFamily;
  scenario?: string;
  rawInput: string;
  uploadedAssets: UploadedAsset[];
  audience?: string;
  language?: string;
  tone?: string;
  organizationProfileId: string;
}

export interface ArtifactProject {
  id: string;
  request: ArtifactRequest;
  outline: ArtifactOutline | null;
  artifact: GeneratedArtifact | null;
  missingFields: MissingField[];
  validation: ValidationReport | null;
  revisionHistory: RevisionEvent[];
}
```

### 4.2 Artifact 特定 schema

- `MessageArtifact`：含 subject、preheader、sections、links、channelVariants（Outlook/Teams/Reminder/Follow-up）
- `DocumentArtifact`：含 title、executiveSummary、sections、tables、figures、actions
- `SlidesArtifact`：含 title、templateProfileId、theme（light/dark）、slides（GeneratedSlide[]）、exportPath

### 4.3 Outline schema

- 通用 `ArtifactOutline` 包含 family + nodes
- Slides 使用 `SlidePlan[]`：含 order、purpose、title、keyMessage、density、pacingRole、recommendedLayoutFamily、accessibilityRequirements
- Document 使用 `DocumentSection[]`：含 heading、summary、subsections
- Message 使用 `MessageSection[]`：含 sectionType（subject/opening/details/action/support/closing）、content

### 4.4 策略和验证

- `PolicyRule`：id、domain（brand/inclusion/accessibility/tone/artifact）、scope、severity（hard/warning/advisory）、validator、autofix、source
- `ValidationIssue`：id、domain、severity、artifactLocation、message、autoFixAvailable
- `ValidationReport`：status（ready/needs-confirmation/blocked）、issues、appliedFixes
- `MissingField`：id、label、severity（blocking/warning）、artifactLocation、value、suggestedQuestion

---

## 5. 策略引擎架构

```text
policies/
  pipeline.ts         # 入口：selectPolicies → addConstraints → runValidators → applyFixes → report
  brand/
    colorPolicy.ts    # EY Yellow 使用规则、色步规则、Spectrum/Advanced 规则
    typographyPolicy.ts  # 字体层级、多语言回退
    logoPolicy.ts     # Logo/tagline 正确性
    graphicsPolicy.ts # 主要图形使用规则
  inclusion/
    languagePolicy.ts # 包容性语言（全局 + 区域特定）
    imageryPolicy.ts  # 包容性图像描述
  accessibility/
    slideA11y.ts      # 幻灯片：唯一标题、阅读顺序、alt text、字体大小
    contentA11y.ts    # 内容：标题层级、链接描述、段落密度
  tone/
    tonePolicy.ts     # 禁用短语、语气检测
  artifact/
    messagePolicy.ts  # Message 特定：目的前置、行动链接、参与支持
    documentPolicy.ts # Document 特定：heading 层级、executive summary
    slidesPolicy.ts   # Slides 特定：每页一个关键信息、pacing、布局匹配
```

每个策略管线阶段：
1. **选择**：按 organization、artifact family、locale、scenario 过滤适用规则
2. **约束注入**：将规则转化为 AI 生成约束（prompt additions）
3. **确定性验证**：可程序化检查的规则（标题唯一性、颜色合规、溢出等）
4. **自动修复**：安全的修复自动应用
5. **报告**：需要人工判断的 warning/advisory 呈现给用户

---

## 6. 模板系统架构

```text
TemplateRegistry
  │
  ├─ getProfile(id) → TemplateProfile
  ├─ listByFamily(family) → TemplateProfile[]
  ├─ getLayoutMap(profileId) → LayoutFamilyProfile[]
  │
  └─ TemplateProfile
       ├─ id, organizationId, artifactFamily, name, version
       ├─ sourceAssetPath（指向 private-assets/）
       ├─ theme: "light" | "dark"
       ├─ supportedScenarios: string[]
       └─ layoutFamilies: LayoutFamilyProfile[]
            ├─ family: "cover" | "section-header" | "key-statement" | ...
            ├─ sourceLayoutId（.potx 中的实际布局名）
            ├─ maxBlocks, density, background
            ├─ supportsImages, requiresUniqueTitle
            └─ accessibility constraints
```

PPTX 生成流程：
1. 从 `private-assets/` 复制 `.potx` 到 `tmp/`
2. 检查包内容（masters、layouts、placeholders）
3. 基于 `layout-map.json` 选择映射布局
4. 填充 native placeholders
5. 保留 master graphics、footer、logo、theme
6. 添加 notes 和 alt text
7. 保存为 `.pptx` 到 `generated/`
8. 运行渲染验证
9. 返回文件路径

---

## 7. UI 架构

### 7.1 渐进式工作区阶段

| 阶段 | 视图 | 用户操作 |
|---|---|---|
| **Intake** | 大型 composer + artifact family 选择器 + 示例引导 | 输入内容、选择/让系统推断类型 |
| **Outline**（可跳过） | 结构化 outline 编辑器（按 family 差异化） | 编辑、对话调整、跳过直接生成 |
| **Preview** | Artifact-specific 预览 + revision 面板 + validation 面板 | 查看、修改、解决缺失字段 |
| **Export** | 导出操作栏 | 复制/下载 PPTX/下载 DOCX |

### 7.2 Artifact-specific 预览

- **Message**：模拟 Outlook/Teams 阅读体验（邮件卡片样式）
- **Document**：文档页面预览（heading 层级、section 结构）
- **Slides**：缩略图列表 + 幻灯片详情视图 + speaker notes

### 7.3 设计 token

- 主强调色：EY Yellow `#FFE600`（用于高亮，不用于装饰）
- 中性面：`#F6F6FA`（offWhite）、`#FFFFFF`（white）、`#2E2E38`（offBlack）
- 文本：`#1A1A24`（confidentBlack）、`#747480`（gray01）
- 选中态/焦点：EY Yellow 边框 + 非色彩指示器
- 字体：Noto Sans（初始），后续切换 EY Interstate
- 按钮主色：深色中性色 + Yellow 强调，不使用 indigo

---

## 8. 状态管理

使用 Zustand 管理 `ArtifactProject` 状态：

```typescript
interface ProjectStore {
  project: ArtifactProject | null;
  stage: "intake" | "outline" | "preview" | "export";

  // Intake
  setRequest: (request: Partial<ArtifactRequest>) => void;

  // Outline
  setOutline: (outline: ArtifactOutline) => void;
  updateOutlineNode: (id: string, patch: Partial<OutlineNode>) => void;
  reorderOutline: (fromIndex: number, toIndex: number) => void;

  // Artifact
  setArtifact: (artifact: GeneratedArtifact) => void;
  updateArtifactSection: (path: string, patch: unknown) => void;

  // Validation
  setValidation: (report: ValidationReport) => void;
  resolveMissingField: (id: string, value: string) => void;

  // Revision
  addRevision: (event: RevisionEvent) => void;

  // Stage
  setStage: (stage: Stage) => void;
}
```

---

## 9. 安全边界

- AI 调用仅在服务端 API routes 中执行
- `.potx` 源文件不暴露给浏览器
- 生成文件存储在 `generated/`，不进入 `public/`
- 用户内容和生成内容视为潜在机密
- 不向未批准的 AI 服务发送内部模板
- 不在客户端代码中放置 AI 凭据

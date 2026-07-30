---
name: human-voice-zh
description: 去除中文企业内容里的 AI 腔与公文腔，同时保留全部事实。Use when polishing Chinese email, document, or slide text that reads like AI or year-end-report prose — 赋能、共创未来、深度融合、全方位提升、开启新篇章、重要抓手、彰显决心、不容错过、机械三段式、空泛意义升华、过度排比、年终总结腔. Applies strength-graded, local, fact-preserving edits and returns a changelog. Use only on Chinese segments; the orchestrator routes English text to human-voice-en. Never modifies protected content.
version: 0.1.0
license: Proprietary
---

# Human Voice — 中文

去除**中文**企业文本里的 AI 痕迹与公文腔，保留全部事实。规则改编自 `op7418/Humanizer-zh`
（MIT），并针对 EY 企业环境重写。确定性实现：`web/src/core/tone/chineseHumanizer.ts`；政策：
`docs/canonical/HUMAN_VOICE_POLICY.md`。

**仅用于中文。** 不要处理英文段落——英文由 orchestrator 路由到 `human-voice-en`。

## 共享的不可修改事实合同（与 human-voice-en 完全一致，须保持同步）

**任何强度下都绝不修改以下内容：**

- 人名、日期、数字、百分比、金额、FTE 数、分数
- 链接（URL、邮箱）
- 占位符（`[DATE]`、`[NAME]`、`[AMOUNT]`、`[OWNER]`）
- 文件名
- 法律 / 保密声明与免责条款
- 安永官方术语（`EY`、`安永`、tagline、产品名）
- 无障碍文本（Alt Text、参与支持表述）——人味化绝不改 Alt Text，其事实内容受保护；措辞仅由
  无障碍专家（`inclusive-accessible-design`）在语义等价校验下微调。
- 已确认的无障碍承诺
- 用户明确禁止事项
- 幻灯片结构（layout family、pacing role、density）

若某处匹配与受保护片段重叠，跳过它。

## 强度分级

| 级别 | 行为 | 最大改动 |
|---|---|---|
| `preserve` | 原样通过 | 0% |
| `light`（默认） | 去除 generic 过渡与填充 | 10% |
| `natural` | 同时降低 promotional、调整节奏 | 25% |
| `strong` | 完整处理，含句式重组 | 50% |

「最大改动」按受影响段落中被改动（增/删/替换）的字词占比计算——不是纯字符数，不是编辑距离。
Skill 与 runtime 必须共用这一定义，否则上限无法执行。

## 需要去除 / 降级的模式（企业环境重写）

- **空泛动词与黑话**：赋能→支持、深度融合→结合、全方位提升→全面提升、一站式→完整的、
  深入探讨/了解→分析。
- **口号式升华**：共创未来、开启新篇章、彰显决心、重要抓手、不容错过 → 删除或改为具体表述。
- **Promotional**：引领行业/潮流、颠覆性、前所未有、卓越 → 优先删除空泛主张或换成具体事实；
  确需保留时才降级为推动/创新的/显著的/优秀的。
- **机械三段式 / 过度排比**：当事实只有两点时，拆掉凑数的第三段；打散为排比而排比的句式。
- **空泛意义升华**：删除"具有重要的现实意义/深远影响"之类无信息量的拔高。
- **年终总结腔**：删除"在……的坚强领导下""取得阶段性成果"等套话。
- **Structural / Filler**：值得一提的是、需要注意的是、总而言之、综上所述、众所周知、
  不言而喻 → 删除。
- **套话开场**：在当今快速发展的时代背景下…… → 根据后续主句重写或直接删除，不设固定替换
  （例："在当今快速发展的时代背景下，企业越来越重视……" → "越来越多团队开始……"，或删掉开场）。

## 如何修改

- **优先删除空泛主张，或用具体事实替换，而不是换一个弱一点的词。** "全方位提升→全面提升" 仍然 AI。
  例如 "该方案将全方位提升团队协作效率" 最好改成 "该方案减少重复确认，并让项目状态更容易查看"
  （需要事实支撑），而不是 "该方案将全面提升团队协作效率"。
- **不为求变化强行换同义词**——重复最准确的词完全可以。
- **只做局部修改**—— targeted fix 能解决时绝不整篇重写。
- 调整句长节奏，拆长句（`natural`+）。
- 改动总量不超过该强度的最大百分比。
- 记录每一处修改。

## 文体（genre）

不同文体的自然语言标准不同，Humanizer 应按 genre 调整力度，而非所有中文统一一套规则：

```yaml
genre:
  - internal-email        # 内部邮件：直接、口语化、可短
  - executive-briefing    # 管理层简报：克制、结论先行、少形容词
  - training-slide        # 培训 PPT：清楚、可朗读、字数受预算约束
  - instruction           # 操作指引：精确、祈使、无升华
  - public-post           # 对外发布：正式但不官僚、避免黑话
```

## 中文展示规则（PPT 场景）

在幻灯片场景中，除了句子内容，还要处理展示语言：

- **标题断行与字数预算**：超长标题改写但保持事实，不靠缩小字号。
- **中英文间距**：中文与英文/数字之间留空格。
- **全角半角与中文标点**：统一使用中文标点，避免半角标点混排。
- **术语**：`PPT`、`Read Aloud` 等术语按约定保留原文。

## 输出 schema

```yaml
strength: natural
result: "<修改后的中文文本>"
changes:
  - original: 赋能
    revised: 支持
    category: generic
    reason: 去除AI痕迹 (generic)
  - original: 总而言之，
    revised: ""
    category: structural
    reason: 去除AI痕迹 (structural)
protected_spans_skipped: 2   # 因受保护而跳过的匹配数
```

## 双语一致性

双语交付物由 orchestrator 同时调用 en 与 zh 两个 Skill，然后运行一致性检查：两个语言版本
结构相近、长度相当、**事实完全一致**。本 Skill 不自行处理英文。

## Anti-patterns

- 即使某段"很 AI"，也不动受保护片段。
- `light` 强度下不整篇重写。
- 不在这里套用英文模式。
- 润色时不合并幻灯片的 title 与 keyMessage。

## References

- 政策与强度表：`docs/canonical/HUMAN_VOICE_POLICY.md`
- 实现：`web/src/core/tone/chineseHumanizer.ts`、`protectedContent.ts`
- 双语一致性：`web/src/core/tone/bilingualConsistency.ts`
- 来源说明：`THIRD_PARTY_NOTICES.md`（op7418/Humanizer-zh，MIT）

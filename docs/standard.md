[中文](standard.md) · [English](standard.en.md)

<!--
    Reaction Markdown
    docs/standard.md    2026-11-27

     ______     __  __     ______     ______     __     __
    /\  ___\   /\ \_\ \   /\  ___\   /\___  \   /\ \  _ \ \
    \ \___  \  \ \  __ \  \ \  __\   \/_/  /__  \ \ \/ ".\ \
     \/\_____\  \ \_\ \_\  \ \_____\   /\_____\  \ \__/".~\_\
      \/_____/   \/_/\/_/   \/_____/   \/_____/   \/_/   \/_/.com

    @link    : https://github.com/shezw/reaction-markdown
    @author  : shezw
    @email   : hello@shezw.com
-->

# rmd 核心规范 · 0.1.0 草案

## 文件与普通 Markdown

rmd 沿用 `.md`。每个启用的文件在顶部放一条单行、自闭合的 `<rmd-file … />` 声明。已有 UTF-8 BOM 或 YAML front matter 时保留在原位，声明紧跟其后。元数据标签各占一行，其后留一个空行，让普通 Markdown 解析器继续识别标题、列表和段落。

```md
<rmd-file ver="0.1.0" rmdid="RMD-20261127-1238-1A2B3C4D" begin_time="2026-11-27 12:38:00 UTC+8" up_time="2026-11-27 12:47:00 UTC+8" log_level="CONCISE" />

# 验收条件

现场应<rmd rmdid="RMD-20261127-1238-3A2B3C4D" type="focus" status="new" comment="每轮验收均适用">保留离线阅读能力</rmd>。
```

正文使用成对的 `<rmd>…</rmd>` 包住原有行内文本。保留链接、强调等 Markdown 结构的完整边界。跨段落或列表项的意见可以在相关段落分别标注。代码围栏、行内代码、转义文本和 HTML 注释中的示例按原文处理。支持增强的阅读器从 Markdown 源文解析元数据、保留子内容；普通阅读器按其 HTML 策略显示，允许原始 HTML 时可直接阅读正文，转义 HTML 的阅读器可能显示标签字面量。

## 标签与索引

`rmd` 是基础标注，其余内置功能标签以 `rmd-` 开头。所有标签元素（含文件和样式）都有唯一 `rmdid`。同一开闭标签对共用起始标签上的 ID。所有包住正文的成对标签均按 ID 支持对话。自闭合元数据不占正文选区。

`RMD-YMD-HM-{RANDOM_8}` 在本版写作 `RMD-YYYYMMDD-HHmm-XXXXXXXX`，日期和时间连续补零，后缀为八位大写字母或数字。生成后检查文档内唯一性。编辑、改状态和移动同一标注时沿用原 ID；复制为新标注时生成新 ID。按文件和 ID 一起查找对话。

属性使用双引号。文本属性中的 `&`、`"`、`<`、`>` 以 HTML 实体编码；渲染器按文本处理注释。保留未识别的扩展属性。写入时使用所声明的版本；不认识该版本的编辑器保留源码。

| 标签 | 属性与语义 |
| --- | --- |
| `rmd-file` | `ver` 为规范版本。`begin_time` 为首次启用时间并保留，`up_time` 为最近一次 rmd 文档更新。`log_level` 是所选日志级别，首次启用可选 `NONE`。草案兼容读取 `LOG_LEVEL`，写入小写；同一声明只允许一处。 |
| `rmd` | `status`、`type` 与 `rmdid` 必填。`color` 为内置色键或 RGBA。`comment` 可选，用于长期随文保留的短注。笔型、笔迹和颜色见[样式规范](styles.md)。 |
| `rmd-style` | 可选的自闭合文件样式声明，置于文件声明后，含自己的 ID、纸张和字体属性。 |

`focus` 是需要模型持续关注或遵守的关键内容或准则。`select` 是常规选区，可用下划线或背景呈现。`pending` 标出暂时没有具体意见的内容。

| status | 在一次协作中的含义 |
| --- | --- |
| `new` | 新建标注或发起意见 |
| `notice` | 已作答或告知进展，事项仍开放 |
| `choose` | 请求用户从给出的方案中选择 |
| `modified` | 已改动内容，可继续讨论和验收 |
| `completed` | 本轮意见处理完毕，标注可保留 |
| `removed` | 已从文档移除标记，在交互文件中记录原 ID。仅移除标注时保留所包的 Markdown 内容 |

这些状态描述事件及当前标注，不要求每次依次经过全部状态。

## 对话文件

`{file}` 表示含扩展名的文件名，路径相对该 Markdown 所在目录。例如 `notes/plan.md` 的交互文件是 `notes/.rmd/session_plan.md.jsonl`。每次以 UTF-8 追加一个无缩进 JSON 对象，用换行结束记录；内容中的换行按 JSON 字符串转义。读取文件最后一条是该文件最新的交互，按 ID 过滤后的最后一条是该标注的最新交互。排序依据是追加顺序。

| 字段 | 类型 | 含义 |
| --- | --- | --- |
| `project` | string，可省略 | 项目标识 |
| `file` | string | 对应 Markdown 的完整文件名 |
| `llm`、`auth` | string | 使用的模型标识及记录的署名。人类直接录入时模型值可为空字符串 |
| `datetime` | string | 写入格式如 `2026-11-27 12:38:00 UTC+8`。读取时也接受需求示例中的分钟精度 |
| `rmdid` | string | 跨记录关联的原标注 ID |
| `status`、`from` | string | 本条交互状态和发言人或 Agent 的显示名 |
| `content` | string | 具体意见、回复、修改、提议或阶段结论 |
| `selections` | object[]，条件必填 | 仅 `choose` 携带非空数组，每项都有文字 `content`、布尔值 `recommended` 和理由 `reason` |

选项的推荐标志仅表达建议。用户选择后以同一 ID 追加回复。源文同步当前状态和必要的正文改动，详细讨论只进入交互文件。`NONE` 也能就标注对话。

[逐条查看示例](../api/0.1.0/examples/.rmd/session_plan.md.jsonl) · [交互 Schema](../api/0.1.0/session.schema.json) · [标签属性 Schema](../api/0.1.0/tag.schema.json)

Schema 的标签输入是解码后的 `{"tag":"rmd","attributes":{…}}`，属性值保留字符串类型。标签源文位置、ID 唯一性及 Markdown 结构需由文档处理器校验。每个版本在 `api/` 单独维护。[日志规范](logging.md)

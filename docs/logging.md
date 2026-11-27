[中文](logging.md) · [English](logging.en.md)

<!--
    Reaction Markdown
    docs/logging.md    2026-11-27

     ______     __  __     ______     ______     __     __
    /\  ___\   /\ \_\ \   /\  ___\   /\___  \   /\ \  _ \ \
    \ \___  \  \ \  __ \  \ \  __\   \/_/  /__  \ \ \/ ".\ \
     \/\_____\  \ \_\ \_\  \ \_____\   /\_____\  \ \__/".~\_\
      \/_____/   \/_/\/_/   \/_____/   \/_____/   \/_/   \/_/.com

    @link    : https://github.com/shezw/reaction-markdown
    @author  : shezw
    @email   : hello@shezw.com
-->

# 文档日志

在编辑器或插件中为当前文档选择日志级别，保存后 Agent 从声明行的 `log_level` 读取设置。日志记录需求、改动和必要背景，供检索、回顾和补充思路。需要精确到行的历史时查阅版本控制。

## 八个级别

| 写入值 | 级别 | 内容要求 |
| --- | --- | --- |
| `NONE` | 无 | 关闭记录。首次使用时不创建日志，切回此级别后停止追加，已有历史保留。交互记录独立工作。 |
| `KEY_POINTS` | 仅要点 | 只记重要要求与变更，用一句或几句短句概括核心要点。 |
| `CONCISE` | 简洁 | 用客观、易读的短句记录重要要求与变更。次要内容和批量细节用概括或计数归并。 |
| `EXPEDIENT` | 详略得当 | 在简洁级别上，根据用户关切、上下文重要性、修改范围和影响面分配篇幅。 |
| `DETAILED` | 详细 | 记录需求、相关背景、执行方法与细节、结果确认及评估，供后来者核对。 |
| `EXTENDED` | 延展 | 先完成详细记录，再补至少三条相关、同层次、立场或策略相互独立的材料。每条给足可核查的摘要或链接，保持客观。 |
| `THOUGHTFUL` | 思考 | 在详细记录后，聚焦当前问题的成因、解法、公开可说明的取舍、阶段性闭环与长期经验。 |
| `EXTENDED_AND_THOUGHTFUL` | 延展+思考 | 先按延展级别整理同层次材料，再根据当前问题总结取舍、阶段结论和经验。 |

## 一行一条

与 `notes/plan.md` 配对的日志是 `notes/.rmd/plan.md.log`。各级别共用一种 JSONL 格式。每次在末尾追加一条无缩进 UTF-8 JSON 对象，以换行结束。嵌入文字的换行由 JSON 转义。

| 字段 | 类型 | 写入内容 |
| --- | --- | --- |
| `project` | string，可省略 | 项目名 |
| `file`、`llm`、`auth`、`datetime` | string | 完整文件名、模型标识、署名和带时区的时间，遵循[核心规范](standard.md) |
| `content` | object | 必填字符串 `request`、`todo`、`result`，可选字符串 `background`、`validation`，分别记录需求、执行事项、结果、背景、验证 |
| `refs` | object[] | 每条包含 `title`、`content`，可选 `link`、`auth`，均为字符串。无引用时写 `[]` |
| `thought` | string，可省略 | 两个思考级别写可对外复核的决策摘要，包括取舍依据、结论和经验 |

```json
{"file":"plan.md","llm":"editor-model","auth":"editor","datetime":"2026-11-27 12:47:00 UTC+8","content":{"request":"明确离线验收条件","todo":"修改验收条款","result":"首轮验收要求本地可读"},"refs":[]}
```

延展要求三个独立视角。同一来源换三种说法不满足要求。如果资料不足，保留真实材料，补齐后再写该级别的记录。合并级别先整理 `refs` 再写 `thought`；JSON 对象属性顺序不影响解析。

[日志 Schema](../api/0.1.0/log.schema.json) · [分级规则](../api/0.1.0/log-levels.json) · [配对日志示例](../api/0.1.0/examples/.rmd/plan.md.log)

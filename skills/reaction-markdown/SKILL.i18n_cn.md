---
name: reaction-markdown
description: 在协作审阅或编辑带 rmd 标注的 Markdown 时，处理原文标注、用户选择、按索引保存的对话及分级文档日志。
---

<!--
    Reaction Markdown
    skills/reaction-markdown/SKILL.i18n_cn.md    2026-11-27

     ______     __  __     ______     ______     __     __
    /\  ___\   /\ \_\ \   /\  ___\   /\___  \   /\ \  _ \ \
    \ \___  \  \ \  __ \  \ \  __\   \/_/  /__  \ \ \/ ".\ \
     \/\_____\  \ \_\ \_\  \ \_____\   /\_____\  \ \__/".~\_\
      \/_____/   \/_/\/_/   \/_____/   \/_____/   \/_/   \/_/.com

    @link    : https://github.com/shezw/reaction-markdown
    @author  : shezw
    @email   : hello@shezw.com
-->

# Reaction Markdown 中文技能

用户明确指定中文版技能时使用本文件。默认入口为[英文技能](SKILL.md)。

1. 在 BOM 或 front matter 之后读取单行 `rmd-file` 声明。核对 `ver` 与随附的 [0.1.0 API](../../api/0.1.0)。任务需要使用 rmd 时再激活普通 Markdown。新建的标注、文件声明和样式声明各有唯一 ID，已有标注沿用原 ID。
2. 将 `focus` 标注作为持续有效的重点或准则。普通选区用 `select`，暂无具体意见的标记用 `pending`。定位这次要求对应的原文和 ID，保留 Markdown 结构、代码示例及其他属性。
3. 依追加顺序读该 ID 的对话，将详细交流放入交互文件。需长期驻留的短注使用行内 `comment`。`choose` 的每个选项都含 `content`、`recommended` 和 `reason`，等参与者选择后再落实。尚未闭环的回复用 `notice`，已改动用 `modified`，结束用 `completed`。
4. 修改文档时同步标注状态和 `up_time`。移除标注时保留其原文，以原 ID 追加 `removed`。辅助命令只负责追加记录。核对保存后的原文和该 ID 的末条记录；编辑中断时也按此核对，重试前先查原记录是否已经写入。
5. 单独读取当前 `log_level`，按[分级规则](../../api/0.1.0/log-levels.json)组织内容。`NONE` 跳过日志。有日志时写入真实结果与验证。思考级别给出可复核的决策理由。延展级别至少给出三条策略或立场独立的同级材料，并提供足够的审查上下文。

## Agent 调用

命令路径相对此技能目录。源码检出后先在仓库根目录运行 `npm ci`。打包产物已包含命令依赖。运行环境使用 Node.js 20 或更新版本。

```sh
node scripts/rmd.cjs id
node scripts/rmd.cjs thread /path/to/plan.md RMD-20261127-1238-3A2B3C4D
node scripts/rmd.cjs session /path/to/plan.md < session-record.json
node scripts/rmd.cjs log /path/to/plan.md < log-record.json
```

写入命令从标准输入读取一个 JSON 对象。`file` 是含 `.md` 后缀的文件名。每次成功追加在文档旁的交互或日志文件中写入一行。`thread` 输出该 ID 的记录数组，新对话返回空数组。非零退出表示调用无效或读写失败，重试前先查错误。

[交互字段](../../api/0.1.0/session.schema.json) · [日志字段](../../api/0.1.0/log.schema.json) · [文档和配对记录](../../api/0.1.0/examples)

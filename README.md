[中文](README.md) · [English](README.en.md)

<!--
    Reaction Markdown
    README.md    2026-11-27

     ______     __  __     ______     ______     __     __
    /\  ___\   /\ \_\ \   /\  ___\   /\___  \   /\ \  _ \ \
    \ \___  \  \ \  __ \  \ \  __\   \/_/  /__  \ \ \/ ".\ \
     \/\_____\  \ \_\ \_\  \ \_____\   /\_____\  \ \__/".~\_\
      \/_____/   \/_/\/_/   \/_____/   \/_____/   \/_/   \/_/.com

    @link    : https://github.com/shezw/reaction-markdown
    @author  : shezw
    @email   : hello@shezw.com
-->

# Reaction Markdown

Reaction Markdown（rmd）让读者在 Markdown 原文上选中一句话、提修改意见，并让人或 Agent 围绕同一处内容回复、修改和确认。纸张、字体和笔迹扩展用于手札和笔记。

例如，选中交付计划中的一条验收条件，向维护者提问。正文保留条件和索引，后续的备选方案与回复跟随这个索引保存。

```md
首轮交付应<rmd rmdid="RMD-20261127-1238-3A2B3C4D" type="select" status="new">保留离线阅读能力</rmd>。
```

[查看完整示例](api/0.1.0/examples/plan.md) · [跟读这段对话](api/0.1.0/examples/.rmd/session_plan.md.jsonl) · [查看本次变更日志](api/0.1.0/examples/.rmd/plan.md.log)

## 试读一个标注

在仓库根目录使用 Node.js 20 或更新版本。

```sh
npm ci
npm run --silent rmd -- thread api/0.1.0/examples/plan.md RMD-20261127-1238-3A2B3C4D
```

输出按追加顺序包含四条交互，依次是提出要求、给出选项、确认选择和完成验收。替换为自己的文件和 ID 就能读取对应对话。

## 仓库入口

| 位置 | 内容 |
| --- | --- |
| [docs](docs/standard.md) | 核心设计、[纸张与笔迹](docs/styles.md)、[日志级别](docs/logging.md) |
| [api/0.1.0](api/0.1.0) | 首版规范草案、JSON Schema、颜色表和可执行示例 |
| [skills](skills/reaction-markdown/SKILL.md) | Agent 默认读取英文技能。指定中文版时读取[中文翻译](skills/reaction-markdown/SKILL.i18n_cn.md) |
| [plugins](docs/plugins.md) | Obsidian、VS Code、Codex、Antigravity 的初版接入和使用方式 |
| [apps](apps) | 独立应用预留目录，具体应用待定 |

在 Obsidian 或 VS Code 中选中一段正文，运行 **Mark selection** 即可生成带 ID 的标注，在其 `comment` 属性里留下短注。编辑器还提供日志级别选择和对话读取接口。Agent 可追加交互与日志。交互面板和手札渲染 UI 待设计确认。[BSD 3-Clause 许可证](LICENSE)

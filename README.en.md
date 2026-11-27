[中文](README.md) · [English](README.en.md)

<!--
    Reaction Markdown
    README.en.md    2026-11-27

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

Reaction Markdown (rmd) lets readers select a passage and discuss, revise and accept it in place with another person or an agent. Paper, font and pen settings also support handwritten-style notes.

For example, a reviewer can question an acceptance criterion. The document keeps the criterion and its stable ID. Options and replies are stored under that ID.

```md
The first delivery must <rmd rmdid="RMD-20261127-1238-3A2B3C4D" type="select" status="new">remain readable offline</rmd>.
```

[Open the complete example](api/0.1.0/examples/plan.md) · [Follow the conversation](api/0.1.0/examples/.rmd/session_plan.md.jsonl) · [Read the change log](api/0.1.0/examples/.rmd/plan.md.log)

## Read an annotation thread

From the repository root, using Node.js 20 or newer, run

```sh
npm ci
npm run --silent rmd -- thread api/0.1.0/examples/plan.md RMD-20261127-1238-3A2B3C4D
```

The four records are returned in append order, from the initial request through options, the reviewer’s choice and acceptance. Substitute your own document and ID to read another thread.

## Repository guide

| Location | Contents |
| --- | --- |
| [docs](docs/standard.en.md) | Core design, [paper and ink](docs/styles.en.md), and [logging levels](docs/logging.en.md) |
| [api/0.1.0](api/0.1.0) | Initial draft specification, JSON Schemas, color catalog and executable examples |
| [skills](skills/reaction-markdown/SKILL.md) | Agents load the English skill by default. The [Chinese translation](skills/reaction-markdown/SKILL.i18n_cn.md) is available on explicit request |
| [plugins](docs/plugins.en.md) | Initial adapters for Obsidian, VS Code, Codex and Antigravity |
| [apps](apps) | Reserved for standalone apps, pending product selection |

In Obsidian or VS Code, select a passage and run **Mark selection** to create an annotation with an ID. Put a short durable note in its `comment` attribute. Both editors also support log-level selection and thread lookup. Agents can append conversations and logs. The interactive panels and notebook rendering UI await design confirmation. [BSD 3-Clause license](LICENSE)

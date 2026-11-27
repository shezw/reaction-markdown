[中文](logging.md) · [English](logging.en.md)

<!--
    Reaction Markdown
    docs/logging.en.md    2026-11-27

     ______     __  __     ______     ______     __     __
    /\  ___\   /\ \_\ \   /\  ___\   /\___  \   /\ \  _ \ \
    \ \___  \  \ \  __ \  \ \  __\   \/_/  /__  \ \ \/ ".\ \
     \/\_____\  \ \_\ \_\  \ \_____\   /\_____\  \ \__/".~\_\
      \/_____/   \/_/\/_/   \/_____/   \/_____/   \/_/   \/_/.com

    @link    : https://github.com/shezw/reaction-markdown
    @author  : shezw
    @email   : hello@shezw.com
-->

# Document logs

Select a logging level for the current document in the editor or plugin and save it. The agent reads `log_level` from the declaration. Logs capture requests, changes and relevant context for search and review. Consult version control for precise line-level history.

## The eight levels

| Serialized level | Recording rule |
| --- | --- |
| `NONE` | Logging is off. Do not create a log on first use. Switching back stops appends and preserves existing history. Conversations remain available. |
| `KEY_POINTS` | Keep only important requests and changes. Express each main point briefly. |
| `CONCISE` | Describe important requests and changes in short, factual sentences. Group minor or repetitive changes by summary or count. |
| `EXPEDIENT` | Start with CONCISE. Allocate space according to the user’s concerns, contextual importance, scope and impact. |
| `DETAILED` | Document the request, relevant background, execution method and details, outcome, verification and assessment. |
| `EXTENDED` | Start with DETAILED. Add at least three related, peer-level sources with independent positions or strategies. Supply enough context or links to inspect each source. Present them without evaluation. |
| `THOUGHTFUL` | Start with DETAILED and stay on the current issue. Summarize its cause, solution, decision criteria and trade-offs, closure and lessons for future work. |
| `EXTENDED_AND_THOUGHTFUL` | Complete the EXTENDED references first, then summarize trade-offs, closure and lessons for the present issue. |

## One record per line

The log paired with `notes/plan.md` is `notes/.rmd/plan.md.log`. Every level uses the same JSONL format. Append one compact UTF-8 JSON object and a newline per entry. Escape embedded newlines as JSON string data.

| Field | Type | Contents |
| --- | --- | --- |
| `project` | optional string | Project name |
| `file`, `llm`, `auth`, `datetime` | strings | Complete filename, model ID, credited author and timestamp with offset, as in the [core specification](standard.en.md) |
| `content` | object | Required strings `request`, `todo`, `result` describe the request, action and outcome. Optional strings `background` and `validation` record context and checks |
| `refs` | object array | Each entry has string `title` and `content`, plus optional string `link` and `auth`. Use `[]` when there are no references |
| `thought` | optional string | For either thoughtful level, include a reviewable decision summary with trade-offs, conclusions and lessons |

```json
{"file":"plan.md","llm":"editor-model","auth":"editor","datetime":"2026-11-27 12:47:00 UTC+8","content":{"request":"Define offline acceptance","todo":"Revise the criterion","result":"The first delivery requires local readability"},"refs":[]}
```

Extension requires three independent perspectives. Three paraphrases of one source do not qualify. If material is missing, collect the remaining evidence before recording at that level. For the combined level, prepare `refs` before writing `thought`. JSON object member order has no semantic significance.

[Log schema](../api/0.1.0/log.schema.json) · [Level rules](../api/0.1.0/log-levels.json) · [Paired log example](../api/0.1.0/examples/.rmd/plan.md.log)

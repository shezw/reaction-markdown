---
name: reaction-markdown
description: Work with Reaction Markdown (rmd) annotations, choices, per-anchor conversations and level-controlled logs when reviewing or collaboratively editing a marked-up Markdown document.
---

<!--
    Reaction Markdown
    skills/reaction-markdown/SKILL.md    2026-11-27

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

Use this English skill by default. Load [the Chinese translation](SKILL.i18n_cn.md) when the user explicitly requests the Chinese skill.

1. Read the document’s single-line `rmd-file` declaration after any BOM/front matter. Match its `ver` to the bundled [0.1.0 API](../../api/0.1.0). Activate plain Markdown only when the task calls for rmd. Give every new element a distinct ID, including file and style declarations. Keep existing IDs stable.
2. Read visible `focus` annotations as persistent context. Use `select` for a normal selection and `pending` for a passage marked without an opinion. Work on the requested passage and ID. Preserve the surrounding Markdown syntax, literal code examples and unrelated attributes.
3. Read that ID’s thread in append order. Keep the detailed exchange in the sidecar. Use the inline `comment` attribute for a short, durable note only. For `choose`, append options with `content`, `recommended` and `reason`. Wait for the participant’s choice before applying it. Reply with `notice` while work is open, `modified` after a change and `completed` on closure.
4. When changing the document, synchronize the inline status and `up_time`. For removal, unwrap the original passage and append `removed` with the original ID. The helper appends the record only. Verify the saved source and the latest record for the ID, including after an interrupted edit. Before retrying an append, check whether the original record was already written.
5. Read the current `log_level` independently of conversation status. Follow the [level rules](../../api/0.1.0/log-levels.json). At `NONE` skip the log. When logging, include real outcomes and verification. For thoughtful levels, give a concise, reviewable rationale. For extended levels, supply at least three independent peer-level references with enough context to inspect them.

## Agent calls

Resolve the helper relative to this skill’s directory. In a source checkout install dependencies at the repository root with `npm ci`. The packaged helper has its dependencies bundled. Use Node.js 20 or newer.

```sh
node scripts/rmd.cjs id
node scripts/rmd.cjs thread /path/to/plan.md RMD-20261127-1238-3A2B3C4D
node scripts/rmd.cjs session /path/to/plan.md < session-record.json
node scripts/rmd.cjs log /path/to/plan.md < log-record.json
```

The write commands accept one JSON object on stdin. `file` is the complete basename, including `.md`. Each successful append writes one compact line to the sidecar next to the document. `thread` returns the matching records as a JSON array. An empty array is a new conversation. A nonzero exit signals an invalid call or failed read/write. Inspect the error before retrying.

[Session fields](../../api/0.1.0/session.schema.json) · [Log fields](../../api/0.1.0/log.schema.json) · [Document and paired records](../../api/0.1.0/examples)

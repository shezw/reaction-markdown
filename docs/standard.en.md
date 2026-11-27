[中文](standard.md) · [English](standard.en.md)

<!--
    Reaction Markdown
    docs/standard.en.md    2026-11-27

     ______     __  __     ______     ______     __     __
    /\  ___\   /\ \_\ \   /\  ___\   /\___  \   /\ \  _ \ \
    \ \___  \  \ \  __ \  \ \  __\   \/_/  /__  \ \ \/ ".\ \
     \/\_____\  \ \_\ \_\  \ \_____\   /\_____\  \ \__/".~\_\
      \/_____/   \/_/\/_/   \/_____/   \/_____/   \/_/   \/_/.com

    @link    : https://github.com/shezw/reaction-markdown
    @author  : shezw
    @email   : hello@shezw.com
-->

# rmd core specification · 0.1.0 draft

## Files and Markdown compatibility

An rmd document uses the `.md` extension. Activate it with a single, self-closing `<rmd-file … />` declaration at the top. Preserve an existing UTF-8 BOM or YAML front matter and put the declaration immediately after it. Give each metadata tag its own line followed by a blank line so ordinary Markdown parsers resume parsing headings, lists and paragraphs.

```md
<rmd-file ver="0.1.0" rmdid="RMD-20261127-1238-1A2B3C4D" begin_time="2026-11-27 12:38:00 UTC+8" up_time="2026-11-27 12:47:00 UTC+8" log_level="CONCISE" />

# Acceptance criteria

The field copy must <rmd rmdid="RMD-20261127-1238-3A2B3C4D" type="focus" status="new" comment="Applies to every delivery">remain readable offline</rmd>.
```

Wrap existing inline content in paired `<rmd>…</rmd>` tags. Preserve the boundaries of links, emphasis and other Markdown constructs. Use separate anchors in the relevant passages for a comment spanning paragraphs or list items. Fenced code, code spans, escaped literals and HTML comments remain literal examples. Enhanced readers parse metadata from the Markdown source and retain the children. Plain readers follow their HTML policy. Readers that allow raw HTML show the body, while readers that escape HTML may show the tag text.

## Tags and IDs

The base annotation is `rmd`. Other built-in functional tags use the `rmd-` prefix. Every element, including the file and style declarations, has a unique `rmdid`. A paired element carries one ID on its opening tag. Every paired element enclosing content supports a conversation by ID. Self-closing metadata has no text selection.

The draft spells `RMD-YMD-HM-{RANDOM_8}` as `RMD-YYYYMMDD-HHmm-XXXXXXXX`. Zero-pad the date and time and use eight uppercase letters or digits in the suffix. Check uniqueness in the document when allocating an ID. Keep the ID when editing, moving or changing the status of the same annotation. Allocate a new ID for a copy. Resolve conversations by document and ID together.

Double-quote attribute values. Encode `&`, `"`, `<` and `>` in text attributes as HTML entities and render comments as text. Preserve unrecognized extension attributes. Use the declared schema version for writes. Editors that do not recognize the version preserve the source.

| Tag | Attributes and meaning |
| --- | --- |
| `rmd-file` | `ver` selects the specification. Preserve the original activation time in `begin_time`; `up_time` records the latest rmd document update. Set `log_level` to the selected logging level, optionally `NONE` on activation. Accept the legacy spelling `LOG_LEVEL` on read and emit lowercase. A declaration carries only one spelling. |
| `rmd` | Requires `rmdid`, `status` and `type`. The optional `color` is a color key or RGBA. The optional `comment` persists as a short note in the source. [Ink and color attributes](styles.en.md) |
| `rmd-style` | Optional self-closing document style declaration after the file declaration. Carries its own ID, paper and font attributes. |

Use `focus` for an important passage or rule the model should continue to attend to, `select` for an ordinary selection shown with a background or underline, and `pending` to mark a passage before a specific comment is available.

| Status | Meaning in a collaboration |
| --- | --- |
| `new` | Annotation or request opened |
| `notice` | Reply or progress update, with work still open |
| `choose` | Ask the user to choose among supplied options |
| `modified` | Content changed and available for further review |
| `completed` | Current request closed. The annotation may remain |
| `removed` | Marker removed from the Markdown. Record its original ID in the conversation. Removing just the marker preserves the wrapped Markdown |

These statuses describe events and the current annotation. A thread can skip intermediate states.

## Conversations

`{file}` is the complete filename including its extension. Resolve the sidecar relative to the Markdown’s parent directory. For `notes/plan.md` use `notes/.rmd/session_plan.md.jsonl`. Append one compact UTF-8 JSON object followed by a newline. Escape embedded newlines inside JSON strings. The last record is the document’s latest interaction. The last record for a given ID is that annotation’s latest interaction. Append order determines recency.

| Field | Type | Meaning |
| --- | --- | --- |
| `project` | optional string | Project identifier |
| `file` | string | Full Markdown filename |
| `llm`, `auth` | strings | Model identifier and credited author. Direct human input may use an empty model string |
| `datetime` | string | Write timestamps such as `2026-11-27 12:38:00 UTC+8`. Readers also accept minute precision from the initial example |
| `rmdid` | string | Original annotation ID shared across events |
| `status`, `from` | strings | Event status and display name of the participant or agent |
| `content` | string | Comment, reply, concrete edit, proposal or interim result |
| `selections` | conditional object array | Required and nonempty only for `choose`. Each option has string `content`, boolean `recommended` and string `reason` |

A recommendation flag indicates a preference. After a user chooses, append their reply with the same ID. Update the current status and any required text in the source. Store the detailed exchange in the conversation file. Threads also work at log level `NONE`.

[Follow the example records](../api/0.1.0/examples/.rmd/session_plan.md.jsonl) · [Session schema](../api/0.1.0/session.schema.json) · [Tag attribute schema](../api/0.1.0/tag.schema.json)

The tag schema accepts decoded `{"tag":"rmd","attributes":{…}}` objects with string attribute values. Document processors check source placement, ID uniqueness and Markdown structure. Each version has its own directory under `api/`. [Logging specification](logging.en.md)

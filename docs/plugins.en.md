[中文](plugins.md) · [English](plugins.en.md)

<!--
    Reaction Markdown
    docs/plugins.en.md    2026-11-27

     ______     __  __     ______     ______     __     __
    /\  ___\   /\ \_\ \   /\  ___\   /\___  \   /\ \  _ \ \
    \ \___  \  \ \  __ \  \ \  __\   \/_/  /__  \ \ \/ ".\ \
     \/\_____\  \ \_\ \_\  \ \_____\   /\_____\  \ \__/".~\_\
      \/_____/   \/_/\/_/   \/_____/   \/_____/   \/_/   \/_/.com

    @link    : https://github.com/shezw/reaction-markdown
    @author  : shezw
    @email   : hello@shezw.com
-->

# Initial plugins and agent interfaces

All four hosts share the same tag, conversation and log formats. Obsidian and VS Code share declaration editing logic and currently use native commands and pickers. Codex and Antigravity package the same skill and helper. The full interaction panel and notebook rendering UI for paper, fonts and ink await design confirmation.

Build from the repository root using Node.js 20 or newer.

```sh
npm ci
npm test
npm run build
```

In either editor, select text within a line of Markdown and run the plugin’s **Mark selection** command. It wraps the selection with a new `rmd` ID and activates a plain document at `NONE`. Formatting boundaries, code literals and metadata are protected. Edit the optional `comment` attribute in source for a durable note or use the ID for a sidecar conversation.

## Obsidian desktop

Copy the contents of `dist/obsidian` into `.obsidian/plugins/reaction-markdown/` in a test vault and enable Reaction Markdown in Community plugins. Open a note and run **Reaction Markdown: Set document log level**. The first selection adds a declaration. Save the document to apply the level.

A vault integration can call the loaded plugin instance’s `api.readThread(vaultPath, rmdid)`. Pass a vault-relative path and an annotation ID. Each call reads the saved conversation file and returns an array of matching records.

```js
const rmd = app.plugins.plugins["reaction-markdown"];
const rows = rmd.api.readThread("notes/plan.md", "RMD-20261127-1238-3A2B3C4D");
```

## VS Code desktop

From the repository root run `code --extensionDevelopmentPath="$PWD/dist/vscode" .` and open a local Markdown file in the extension development window. **RMD: Set Document Log Level** activates the document or changes the level. Save the document to apply it. **RMD: Read Annotation Thread** prompts for an ID and displays the records in the output panel.

An agent extension in the host can call the command to receive the same array.

```js
const rows = await vscode.commands.executeCommand(
  "reactionMarkdown.readThread", vscode.Uri.file("/path/to/notes/plan.md"),
  "RMD-20261127-1238-3A2B3C4D"
);
```

## Codex and Antigravity

Each built plugin contains the skill, versioned API and bundled Node helper. Use the host’s local plugin loader. The build generates a local marketplace catalog for Codex.

```sh
codex plugin marketplace add "$PWD/dist"
codex plugin add reaction-markdown@reaction-markdown-local
```

With a plugin-capable Antigravity CLI, run

```sh
agy plugin validate "$PWD/dist/antigravity"
agy plugin install "$PWD/dist/antigravity"
```

In either host ask the agent to read the latest comment for an ID in plan.md. English is the default skill. Load `SKILL.i18n_cn.md` when the user explicitly requests the Chinese skill. The `id` helper generates an index ID, `thread` reads a conversation, and `session` and `log` accept one record on stdin. Appended records become visible on the next editor query. [Skill and invocation examples](../skills/reaction-markdown/SKILL.md)

[Codex plugin packaging](https://developers.openai.com/plugins/build/plugins) · [Antigravity plugin structure](https://antigravity.google/docs/build-plugins/) · [VS Code commands API](https://code.visualstudio.com/api/references/vscode-api#commands)

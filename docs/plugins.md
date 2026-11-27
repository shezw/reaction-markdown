[中文](plugins.md) · [English](plugins.en.md)

<!--
    Reaction Markdown
    docs/plugins.md    2026-11-27

     ______     __  __     ______     ______     __     __
    /\  ___\   /\ \_\ \   /\  ___\   /\___  \   /\ \  _ \ \
    \ \___  \  \ \  __ \  \ \  __\   \/_/  /__  \ \ \/ ".\ \
     \/\_____\  \ \_\ \_\  \ \_____\   /\_____\  \ \__/".~\_\
      \/_____/   \/_/\/_/   \/_____/   \/_____/   \/_/   \/_/.com

    @link    : https://github.com/shezw/reaction-markdown
    @author  : shezw
    @email   : hello@shezw.com
-->

# 初版插件与 Agent 接口

四个宿主共用同一版标签、对话和日志格式。Obsidian 与 VS Code 使用同一套文件声明编辑逻辑，两者目前借用宿主的命令和选择器。Codex 与 Antigravity 打包相同的 LLM 技能及命令。完整交互面板和纸张、字体、笔迹的渲染 UI 待确认。

在仓库根目录用 Node.js 20 或更新版本构建。

```sh
npm ci
npm test
npm run build
```

在任一编辑器中选中一行内的正文，运行插件的 **Mark selection** 命令，即可用新 ID 标注选区。普通文档会同时启用 rmd 并使用 `NONE` 级别。命令会检查格式边界，保护代码示例和元数据。需要随文保留的短注可写入 `comment`，持续对话使用同一 ID 的交互文件。

## Obsidian 桌面版

将 `dist/obsidian` 的内容复制到测试库的 `.obsidian/plugins/reaction-markdown/`，在第三方插件设置中启用 Reaction Markdown。打开笔记，运行命令 **Reaction Markdown: Set document log level** 并选择级别。首次选择会添加文件声明，保存后写入的级别生效。

库内集成可调用已加载插件实例的 `api.readThread(vaultPath, rmdid)`。参数是库内相对路径和标注 ID，返回已保存记录的数组，每次调用重新读取交互文件。例如在宿主中调用

```js
const rmd = app.plugins.plugins["reaction-markdown"];
const rows = rmd.api.readThread("notes/plan.md", "RMD-20261127-1238-3A2B3C4D");
```

## VS Code 桌面版

在仓库根目录运行 `code --extensionDevelopmentPath="$PWD/dist/vscode" .`，在扩展开发窗口打开本地 Markdown。命令面板中的 **RMD: Set Document Log Level** 可激活文件和选择级别，保存后生效。**RMD: Read Annotation Thread** 接受 ID，将记录显示在输出面板。

宿主内的 Agent 扩展可通过命令接收同样的记录数组。

```js
const rows = await vscode.commands.executeCommand(
  "reactionMarkdown.readThread", vscode.Uri.file("/path/to/notes/plan.md"),
  "RMD-20261127-1238-3A2B3C4D"
);
```

## Codex 与 Antigravity

构建产物各有一份完整技能、版本 API 和已打包的 Node 命令。支持本地插件目录的客户端可按宿主方式加载。Codex 使用构建时生成的本地插件目录清单。

```sh
codex plugin marketplace add "$PWD/dist"
codex plugin add reaction-markdown@reaction-markdown-local
```

使用带插件功能的 Antigravity CLI 时可执行

```sh
agy plugin validate "$PWD/dist/antigravity"
agy plugin install "$PWD/dist/antigravity"
```

在任一 Agent 宿主中可提出“读取 plan.md 中这个 ID 的最新意见”。默认技能使用英文，用户指定中文技能时加载 `SKILL.i18n_cn.md`。技能命令 `id` 生成索引，`thread` 读对话，`session` 和 `log` 从标准输入接受单条记录。通过文件追加的数据在编辑器的下一次查询中可见。[技能和调用示例](../skills/reaction-markdown/SKILL.i18n_cn.md)

[Codex 插件打包](https://developers.openai.com/plugins/build/plugins) · [Antigravity 插件结构](https://antigravity.google/docs/build-plugins/) · [VS Code 命令 API](https://code.visualstudio.com/api/references/vscode-api#commands)

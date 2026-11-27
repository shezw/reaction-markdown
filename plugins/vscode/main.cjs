/*
    Reaction Markdown
    plugins/vscode/main.cjs    2026-11-27

     ______     __  __     ______     ______     __     __
    /\  ___\   /\ \_\ \   /\  ___\   /\___  \   /\ \  _ \ \
    \ \___  \  \ \  __ \  \ \  __\   \/_/  /__  \ \ \/ ".\ \
     \/\_____\  \ \_\ \_\  \ \_____\   /\_____\  \ \__/".~\_\
      \/_____/   \/_/\/_/   \/_____/   \/_____/   \/_/   \/_/.com

    @link    : https://github.com/shezw/reaction-markdown
    @author  : shezw
    @email   : hello@shezw.com
*/

const vscode = require('vscode');
const {levels, levelEdit} = require('../shared/document.cjs');
const {selectionEdits} = require('../shared/selection.cjs');
const {readThread} = require('../shared/records.cjs');

function activate(context) {
  const output = vscode.window.createOutputChannel('Reaction Markdown');
  context.subscriptions.push(output);
  function register(name, fn) {
    context.subscriptions.push(vscode.commands.registerCommand('reactionMarkdown.' + name, fn));
  }
  register('setLogLevel', async () => {
    const editor = vscode.window.activeTextEditor;
    if (editor?.document.languageId !== 'markdown') return;
    const level = await vscode.window.showQuickPick(levels, {title: 'RMD log level'});
    if (!level) return;
    const doc = editor.document;
    const change = levelEdit(doc.getText(), level);
    const range = new vscode.Range(doc.positionAt(change.start), doc.positionAt(change.end));
    if (!await editor.edit(builder => builder.replace(range, change.text))) throw Error('The editor changed. Retry.');
  });
  register('markSelection', async () => {
    const editor = vscode.window.activeTextEditor;
    if (editor?.document.languageId !== 'markdown') return;
    const doc = editor.document;
    const {start, end} = editor.selection;
    const changes = selectionEdits(doc.getText(), doc.offsetAt(start), doc.offsetAt(end));
    const applied = await editor.edit(builder => {
      for (const change of changes) {
        builder.replace(new vscode.Range(doc.positionAt(change.start), doc.positionAt(change.end)), change.text);
      }
    });
    if (!applied) throw Error('The editor changed. Retry.');
  });
  register('readThread', async (uri, id) => {
    const interactive = !id;
    const file = uri ?? vscode.window.activeTextEditor?.document.uri;
    if (file?.scheme !== 'file') throw Error('Select a local Markdown file');
    if (interactive) id = await vscode.window.showInputBox({prompt: 'RMD annotation ID'});
    if (!id) return;
    const records = readThread(file.fsPath, id);
    if (interactive) {
      output.clear();
      output.appendLine(JSON.stringify(records, null, 2));
      output.show(true);
    }
    return records;
  });
}
module.exports = {activate};

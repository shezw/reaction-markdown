/*
    Reaction Markdown
    plugins/obsidian/main.cjs    2026-11-27

     ______     __  __     ______     ______     __     __
    /\  ___\   /\ \_\ \   /\  ___\   /\___  \   /\ \  _ \ \
    \ \___  \  \ \  __ \  \ \  __\   \/_/  /__  \ \ \/ ".\ \
     \/\_____\  \ \_\ \_\  \ \_____\   /\_____\  \ \__/".~\_\
      \/_____/   \/_/\/_/   \/_____/   \/_____/   \/_/   \/_/.com

    @link    : https://github.com/shezw/reaction-markdown
    @author  : shezw
    @email   : hello@shezw.com
*/

const {Plugin, FuzzySuggestModal, Notice, TFile} = require('obsidian');
const {levelEdit, levels} = require('../shared/document.cjs');
const {selectionEdits} = require('../shared/selection.cjs');
const {readThread} = require('../shared/records.cjs');

class LogLevels extends FuzzySuggestModal {
  constructor(app, choose) {
    super(app);
    this.choose = choose;
    this.setPlaceholder('RMD log level');
  }
  getItems() { return levels; }
  getItemText(level) { return level; }
  onChooseItem(level) { this.choose(level); }
}

module.exports = class ReactionMarkdown extends Plugin {
  onload() {
    this.api = {
      readThread: (vaultPath, id) => {
        const file = this.app.vault.getAbstractFileByPath(vaultPath);
        if (!(file instanceof TFile) || file.extension !== 'md') throw Error('Select a Markdown note');
        return readThread(this.app.vault.adapter.getFullPath(file.path), id);
      }
    };
    this.addCommand({
      id: 'mark-selection',
      name: 'Mark selection',
      editorCallback: editor => {
        try {
          const start = editor.posToOffset(editor.getCursor('from'));
          const end = editor.posToOffset(editor.getCursor('to'));
          const ranges = selectionEdits(editor.getValue(), start, end);
          editor.transaction({changes: ranges.map(change => ({
            from: editor.offsetToPos(change.start), to: editor.offsetToPos(change.end), text: change.text
          }))});
        } catch (err) {
          new Notice(err.message);
        }
      }
    });
    this.addCommand({
      id: 'set-log-level',
      name: 'Set document log level',
      editorCallback: (editor, view) => {
        const file = view.file;
        new LogLevels(this.app, level => {
          if (!file || view.file !== file) return;
          try {
            const change = levelEdit(editor.getValue(), level);
            editor.replaceRange(change.text, editor.offsetToPos(change.start), editor.offsetToPos(change.end));
          } catch (err) {
            new Notice(err.message);
          }
        }).open();
      }
    });
  }
};

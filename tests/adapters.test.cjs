/*
    Reaction Markdown
    tests/adapters.test.cjs    2026-11-27

     ______     __  __     ______     ______     __     __
    /\  ___\   /\ \_\ \   /\  ___\   /\___  \   /\ \  _ \ \
    \ \___  \  \ \  __ \  \ \  __\   \/_/  /__  \ \ \/ ".\ \
     \/\_____\  \ \_\ \_\  \ \_____\   /\_____\  \ \__/".~\_\
      \/_____/   \/_/\/_/   \/_____/   \/_____/   \/_/   \/_/.com

    @link    : https://github.com/shezw/reaction-markdown
    @author  : shezw
    @email   : hello@shezw.com
*/

const {test, before, after} = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');
const {execFileSync} = require('node:child_process');
const vm = require('node:vm');

const root = path.resolve(__dirname, '..');
const staging = fs.mkdtempSync(path.join(os.tmpdir(), 'rmd-bundles-'));
const example = path.join(root, 'api/0.1.0/examples/plan.md');
const id = 'RMD-20261127-1238-3A2B3C4D';
before(() => {
  execFileSync(process.execPath, ['plugins/build.cjs'], {cwd:root});
  fs.cpSync(path.join(root, 'dist'), staging, {recursive:true});
});
after(() => fs.rmSync(staging, {recursive:true, force:true}));

for (const host of ['codex','antigravity']) {
  test(host + ' packaged skill reads and appends outside the source checkout', () => {
    const dir = path.join(staging, host);
    const skill = path.join(dir, 'skills/reaction-markdown');
    const script = path.join(skill, 'scripts/rmd.cjs');
    const note = path.join(dir, 'api/0.1.0/examples/plan.md');
    function call(args, record) {
      const input = record && JSON.stringify(record);
      return JSON.parse(execFileSync(process.execPath, [script, ...args], {cwd:skill, input, encoding:'utf8'}));
    }
    assert.match(call(['id']), /^RMD-\d{8}-\d{4}-[A-Z0-9]{8}$/);
    const rows = call(['thread', note, id]);
    assert.equal(rows.length, 4);
    assert.ok(call(['session',note], {...rows[0], content:'Follow-up'}).written);
    assert.equal(call(['thread',note,id]).at(-1).content, 'Follow-up');
    for (const name of ['SKILL.md', 'SKILL.i18n_cn.md']) assert.ok(fs.existsSync(path.join(skill, name)));
    const manifest = host === 'codex' ? '.codex-plugin/plugin.json' : 'plugin.json';
    assert.equal(JSON.parse(fs.readFileSync(path.join(dir, manifest))).name, 'reaction-markdown');
  });
}

function loadEditor(host, api) {
  const file = path.join(staging, host, 'main.js');
  const mod = {exports:{}};
  const run = vm.compileFunction(fs.readFileSync(file, 'utf8'), ['module','exports','require'], {filename:file});
  run(mod, mod.exports, name => name === host ? api : require(name));
  return mod.exports;
}

test('VS Code registers a callable thread command and edits the active buffer via the picker', async () => {
  const commands = new Map();
  let source = '# Draft\n';
  const document = {languageId:'markdown', getText:() => source, positionAt:i => i};
  const editor = {document, edit:async fn => {
    fn({replace:({start,end}, text) => {source = source.slice(0,start) + text + source.slice(end);}});
    return true;
  }};
  const api = {commands:{registerCommand:(id, fn) => commands.set(id, fn)},
    Range:class {constructor(start,end) {this.start = start; this.end = end;}},
    window:{createOutputChannel:() => ({}), activeTextEditor:editor, showQuickPick:async () => 'CONCISE'}};
  loadEditor('vscode', api).activate({subscriptions:[]});
  const records = await commands.get('reactionMarkdown.readThread')({scheme:'file',fsPath:example}, id);
  assert.equal(records.at(-1).status, 'completed');
  await commands.get('reactionMarkdown.setLogLevel')();
  assert.match(source, /log_level="CONCISE".*\n\n# Draft/s);
});

test('Obsidian registers the editor command and exposes a vault-relative thread API', () => {
  class TFile { extension = 'md'; path = 'notes/plan.md'; }
  const file = new TFile();
  class FuzzySuggestModal {
    setPlaceholder() {}
    open() { this.onChooseItem(this.getItems()[0]); }
  }
  const Plugin = loadEditor('obsidian', {Plugin:class {}, TFile, FuzzySuggestModal});
  const plugin = new Plugin();
  plugin.app = {vault:{getAbstractFileByPath:name => name === file.path ? file : null,
    adapter:{getFullPath:() => example}}};
  let command;
  plugin.addCommand = cmd => {command = cmd;};
  plugin.onload();
  assert.equal(plugin.api.readThread(file.path, id).length, 4);
  assert.throws(() => plugin.api.readThread('missing.md', id));
  let source = 'hello';
  command.editorCallback({getValue:() => source, offsetToPos:i => i,
    replaceRange:(text,a,b) => {source = source.slice(0,a) + text + source.slice(b);}}, {file});
  assert.match(source, /log_level="NONE".*\n\nhello/s);
});

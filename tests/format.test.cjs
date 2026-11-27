/*
    Reaction Markdown
    tests/format.test.cjs    2026-11-27

     ______     __  __     ______     ______     __     __
    /\  ___\   /\ \_\ \   /\  ___\   /\___  \   /\ \  _ \ \
    \ \___  \  \ \  __ \  \ \  __\   \/_/  /__  \ \ \/ ".\ \
     \/\_____\  \ \_\ \_\  \ \_____\   /\_____\  \ \__/".~\_\
      \/_____/   \/_/\/_/   \/_____/   \/_____/   \/_/   \/_/.com

    @link    : https://github.com/shezw/reaction-markdown
    @author  : shezw
    @email   : hello@shezw.com
*/

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');
const {promisify} = require('node:util');
const execFile = promisify(require('node:child_process').execFile);
const MarkdownIt = require('markdown-it');
const Ajv = require('ajv');
const {levelEdit, header, levels, newId} = require('../plugins/shared/document.cjs');
const {appendRecord, readThread, sidecars} = require('../plugins/shared/records.cjs');

const root = path.resolve(__dirname, '..');
const api = path.join(root, 'api/0.1.0');
const example = path.join(api, 'examples/plan.md');
const id = 'RMD-20261127-1238-3A2B3C4D';
const fixture = fs.readFileSync(example, 'utf8');
const log = JSON.parse(fs.readFileSync(sidecars(example).log, 'utf8'));
const records = fs.readFileSync(sidecars(example).session, 'utf8').trim().split('\n').map(JSON.parse);
const now = new Date('2026-11-27T07:00:08Z');
function edit(source, level) {
  const {start, end, text} = levelEdit(source, level, now);
  return source.slice(0, start) + text + source.slice(end);
}
function note(t, level) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'rmd-'));
  t.after(() => fs.rmSync(dir, {recursive: true, force: true}));
  const file = path.join(dir, 'plan.md');
  fs.writeFileSync(file, edit(fixture, level));
  return file;
}

test('activation preserves BOM, front matter, CRLF, headings and content', () => {
  const yaml = '\uFEFF---\r\ntitle: hi\r\n---\r\n';
  const body = '# Section\r\n\r\n**Bold**\r\n';
  const result = edit(yaml + body, 'KEY_POINTS');
  assert.equal(header(result).start, yaml.length);
  assert.ok(result.endsWith('\r\n\r\n' + body));
  assert.equal(header(result).attributes.log_level, 'KEY_POINTS');
  assert.ok(edit('---\na: b\n---', 'NONE').startsWith('---\na: b\n---\n<rmd-file'));
});

test('update only the metadata line and normalize the legacy attribute', () => {
  const legacy = fixture.replace('log_level=', 'LOG_LEVEL=').replace(' ver=', ' extra="literal LOG_LEVEL=&quot;x&quot;" ver=');
  const updated = edit(legacy, 'THOUGHTFUL');
  const meta = header(updated).attributes;
  assert.equal(meta.log_level, 'THOUGHTFUL');
  assert.equal(meta.begin_time, header(legacy).attributes.begin_time);
  assert.equal(meta.rmdid, header(legacy).attributes.rmdid);
  assert.equal(meta.up_time, '2026-11-27 07:00:08 UTC+0');
  assert.equal(meta.extra, 'literal LOG_LEVEL=&quot;x&quot;');
  assert.equal(updated.slice(updated.indexOf('\n')), legacy.slice(legacy.indexOf('\n')));
  assert.throws(() => edit(fixture.replace('ver="0.1.0"', 'ver="20"'), 'NONE'));
  assert.throws(() => edit(fixture.replace('log_level=', 'LOG_LEVEL="NONE" log_level='), 'NONE'));
});

test('ordinary Markdown renders the same heading, list, emphasis, link and literal code', () => {
  const md = new MarkdownIt({html: true});
  const body = '# Test\n\n- Keep **[links](doc.md)** and `<rmd>x</rmd>`.\n\n~~~html\n<rmd>sample</rmd>\n~~~\n';
  const tagged = body.replace('**[links](doc.md)**', '<rmd rmdid="' + id + '" type="select" status="new">**[links](doc.md)**</rmd>');
  const marked = edit(tagged, 'NONE');
  const normal = md.render(body);
  const enhanced = md.render(marked).replace(/^<rmd-file [^>]*\/>\n/, '').replace(/<rmd [^>]+>|<\/rmd>/g, '');
  assert.equal(enhanced, normal);
});

test('all example tags, record shapes and the two palette sets agree with the API', () => {
  const ajv = new Ajv({strict: false});
  const tag = ajv.compile(require('../api/0.1.0/tag.schema.json'));
  const seen = new Set();
  for (const [, name, raw] of fixture.matchAll(/<(rmd(?:-file|-style)?) ([^<>]+?)\s*\/?>/g)) {
    const attributes = Object.fromEntries([...raw.matchAll(/([\w_]+)="([^"]*)"/g)].map(m => m.slice(1)));
    assert.ok(tag({tag: name, attributes}), JSON.stringify(tag.errors));
    assert.ok(!seen.has(attributes.rmdid));
    seen.add(attributes.rmdid);
  }
  assert.equal(seen.size, 3);
  assert.deepEqual(readThread(example, id), records);
  assert.ok(ajv.validate(require('../api/0.1.0/log.schema.json'), log));
  const colors = require('../api/0.1.0/colors.json');
  const defs = require('../api/0.1.0/tag.schema.json').definitions;
  assert.deepEqual(defs.style.properties.background_color.enum, Object.keys(colors).filter(k => colors[k].paper));
  assert.deepEqual(defs.annotation.properties.color.anyOf[0].enum, Object.keys(colors));
  assert.equal(Object.keys(colors).length, 24);
  assert.deepEqual(levels, Object.keys(require('../api/0.1.0/log-levels.json')));
});

test('NONE leaves logs untouched and conversations still append, filter and survive removal', t => {
  const file = note(t, 'NONE');
  const paths = sidecars(file);
  assert.deepEqual(appendRecord(file, 'log', log), {written: false, level: 'NONE'});
  assert.ok(!fs.existsSync(paths.directory));
  appendRecord(file, 'session', records[0]);
  appendRecord(file, 'session', {...records[0], rmdid: newId()});
  appendRecord(file, 'session', records[1]);
  appendRecord(file, 'session', {...records[0], status: 'removed'});
  assert.deepEqual(readThread(file, id).map(v => v.status), ['new','choose','removed']);
  assert.ok(!fs.existsSync(paths.log));
  fs.writeFileSync(file, edit(fixture, 'CONCISE'));
  appendRecord(file, 'log', log);
  const previous = fs.readFileSync(paths.log);
  fs.writeFileSync(file, edit(fixture, 'NONE'));
  appendRecord(file, 'log', log);
  assert.deepEqual(fs.readFileSync(paths.log), previous);
});

test('invalid options or mismatched names fail before any sidecar is created', t => {
  const file = note(t, 'CONCISE');
  for (const bad of [{...records[0], status:'choose'}, {...records[1], status:'notice'},
    {...records[1], selections:[]}, {...records[0], file:'wrong.md'}]) {
    assert.throws(() => appendRecord(file, 'session', bad));
  }
  assert.ok(!fs.existsSync(sidecars(file).directory));
  appendRecord(file, 'session', {...records[0], datetime: '2026-11-27 12:38 UTC+8', content: 'a\nb'});
  assert.equal(fs.readFileSync(sidecars(file).session, 'utf8').trimEnd().split('\n').length, 1);
});

test('all active logging levels enforce the extended and thoughtful fields', t => {
  const refs = [1,2,3].map(n => ({title: 'Source ' + n, content: 'Perspective ' + n}));
  for (const level of levels.slice(1)) {
    const file = note(t, level);
    const entry = {...log};
    if (level.includes('EXTENDED')) {
      assert.throws(() => appendRecord(file, 'log', entry));
      entry.refs = refs;
    }
    if (level.includes('THOUGHTFUL')) {
      assert.throws(() => appendRecord(file, 'log', entry));
      entry.thought = 'The offline requirement can be checked against the saved copy.';
    }
    assert.ok(appendRecord(file, 'log', entry).written);
    assert.deepEqual(JSON.parse(fs.readFileSync(sidecars(file).log, 'utf8')), entry);
  }
});

test('damaged tails fail with a location and cannot be silently merged into a new record', t => {
  const file = note(t, 'NONE');
  appendRecord(file, 'session', records[0]);
  fs.appendFileSync(sidecars(file).session, '{"partial"');
  assert.throws(() => readThread(file, id), /session_plan.md.jsonl:2/);
  assert.throws(() => appendRecord(file, 'session', records[0]), /final newline/);
});

test('independent writers append complete JSON lines to a new sidecar', async t => {
  const file = note(t, 'NONE');
  const script = 'const [mod,file,data]=process.argv.slice(1);require(mod).appendRecord(file,"session",JSON.parse(data))';
  await Promise.all(Array.from({length: 8}, (_, i) => execFile(process.execPath,
    ['-e', script, require.resolve('../plugins/shared/records.cjs'), file, JSON.stringify({...records[0], content: String(i)})])));
  assert.equal(new Set(readThread(file, id).map(row => row.content)).size, 8);
});

test('marking a selection activates plain notes and preserves the chosen text and formatting', () => {
  const {selectionEdits} = require('../plugins/shared/selection.cjs');
  for (const doc of ['selected', '> some **selected** text', '---\ntitle: x\n---\n- selected',
    edit('## selected', 'DETAILED')]) {
    const start = doc.indexOf('selected');
    const edits = selectionEdits(doc, start, start + 8, now);
    let updated = doc;
    for (const e of edits.sort((a,b) => b.start - a.start)) updated = updated.slice(0,e.start) + e.text + updated.slice(e.end);
    assert.equal(header(updated).attributes.log_level, doc.includes('DETAILED') ? 'DETAILED' : 'NONE');
    assert.match(updated, /<rmd [^>]+>selected<\/rmd>/);
  }
});

test('selection rejects code, metadata, destinations and broken inline formatting boundaries', () => {
  const {selectionEdits} = require('../plugins/shared/selection.cjs');
  const cases = [
    ['`example`', 'example'], ['~~~html\nexample\n~~~','example'], ['<!-- example -->','example'],
    ['[a](target)', 'target'], ['---\ntitle: x\n---\nword','title'],
    ['pref **emphasis** xyz', 'phasis** xy'], [fixture, '0.1.0']
  ];
  for (const [doc, text] of cases) {
    const i = doc.indexOf(text);
    assert.throws(() => selectionEdits(doc, i, i + text.length), undefined, text);
  }
});

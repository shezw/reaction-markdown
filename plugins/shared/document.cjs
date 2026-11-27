/*
    Reaction Markdown
    plugins/shared/document.cjs    2026-11-27

     ______     __  __     ______     ______     __     __
    /\  ___\   /\ \_\ \   /\  ___\   /\___  \   /\ \  _ \ \
    \ \___  \  \ \  __ \  \ \  __\   \/_/  /__  \ \ \/ ".\ \
     \/\_____\  \ \_\ \_\  \ \_____\   /\_____\  \ \__/".~\_\
      \/_____/   \/_/\/_/   \/_____/   \/_____/   \/_/   \/_/.com

    @link    : https://github.com/shezw/reaction-markdown
    @author  : shezw
    @email   : hello@shezw.com
*/

const { randomBytes } = require('node:crypto');
const Ajv = require('ajv');
const schema = require('../../api/0.1.0/tag.schema.json');
const validTag = new Ajv({strict: false}).compile(schema);
const levels = schema.definitions.file.properties.log_level.enum;

function timestamp(now = new Date()) {
  return now.toISOString().slice(0, 19).replace('T', ' ') + ' UTC+0';
}

function newId(now = new Date()) {
  const iso = now.toISOString();
  return 'RMD-' + iso.slice(0, 10).replaceAll('-', '') + '-' +
    iso.slice(11, 16).replace(':', '') + '-' + randomBytes(4).toString('hex').toUpperCase();
}

function header(source) {
  let start = source.startsWith('\uFEFF') ? 1 : 0;
  const body = source.slice(start);
  if (/^---[ \t]*\r?\n/.test(body)) {
    const yaml = /^---[ \t]*\r?\n(?:[^\n]*\n)*?(?:---|\.\.\.)[ \t]*(?:\r?\n|$)/.exec(body);
    if (yaml) start += yaml[0].length;
  }
  const line = source.slice(start).split(/\r?\n/, 1)[0];
  if (!/^<rmd-file\b/.test(line)) return {start};
  const match = /^<rmd-file((?:[ \t]+[\w:-]+="[^"<>]*")*)[ \t]*\/>[ \t]*$/.exec(line);
  if (!match) throw Error('Invalid rmd-file declaration');
  const attributes = Object.create(null);
  const spans = new Map();
  for (const attr of match[1].matchAll(/[ \t]+([\w:-]+)="([^"]*)"/g)) {
    const name = attr[1] === 'LOG_LEVEL' ? 'log_level' : attr[1];
    if (Object.hasOwn(attributes, name)) throw Error('Duplicate attribute: ' + name);
    attributes[name] = attr[2];
    const offset = '<rmd-file'.length + attr.index + attr[0].search(/\S/);
    spans.set(name, [offset, '<rmd-file'.length + attr.index + attr[0].length]);
  }
  if (!validTag({tag: 'rmd-file', attributes})) {
    throw Error('Unsupported or invalid declaration: ' + JSON.stringify(validTag.errors));
  }
  return {start, line, attributes, spans};
}

// Return the smallest affected range in the editor's original buffer.
function levelEdit(source, level, now = new Date()) {
  if (!levels.includes(level)) throw Error('Unknown log level: ' + level);
  const {start, line, attributes, spans} = header(source);
  const time = timestamp(now);
  if (attributes) {
    const changes = [['up_time', time], ['log_level', level]];
    changes.sort(([a], [b]) => spans.get(b)[0] - spans.get(a)[0]);
    let text = line;
    for (const [key, value] of changes) {
      const [a, b] = spans.get(key);
      text = text.slice(0, a) + key + '="' + value + '"' + text.slice(b);
    }
    return {start, end: start + line.length, text};
  }
  const eol = source.includes('\r\n') ? '\r\n' : '\n';
  const separator = start > 1 && source[start - 1] !== '\n' ? eol : '';
  let id;
  do { id = newId(now); } while (source.includes(id));
  const text = '<rmd-file ver="0.1.0" rmdid="' + id + '" begin_time="' + time +
    '" up_time="' + time + '" log_level="' + level + '" />';
  return {start, end: start, text: separator + text + eol + eol};
}

module.exports = {header, levelEdit, levels, newId, timestamp};

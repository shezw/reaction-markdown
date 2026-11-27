/*
    Reaction Markdown
    plugins/shared/records.cjs    2026-11-27

     ______     __  __     ______     ______     __     __
    /\  ___\   /\ \_\ \   /\  ___\   /\___  \   /\ \  _ \ \
    \ \___  \  \ \  __ \  \ \  __\   \/_/  /__  \ \ \/ ".\ \
     \/\_____\  \ \_\ \_\  \ \_____\   /\_____\  \ \__/".~\_\
      \/_____/   \/_/\/_/   \/_____/   \/_____/   \/_/   \/_/.com

    @link    : https://github.com/shezw/reaction-markdown
    @author  : shezw
    @email   : hello@shezw.com
*/

const fs = require('node:fs');
const path = require('node:path');
const Ajv = require('ajv');
const {header} = require('./document.cjs');
const levelRules = require('../../api/0.1.0/log-levels.json');
const ajv = new Ajv({strict: false, allErrors: true});
const validSession = ajv.compile(require('../../api/0.1.0/session.schema.json'));
const validLog = ajv.compile(require('../../api/0.1.0/log.schema.json'));
const validId = ajv.compile(require('../../api/0.1.0/tag.schema.json').definitions.file.properties.rmdid);

function check(validate, data) {
  if (!validate(data)) throw Error(ajv.errorsText(validate.errors));
}

function sidecars(file) {
  const fileName = path.basename(file);
  const directory = path.join(path.dirname(file), '.rmd');
  return {fileName, directory, session: path.join(directory, 'session_' + fileName + '.jsonl'),
    log: path.join(directory, fileName + '.log')};
}

function active(file) {
  const declaration = header(fs.readFileSync(file, 'utf8')).attributes;
  if (!declaration) throw Error('Document has no active rmd-file declaration');
  return declaration;
}

function readThread(file, id) {
  check(validId, id);
  active(file);
  const paths = sidecars(file);
  let source;
  try {
    source = fs.readFileSync(paths.session, 'utf8');
  } catch (err) {
    if (err.code === 'ENOENT') return [];
    throw err;
  }
  const lines = source.split('\n');
  if (lines.at(-1) === '') lines.pop();
  const thread = [];
  for (const [index, line] of lines.entries()) {
    try {
      const record = JSON.parse(line);
      check(validSession, record);
      if (record.file !== paths.fileName) throw Error('Wrong file field');
      if (record.rmdid === id) thread.push(record);
    } catch (err) {
      throw Error(paths.session + ':' + (index + 1) + ': ' + err.message);
    }
  }
  return thread;
}

function checkLogLevel(level, record) {
  const rule = levelRules[level];
  if (record.refs.length < rule.min_refs) throw Error('Extended logs require at least three references');
  if (rule.thought && !record.thought?.trim()) throw Error('Thoughtful logs require a decision summary');
  if (!rule.thought && record.thought !== undefined) throw Error('This level does not include thought');
}

function appendRecord(file, kind, record) {
  const level = active(file).log_level;
  if (kind === 'log' && level === 'NONE') return {written: false, level};
  if (kind !== 'session' && kind !== 'log') throw Error('Unknown record kind');
  check(kind === 'session' ? validSession : validLog, record);
  const paths = sidecars(file);
  if (record.file !== paths.fileName) throw Error('file must match ' + paths.fileName);
  if (kind === 'log') checkLogLevel(level, record);
  const bytes = Buffer.from(JSON.stringify(record) + '\n');
  fs.mkdirSync(paths.directory, {recursive: true});
  const fd = fs.openSync(paths[kind], 'a+');
  try {
    const size = fs.fstatSync(fd).size;
    if (size) {
      const tail = Buffer.alloc(1);
      fs.readSync(fd, tail, 0, 1, size - 1);
      if (tail[0] !== 10) throw Error('Existing sidecar lacks a final newline: ' + paths[kind]);
    }
    if (fs.writeSync(fd, bytes) !== bytes.length) throw Error('Incomplete JSONL append: ' + paths[kind]);
  } finally {
    fs.closeSync(fd);
  }
  return {written: true, path: paths[kind]};
}

module.exports = {appendRecord, readThread, sidecars};

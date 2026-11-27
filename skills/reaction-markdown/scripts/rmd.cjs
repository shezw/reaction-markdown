/*
    Reaction Markdown
    skills/reaction-markdown/scripts/rmd.cjs    2026-11-27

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
const {newId} = require('../../../plugins/shared/document.cjs');
const {appendRecord, readThread} = require('../../../plugins/shared/records.cjs');

function run([command, file, id]) {
  if (command === 'id' && file === undefined) return newId();
  if (command === 'thread' && file && id) return readThread(file, id);
  if (['session', 'log'].includes(command) && file && id === undefined) {
    return appendRecord(file, command, JSON.parse(fs.readFileSync(0, 'utf8')));
  }
  throw Error('Usage: rmd.cjs id | thread FILE RMDID | session FILE < record.json | log FILE < record.json');
}

try {
  process.stdout.write(JSON.stringify(run(process.argv.slice(2))) + '\n');
} catch (err) {
  process.stderr.write(err.message + '\n');
  process.exitCode = 1;
}

/*
    Reaction Markdown
    plugins/build.cjs    2026-11-27

     ______     __  __     ______     ______     __     __
    /\  ___\   /\ \_\ \   /\  ___\   /\___  \   /\ \  _ \ \
    \ \___  \  \ \  __ \  \ \  __\   \/_/  /__  \ \ \/ ".\ \
     \/\_____\  \ \_\ \_\  \ \_____\   /\_____\  \ \__/".~\_\
      \/_____/   \/_/\/_/   \/_____/   \/_____/   \/_/   \/_/.com

    @link    : https://github.com/shezw/reaction-markdown
    @author  : shezw
    @email   : hello@shezw.com
*/

const fs = require('node:fs/promises');
const path = require('node:path');
const esbuild = require('esbuild');

async function copy(source, target) {
  await fs.mkdir(path.dirname(target), {recursive: true});
  await fs.cp(source, target, {recursive: true});
}

async function bundle(entry, target, host) {
  const result = await esbuild.build({entryPoints: [entry], outfile: target,
    bundle: true, platform: 'node', target: 'node18', format: 'cjs', metafile: true,
    external: host ? [host] : []});
  const packages = new Set();
  for (const input of Object.keys(result.metafile.inputs)) {
    const name = /^node_modules\/((?:@[^/]+\/)?[^/]+)\//.exec(input)?.[1];
    if (name) packages.add(name);
  }
  const notices = [];
  for (const name of [...packages].sort()) {
    const dir = path.join('node_modules', name);
    const license = (await fs.readdir(dir)).find(file => /^licen[cs]e(?:[-.][\w.-]+)?$/i.test(file));
    if (!license) throw Error('Missing license for ' + name);
    notices.push(name + '\n\n' + await fs.readFile(path.join(dir, license), 'utf8'));
  }
  return notices.join('\n');
}

async function build() {
  const skill = 'skills/reaction-markdown';
  for (const host of ['obsidian', 'vscode', 'codex', 'antigravity']) {
    const dir = 'dist/' + host;
    const editor = ['obsidian', 'vscode'].includes(host);
    const manifest = {obsidian: 'manifest.json', vscode: 'package.json',
      codex: '.codex-plugin/plugin.json', antigravity: 'plugin.json'}[host];
    await copy('plugins/' + host + '/' + manifest, dir + '/' + manifest);
    await copy('LICENSE', dir + '/LICENSE');
    let notices;
    if (editor) {
      notices = await bundle('plugins/' + host + '/main.cjs', dir + '/main.js', host);
    } else {
      for (const doc of ['SKILL.md', 'SKILL.i18n_cn.md']) await copy(skill + '/' + doc, dir + '/' + skill + '/' + doc);
      await copy('api/0.1.0', dir + '/api/0.1.0');
      const script = skill + '/scripts/rmd.cjs';
      notices = await bundle(script, dir + '/' + script);
    }
    await fs.writeFile(dir + '/THIRD-PARTY-LICENSES.txt', notices);
  }
  const catalog = 'dist/.agents/plugins';
  await fs.mkdir(catalog, {recursive: true});
  await fs.writeFile(catalog + '/marketplace.json', JSON.stringify({name: 'reaction-markdown-local',
    plugins: [{name: 'reaction-markdown', source: {source: 'local', path: './codex'},
      policy: {installation: 'AVAILABLE', authentication: 'ON_INSTALL'}, category: 'Productivity'}]}, null, 2) + '\n');
}
build().catch(err => { console.error(err); process.exitCode = 1; });

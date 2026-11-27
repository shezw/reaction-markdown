/*
    Reaction Markdown
    plugins/shared/selection.cjs    2026-11-27

     ______     __  __     ______     ______     __     __
    /\  ___\   /\ \_\ \   /\  ___\   /\___  \   /\ \  _ \ \
    \ \___  \  \ \  __ \  \ \  __\   \/_/  /__  \ \ \/ ".\ \
     \/\_____\  \ \_\ \_\  \ \_____\   /\_____\  \ \__/".~\_\
      \/_____/   \/_/\/_/   \/_____/   \/_____/   \/_/   \/_/.com

    @link    : https://github.com/shezw/reaction-markdown
    @author  : shezw
    @email   : hello@shezw.com
*/

const MarkdownIt = require('markdown-it');
const {header, levelEdit, newId} = require('./document.cjs');
const markdown = new MarkdownIt({html: true});

function checkInline(source, candidate, opening) {
  const tokens = markdown.parse(candidate, {});
  for (const block of tokens) {
    if (block.type !== 'inline') continue;
    const parts = block.children;
    const start = parts.findIndex(t => t.type === 'html_inline' && t.content === opening);
    if (start < 0) continue;
    const depth = parts[start].level;
    for (let i = start + 1; i < parts.length; i++) {
      const token = parts[i];
      if (token.level < depth || (token.type === 'html_inline' && /^<rmd\b/.test(token.content))) break;
      if (token.type !== 'html_inline' || token.content !== '</rmd>') continue;
      if (token.level !== depth) break;
      // Removing just the two inserted tokens must recover the original rendered Markdown.
      parts.splice(i, 1);
      parts.splice(start, 1);
      if (markdown.renderer.render(tokens, markdown.options, {}) === markdown.render(source)) return;
      break;
    }
    break;
  }
  throw Error('Select inline Markdown text with complete formatting boundaries');
}

function selectionEdits(source, start, end, now = new Date()) {
  const declaration = header(source);
  const bodyStart = declaration.start + (declaration.line?.length ?? 0);
  const selected = source.slice(start, end);
  if (start < bodyStart || end > source.length || !selected.trim() || /[\r\n]/.test(selected)) {
    throw Error('Select text within a line of the Markdown body');
  }
  const metadata = levelEdit(source, declaration.attributes?.log_level ?? 'NONE', now);
  let id;
  do { id = newId(now); } while (source.includes(id) || metadata.text.includes(id));
  const open = '<rmd rmdid="' + id + '" type="select" status="new" comment="">';
  const marked = open + selected + '</rmd>';
  const body = source.slice(bodyStart);
  const candidate = source.slice(bodyStart, start) + marked + source.slice(end);
  checkInline(body, candidate, open);
  if (metadata.start === start && metadata.end === start) {
    return [{start, end, text: metadata.text + marked}];
  }
  return [metadata, {start, end, text: marked}];
}

module.exports = {selectionEdits};

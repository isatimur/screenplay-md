// Parse Fountain (https://fountain.io/syntax), the open plain-text screenplay format.
// Returns { titlePage, tokens, issues }. The parser never throws on text input.

const SCENE = /^(INT\.?\/EXT|INT|EXT|EST|I\/E)[. ]/i;
const SCENE_NUMBER = /\s*#([\p{L}\p{N}.\-)]{1,12})#\s*$/u;
const UPPER = /\p{Lu}/u;
const LOWER = /\p{Ll}/u;
const NOTE_MARK = '\u0000';

/** Title page keys the engine reads. Other keys are kept, and validate warns about them. */
export const TITLE_KEYS = ['title', 'credit', 'author', 'source', 'draft date', 'contact', 'copyright', 'notes', 'revision'];
export const OPTION_KEYS = ['format', 'theme', 'paper', 'lang', 'scene numbers'];
const KEY_ALIASES = { authors: 'author', date: 'draft date', layout: 'format', language: 'lang', 'scene-numbers': 'scene numbers' };

export const TOKEN_TYPES = ['scene', 'action', 'dialogue', 'dual', 'transition', 'centered', 'lyrics', 'section', 'synopsis', 'page_break'];

/** True for a line that reads as a character cue: capitals, with optional (extensions). */
function isCue(line) {
  const name = line.replace(/\^\s*$/, '').replace(/\([^)]*\)/g, '').trim();
  return name !== '' && UPPER.test(name) && !LOWER.test(name);
}

/** Remove boneyard and notes. A line that held only a note disappears. */
function strip(src, issues) {
  let text = src.replace(/\u0000/g, '').replace(/\r\n?/g, '\n');
  if (text.charCodeAt(0) === 0xfeff) text = text.slice(1);
  let notes = 0;
  text = text.replace(/\/\*[\s\S]*?\*\//g, (m) => m.replace(/[^\n]/g, '').slice(0, 1));
  text = text.replace(/\[\[[\s\S]*?\]\]/g, () => {
    notes++;
    return NOTE_MARK;
  });
  if (text.includes('/*')) issues.push('a boneyard comment "/*" has no closing "*/"; the text after it prints');
  if (text.includes('[[')) issues.push('a note "[[" has no closing "]]"; it prints as text');
  const lines = [];
  for (const line of text.split('\n')) {
    if (line.includes(NOTE_MARK)) {
      const rest = line.replaceAll(NOTE_MARK, '');
      if (rest.trim() === '') continue;
      lines.push(rest.replace(/ {2,}/g, ' ').replace(/\s+$/, ''));
    } else lines.push(line);
  }
  return { lines, notes };
}

function parseTitlePage(lines) {
  const titlePage = {};
  let i = 0;
  while (i < lines.length && lines[i].trim() === '') i++;
  const first = /^([^:\n]{1,30}):(.*)$/.exec(lines[i] || '');
  if (!first || SCENE.test(lines[i]) || /^[.!@~>#=]/.test(lines[i])) return { titlePage, next: 0 };
  let key = null;
  for (; i < lines.length; i++) {
    const line = lines[i];
    if (line.trim() === '') break;
    const m = /^([^:\n\s][^:\n]{0,29}):(.*)$/.exec(line);
    if (m && !/^(\t| {3,})/.test(line)) {
      const raw = m[1].trim().toLowerCase();
      key = KEY_ALIASES[raw] || raw;
      titlePage[key] = titlePage[key] || [];
      if (m[2].trim()) titlePage[key].push(m[2].trim());
    } else if (key) titlePage[key].push(line.trim());
  }
  return { titlePage, next: i };
}

/**
 * @param {string} source  Fountain text.
 * @returns {{titlePage: Record<string,string[]>, tokens: object[], issues: string[], notes: number}}
 */
export function parse(source) {
  const issues = [];
  const { lines: all, notes } = strip(String(source ?? ''), issues);
  const { titlePage, next } = parseTitlePage(all);
  const lines = all.slice(next).map((l) => l.replace(/\t/g, '    '));
  const tokens = [];
  const blank = (i) => i < 0 || i >= lines.length || lines[i].trim() === '';
  const n = lines.length;
  let i = 0;
  while (i < n) {
    const line = lines[i];
    const t = line.trim();
    if (t === '') {
      i++;
      continue;
    }
    const prevBlank = blank(i - 1);
    const nextBlank = blank(i + 1);
    if (/^={3,}$/.test(t)) {
      tokens.push({ type: 'page_break' });
      i++;
      continue;
    }
    if (/^=(?!=)/.test(t)) {
      tokens.push({ type: 'synopsis', text: t.slice(1).trim() });
      i++;
      continue;
    }
    if (/^#{1,6}(?!#)/.test(t) && t.replace(/^#+/, '').trim() !== '') {
      const depth = /^#+/.exec(t)[0].length;
      tokens.push({ type: 'section', depth, text: t.slice(depth).trim() });
      i++;
      continue;
    }
    const forcedScene = /^\.[^.\s]/.test(t);
    if (forcedScene || (prevBlank && SCENE.test(t))) {
      let text = forcedScene ? t.slice(1).trim() : t;
      const token = { type: 'scene', text };
      const num = SCENE_NUMBER.exec(text);
      if (num) {
        token.number = num[1];
        token.text = text.slice(0, num.index).trim();
      }
      tokens.push(token);
      i++;
      continue;
    }
    if (/^>.*<$/.test(t) && t.length > 1) {
      const rows = [];
      while (i < n && /^>.*<$/.test(lines[i].trim())) rows.push(lines[i++].trim().slice(1, -1).trim());
      tokens.push({ type: 'centered', text: rows.join('\n') });
      continue;
    }
    if (/^>/.test(t)) {
      tokens.push({ type: 'transition', text: t.slice(1).trim() });
      i++;
      continue;
    }
    if (prevBlank && nextBlank && /TO:$/.test(t) && UPPER.test(t) && !LOWER.test(t)) {
      tokens.push({ type: 'transition', text: t });
      i++;
      continue;
    }
    if (/^~/.test(t)) {
      const rows = [];
      while (i < n && /^~/.test(lines[i].trim())) rows.push(lines[i++].trim().slice(1).trim());
      tokens.push({ type: 'lyrics', text: rows.join('\n') });
      continue;
    }
    const forcedCue = /^@\S/.test(t);
    if (!/^!/.test(t) && prevBlank && (forcedCue || isCue(t))) {
      if (nextBlank) {
        if (forcedCue) issues.push(`the character cue "${t}" has no dialogue under it; it prints as action`);
      } else {
        let cue = forcedCue ? t.slice(1) : t;
        const dual = /\^\s*$/.test(cue);
        cue = cue.replace(/\^\s*$/, '').trim();
        const parts = [];
        i++;
        // A line of two or more spaces keeps the speech going across a blank line.
        while (i < n && (lines[i].trim() !== '' || /^ {2,}$/.test(lines[i]))) {
          const d = lines[i].trim();
          if (d === '') parts.push({ type: 'line', text: '' });
          else if (/^\(.*\)$/.test(d)) parts.push({ type: 'paren', text: d });
          else if (/^~/.test(d)) parts.push({ type: 'lyric', text: d.slice(1).trim() });
          else parts.push({ type: 'line', text: d });
          i++;
        }
        const speech = { type: 'dialogue', character: cue, parts };
        const prev = tokens.at(-1);
        if (dual && prev?.type === 'dialogue') tokens[tokens.length - 1] = { type: 'dual', left: prev, right: speech };
        else {
          if (dual) issues.push(`"${cue} ^" marks dual dialogue, but no speech comes right before it; it prints as a normal speech`);
          tokens.push(speech);
        }
        continue;
      }
    }
    // Action: every line up to the next blank line. Line breaks and indents stay.
    const rows = [];
    let firstRow = true;
    while (i < n && lines[i].trim() !== '') {
      let row = lines[i].replace(/\s+$/, '');
      if (firstRow && /^\s*!/.test(row)) row = row.replace('!', '');
      else if (!firstRow && /^(\.[^.\s]|>|~|={3,}$|#{1,6}[^#])/.test(row.trim())) break;
      rows.push(row);
      firstRow = false;
      i++;
    }
    tokens.push({ type: 'action', text: rows.join('\n') });
  }
  return { titlePage, tokens, issues, notes };
}

/** First value line of a title page key, or ''. */
export const titleValue = (titlePage, key) => (titlePage?.[key] || [])[0] || '';

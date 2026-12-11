// Pagination. Turns Fountain tokens into pages of fixed-pitch lines, by the standard rules:
//   - a scene heading never sits at the foot of a page;
//   - a speech breaks only at the end of a sentence, with (MORE) below and CHARACTER (CONT'D) above;
//   - a parenthetical never ends a page; a character cue never stands alone;
//   - action breaks only when two lines stay on each side;
//   - dual dialogue stays together.
// All measures are in columns (1/10 inch) and lines (1/6 inch).

import { styled, wrap, plain, colWidth, BOLD, UNDERLINE, ITALIC } from './text.mjs';
import { PAPERS, DEFAULT_PAPER } from './papers.mjs';

export const FORMATS = {
  screenplay: {
    label: 'Screenplay',
    width: 60,
    action: { indent: 0, width: 60 },
    scene: { indent: 0, width: 60 },
    cue: { indent: 22, width: 38 },
    dialogue: { indent: 10, width: 35 },
    paren: { indent: 16, width: 22 },
    sceneGap: 2,
  },
  stageplay: {
    label: 'Stage play',
    width: 60,
    action: { indent: 20, width: 40 },
    scene: { indent: 0, width: 60 },
    cue: { indent: 25, width: 35 },
    dialogue: { indent: 0, width: 60 },
    paren: { indent: 15, width: 30 },
    sceneGap: 1,
  },
};
export const PAGED_FORMATS = Object.keys(FORMATS);
export const FORMAT_IDS = [...PAGED_FORMATS, 'reading'];
export const FORMAT_LABELS = { screenplay: 'Screenplay', stageplay: 'Stage play', reading: 'Reading copy' };
export const DEFAULT_FORMAT = 'screenplay';

// Dual dialogue: two columns inside the 60 column block.
const DUAL = { left: 0, right: 32, width: 28, cue: 8, paren: 4, parenWidth: 20 };

const MORE = '(MORE)';
const CONTD = " (CONT'D)";
const SENTENCE_END = /[.!?…。！？]/u;
const CLOSERS = /["'”’)\]»]/u;

const upper = (chars) => chars.map((x) => ({ c: x.c.toUpperCase().length === 1 ? x.c.toUpperCase() : x.c, f: x.f }));
const withFlag = (chars, flag) => chars.map((x) => ({ c: x.c, f: x.f | flag }));
const text = (s, f = 0) => [...s].map((c) => ({ c, f }));

/** One printed line. `k` is the kind; `indent` and `chars` place the text. */
const line = (k, chars, indent = 0, extra) => ({ k, chars, indent, ...extra });

function wrapped(k, chars, spec, extra) {
  return wrap(chars, spec.width).map((row) => line(k, row, spec.indent, extra));
}

/** Split styled characters into sentences. A sentence ends at . ! ? and closing quotes, before a space. */
export function sentences(chars) {
  const out = [];
  let start = 0;
  for (let i = 0; i < chars.length; i++) {
    if (!SENTENCE_END.test(chars[i].c)) continue;
    let j = i + 1;
    while (j < chars.length && (SENTENCE_END.test(chars[j].c) || CLOSERS.test(chars[j].c))) j++;
    if (j >= chars.length) break;
    if (chars[j].c !== ' ') {
      i = j - 1;
      continue;
    }
    out.push(chars.slice(start, j));
    while (j < chars.length && chars[j].c === ' ') j++;
    start = j;
    i = j - 1;
  }
  if (start < chars.length) out.push(chars.slice(start));
  return out;
}

/** A speech as units: parentheticals, lyric lines, blank lines, and sentences grouped by paragraph. */
function speechUnits(parts) {
  const units = [];
  parts.forEach((p, para) => {
    if (p.type === 'paren') units.push({ type: 'paren', chars: styled(p.text) });
    else if (p.type === 'lyric') units.push({ type: 'lyric', chars: styled(p.text, ITALIC) });
    else if (p.text === '') units.push({ type: 'blank' });
    else for (const s of sentences(styled(p.text))) units.push({ type: 's', chars: s, para });
  });
  return units;
}

/** Lines for a run of speech units (without the cue). Sentences of one paragraph flow together. */
function unitLines(units, m) {
  const out = [];
  let i = 0;
  while (i < units.length) {
    const u = units[i];
    if (u.type === 'paren') out.push(...wrapped('paren', u.chars, m.paren));
    else if (u.type === 'lyric') out.push(...wrapped('dialogue', u.chars, m.dialogue));
    else if (u.type === 'blank') out.push(null);
    else {
      let chars = [];
      const para = u.para;
      while (i < units.length && units[i].type === 's' && units[i].para === para) {
        if (chars.length) chars.push({ c: ' ', f: 0 });
        chars = chars.concat(units[i].chars);
        i++;
      }
      out.push(...wrapped('dialogue', chars, m.dialogue));
      continue;
    }
    i++;
  }
  return out;
}

function cueLines(cue, m, contd) {
  const chars = contd && !/\(CONT['’]D\)\s*$/i.test(plain(cue)) ? cue.concat(text(CONTD)) : cue;
  return wrapped('cue', chars, m.cue);
}

function speechBlock(token, m, contd = false, units = null) {
  const cue = styled(token.character);
  const u = units || speechUnits(token.parts);
  return { type: 'dialogue', before: 1, cue, units: u, m, lines: [...cueLines(cue, m, contd), ...unitLines(u, m)] };
}

/**
 * Break a speech so its first piece fits in `room` lines, (MORE) included.
 * Returns { first: lines, rest: block } or null when no clean break fits.
 */
function splitSpeech(block, room, force) {
  const { units, cue, m } = block;
  const cueCount = cueLines(cue, m, !!block.contd).length;
  for (let k = units.length - 1; k >= 1; k--) {
    const last = units[k - 1];
    if (last.type === 'paren' || last.type === 'blank') continue;
    const head = unitLines(units.slice(0, k), m);
    if (cueCount + head.length + 1 > room) continue;
    const tail = unitLines(units.slice(k), m);
    const spoken = head.filter((l) => l && l.k === 'dialogue').length;
    if (!force && (spoken < 1 || head.length < 2 || tail.length < 2)) continue;
    const more = line('more', text(MORE), m.cue.indent);
    const rest = { ...block, units: units.slice(k), contd: true };
    rest.lines = [...cueLines(cue, m, true), ...tail];
    return { first: [...cueLines(cue, m, !!block.contd), ...head, more], rest };
  }
  if (!force) return null;
  // One sentence longer than a page: break between lines.
  const cut = Math.max(cueCount + 1, room - 1);
  if (cut >= block.lines.length) return null;
  const rest = { ...block, units: [], contd: true };
  rest.lines = [...cueLines(cue, m, true), ...block.lines.slice(cut)];
  return { first: [...block.lines.slice(0, cut), line('more', text(MORE), m.cue.indent)], rest };
}

function splitAction(block, room, force) {
  const n = block.lines.length;
  const k = Math.min(room, force ? n - 1 : n - 2);
  if (k < (force ? 1 : 2) || n < (force ? 2 : 4)) return null;
  return { first: block.lines.slice(0, k), rest: { ...block, lines: block.lines.slice(k) } };
}

function dualColumn(token, side) {
  const base = side === 'left' ? DUAL.left : DUAL.right;
  const m = {
    cue: { indent: base + DUAL.cue, width: DUAL.width - DUAL.cue },
    dialogue: { indent: base, width: DUAL.width },
    paren: { indent: base + DUAL.paren, width: DUAL.parenWidth },
  };
  return [...cueLines(styled(token.character), m, false), ...unitLines(speechUnits(token.parts), m)];
}

function dualBlock(token) {
  const left = dualColumn(token.left, 'left');
  const right = dualColumn(token.right, 'right');
  const lines = [];
  for (let i = 0; i < Math.max(left.length, right.length); i++) {
    lines.push({ k: 'dual', left: left[i] || null, right: right[i] || null });
  }
  return { type: 'dual', before: 1, lines };
}

const centred = (k, chars, width, extra) =>
  wrap(chars, width).map((row) => line(k, row, 0, { align: 'center', ...extra }));

/** Turn tokens into blocks of lines for one format. */
function blocksFor(tokens, format, opts) {
  const m = FORMATS[format];
  const stage = format === 'stageplay';
  const blocks = [];
  let auto = 0;
  for (const t of tokens) {
    switch (t.type) {
      case 'scene': {
        auto++;
        const chars = withFlag(upper(styled(t.text)), stage ? UNDERLINE : BOLD);
        const num = opts.sceneNumbers ? String(t.number || auto) : undefined;
        const lines = stage ? centred('scene', chars, m.width) : wrapped('scene', chars, m.scene);
        if (num && lines[0]) lines[0].num = num;
        blocks.push({ type: 'scene', before: m.sceneGap, keepNext: true, lines });
        break;
      }
      case 'action': {
        const lines = [];
        const rows = t.text.split('\n');
        rows.forEach((row, i) => {
          let s = row;
          if (stage) {
            if (i === 0 && !s.trimStart().startsWith('(')) s = '(' + s.trimStart();
            if (i === rows.length - 1 && !s.trimEnd().endsWith(')')) s = s.trimEnd() + ')';
          }
          if (s.trim() === '') lines.push(null);
          else lines.push(...wrapped('action', styled(s), m.action));
        });
        blocks.push({ type: 'action', before: 1, lines });
        break;
      }
      case 'dialogue':
        blocks.push(speechBlock(t, m));
        break;
      case 'dual':
        blocks.push(dualBlock(t));
        break;
      case 'transition': {
        const lines = wrap(upper(styled(t.text)), m.width).map((row) => line('transition', row, 0, { align: 'end' }));
        blocks.push({ type: 'transition', before: 1, lines });
        break;
      }
      case 'centered': {
        const lines = t.text.split('\n').flatMap((row) => centred('centered', styled(row), m.width));
        blocks.push({ type: 'centered', before: 1, lines });
        break;
      }
      case 'lyrics': {
        const lines = t.text.split('\n').flatMap((row) => wrapped('lyrics', styled(row, ITALIC), m.action));
        blocks.push({ type: 'lyrics', before: 1, lines });
        break;
      }
      case 'section':
        // Sections are an outline. A stage play prints them as act and scene titles.
        if (stage) {
          if (t.depth === 1 && blocks.length) blocks.push({ type: 'page_break' });
          blocks.push({ type: 'section', before: 1, keepNext: true, lines: centred('section', withFlag(upper(styled(t.text)), UNDERLINE), m.width) });
        }
        break;
      case 'page_break':
        blocks.push({ type: 'page_break' });
        break;
      default:
        break; // synopsis: hidden in print
    }
  }
  return blocks;
}

/**
 * Paginate tokens.
 * @returns {{pages: (object|null)[][], linesPerPage: number, scenes: number}}  each page is a list of lines; null is a blank line.
 */
export function paginate(tokens, { format = DEFAULT_FORMAT, paper = DEFAULT_PAPER, sceneNumbers = false } = {}) {
  if (!FORMATS[format]) throw new Error(`paginate: "${format}" is not a paged format`);
  const L = PAPERS[paper].lines;
  const queue = blocksFor(tokens, format, { sceneNumbers });
  const pages = [[]];
  const page = () => pages.at(-1);
  const room = () => L - page().length;
  const newPage = () => {
    if (page().length) pages.push([]);
  };
  const put = (lines, gap) => {
    for (let i = 0; i < gap; i++) page().push(null);
    page().push(...lines);
  };
  const split = (b, space, force) => (b.type === 'dialogue' ? splitSpeech(b, space, force) : b.type === 'action' ? splitAction(b, space, force) : null);
  /** Lines of `b` that land on this page when `space` lines are free after its gap. 0 means it moves on. */
  const fits = (b, space) => {
    if (b.lines.length <= space) return b.lines.length;
    const s = split(b, space, false);
    return s ? s.first.length : 0;
  };

  let i = 0;
  while (i < queue.length) {
    const b = queue[i];
    if (b.type === 'page_break') {
      newPage();
      i++;
      continue;
    }
    const gap = page().length ? b.before : 0;
    if (b.keepNext) {
      // A heading and the headings right after it travel with the start of the next element.
      let need = gap + b.lines.length;
      let j = i + 1;
      while (j < queue.length && queue[j].keepNext) need += queue[j].before + queue[j++].lines.length;
      const next = queue[j];
      const ok = need <= room() && (!next || next.type === 'page_break' || fits(next, room() - need - next.before) > 0);
      if (!ok && page().length) {
        newPage();
        continue;
      }
      put(b.lines.slice(0, L), gap);
      i++;
      continue;
    }
    if (gap + b.lines.length <= room()) {
      put(b.lines, gap);
      i++;
      continue;
    }
    const emptyPage = page().length === 0;
    const s = split(b, room() - gap, emptyPage);
    if (s) {
      put(s.first, gap);
      pages.push([]);
      queue[i] = s.rest;
      continue;
    }
    if (!emptyPage) {
      newPage();
      continue;
    }
    // Longer than a page and no break point (dual dialogue, a long heading): cut at the page foot.
    put(b.lines.slice(0, L), 0);
    queue[i] = { ...b, lines: b.lines.slice(L) };
    pages.push([]);
  }
  while (pages.length > 1 && pages.at(-1).length === 0) pages.pop();
  return { pages, linesPerPage: L, scenes: tokens.filter((t) => t.type === 'scene').length };
}

/** Plain text of a line, for tests and statistics. */
export function lineText(l) {
  if (!l) return '';
  if (l.k === 'dual') return `${lineText(l.left)} | ${lineText(l.right)}`;
  return plain(l.chars);
}

/** Speaking characters, without extensions such as (V.O.). */
export function cast(tokens) {
  const names = new Set();
  const add = (t) => names.add(t.character.replace(/\([^)]*\)/g, '').trim());
  for (const t of tokens) {
    if (t.type === 'dialogue') add(t);
    else if (t.type === 'dual') [t.left, t.right].forEach(add);
  }
  return [...names].filter(Boolean);
}

export { colWidth };

// Text helpers: HTML escaping, text direction, column width, inline emphasis and line wrap.
// Every piece of user text goes through esc() before it reaches the page.

const ESC = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };

/** Escape a value for HTML text and attribute positions. */
export function esc(value) {
  return String(value ?? '').replace(/[&<>"']/g, (c) => ESC[c]);
}

const RTL_CHAR = /[\p{Script=Arabic}\p{Script=Hebrew}\p{Script=Syriac}\p{Script=Thaana}\p{Script=Nko}\p{Script=Adlam}]/u;
const LETTER = /\p{L}/u;

/** Direction of the first strong letter: 'rtl', 'ltr', or 'auto' when there is none. */
export function textDir(text) {
  for (const ch of String(text ?? '')) {
    if (RTL_CHAR.test(ch)) return 'rtl';
    if (LETTER.test(ch)) return 'ltr';
  }
  return 'auto';
}

const RTL_LANGS = new Set(['ar', 'he', 'fa', 'ur', 'ps', 'sd', 'ug', 'yi', 'dv', 'ckb']);

/** Page direction for a BCP 47 language tag. */
export function langDir(lang) {
  return RTL_LANGS.has(String(lang ?? '').toLowerCase().split('-')[0]) ? 'rtl' : 'ltr';
}

const WIDE = /[\u1100-\u115F\u2E80-\uA4CF\uAC00-\uD7A3\uF900-\uFAFF\uFE30-\uFE4F\uFF00-\uFF60\uFFE0-\uFFE6\u{1F000}-\u{1FAFF}\u{20000}-\u{3FFFD}]/u;
const ZERO = /[\p{Mn}\p{Me}\p{Cf}]/u;

/** Columns one character takes in a fixed-pitch line: 2 for CJK and emoji, 0 for combining marks, else 1. */
export function charWidth(ch) {
  if (WIDE.test(ch)) return 2;
  if (ZERO.test(ch)) return 0;
  return 1;
}

/** Columns a string takes in a fixed-pitch line. */
export function colWidth(text) {
  let n = 0;
  for (const ch of String(text ?? '')) n += charWidth(ch);
  return n;
}

export const BOLD = 1;
export const ITALIC = 2;
export const UNDERLINE = 4;

const MARKS = [
  { re: /\*\*\*(?=\S)(.+?)(?<=\S)\*\*\*/u, flag: BOLD | ITALIC },
  { re: /\*\*(?=\S)(.+?)(?<=\S)\*\*/u, flag: BOLD },
  { re: /\*(?=\S)(.+?)(?<=\S)\*/u, flag: ITALIC },
  { re: /_(?=\S)(.+?)(?<=\S)_/u, flag: UNDERLINE },
];
// Private-use stand-ins for escaped markers (\* and \_), restored after parsing.
const STAR = '\uE000';
const BAR = '\uE001';

/**
 * Parse Fountain emphasis into styled characters: [{ c, f }], f a bit mask of BOLD, ITALIC, UNDERLINE.
 * The markers are removed. "\*" and "\_" stay literal.
 */
export function styled(text, flags = 0) {
  const src = String(text ?? '').replace(/[\uE000\uE001]/g, '').replace(/\\\*/g, STAR).replace(/\\_/g, BAR);
  const out = [];
  const walk = (s, f) => {
    let best = null;
    for (const m of MARKS) {
      const hit = m.re.exec(s);
      if (hit && (!best || hit.index < best.hit.index)) best = { hit, flag: m.flag };
    }
    if (!best) {
      for (const c of s) out.push({ c: c === STAR ? '*' : c === BAR ? '_' : c, f });
      return;
    }
    walk(s.slice(0, best.hit.index), f);
    walk(best.hit[1], f | best.flag);
    walk(s.slice(best.hit.index + best.hit[0].length), f);
  };
  walk(src, flags);
  return out;
}

/** Styled characters to safe HTML. Runs with the same style share one set of tags. */
export function styledHtml(chars) {
  let html = '';
  let i = 0;
  while (i < chars.length) {
    const f = chars[i].f;
    let run = '';
    while (i < chars.length && chars[i].f === f) run += chars[i++].c;
    let piece = esc(run);
    if (f & UNDERLINE) piece = `<u>${piece}</u>`;
    if (f & ITALIC) piece = `<i>${piece}</i>`;
    if (f & BOLD) piece = `<b>${piece}</b>`;
    html += piece;
  }
  return html;
}

/** Styled characters to plain text. */
export const plain = (chars) => chars.map((x) => x.c).join('');

/** Inline Fountain text to safe HTML, for places that do not wrap by column (title page, reading copy). */
export const inlineHtml = (text) => styledHtml(styled(text));

/**
 * Wrap styled characters to a column width. Greedy, at spaces. A word wider than the
 * line breaks inside. CJK text breaks between any two wide characters. Leading spaces
 * stay on the first line. Returns an array of lines, each an array of styled characters.
 */
export function wrap(chars, width) {
  const w = Math.max(4, width);
  let lead = 0;
  while (lead < chars.length && chars[lead].c === ' ') lead++;
  // Words: { chars, width, space } where space says a space came before the word.
  const words = [];
  let cur = null;
  let space = false;
  for (const x of chars.slice(lead)) {
    if (x.c === ' ' || x.c === '\t') {
      cur = null;
      space = true;
      continue;
    }
    const cw = charWidth(x.c);
    if (!cur || cw === 2 || cur.wide) {
      cur = { chars: [], width: 0, space, wide: cw === 2 };
      words.push(cur);
    }
    cur.chars.push(x);
    cur.width += cw;
    space = false;
  }
  const lines = [];
  let line = Array.from({ length: Math.min(lead, w - 4) }, () => ({ c: ' ', f: 0 }));
  let used = line.length;
  let empty = true;
  const flush = () => {
    lines.push(line);
    line = [];
    used = 0;
    empty = true;
  };
  for (const word of words) {
    const gap = word.space && !empty ? 1 : 0;
    if (!empty && used + gap + word.width > w) flush();
    else if (gap) {
      line.push({ c: ' ', f: word.chars[0].f & (line.at(-1)?.f ?? 0) });
      used += 1;
    }
    for (const x of word.chars) {
      const cw = charWidth(x.c);
      if (used + cw > w && !empty) flush();
      line.push(x);
      used += cw;
      empty = false;
    }
  }
  if (!empty || !lines.length) lines.push(line);
  return lines;
}

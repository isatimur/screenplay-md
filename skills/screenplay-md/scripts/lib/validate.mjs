// Read a Fountain script, check it, and resolve its options.
// Errors stop the render. Warnings print and the render goes on. Each message says how to fix it.

import { parse, titleValue, TITLE_KEYS, OPTION_KEYS } from './fountain.mjs';
import { FORMAT_IDS, DEFAULT_FORMAT } from './layout.mjs';
import { PAPER_IDS, DEFAULT_PAPER } from './papers.mjs';
import { THEME_IDS, DEFAULT_THEME } from '../themes/index.mjs';
import { langDir, textDir } from './text.mjs';

export const MAX_BYTES = 2_000_000;
const LANG = /^[A-Za-z]{2,3}(-[A-Za-z0-9]{2,8})*$/;
const ON = new Set(['on', 'yes', 'true', '1']);
const OFF = new Set(['off', 'no', 'false', '0']);
const PAPER_ALIASES = { 'us letter': 'letter', usletter: 'letter', 'us-letter': 'letter' };
const FORMAT_ALIASES = { stage: 'stageplay', 'stage play': 'stageplay', play: 'stageplay', film: 'screenplay', screen: 'screenplay', read: 'reading', 'reading copy': 'reading' };

/** Every piece of printed text in a token list, for direction detection. */
function allText(tokens) {
  const out = [];
  for (const t of tokens) {
    if (t.text) out.push(t.text);
    for (const s of t.type === 'dual' ? [t.left, t.right] : t.type === 'dialogue' ? [t] : []) {
      out.push(s.character, ...s.parts.map((p) => p.text));
    }
  }
  return out.join('\n');
}

/** 'rtl' when most letters of the script are from a right-to-left script. */
function detectDir(text) {
  let rtl = 0;
  let ltr = 0;
  for (const ch of text.slice(0, 20000)) {
    const d = textDir(ch);
    if (d === 'rtl') rtl++;
    else if (d === 'ltr') ltr++;
  }
  return rtl > ltr ? 'rtl' : 'ltr';
}

/**
 * @param {string} source  Fountain text.
 * @returns {{errors: string[], warnings: string[], doc: object}}
 *   doc: { titlePage, tokens, options: {format, theme, paper, lang, dir, sceneNumbers}, notes }
 */
export function validate(source) {
  const errors = [];
  const warnings = [];
  if (typeof source !== 'string') {
    return { errors: ['the script must be text in Fountain syntax; pass the path of a .fountain file'], warnings, doc: null };
  }
  if (Buffer.byteLength(source) > MAX_BYTES) {
    return { errors: [`the script is larger than ${MAX_BYTES / 1e6} MB; split it into parts and render each part`], warnings, doc: null };
  }
  if (/\u0000/.test(source.slice(0, 4096))) {
    return { errors: ['the file is not plain text; save the script as UTF-8 text with the .fountain extension'], warnings, doc: null };
  }
  const { titlePage, tokens, issues, notes } = parse(source);
  warnings.push(...issues);

  const options = { format: DEFAULT_FORMAT, theme: DEFAULT_THEME, paper: DEFAULT_PAPER, lang: 'en', dir: 'ltr', sceneNumbers: null };
  const pick = (key, allowed, aliases = {}) => {
    const raw = titleValue(titlePage, key).toLowerCase();
    if (!raw) return undefined;
    const value = aliases[raw] || raw;
    if (allowed.includes(value)) return value;
    errors.push(`title page: "${key}: ${titleValue(titlePage, key)}" is not known; use one of: ${allowed.join(', ')}`);
    return undefined;
  };
  options.format = pick('format', FORMAT_IDS, FORMAT_ALIASES) || options.format;
  options.theme = pick('theme', THEME_IDS) || options.theme;
  options.paper = pick('paper', PAPER_IDS, PAPER_ALIASES) || options.paper;
  const lang = titleValue(titlePage, 'lang');
  if (lang) {
    if (LANG.test(lang)) options.lang = lang;
    else errors.push(`title page: "Lang: ${lang}" is not a language tag; use a tag such as en, pt-BR or he`);
  }
  const numbers = titleValue(titlePage, 'scene numbers').toLowerCase();
  if (numbers) {
    if (ON.has(numbers)) options.sceneNumbers = true;
    else if (OFF.has(numbers)) options.sceneNumbers = false;
    else errors.push(`title page: "Scene Numbers: ${numbers}" is not known; use on or off`);
  }
  if (options.sceneNumbers === null) options.sceneNumbers = tokens.some((t) => t.type === 'scene' && t.number);
  options.dir = lang && LANG.test(lang) ? langDir(lang) : detectDir(allText(tokens));

  const printed = tokens.filter((t) => !['section', 'synopsis', 'page_break'].includes(t.type));
  if (!printed.length) {
    errors.push('the script has no scenes, action or dialogue; write at least one line under the title page, with a blank line between elements');
  }
  for (const key of Object.keys(titlePage)) {
    if (!TITLE_KEYS.includes(key) && !OPTION_KEYS.includes(key)) {
      warnings.push(`title page: the key "${key}" is not printed; the printed keys are ${TITLE_KEYS.join(', ')}`);
    }
  }
  if (printed.length && !titleValue(titlePage, 'title')) {
    warnings.push('no "Title:" line at the top, so the script prints without a title page');
  }
  if (printed.length && options.format !== 'stageplay' && !tokens.some((t) => t.type === 'scene')) {
    warnings.push('no scene heading found; start a scene with a line such as "INT. KITCHEN - DAY" after a blank line');
  }
  return { errors, warnings, doc: { titlePage, tokens, options, notes } };
}

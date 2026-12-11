// Render a checked script to one self-contained HTML file.
//   screenplay, stageplay: fixed pages in 12 pt Courier Prime, paginated by layout.mjs.
//   reading: one flowing page for screens.
// The theme styles the title page, the reading copy and the screen view. Script pages keep the industry format.

import { esc, inlineHtml, styledHtml } from './text.mjs';
import { titleValue } from './fountain.mjs';
import { paginate, FORMATS, FORMAT_LABELS } from './layout.mjs';
import { PAPERS } from './papers.mjs';
import { courierPrimeCss } from './fonts.mjs';
import { THEMES, THEME_IDS, DEFAULT_THEME } from '../themes/index.mjs';

export const PREVIEW_THEMES = THEME_IDS.slice(0, 3);
const COURIER = '"Courier Prime", "Courier New", Courier, monospace';

const baseCss = (paper) => `
*, *::before, *::after { box-sizing: border-box; }
html { -webkit-text-size-adjust: 100%; }
body { margin: 0; background: #111; }
.screen { min-height: 100vh; background: var(--glow, var(--bg)); background-color: var(--bg); background-attachment: fixed; font-family: var(--ui); }
.bar { position: sticky; top: 0; z-index: 5; display: flex; flex-wrap: wrap; gap: 6px 18px; align-items: center; padding: 10px 20px; background: var(--bar-bg); color: var(--bar-ink); border-bottom: 1px solid var(--bar-line); font: 14px/1.35 var(--ui); backdrop-filter: blur(8px); }
.bar b { font-weight: 700; overflow-wrap: anywhere; }
.bar span { opacity: .72; margin-inline-end: auto; }
.bar button { font: inherit; font-weight: 700; color: var(--btn-ink); background: var(--btn-bg); border: 0; border-radius: 4px; padding: 7px 16px; cursor: pointer; }
.bar button:focus-visible { outline: 3px solid var(--bar-ink); outline-offset: 2px; }
.stack { display: flex; flex-direction: column; align-items: center; gap: 34px; padding: 38px 12px 72px; zoom: var(--z, 1); }
.page { position: relative; flex: none; width: ${paper.w}in; height: ${paper.h}in; overflow: hidden; background: var(--paper, #fff); background-image: var(--sheen, none); color: #141414; box-shadow: var(--shadow); }
.script { font: 12pt/12pt ${COURIER}; font-variant-ligatures: none; font-kerning: none; }
.script .pn { position: absolute; top: .5in; inset-inline-end: ${paper.right}in; }
.script .body { position: absolute; top: 1in; inset-inline-start: 1.5in; width: 6in; }
.l { position: relative; height: 12pt; white-space: pre; padding-inline-start: calc(var(--i, 0) * .1in); }
.l.c { text-align: center; }
.l.e { text-align: end; }
.l.du { display: flex; }
.l.du > span { display: block; flex: none; width: 2.8in; padding-inline-start: calc(var(--i, 0) * .1in); }
.l.du > span:first-child { width: 3.2in; }
.sn { position: absolute; top: 0; inset-inline-start: -.75in; font-weight: 400; }
.sn + .sn { inset-inline-start: 6.2in; }
.tp { display: flex; flex-direction: column; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
.tp p, .tp h1 { margin: 0; }
.tp-contact, .tp-meta, .tp-author, .tp-title, .tp-source { white-space: pre-line; }
.tp-meta > span { display: block; }

.read { max-width: 46rem; margin: 0 auto; padding: 0 clamp(18px, 5vw, 40px) 6rem; font: var(--r-size, 1.0625rem)/1.62 var(--r-font); color: var(--r-ink); }
[data-format="reading"].screen { background: var(--r-bg); }
.rt { padding: clamp(3rem, 12vw, 7rem) 0 2.4rem; margin-bottom: 3rem; border-bottom: 1px solid var(--r-line); }
.rt p, .rt h1 { margin: 0; }
.rt .tp-kind { margin-bottom: 2rem; font-size: .85rem; color: var(--r-muted); }
.rt .tp-title { font-family: var(--m-font); font-weight: var(--m-weight, 700); margin-bottom: 1.6rem; overflow-wrap: anywhere; text-wrap: balance; }
.rt .tp-credit { color: var(--r-muted); font-size: .9rem; }
.rt .tp-author { font-size: 1.25rem; }
.rt .tp-source { margin-top: .5rem; color: var(--r-muted); }
.rt .tp-foot { display: flex; flex-wrap: wrap; justify-content: space-between; gap: 1rem 2rem; margin-top: 2.2rem; font-size: .82rem; color: var(--r-muted); font-family: var(--ui); }
.rt .tp-meta { text-align: end; }
.rt .tp-deco { display: none; }
.r-section { margin: 4rem 0 1rem; }
.r-synopsis { margin: .6rem 0 1.4rem; color: var(--r-muted); font-style: italic; }
.r-scene { margin: 3.2rem 0 1.2rem; font-size: 1em; }
.r-scene .r-num { margin-inline-end: .7em; opacity: .7; }
.r-action { margin: 1.1rem 0; white-space: pre-wrap; overflow-wrap: anywhere; }
.r-speech { margin: 1.3rem 0; margin-inline-start: clamp(1rem, 12%, 5rem); max-width: 30rem; overflow-wrap: anywhere; }
.r-speech p { margin: 0; }
.r-cue { text-transform: uppercase; }
.r-paren { color: var(--r-muted); }
.r-lyric, .r-lyrics { font-style: italic; }
.r-dual { display: grid; grid-template-columns: 1fr 1fr; gap: 0 2rem; }
.r-dual .r-speech { margin-inline-start: 0; }
.r-trans { margin: 1.6rem 0; text-align: end; text-transform: uppercase; }
.r-center { margin: 1.6rem 0; text-align: center; white-space: pre-line; }
.r-lyrics { margin: 1.1rem 0; white-space: pre-line; }
.r-break { border: 0; border-top: 1px dashed var(--r-line); margin: 3rem 0; }
@media (max-width: 560px) { .r-dual { grid-template-columns: 1fr; } }

.pv { display: grid; grid-template-columns: repeat(var(--cols, 3), minmax(0, 1fr)); min-height: 100vh; }
.pv .screen { min-height: 0; padding: 22px 18px 40px; background-attachment: scroll; }
.pv-head { color: var(--bar-ink); font: 14px/1.4 var(--ui); margin: 0 0 16px; }
.pv-head b { display: block; font-size: 20px; }
.pv-head span { opacity: .75; }
.pv .stack { flex-direction: row; padding: 0; gap: 24px; align-items: flex-start; zoom: var(--pz, .2); }
.pv .read { margin: 18px 0 0; padding: 20px 18px; max-width: none; background: var(--r-bg); border-radius: 4px; font-size: .9rem; }
.pv .rt { padding-top: 1rem; margin-bottom: 1.4rem; }
@media (max-width: 900px) { .pv { grid-template-columns: 1fr; } }

@page { size: ${paper.css}; margin: 0; }
@media print {
  body, .screen { background: none !important; min-height: 0; }
  .bar { display: none; }
  .stack { display: block; padding: 0; zoom: 1; }
  .page { box-shadow: none; break-after: page; break-inside: avoid; background: #fff; --paper: #fff; }
  .page:last-child { break-after: auto; }
}
`;

const readingPrintCss = (paper) => `
@page { size: ${paper.css}; margin: .9in; }
@media print {
  [data-format="reading"].screen { --r-bg: #fff; --r-ink: #111; --r-muted: #555; --r-line: #bbb; }
  .read { max-width: none; padding: 0; font-size: 11pt; }
  .r-scene { break-after: avoid; }
  .r-speech { break-inside: avoid; }
  .r-cue { color: #111 !important; }
}
`;

// Fit the fixed pages to a narrow window. Print resets the zoom.
const zoomScript = (paper) =>
  `<script>(function(){var r=document.documentElement,w=${Math.round(paper.w * 96)};function f(){r.style.setProperty('--z',Math.min(1,(r.clientWidth-24)/w).toFixed(4));var c=document.querySelector('.pv .screen');if(c)r.style.setProperty('--pz',Math.min(1,(c.clientWidth-37)/(2*w+24)).toFixed(4))}f();addEventListener('resize',f)})()</script>`;

const lines = (titlePage, key) => (titlePage[key] || []).filter((s) => s !== '');
const field = (titlePage, key) => lines(titlePage, key).map(inlineHtml).join('\n');

/** The title block. `tag` is "section" for a page and "header" for the reading copy. */
function titleBlock(doc, format, tag, cls) {
  const tp = doc.titlePage;
  const title = field(tp, 'title');
  if (!title) return '';
  const len = lines(tp, 'title').join(' ').length;
  const size = len <= 16 ? 's' : len <= 34 ? 'm' : 'l';
  const part = (c, html, el = 'p') => (html ? `<${el} class="${c}">${html}</${el}>` : '');
  const meta = [['tp-date', 'draft date'], ['tp-rev', 'revision'], ['tp-copy', 'copyright'], ['tp-notes', 'notes']]
    .map(([c, key]) => part(c, field(tp, key), 'span'))
    .join('');
  const contact = field(tp, 'contact');
  const foot = contact || meta ? `<div class="tp-foot"><div class="tp-contact">${contact}</div><div class="tp-meta">${meta}</div></div>` : '';
  return `<${tag} class="${cls}" data-len="${size}">
<div class="tp-deco" aria-hidden="true"><i></i><i></i></div>
<p class="tp-kind">${esc(FORMAT_LABELS[format])}</p>
<div class="tp-main">${part('tp-title', title, 'h1')}${part('tp-credit', field(tp, 'credit') || (lines(tp, 'author').length ? 'Written by' : ''))}${part('tp-author', field(tp, 'author'))}${part('tp-source', field(tp, 'source'))}</div>
${foot}
</${tag}>`;
}

function lineHtml(l) {
  if (!l) return '<div class="l"></div>';
  if (l.k === 'dual') {
    const half = (x, base) => (x ? `<span${x.indent - base ? ` style="--i:${x.indent - base}"` : ''}>${styledHtml(x.chars)}</span>` : '<span></span>');
    return `<div class="l du">${half(l.left, 0)}${half(l.right, 32)}</div>`;
  }
  const cls = l.align === 'center' ? ' c' : l.align === 'end' ? ' e' : '';
  const num = l.num ? `<span class="sn">${esc(l.num)}</span><span class="sn">${esc(l.num)}</span>` : '';
  return `<div class="l${cls}" data-k="${l.k}"${l.indent ? ` style="--i:${l.indent}"` : ''}>${num}${styledHtml(l.chars)}</div>`;
}

function scriptPages(doc, format, paper, sceneNumbers) {
  const { pages } = paginate(doc.tokens, { format, paper, sceneNumbers });
  return pages.map((page, i) => {
    const pn = i > 0 ? `<div class="pn">${i + 1}.</div>` : '';
    return `<section class="page script" data-page="${i + 1}">${pn}<div class="body">${page.map(lineHtml).join('')}</div></section>`;
  });
}

function speechHtml(t) {
  const parts = t.parts
    .map((p) => (p.type === 'paren' ? `<p class="r-paren">${inlineHtml(p.text)}</p>` : p.type === 'lyric' ? `<p class="r-lyric">${inlineHtml(p.text)}</p>` : p.text === '' ? '<p>&nbsp;</p>' : `<p class="r-line">${inlineHtml(p.text)}</p>`))
    .join('');
  return `<div class="r-speech"><p class="r-cue">${inlineHtml(t.character)}</p>${parts}</div>`;
}

function readingBody(tokens, sceneNumbers) {
  let auto = 0;
  return tokens
    .map((t) => {
      switch (t.type) {
        case 'scene': {
          auto++;
          const num = sceneNumbers ? `<span class="r-num">${esc(t.number || auto)}</span>` : '';
          return `<h3 class="r-scene">${num}${inlineHtml(t.text)}</h3>`;
        }
        case 'action':
          return `<p class="r-action">${inlineHtml(t.text)}</p>`;
        case 'dialogue':
          return speechHtml(t);
        case 'dual':
          return `<div class="r-dual">${speechHtml(t.left)}${speechHtml(t.right)}</div>`;
        case 'transition':
          return `<p class="r-trans">${inlineHtml(t.text)}</p>`;
        case 'centered':
          return `<p class="r-center">${inlineHtml(t.text)}</p>`;
        case 'lyrics':
          return `<p class="r-lyrics">${inlineHtml(t.text)}</p>`;
        case 'section':
          return `<h2 class="r-section">${inlineHtml(t.text)}</h2>`;
        case 'synopsis':
          return `<p class="r-synopsis">${inlineHtml(t.text)}</p>`;
        case 'page_break':
          return '<hr class="r-break">';
        default:
          return '';
      }
    })
    .join('\n');
}

function resolve(doc, opts) {
  const o = doc.options;
  const theme = THEMES[opts.theme || o.theme] ? opts.theme || o.theme : DEFAULT_THEME;
  const format = opts.format || o.format;
  const paperId = opts.paper || o.paper;
  const sceneNumbers = opts.sceneNumbers ?? o.sceneNumbers;
  return { theme, format, paperId, paper: PAPERS[paperId], sceneNumbers };
}

function shell({ doc, title, css, fonts, webfonts, body, script = '' }) {
  const o = doc.options;
  const links = webfonts && fonts.length
    ? `<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>\n${fonts.map((href) => `<link rel="stylesheet" href="${esc(href)}">`).join('\n')}\n`
    : '';
  return `<!doctype html>
<html lang="${esc(o.lang)}" dir="${o.dir}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="generator" content="screenplay-md">
<title>${esc(title)}</title>
${links}<style>
${courierPrimeCss()}
${css}
</style>
</head>
<body>
${body}
${script}
</body>
</html>
`;
}

const plainTitle = (doc) => titleValue(doc.titlePage, 'title').replace(/[*_]/g, '') || 'Untitled';

/** Count of printed pages: the title page plus the script pages. Null for the reading copy. */
export function pageCount(doc, opts = {}) {
  const r = resolve(doc, opts);
  if (!FORMATS[r.format]) return null;
  const script = paginate(doc.tokens, { format: r.format, paper: r.paperId, sceneNumbers: r.sceneNumbers }).pages.length;
  return { script, total: script + (titleValue(doc.titlePage, 'title') ? 1 : 0) };
}

function content(doc, r) {
  if (r.format === 'reading') {
    return `<article class="read">\n${titleBlock(doc, r.format, 'header', 'rt')}\n${readingBody(doc.tokens, r.sceneNumbers)}\n</article>`;
  }
  const pages = [titleBlock(doc, r.format, 'section', 'page tp'), ...scriptPages(doc, r.format, r.paperId, r.sceneNumbers)].filter(Boolean);
  return `<main class="stack">\n${pages.join('\n')}\n</main>`;
}

/**
 * @param {object} doc  from validate().
 * @param {{theme?, format?, paper?, sceneNumbers?, webfonts?}} [opts]  each one overrides the title page option.
 * @returns {string} one HTML document.
 */
export function renderScript(doc, opts = {}) {
  const r = resolve(doc, opts);
  const theme = THEMES[r.theme];
  const count = pageCount(doc, opts);
  const info = [FORMAT_LABELS[r.format], count ? `${count.script} page${count.script === 1 ? '' : 's'}` : '', count ? r.paper.label : ''].filter(Boolean).join(' · ');
  const bar = `<header class="bar"><b>${esc(plainTitle(doc))}</b><span>${esc(info)}</span><button type="button" onclick="window.print()">Print</button></header>`;
  const body = `<div class="screen" data-theme="${theme.id}" data-format="${r.format}" data-paper="${r.paperId}">\n${bar}\n${content(doc, r)}\n</div>`;
  return shell({
    doc,
    title: `${plainTitle(doc)} · ${FORMAT_LABELS[r.format]}`,
    css: baseCss(r.paper) + (r.format === 'reading' ? readingPrintCss(r.paper) : '') + theme.css,
    fonts: theme.fonts ? [theme.fonts] : [],
    webfonts: opts.webfonts !== false,
    body,
    script: r.format === 'reading' ? '' : zoomScript(r.paper),
  });
}

/** Theme previews side by side: the title page, the first script page and the start of the reading copy. */
export function renderPreview(doc, opts = {}) {
  const ids = (opts.themes && opts.themes.length ? opts.themes : PREVIEW_THEMES).filter((id) => THEMES[id]);
  const r = resolve(doc, opts);
  const format = FORMATS[r.format] ? r.format : 'screenplay';
  const first = scriptPages(doc, format, r.paperId, r.sceneNumbers)[0] || '';
  const excerpt = readingBody(doc.tokens.slice(0, 7), r.sceneNumbers);
  const cols = ids
    .map((id) => {
      const t = THEMES[id];
      return `<section class="screen" data-theme="${id}" data-format="${format}">
<p class="pv-head"><b>${esc(t.label)}</b><span>${esc(id)}: ${esc(t.mood)}</span></p>
<div class="stack">${titleBlock(doc, format, 'section', 'page tp')}${first}</div>
<article class="read">${titleBlock(doc, 'reading', 'header', 'rt')}${excerpt}</article>
</section>`;
    })
    .join('\n');
  return shell({
    doc,
    title: `${plainTitle(doc)} · theme previews`,
    css: baseCss(r.paper) + ids.map((id) => THEMES[id].css).join('\n'),
    fonts: ids.map((id) => THEMES[id].fonts).filter(Boolean),
    webfonts: opts.webfonts !== false,
    body: `<main class="pv" style="--cols:${ids.length}">\n${cols}\n</main>`,
    script: zoomScript(r.paper),
  });
}

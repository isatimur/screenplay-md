// What `npm run print-check` prints. The kit (skill-kit) does the rest:
// it opens each case in Chromium, prints it to PDF and checks the page count.
// Cases: every example x theme x paper in the example's own format (the reading copy
// prints as a screenplay here, since its page count depends on the printer), the default
// example as a stage play, and three fixtures: a right-to-left script, a speech longer
// than a page, and a script without a title page.
import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { renderScript, pageCount } from '../skills/screenplay-md/scripts/lib/render.mjs';
import { validate } from '../skills/screenplay-md/scripts/lib/validate.mjs';
import { PAPER_IDS } from '../skills/screenplay-md/scripts/lib/papers.mjs';
import { THEME_IDS } from '../skills/screenplay-md/scripts/themes/index.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

function load(source, label) {
  const { errors, doc } = validate(source);
  if (errors.length) throw new Error(`${label}: ${errors.join('; ')}`);
  return doc;
}

const FIXTURES = {
  'fixture-rtl': 'Title: לילה טוב\nAuthor: דנה לוי\nLang: he\nScene Numbers: on\n\n.מטבח - לילה\n\nדנה יושבת ליד השולחן ושותה תה. בחוץ יורד גשם.\n\n@דנה\n(בשקט)\nשלום. מי שם?\n\n@יואב\nזה אני. חזרתי.\n\n> חיתוך אל:\n',
  'fixture-long-speech': `Title: The Toast\nAuthor: Pim Ostrander\n\nINT. HALL - NIGHT\n\nA long table. PIM stands and taps a glass.\n\nPIM\n${Array.from({ length: 90 }, (_, i) => `This is point number ${i + 1} of my toast, and it is a short one.`).join(' ')}\n\nNobody claps.\n`,
  'fixture-no-title': 'INT. SHED - DAY\n\nA spade leans on the wall.\n\nMO\nThat is mine.\n\nKIT ^\nNo, mine.\n',
};

export function* cases() {
  const make = (name, doc, opts) => ({ name, html: renderScript(doc, opts), pages: pageCount(doc, opts).total });
  const examples = readdirSync(path.join(root, 'examples')).filter((f) => f.endsWith('.fountain')).sort();
  for (const file of examples) {
    const id = path.basename(file, '.fountain');
    const doc = load(readFileSync(path.join(root, 'examples', file), 'utf8'), file);
    const format = doc.options.format === 'reading' ? 'screenplay' : doc.options.format;
    for (const theme of THEME_IDS) {
      for (const paper of PAPER_IDS) yield make(`${id}-${format}-${theme}-${paper}`, doc, { format, theme, paper });
    }
    if (file === 'the-last-ferry.fountain') {
      for (const paper of PAPER_IDS) yield make(`${id}-stageplay-playbill-${paper}`, doc, { format: 'stageplay', theme: 'playbill', paper });
    }
  }
  for (const [name, source] of Object.entries(FIXTURES)) {
    const doc = load(source, name);
    for (const paper of PAPER_IDS) yield make(`${name}-${paper}`, doc, { paper });
  }
}

/** Geometry the kit cannot know: one sheet per page, Courier Prime loaded, every line inside the text block. */
export async function measure(page, c, { pages }) {
  const r = await page.evaluate(() => {
    const sheets = [...document.querySelectorAll('.page')];
    const rtl = document.documentElement.dir === 'rtl';
    let wide = 0;
    let low = 0;
    for (const sheet of sheets) {
      const box = sheet.getBoundingClientRect();
      for (const el of sheet.querySelectorAll('.script .l, .tp-main, .tp-foot')) {
        const range = document.createRange();
        range.selectNodeContents(el);
        const t = range.getBoundingClientRect();
        if (!t.width) continue;
        // 0.25 inch is the smallest margin a desktop printer keeps.
        if (t.right > box.right - 24 || t.left < box.left + 24) wide++;
        if (t.bottom > box.bottom - 24) low++;
      }
    }
    const bodies = [...document.querySelectorAll('.script .body')].map((b) => b.getBoundingClientRect().height / 16);
    return { sheets: sheets.length, wide, low, rtl, courier: document.fonts.check('12pt "Courier Prime"'), maxLines: Math.max(0, ...bodies) };
  });
  const problems = [];
  if (r.sheets !== pages) problems.push(`${r.sheets} sheets in the document, ${pages} in the PDF`);
  if (r.wide) problems.push(`${r.wide} lines reach into the side margin`);
  if (r.low) problems.push(`${r.low} lines reach into the foot margin`);
  if (!r.courier) problems.push('Courier Prime did not load');
  if (problems.length) return { ok: false, note: problems.join('; ') };
  return { ok: true, note: `${r.sheets} sheets, at most ${Math.round(r.maxLines)} lines, Courier Prime` };
}

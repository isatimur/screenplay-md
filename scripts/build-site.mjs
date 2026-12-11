// Build the website assets from the real engine. Never hand-draw a sample.
//   site/examples/<example>.html          every example in its own format and theme
//   site/examples/the-last-ferry-<x>.html  the default example in every theme, as a stage play and as a reading copy
//   site/shots/*.jpg                       screenshots of those pages
//   site/fonts/                            Courier Prime for the site itself
//   site/sitemap.xml                       the home page plus every example page
// Run: npm run site            (shots need Playwright and skill-kit; skip them with --no-shots)
import { readdirSync, readFileSync, writeFileSync, mkdirSync, rmSync, copyFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { renderScript } from '../skills/screenplay-md/scripts/lib/render.mjs';
import { validate } from '../skills/screenplay-md/scripts/lib/validate.mjs';
import { THEME_IDS, DEFAULT_THEME } from '../skills/screenplay-md/scripts/themes/index.mjs';

const SITE_URL = 'https://isatimur.github.io/screenplay-md/';
const HERO = 'the-last-ferry';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const site = path.join(root, 'site');
const exDir = path.join(site, 'examples');
const shotDir = path.join(site, 'shots');
const fontDir = path.join(site, 'fonts');
rmSync(exDir, { recursive: true, force: true });
for (const d of [exDir, shotDir, fontDir]) mkdirSync(d, { recursive: true });

const engineFonts = path.join(root, 'skills', 'screenplay-md', 'scripts', 'fonts');
for (const f of readdirSync(engineFonts)) copyFileSync(path.join(engineFonts, f), path.join(fontDir, f));

function load(file) {
  const { errors, doc } = validate(readFileSync(path.join(root, 'examples', file), 'utf8'));
  if (errors.length) throw new Error(`${file}: ${errors.join('; ')}`);
  return doc;
}

const pages = [];
const emit = (name, doc, opts) => {
  const out = path.join(exDir, `${name}.html`);
  writeFileSync(out, renderScript(doc, opts));
  pages.push(out);
  return out;
};
const examples = readdirSync(path.join(root, 'examples')).filter((f) => f.endsWith('.fountain')).sort();
const own = {};
for (const file of examples) {
  const name = path.basename(file, '.fountain');
  own[name] = emit(name, load(file), {});
}
const hero = load(`${HERO}.fountain`);
const themed = {};
const reading = {};
for (const theme of THEME_IDS) {
  themed[theme] = theme === DEFAULT_THEME ? own[HERO] : emit(`${HERO}-${theme}`, hero, { theme });
  reading[theme] = emit(`${HERO}-reading-${theme}`, hero, { theme, format: 'reading' });
}
emit(`${HERO}-stageplay`, hero, { format: 'stageplay', theme: 'playbill' });
console.log(`rendered ${pages.length} pages into site/examples/`);

const today = new Date().toISOString().slice(0, 10);
const urls = [`  <url><loc>${SITE_URL}</loc><lastmod>${today}</lastmod></url>`]
  .concat(pages.map((p) => `  <url><loc>${SITE_URL}examples/${path.basename(p)}</loc></url>`));
writeFileSync(
  path.join(site, 'sitemap.xml'),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>\n`,
);
console.log(`wrote site/sitemap.xml: ${urls.length} URLs`);

if (!process.argv.includes('--no-shots')) {
  const { withBrowser } = await import('skill-kit');
  // [file, selector, nth, shot name]. A selector of '' shoots the top of the window.
  const shots = [
    [own[HERO], '.page', 0, 'hero-title'],
    [own[HERO], '.page', 3, 'hero-page'],
    [own[HERO], '.page', 2, 'format-screenplay'],
    [own['two-chairs'], '.page', 1, 'format-stageplay'],
    [own['signal-box'], '', 0, 'format-reading'],
    ...THEME_IDS.flatMap((t) => [[themed[t], '.page', 0, `${t}-title`], [reading[t], '', 0, `${t}-reading`]]),
  ];
  await withBrowser(async ({ page, open }) => {
    for (const [file, selector, nth, name] of shots) {
      await open(file);
      // The sticky bar would cover the top of a page; the shot shows the page alone.
      await page.addStyleTag({ content: '.bar{display:none!important}.stack{zoom:1!important}' });
      const target = path.join(shotDir, `${name}.jpg`);
      if (selector) await page.locator(selector).nth(nth).screenshot({ path: target, type: 'jpeg', quality: 84 });
      else await page.screenshot({ path: target, type: 'jpeg', quality: 84 });
      console.log(`shot site/shots/${name}.jpg`);
    }
  }, { viewport: { width: 900, height: 1165 }, deviceScaleFactor: 1.5 });
}

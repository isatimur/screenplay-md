// Escaping tests: no user text may become markup, in any field, theme or format.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { validate } from '../skills/screenplay-md/scripts/lib/validate.mjs';
import { renderScript, renderPreview } from '../skills/screenplay-md/scripts/lib/render.mjs';
import { esc } from '../skills/screenplay-md/scripts/lib/text.mjs';
import { FORMAT_IDS } from '../skills/screenplay-md/scripts/lib/layout.mjs';
import { THEME_IDS } from '../skills/screenplay-md/scripts/themes/index.mjs';

const PAYLOADS = [
  '<script>alert(1)</script>',
  '<img src=x onerror=alert(1)>',
  '"><svg onload=alert(1)>',
  "'><iframe src=javascript:alert(1)>",
  '</style><script>alert(1)</script>',
  '</title><script>alert(1)</script>',
  '&lt;b&gt; & <b>',
];

/** A script with the payload in every field the engine prints. */
function scriptWith(p) {
  const one = p.replace(/\n/g, ' ');
  return `Title: ${one}
Credit: ${one}
Author: ${one}
Source: ${one}
Draft date: ${one}
Revision: ${one}
Contact:
    ${one}
Copyright: ${one}
Notes: ${one}

# ${one}

= ${one}

.${one} #9#

${one}

@${one}
(${one})
${one}
~${one}

@LEFT ${one}
${one}

@RIGHT ${one} ^
${one}

> ${one}

> ${one} <

~${one}
`;
}

/** Markup the page may contain: the engine's own tags only. */
function assertSafe(html, label) {
  assert.ok(!/<script>alert/i.test(html), `${label}: a script tag came through`);
  assert.ok(!/<(img|svg|iframe)\b/i.test(html), `${label}: an injected tag came through`);
  assert.ok(!/onerror=|onload=/i.test(html.replace(/&[a-z#0-9]+;/g, '')) || !/<[^>]*\son(error|load)=/i.test(html), `${label}: an event handler came through`);
  assert.equal((html.match(/<\/style>/g) || []).length, 1, `${label}: the style block was closed early`);
  assert.equal((html.match(/<\/title>/g) || []).length, 1, `${label}: the title was closed early`);
  assert.equal((html.match(/<script>/g) || []).length <= 1, true, `${label}: an extra script block`);
}

test('esc covers the five HTML characters', () => {
  assert.equal(esc(`<a href="x" title='y'>&</a>`), '&lt;a href=&quot;x&quot; title=&#39;y&#39;&gt;&amp;&lt;/a&gt;');
  assert.equal(esc(null), '');
});

test('every field escapes every payload in every theme and format', () => {
  for (const p of PAYLOADS) {
    const { errors, doc } = validate(scriptWith(p));
    assert.deepEqual(errors, []);
    for (const theme of THEME_IDS) {
      for (const format of FORMAT_IDS) {
        const html = renderScript(doc, { theme, format, sceneNumbers: true });
        assertSafe(html, `${theme}/${format}`);
        assert.ok(html.includes(esc(p).slice(0, 12)), `${theme}/${format}: the escaped text is on the page`);
      }
    }
    assertSafe(renderPreview(doc, { themes: THEME_IDS }), 'preview');
  }
});

test('option keys cannot inject: unknown values are errors, the language is checked', () => {
  const { errors } = validate('Title: T\nTheme: "><script>alert(1)</script>\nLang: en"><script>\n\nINT. A - DAY\n\nGo.');
  assert.equal(errors.length, 2);
});

test('a scene number cannot inject', () => {
  const { doc } = validate('INT. A - DAY #<b>#\n\nGo.\n\nINT. B - DAY #1)#\n\nGo.');
  const html = renderScript(doc, { sceneNumbers: true });
  assert.ok(!html.includes('<span class="sn"><b>'));
});

test('seeded property: random markup soup never yields a live tag', () => {
  let seed = 987654321;
  const rand = () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 2 ** 32;
  };
  const atoms = ['<', '>', '"', "'", '&', '/', 'script', 'img', ' onerror=', 'x', ' ', '=', '*', '_', '**', '[[', ']]', '(', ')', '^', '~', '.', '#', '\\', 'A', 'b'];
  for (let i = 0; i < 150; i++) {
    const soup = () => Array.from({ length: 1 + Math.floor(rand() * 14) }, () => atoms[Math.floor(rand() * atoms.length)]).join('');
    const src = `Title: ${soup()}\nAuthor: ${soup()}\n\n.${soup()}\n\n${soup()}\n\n@${soup()}X\n${soup()}\n\n> ${soup()}\n\n> ${soup()} <`;
    const { doc } = validate(src);
    if (!doc) continue;
    const format = FORMAT_IDS[i % FORMAT_IDS.length];
    const html = renderScript(doc, { theme: THEME_IDS[i % THEME_IDS.length], format });
    // After the engine's own tags are removed, no "<" may be left in the body.
    const body = html.slice(html.indexOf('<body>'), html.lastIndexOf('<script>') === -1 ? undefined : html.lastIndexOf('<script>'));
    const left = body.replace(/<\/?(div|span|section|main|article|header|p|h1|h2|h3|b|i|u|hr|button|body|html)\b[^<>]*>/g, '');
    assert.ok(!left.includes('<'), `run ${i} (${format}): stray "<" in: ${left.slice(Math.max(0, left.indexOf('<') - 30), left.indexOf('<') + 40)}`);
  }
});

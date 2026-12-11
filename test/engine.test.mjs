// Engine tests: the Fountain parser, the pagination rules, and the rendered pages.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { parse } from '../skills/screenplay-md/scripts/lib/fountain.mjs';
import { validate } from '../skills/screenplay-md/scripts/lib/validate.mjs';
import { paginate, lineText, sentences, cast, FORMAT_IDS } from '../skills/screenplay-md/scripts/lib/layout.mjs';
import { renderScript, renderPreview, pageCount } from '../skills/screenplay-md/scripts/lib/render.mjs';
import { styled, plain, wrap, colWidth } from '../skills/screenplay-md/scripts/lib/text.mjs';
import { PAPERS, PAPER_IDS } from '../skills/screenplay-md/scripts/lib/papers.mjs';
import { THEMES, THEME_IDS } from '../skills/screenplay-md/scripts/themes/index.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const exampleFiles = fs.readdirSync(path.join(root, 'examples')).filter((f) => f.endsWith('.fountain')).sort();
const readExample = (f) => fs.readFileSync(path.join(root, 'examples', f), 'utf8');
const docOf = (src) => {
  const { errors, doc } = validate(src);
  assert.deepEqual(errors, []);
  return doc;
};
const types = (src) => parse(src).tokens.map((t) => t.type);

// A seeded generator, so a failure repeats.
function rng(seed) {
  let s = seed >>> 0;
  return () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    return s / 2 ** 32;
  };
}

const SAMPLE = `Title: Sample
Author: A Writer

INT. ROOM - DAY

A plain room.

ANNA
(softly)
Hello there.

> CUT TO:
`;

test('fountain: title page keys, with indented lines and aliases', () => {
  const { titlePage } = parse('Title: _**Big**_\nCredit: Written by\nAuthors: One\n    Two\nDraft date: 1 May\nContact:\n    a@example.com\n    555-0100\n\nINT. X - DAY\n\nGo.');
  assert.deepEqual(titlePage.title, ['_**Big**_']);
  assert.deepEqual(titlePage.author, ['One', 'Two']);
  assert.deepEqual(titlePage.contact, ['a@example.com', '555-0100']);
  assert.deepEqual(titlePage['draft date'], ['1 May']);
});

test('fountain: a script without a title page starts at the first line', () => {
  const { titlePage, tokens } = parse('INT. HALL - DAY\n\nA door.');
  assert.deepEqual(titlePage, {});
  assert.deepEqual(tokens.map((t) => t.type), ['scene', 'action']);
});

test('fountain: every element type', () => {
  const src = `Title: T

# Act one

= A short outline line.

.forced heading #7A#

EXT. YARD - NIGHT

!NOT A CUE

JO (V.O.)
(dry)
Line one.
~a sung line

@McKAY
Lower case cue.

BOB
Left.

SUE ^
Right.

CUT TO:

> FADE OUT.

> THE END <

~A lyric line
~and one more

===

Last action.`;
  const { tokens, issues } = parse(src);
  assert.deepEqual(issues, []);
  assert.deepEqual(tokens.map((t) => t.type), ['section', 'synopsis', 'scene', 'scene', 'action', 'dialogue', 'dialogue', 'dual', 'transition', 'transition', 'centered', 'lyrics', 'page_break', 'action']);
  assert.equal(tokens[2].text, 'forced heading');
  assert.equal(tokens[2].number, '7A');
  assert.equal(tokens[4].text, 'NOT A CUE');
  assert.deepEqual(tokens[5].parts.map((p) => p.type), ['paren', 'line', 'lyric']);
  assert.equal(tokens[6].character, 'McKAY');
  assert.equal(tokens[7].left.character, 'BOB');
  assert.equal(tokens[7].right.character, 'SUE');
  assert.equal(tokens[10].text, 'THE END');
});

test('fountain: notes and boneyard never reach the page', () => {
  const { tokens, notes } = parse('INT. A - DAY\n\nShe waits. [[fix this beat]]\n\n[[a note on its own line]]\n\n/* cut\nall of this */\n\nHe goes.');
  assert.equal(notes, 2);
  const text = JSON.stringify(tokens);
  assert.ok(!text.includes('fix this'));
  assert.ok(!text.includes('own line'));
  assert.ok(!text.includes('cut'));
  assert.deepEqual(tokens.map((t) => t.type), ['scene', 'action', 'action']);
});

test('fountain: a cue needs dialogue under it; an unclosed note is reported', () => {
  assert.deepEqual(types('INT. A - DAY\n\nSILENCE\n\nMore.'), ['scene', 'action', 'action']);
  assert.match(parse('Text [[open').issues.join(' '), /no closing/);
  assert.match(parse('INT. A - DAY\n\nJO ^\nHi.').issues.join(' '), /dual dialogue/);
});

test('text: emphasis, escapes, wide characters and wrap', () => {
  assert.equal(plain(styled('a **b** *c* _d_ \\*e\\*')), 'a b c d *e*');
  assert.equal(colWidth('日本語'), 6);
  assert.equal(colWidth('é'), 1);
  const rows = wrap(styled('one two three four five six seven eight nine ten'), 12).map(plain);
  assert.ok(rows.every((r) => colWidth(r) <= 12));
  assert.equal(rows.join(' '), 'one two three four five six seven eight nine ten');
  assert.ok(wrap(styled('x'.repeat(50)), 20).every((r) => r.length <= 20));
  assert.ok(wrap(styled('漢'.repeat(30)), 20).every((r) => colWidth(plain(r)) <= 20));
});

test('layout: sentences split after the full stop and the closing quote', () => {
  const s = sentences(styled('One. "Two!" Three... four? Five')).map(plain);
  assert.deepEqual(s, ['One.', '"Two!"', 'Three...', 'four?', 'Five']);
});

test('layout: indents follow the industry format', () => {
  const { pages } = paginate(parse(SAMPLE).tokens);
  const lines = pages[0].filter(Boolean);
  const by = (k) => lines.find((l) => l.k === k);
  assert.equal(by('scene').indent, 0);
  assert.equal(by('action').indent, 0);
  assert.equal(by('cue').indent, 22);
  assert.equal(by('paren').indent, 16);
  assert.equal(by('dialogue').indent, 10);
  assert.equal(by('transition').align, 'end');
  assert.equal(lineText(by('scene')), 'INT. ROOM - DAY');
});

test('layout: lines per page match the paper', () => {
  assert.equal(PAPERS.letter.lines, 54);
  assert.equal(PAPERS.a4.lines, 58);
  const src = 'INT. A - DAY\n\n' + Array.from({ length: 120 }, (_, i) => `Beat number ${i}.`).join('\n\n');
  for (const paper of PAPER_IDS) {
    const { pages } = paginate(parse(src).tokens, { paper });
    assert.ok(pages.length > 3);
    for (const p of pages) assert.ok(p.length <= PAPERS[paper].lines);
    for (const p of pages.slice(1)) assert.ok(p[0] !== null, 'a page never starts with a blank line');
  }
});

/** A script that puts `speech` across the foot of page 1. */
function scriptWithSpeechAtFoot(fill, speech) {
  return 'INT. A - DAY\n\n' + Array.from({ length: fill }, (_, i) => `Beat ${i}.`).join('\n\n') + `\n\nMARA\n${speech}\n\nThe end.`;
}

test('layout: a speech breaks at a sentence end, with (MORE) and (CONT\'D)', () => {
  const speech = Array.from({ length: 12 }, (_, i) => `This is sentence number ${i} of the long speech.`).join(' ');
  let seen = 0;
  for (let fill = 18; fill <= 24; fill++) {
    const { pages } = paginate(parse(scriptWithSpeechAtFoot(fill, speech)).tokens);
    const p1 = pages[0].filter(Boolean);
    if (p1.at(-1).k !== 'more') continue;
    seen++;
    assert.equal(lineText(p1.at(-1)), '(MORE)');
    assert.equal(p1.at(-1).indent, 22);
    assert.match(lineText(p1.at(-2)), /\.$/, 'the last line before (MORE) ends a sentence');
    assert.equal(lineText(pages[1][0]), "MARA (CONT'D)");
    assert.match(lineText(pages[1][1]), /^This is sentence/, 'the next page starts a new sentence');
    const all = pages.flat().filter((l) => l && l.k === 'dialogue').map(lineText).join(' ');
    assert.equal(all, speech, 'no word is lost or printed twice');
  }
  assert.ok(seen >= 3, 'the test must hit real breaks');
});

test('layout: a cue never stands alone and a parenthetical never ends a page', () => {
  const speech = '(beat)\nFirst line of it. Second sentence here.\n(turning)\nThird sentence comes last. And a fourth.';
  for (let fill = 16; fill <= 26; fill++) {
    const { pages } = paginate(parse(scriptWithSpeechAtFoot(fill, speech)).tokens);
    for (const page of pages) {
      const last = page.filter(Boolean).at(-1);
      assert.notEqual(last.k, 'cue');
      assert.notEqual(last.k, 'paren');
    }
  }
});

test('layout: a scene heading never sits at the foot of a page', () => {
  for (let fill = 14; fill <= 27; fill++) {
    const src = 'INT. A - DAY\n\n' + Array.from({ length: fill }, (_, i) => `Beat ${i}.`).join('\n\n') + '\n\nEXT. B - NIGHT\n\nBO\nA line of speech here.\n\nINT. C - DAY\n\nMore action here, enough to wrap onto a second line of the page for sure.';
    const { pages } = paginate(parse(src).tokens);
    for (const page of pages) assert.notEqual(page.filter(Boolean).at(-1).k, 'scene');
  }
});

test('layout: action breaks only with two lines on each side', () => {
  const long = Array.from({ length: 30 }, () => 'word').join(' ');
  for (let fill = 20; fill <= 26; fill++) {
    const src = 'INT. A - DAY\n\n' + Array.from({ length: fill }, (_, i) => `Beat ${i}.`).join('\n\n') + `\n\n${long} ${long} ${long}\n\nEnd.`;
    const { pages } = paginate(parse(src).tokens);
    const tail = (p) => {
      let n = 0;
      for (let i = p.length - 1; i >= 0 && p[i]; i--) n++;
      return n;
    };
    const head = (p) => p.findIndex((l) => !l);
    if (pages.length > 1 && pages[0].at(-1) && lineText(pages[0].at(-1)).startsWith('word')) {
      assert.ok(tail(pages[0]) >= 2);
      assert.ok(head(pages[1]) >= 2 || head(pages[1]) === -1);
    }
  }
});

test('layout: dual dialogue stays together and sits in two columns', () => {
  const dual = 'AL\nLeft speech that runs on for a while, long enough to wrap twice in a column.\n\nBEA ^\nRight speech.';
  for (let fill = 20; fill <= 26; fill++) {
    const src = 'INT. A - DAY\n\n' + Array.from({ length: fill }, (_, i) => `Beat ${i}.`).join('\n\n') + `\n\n${dual}`;
    const { pages } = paginate(parse(src).tokens);
    const withDual = pages.filter((p) => p.some((l) => l && l.k === 'dual'));
    assert.equal(withDual.length, 1, 'both columns are on one page');
    const rows = withDual[0].filter((l) => l && l.k === 'dual');
    assert.equal(lineText(rows[0]), 'AL | BEA');
    assert.ok(rows[0].right.indent >= 32);
  }
});

test('layout: forced page breaks and scene numbers', () => {
  const src = 'INT. A - DAY\n\nOne.\n\n===\n\nINT. B - DAY #12B#\n\nTwo.';
  const plainRun = paginate(parse(src).tokens);
  assert.equal(plainRun.pages.length, 2);
  assert.equal(plainRun.pages[0][0].num, undefined);
  const numbered = paginate(parse(src).tokens, { sceneNumbers: true });
  assert.equal(numbered.pages[0][0].num, '1');
  assert.equal(numbered.pages[1][0].num, '12B');
});

test('layout: seeded scripts keep every rule and lose no text', () => {
  const rand = rng(20261205);
  const pick = (list) => list[Math.floor(rand() * list.length)];
  const words = ['rain', 'the', 'door', 'opens', 'slowly', 'and', 'she', 'waits', 'for', 'a', 'sign', 'nobody', 'comes', 'tonight'];
  const sentence = () => {
    const n = 3 + Math.floor(rand() * 12);
    const s = Array.from({ length: n }, () => pick(words)).join(' ');
    return s[0].toUpperCase() + s.slice(1) + pick(['.', '.', '?', '!']);
  };
  for (let run = 0; run < 25; run++) {
    const parts = [];
    for (let i = 0; i < 60; i++) {
      const r = rand();
      if (r < 0.12) parts.push(`INT. PLACE ${i} - DAY`);
      else if (r < 0.5) parts.push(Array.from({ length: 1 + Math.floor(rand() * 5) }, sentence).join(' '));
      else if (r < 0.9) parts.push(`${pick(['ADA', 'BEN', 'CY'])}\n${rand() < 0.3 ? '(low)\n' : ''}${Array.from({ length: 1 + Math.floor(rand() * 9) }, sentence).join(' ')}`);
      else if (r < 0.95) parts.push('> CUT TO:');
      else parts.push(`DI\n${sentence()}\n\nED ^\n${sentence()} ${sentence()}`);
    }
    const tokens = parse(parts.join('\n\n')).tokens;
    for (const format of ['screenplay', 'stageplay']) {
      for (const paper of PAPER_IDS) {
        const { pages, linesPerPage } = paginate(tokens, { format, paper });
        pages.forEach((page, i) => {
          assert.ok(page.length <= linesPerPage, `run ${run}: page ${i + 1} has ${page.length} lines`);
          assert.ok(page[0], `run ${run}: page ${i + 1} starts with a blank line`);
          const last = page.filter(Boolean).at(-1);
          // A heading that ends the whole script has nothing to travel with.
          const endOfScript = i === pages.length - 1 && tokens.at(-1).type === 'scene';
          if (!endOfScript) assert.ok(!['scene', 'cue', 'paren'].includes(last.k), `run ${run}: page ${i + 1} ends with a ${last.k}`);
          if (last.k === 'more') assert.match(lineText(pages[i + 1][0]), /\(CONT'D\)$/);
          for (const l of page) {
            if (l && l.k !== 'dual') assert.ok(l.indent + colWidth(lineText(l)) <= 60, `run ${run}: a line is wider than 60 columns`);
          }
        });
        if (format === 'screenplay') {
          const spoken = pages.flat().filter((l) => l && l.k === 'dialogue').map(lineText).join(' ');
          const source = tokens.filter((t) => t.type === 'dialogue').flatMap((t) => t.parts.filter((p) => p.type === 'line').map((p) => p.text)).join(' ');
          assert.equal(spoken, source, `run ${run}: the dialogue text changed`);
        }
      }
    }
  }
});

test('layout: the stage play prints acts and puts directions in parentheses', () => {
  const doc = docOf(readExample('two-chairs.fountain'));
  assert.equal(doc.options.format, 'stageplay');
  const { pages } = paginate(doc.tokens, { format: 'stageplay' });
  const lines = pages[0].filter(Boolean);
  assert.equal(lineText(lines[0]), 'ACT ONE');
  assert.equal(lines[0].align, 'center');
  const action = lines.find((l) => l.k === 'action');
  assert.equal(action.indent, 20);
  assert.match(lineText(action), /^\(/);
  assert.equal(lines.find((l) => l.k === 'dialogue').indent, 0);
  // The screenplay format hides the same sections.
  assert.ok(!paginate(doc.tokens).pages.flat().some((l) => l && l.k === 'section'));
});

test('validate: options come from the title page, and wrong values are errors with a fix', () => {
  const ok = validate('Title: T\nFormat: stage play\nTheme: noir\nPaper: A4\nScene Numbers: on\nLang: pt-BR\n\nINT. A - DAY\n\nGo.');
  assert.deepEqual(ok.errors, []);
  assert.deepEqual(ok.doc.options, { format: 'stageplay', theme: 'noir', paper: 'a4', lang: 'pt-BR', dir: 'ltr', sceneNumbers: true });
  const bad = validate('Title: T\nFormat: novel\nTheme: pink\nPaper: b5\nLang: !!\nScene Numbers: maybe\n\nINT. A - DAY\n\nGo.');
  assert.equal(bad.errors.length, 5);
  for (const e of bad.errors) assert.match(e, /use /);
});

test('validate: an empty script is an error; a missing title is a warning', () => {
  assert.match(validate('').errors[0], /no scenes, action or dialogue/);
  assert.match(validate('Title: Only a title').errors[0], /no scenes/);
  assert.match(validate('\u0000\u0001binary').errors[0], /not plain text/);
  assert.match(validate(42).errors[0], /Fountain/);
  const w = validate('INT. A - DAY\n\nGo.').warnings.join(' ');
  assert.match(w, /without a title page/);
  assert.match(validate('Title: T\nProducer: X\n\nINT. A - DAY\n\nGo.').warnings.join(' '), /"producer" is not printed/);
});

test('every example is valid and renders in every theme, format and paper', () => {
  assert.ok(exampleFiles.length >= 5);
  for (const f of exampleFiles) {
    const { errors, warnings, doc } = validate(readExample(f));
    assert.deepEqual(errors, [], f);
    assert.deepEqual(warnings, [], f);
    for (const theme of THEME_IDS) {
      for (const format of FORMAT_IDS) {
        for (const paper of PAPER_IDS) {
          const html = renderScript(doc, { theme, format, paper });
          assert.match(html, /^<!doctype html>/);
          assert.ok(html.includes(`data-theme="${theme}"`));
          assert.ok(html.includes(`data-format="${format}"`));
          assert.ok(html.includes('font-family:"Courier Prime"'), 'Courier Prime is embedded');
          const count = pageCount(doc, { format, paper });
          if (format === 'reading') assert.equal(count, null);
          else assert.equal((html.match(/<section class="page/g) || []).length, count.total);
        }
      }
    }
  }
});

test('render: page numbers start on page 2, top right; the title page has none', () => {
  const doc = docOf(readExample('the-last-ferry.fountain'));
  const html = renderScript(doc);
  assert.equal(pageCount(doc).script, 3);
  assert.ok(!/data-page="1"><div class="pn"/.test(html));
  assert.ok(html.includes('data-page="2"><div class="pn">2.</div>'));
  assert.ok(html.includes('data-page="3"><div class="pn">3.</div>'));
  assert.ok(html.includes('(MORE)'));
  assert.ok(html.includes('NELL (CONT&#39;D)'));
  assert.ok(html.includes('@page { size: 8.5in 11in; margin: 0; }'));
  assert.ok(renderScript(doc, { paper: 'a4' }).includes('@page { size: 210mm 297mm; margin: 0; }'));
});

test('render: scene numbers print in both margins only when asked', () => {
  const doc = docOf(SAMPLE);
  assert.ok(!renderScript(doc).includes('class="sn"'));
  const html = renderScript(doc, { sceneNumbers: true });
  assert.equal((html.match(/<span class="sn">1<\/span>/g) || []).length, 2);
});

test('render: sections, synopses and notes stay out of the screenplay and show in the reading copy', () => {
  const doc = docOf(readExample('the-last-ferry.fountain'));
  const paged = renderScript(doc);
  assert.ok(!paged.includes('Act one'));
  assert.ok(!paged.includes('Nell runs the last boat'));
  assert.ok(!paged.includes('Keep this scene on the move'));
  const reading = renderScript(doc, { format: 'reading' });
  assert.ok(reading.includes('<h2 class="r-section">Act one</h2>'));
  assert.ok(reading.includes('Nell runs the last boat'));
  assert.ok(!reading.includes('Keep this scene on the move'));
  assert.ok(reading.includes('class="r-dual"'));
});

test('render: right-to-left scripts set dir="rtl", from the language or from the text', () => {
  const hebrew = 'Title: שלום\nAuthor: דנה לוי\nLang: he\n\n.מטבח - לילה\n\nדנה שותה תה.\n\n@דנה\nשלום.';
  const html = renderScript(docOf(hebrew));
  assert.match(html, /<html lang="he" dir="rtl">/);
  assert.ok(html.includes('דנה שותה תה.'));
  const arabic = '.مطبخ - ليل\n\nتشرب ليلى الشاي.\n\n@ليلى\nمرحبا.';
  assert.equal(validate(arabic).doc.options.dir, 'rtl');
  assert.match(renderScript(validate(arabic).doc), /<html lang="en" dir="rtl">/);
  assert.match(renderScript(docOf(SAMPLE)), /<html lang="en" dir="ltr">/);
});

test('render: Cyrillic, CJK and accented text survive in every format', () => {
  const doc = docOf(readExample('long-distance.fountain'));
  for (const format of FORMAT_IDS) {
    const html = renderScript(doc, { format });
    assert.ok(html.includes('Зоя, я тебя не вижу.'));
    assert.ok(html.includes('おはよう。'));
    assert.ok(html.includes('Zoë Castañeda-Li'));
  }
  assert.deepEqual(cast(doc.tokens), ['ZOË', 'VERA', 'MIYO']);
});

test('render: themes differ in type, and --no-webfonts drops the font link', () => {
  const doc = docOf(SAMPLE);
  const fonts = new Set(THEME_IDS.map((id) => THEMES[id].fonts));
  assert.equal(fonts.size, THEME_IDS.length, 'each theme has its own font set');
  assert.equal(THEME_IDS.length, 5);
  for (const id of THEME_IDS) {
    const html = renderScript(doc, { theme: id, webfonts: false });
    assert.ok(!html.includes('fonts.googleapis.com'));
    assert.ok(!html.includes('$'), 'the theme scope marker is replaced');
  }
  assert.ok(renderScript(doc, { theme: 'noir' }).includes('family=Bebas+Neue'));
});

test('preview: three themes by default, side by side', () => {
  const doc = docOf(SAMPLE);
  const html = renderPreview(doc);
  assert.equal((html.match(/<section class="screen"/g) || []).length, 3);
  assert.ok(html.includes('--cols:3'));
  const two = renderPreview(doc, { themes: ['playbill', 'daylight'] });
  assert.equal((two.match(/<section class="screen"/g) || []).length, 2);
});

// CLI tests: run the real entry point as a user would and check exit codes and files.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { VERSION, parseArgs } from '../skills/screenplay-md/scripts/screenplay-md.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const CLI = path.join(root, 'cli', 'screenplay-md.mjs');
const ENGINE = path.join(root, 'skills', 'screenplay-md', 'scripts', 'screenplay-md.mjs');
const example = path.join(root, 'examples', 'the-last-ferry.fountain');
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'screenplay-md-cli-'));
const run = (args, bin = CLI) => spawnSync(process.execPath, [bin, ...args], { encoding: 'utf8', cwd: tmp });
const write = (name, text) => {
  const p = path.join(tmp, name);
  fs.writeFileSync(p, text);
  return p;
};

test('help and version', () => {
  const r = run(['help']);
  assert.equal(r.status, 0);
  assert.match(r.stdout, /Usage:/);
  assert.match(r.stdout, /Formats: screenplay, stageplay, reading/);
  assert.equal(run([]).status, 0);
  assert.equal(run(['--version']).stdout.trim(), VERSION);
});

test('the wrapper and the engine inside the skill give the same result', () => {
  assert.equal(run(['themes'], ENGINE).stdout, run(['themes']).stdout);
  const list = JSON.parse(run(['themes', '--json']).stdout);
  assert.equal(list.length, 5);
  assert.ok(list.every((t) => t.id && t.label && t.mood));
});

test('validate reports the size of the script', () => {
  const r = run(['validate', example]);
  assert.equal(r.status, 0);
  assert.match(r.stdout, /is valid \(screenplay, 3 pages on US Letter, 4 scenes, 3 speaking parts\)/);
});

test('render writes one HTML file and takes every option', () => {
  const out = path.join(tmp, 'out', 'ferry.html');
  const r = run(['render', example, '--out', out]);
  assert.equal(r.status, 0, r.stderr);
  assert.match(r.stdout, /screenplay, theme premiere, 3 pages and a title page, US Letter/);
  assert.match(fs.readFileSync(out, 'utf8'), /data-theme="premiere"/);
  const r2 = run(['render', example, '--format', 'stageplay', '--theme', 'playbill', '--paper', 'a4', '--no-scene-numbers', '--no-webfonts', '--out', out]);
  assert.equal(r2.status, 0, r2.stderr);
  const html = fs.readFileSync(out, 'utf8');
  assert.match(html, /data-theme="playbill" data-format="stageplay" data-paper="a4"/);
  assert.ok(!html.includes('class="sn"'));
  assert.ok(!html.includes('fonts.googleapis.com'));
  const r3 = run(['render', example, '--format=reading', '--out', out]);
  assert.match(r3.stdout, /reading copy, theme premiere, one flowing page/);
});

test('render writes next to the script by default', () => {
  const src = write('scene.fountain', 'Title: Scene\n\nINT. A - DAY\n\nGo.');
  assert.equal(run(['render', src]).status, 0);
  assert.ok(fs.existsSync(path.join(tmp, 'scene.html')));
  assert.equal(run(['preview', src]).status, 0);
  assert.ok(fs.existsSync(path.join(tmp, 'scene-previews.html')));
});

test('preview takes a theme list', () => {
  const out = path.join(tmp, 'pv.html');
  const r = run(['preview', example, '--themes', 'noir,daylight', '--out', out]);
  assert.equal(r.status, 0, r.stderr);
  assert.match(r.stdout, /2 theme previews \(noir, daylight\)/);
  assert.equal(run(['preview', example, '--themes', 'noir,nope']).status, 2);
});

test('exit 1 on bad input, with the fix in the message', () => {
  const missing = run(['validate', 'nope.fountain']);
  assert.equal(missing.status, 1);
  assert.match(missing.stderr, /no such file/);
  const empty = run(['validate', write('empty.fountain', 'Title: Nothing here\n')]);
  assert.equal(empty.status, 1);
  assert.match(empty.stderr, /write at least one line/);
  const bad = run(['render', write('bad.fountain', 'Title: T\nTheme: pink\n\nINT. A - DAY\n\nGo.')]);
  assert.equal(bad.status, 1);
  assert.match(bad.stderr, /use one of: premiere/);
  assert.equal(run(['pdf', 'nope.html']).status, 1);
});

test('warnings print and the render goes on', () => {
  const r = run(['render', write('warn.fountain', 'INT. A - DAY\n\nGo. [[open note')]);
  assert.equal(r.status, 0);
  assert.match(r.stderr, /warning: .*no closing/);
  assert.match(r.stderr, /warning: no "Title:" line/);
});

test('exit 2 on usage errors', () => {
  assert.equal(run(['frobnicate']).status, 2);
  assert.equal(run(['render']).status, 2);
  assert.equal(run(['render', example, '--theme', 'pink']).status, 2);
  assert.equal(run(['render', example, '--paper', 'a6']).status, 2);
  assert.equal(run(['render', example, '--format', 'novel']).status, 2);
  assert.equal(run(['pdf']).status, 2);
  assert.match(run(['render', example, '--theme']).stderr, /--theme needs one of/);
});

test('parseArgs reads flags, values and --key=value', () => {
  assert.deepEqual(parseArgs(['render', 'a.fountain', '--theme', 'noir', '--scene-numbers', '--out=x.html']), {
    _: ['render', 'a.fountain'],
    theme: 'noir',
    'scene-numbers': true,
    out: 'x.html',
  });
});

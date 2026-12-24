import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { THEME_IDS } from '../skills/screenplay-md/scripts/themes/index.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DOCS = ['README.md', 'skills/screenplay-md/SKILL.md', 'skills/screenplay-md/references/schema.md', 'skills/screenplay-md/references/themes.md', 'skills/screenplay-md/references/fountain.md'];
const read = (file) => fs.readFileSync(path.join(root, file), 'utf8');
const withoutCode = (text) => text.replace(/```[\s\S]*?```/g, '').replace(/`[^`\n]*`/g, '');
const localLinks = (text) => [...withoutCode(text).matchAll(/\]\((?!https?:|#|mailto:)([^)#\s]+)/g)].map((m) => m[1]);

test('every image and file the docs point at exists', () => {
  for (const doc of DOCS) {
    for (const link of localLinks(read(doc))) {
      assert.ok(fs.existsSync(path.resolve(root, path.dirname(doc), link)), `${doc}: ${link} does not exist`);
    }
  }
});

test('the docs name every theme the engine has', () => {
  for (const doc of ['README.md', 'skills/screenplay-md/references/themes.md']) {
    for (const id of THEME_IDS) assert.ok(read(doc).includes(id), `${doc} does not name ${id}`);
  }
});

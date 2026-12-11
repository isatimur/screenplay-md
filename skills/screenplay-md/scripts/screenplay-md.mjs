#!/usr/bin/env node
// screenplay-md engine. Zero runtime dependencies. Node 20 or newer.
// The engine lives inside the skill folder, so a skill installed on its own
// (skills.sh or the plugin) carries the whole CLI.

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { validate } from './lib/validate.mjs';
import { renderScript, renderPreview, pageCount, PREVIEW_THEMES } from './lib/render.mjs';
import { FORMAT_IDS, FORMAT_LABELS, DEFAULT_FORMAT, cast } from './lib/layout.mjs';
import { PAPERS, PAPER_IDS, DEFAULT_PAPER } from './lib/papers.mjs';
import { THEMES, THEME_IDS, DEFAULT_THEME } from './themes/index.mjs';

export const VERSION = '0.1.0';

const HELP = `screenplay-md ${VERSION}: plain text (Fountain) to a correctly formatted screenplay

Usage:
  screenplay-md validate <script.fountain>
  screenplay-md render   <script.fountain> [--format <id>] [--theme <id>] [--paper <id>] [--scene-numbers] [--out script.html]
  screenplay-md preview  <script.fountain> [--themes a,b,c] [--out previews.html]
  screenplay-md pdf      <script.html> [--out script.pdf]      (needs Playwright)
  screenplay-md themes   [--json]
  screenplay-md help | --version

Formats: ${FORMAT_IDS.join(', ')} (default ${DEFAULT_FORMAT})
Themes:  ${THEME_IDS.join(', ')} (default ${DEFAULT_THEME})
Paper:   ${PAPER_IDS.join(', ')} (default ${DEFAULT_PAPER})
Options:
  --scene-numbers      Number the scenes in both margins. --no-scene-numbers turns them off.
  --no-webfonts        Do not link Google Fonts for the theme. Courier Prime is always embedded.

The title page of the script can set the same options:
  Format: stageplay    Theme: noir    Paper: a4    Scene Numbers: on    Lang: he

Exit codes: 0 ok, 1 invalid input or failed command, 2 usage error.
`;

const FLAGS = new Set(['help', 'version', 'no-webfonts', 'json', 'scene-numbers', 'no-scene-numbers']);

export function parseArgs(argv) {
  const out = { _: [] };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '-h') out.help = true;
    else if (a === '-v') out.version = true;
    else if (a.startsWith('--')) {
      const eq = a.indexOf('=');
      const key = eq === -1 ? a.slice(2) : a.slice(2, eq);
      if (eq !== -1) out[key] = a.slice(eq + 1);
      else if (!FLAGS.has(key) && argv[i + 1] !== undefined && !argv[i + 1].startsWith('--')) out[key] = argv[++i];
      else out[key] = true;
    } else out._.push(a);
  }
  return out;
}

class UsageError extends Error {}

function readScript(file) {
  if (!file) throw new UsageError('Missing the script file. Pass a Fountain file, such as script.fountain.');
  try {
    return fs.readFileSync(file, 'utf8');
  } catch (e) {
    const why = e.code === 'ENOENT' ? 'no such file' : e.code === 'EISDIR' ? 'it is a folder' : e.message;
    throw new Error(`cannot read ${file}: ${why}. Pass the path of a Fountain text file.`);
  }
}

/** Validate and print warnings; throw with every error listed. */
function checked(file) {
  const { errors, warnings, doc } = validate(readScript(file));
  for (const w of warnings) process.stderr.write(`warning: ${w}\n`);
  if (errors.length) {
    throw new Error(`${file}: ${errors.length} problem${errors.length > 1 ? 's' : ''}\n${errors.map((e) => `  - ${e}`).join('\n')}`);
  }
  return doc;
}

function write(out, content) {
  fs.mkdirSync(path.dirname(path.resolve(out)), { recursive: true });
  fs.writeFileSync(out, content);
}

/** The output path next to the input: scene.fountain -> scene.html. */
const nextTo = (file, suffix) => path.join(path.dirname(file), path.basename(file).replace(/\.(fountain|spmd|txt|md)$/i, '') + suffix);

function option(value, allowed, name) {
  if (value === undefined) return undefined;
  if (value === true || !allowed.includes(value)) throw new UsageError(`--${name} needs one of: ${allowed.join(', ')}`);
  return value;
}

function renderOptions(args) {
  const opts = {
    format: option(args.format, FORMAT_IDS, 'format'),
    theme: option(args.theme, THEME_IDS, 'theme'),
    paper: option(args.paper, PAPER_IDS, 'paper'),
    webfonts: !args['no-webfonts'],
  };
  if (args['scene-numbers']) opts.sceneNumbers = true;
  if (args['no-scene-numbers']) opts.sceneNumbers = false;
  return opts;
}

const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;

export async function run(argv = process.argv.slice(2)) {
  const args = parseArgs(argv);
  const [cmd, file] = args._;
  if (args.version || cmd === 'version') return void process.stdout.write(`${VERSION}\n`);
  if (!cmd || args.help || cmd === 'help') return void process.stdout.write(HELP);
  switch (cmd) {
    case 'validate': {
      const doc = checked(file);
      const count = pageCount(doc);
      const scenes = doc.tokens.filter((t) => t.type === 'scene').length;
      const size = count ? `${plural(count.script, 'page')} on ${PAPERS[doc.options.paper].label}, ` : '';
      process.stdout.write(`ok: ${file} is valid (${FORMAT_LABELS[doc.options.format].toLowerCase()}, ${size}${plural(scenes, 'scene')}, ${plural(cast(doc.tokens).length, 'speaking part')})\n`);
      return;
    }
    case 'render': {
      const opts = renderOptions(args);
      const doc = checked(file);
      const out = typeof args.out === 'string' ? args.out : nextTo(file, '.html');
      write(out, renderScript(doc, opts));
      const format = opts.format || doc.options.format;
      const count = pageCount(doc, opts);
      const size = count ? `${plural(count.script, 'page')}${count.total > count.script ? ' and a title page' : ''}, ${PAPERS[opts.paper || doc.options.paper].label}` : 'one flowing page';
      process.stdout.write(`wrote ${out}: ${FORMAT_LABELS[format].toLowerCase()}, theme ${opts.theme || doc.options.theme}, ${size}\n`);
      return;
    }
    case 'preview': {
      const opts = renderOptions(args);
      const themes = typeof args.themes === 'string' ? args.themes.split(',').map((s) => s.trim()).filter(Boolean) : PREVIEW_THEMES;
      if (args.themes === true || !themes.length) throw new UsageError(`--themes needs a list, such as: ${PREVIEW_THEMES.join(',')}`);
      for (const t of themes) option(t, THEME_IDS, 'themes');
      const doc = checked(file);
      const out = typeof args.out === 'string' ? args.out : nextTo(file, '-previews.html');
      write(out, renderPreview(doc, { ...opts, themes }));
      process.stdout.write(`wrote ${out}: ${plural(themes.length, 'theme preview')} (${themes.join(', ')})\n`);
      return;
    }
    case 'pdf': {
      if (!file) throw new UsageError('Missing the HTML file. Render the script first, then pass the .html file.');
      if (!fs.existsSync(file)) throw new Error(`cannot read ${file}: no such file. Render the script first.`);
      const { htmlToPdf } = await import('./lib/pdf.mjs');
      const out = typeof args.out === 'string' ? args.out : file.replace(/\.html?$/i, '') + '.pdf';
      const { pages } = await htmlToPdf(file, out);
      process.stdout.write(`wrote ${out}: ${plural(pages, 'page')}\n`);
      return;
    }
    case 'themes': {
      if (args.json) {
        const list = THEME_IDS.map((id) => ({ id, label: THEMES[id].label, mood: THEMES[id].mood }));
        process.stdout.write(JSON.stringify(list, null, 2) + '\n');
      } else {
        for (const id of THEME_IDS) process.stdout.write(`${id.padEnd(10)} ${THEMES[id].label}: ${THEMES[id].mood}\n`);
      }
      return;
    }
    default:
      throw new UsageError(`Unknown command "${cmd}".`);
  }
}

/** Run the CLI and turn errors into exit codes. */
export async function main(argv) {
  process.stdout.on('error', (e) => {
    if (e.code === 'EPIPE') process.exit(0);
    throw e;
  });
  try {
    await run(argv);
  } catch (e) {
    if (e instanceof UsageError) {
      process.stderr.write(`${e.message}\n\n${HELP}`);
      process.exitCode = 2;
    } else {
      process.stderr.write(`error: ${e.message}\n`);
      process.exitCode = 1;
    }
  }
}

if (process.argv[1] && fs.realpathSync(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main();
}

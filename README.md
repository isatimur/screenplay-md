# screenplay-md

[![CI](https://github.com/isatimur/screenplay-md/actions/workflows/ci.yml/badge.svg)](https://github.com/isatimur/screenplay-md/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
[![Release](https://img.shields.io/github/v/release/isatimur/screenplay-md)](https://github.com/isatimur/screenplay-md/releases)
[![Website](https://img.shields.io/badge/site-isatimur.github.io-17181b)](https://isatimur.github.io/screenplay-md/)

Write the scene in plain text, get a correctly formatted screenplay.

![The example card in the ruled theme: typewriter text on a ruled index card](site/shots/ruled.jpg)

screenplay-md is an agent skill for Claude Code, Cursor, Codex and other coding agents, with a zero-dependency Node CLI. Website: https://isatimur.github.io/screenplay-md/

## What it does

- Turns rough notes into a small JSON file, and the JSON into one print-ready HTML page.
- Fits the text to the page: A6, A4 or US Letter, always one page.
- Ships two themes, each with its own type and layout.
- Escapes all user text, and sets right-to-left pages for Arabic, Hebrew, Persian and Urdu.
- Runs on Node 20 or newer with no dependencies. Playwright is optional, for PDF export.

## Install

Claude Code:

```text
/plugin marketplace add isatimur/screenplay-md
/plugin install screenplay-md@screenplay-md
```

Cursor, Codex and other agents ([skills.sh](https://skills.sh)):

```bash
npx skills add isatimur/screenplay-md
```

Command line (Node 20 or newer):

```bash
npx screenplay-md render notes.json --out card.html
```

## Ask your agent

> Make a card for Saturday's seed swap at the allotments. Ten till noon, bring labelled envelopes.

The skill will:

1. Ask for the details it does not have yet.
2. Write a small JSON file next to your notes.
3. Validate it and fix every problem it finds.
4. Show your text in every theme, so you can pick one.
5. Render the page and open it for you to print.

The skill never invents dates, prices or names.

## Themes

| | |
| --- | --- |
| ![Ruled theme: typewriter text on a ruled index card](site/shots/ruled.jpg) **ruled**: typewriter type on a ruled index card | ![Signal theme: condensed black headline and one orange label](site/shots/signal.jpg) **signal**: Swiss poster, loud headline |

More in [skills/screenplay-md/references/themes.md](skills/screenplay-md/references/themes.md).

## Use the CLI

From a clone, run `node cli/screenplay-md.mjs <command>`.

```text
screenplay-md validate <card.json>
screenplay-md render   <card.json> [--theme ruled|signal] [--paper a6|a4|letter] [--out card.html]
screenplay-md preview  <card.json> [--themes a,b] [--out previews.html]
screenplay-md pdf      <card.html> [--out card.pdf]    # only when Playwright is installed
screenplay-md themes
```

The input format is in [skills/screenplay-md/references/schema.md](skills/screenplay-md/references/schema.md) and [schema/screenplay-md.schema.json](schema/screenplay-md.schema.json). The example in [examples/](examples/) is fictional.

## Develop

Run `npm install` once. It fetches [skill-kit](https://github.com/isatimur/skill-kit), which runs the checks below.

```bash
npm test             # engine, XSS, CLI and repo tests (node --test)
npm run check        # manifests, versions, layout, site links, npm pack contents
npm run print-check  # every example x theme x paper prints on one page (needs Playwright)
npm run site         # rebuild site/examples, site/shots and the sitemap (needs Playwright)
npm run og           # rebuild og.png, the favicons and the plugin icon (needs Playwright)
npm run shots        # screenshot the site at 1440, 768 and 390 px (needs Playwright)
```

Set `PLAYWRIGHT_PATH` if Playwright is installed where Node cannot find it. See [CONTRIBUTING.md](CONTRIBUTING.md).

## More agent skills

[presentation-md](https://github.com/isatimur/presentation-md) (slide decks), [menu-md](https://github.com/isatimur/menu-md) (menus), [invoice-md](https://github.com/isatimur/invoice-md) (invoices) and [certificate-md](https://github.com/isatimur/certificate-md) (certificates).

## License

MIT. See [LICENSE](LICENSE). Report security problems in private, as [SECURITY.md](SECURITY.md) explains.

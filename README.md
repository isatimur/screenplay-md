# screenplay-md

[![CI](https://github.com/isatimur/screenplay-md/actions/workflows/ci.yml/badge.svg)](https://github.com/isatimur/screenplay-md/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
[![Release](https://img.shields.io/github/v/release/isatimur/screenplay-md)](https://github.com/isatimur/screenplay-md/releases)
[![Website](https://img.shields.io/badge/site-isatimur.github.io-17181b)](https://isatimur.github.io/screenplay-md/)

Write the scene in plain text, get a correctly formatted screenplay.

![A screenplay page in Courier: centred character names, indented dialogue, two characters who speak at the same time, and numbered scene headings](site/shots/hero-page.jpg)

screenplay-md is an agent skill for Claude Code, Cursor, Codex and other coding agents, with a zero-dependency Node CLI. Website: https://isatimur.github.io/screenplay-md/

## What it does

- Turns a plain-text script in [Fountain](https://fountain.io) into industry-format pages: 12 pt Courier Prime, standard margins and indents, a title page and page numbers.
- Breaks pages as a script should, with `(MORE)` and `(CONT'D)`.
- Writes three formats: a screenplay, a stage-play manuscript, and a reading copy for phones and laptops.
- Ships five themes for the title page and the reading copy. The script pages keep the industry layout.
- Numbers the scenes for a shooting script, on US Letter or A4.
- Sets right-to-left pages for Arabic, Hebrew, Persian and Urdu.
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

## Ask your agent

> Format this scene as a screenplay: a ferry captain finds a stowaway cat on the last crossing of the night.

The skill will:

1. Ask for the details it does not have yet, such as the title and the author.
2. Write the script as a `.fountain` text file you can edit.
3. Validate it, fix every problem it finds, and count the pages.
4. Show title pages in different themes, so you can pick one.
5. Render the script and open it for you to print.

Your dialogue keeps your wording. When you ask the agent to write a scene, it says which parts it invented.

## Write it yourself

```text
Title: The Last Ferry
Credit: Written by
Author: Marta Ellison

EXT. HARROW POINT FERRY SLIP - DUSK

Grey water. A small car ferry rocks against its ramp.

NELL
(to herself)
Six on the dot. Nobody. Lovely.
```

The syntax is in [skills/screenplay-md/references/fountain.md](skills/screenplay-md/references/fountain.md), and the title page keys are in [skills/screenplay-md/references/schema.md](skills/screenplay-md/references/schema.md). The scripts in [examples/](examples/) are original and fictional.

## Themes

| | | |
| --- | --- | --- |
| ![Premiere title page](site/shots/premiere-title.jpg) **premiere**: the plain industry title page | ![Noir title page](site/shots/noir-title.jpg) **noir**: a black poster block and one amber line | ![Marquee title page](site/shots/marquee-title.jpg) **marquee**: an art deco picture house |
| ![Playbill title page](site/shots/playbill-title.jpg) **playbill**: a theatre programme | ![Daylight title page](site/shots/daylight-title.jpg) **daylight**: a festival one-sheet | |

More in [skills/screenplay-md/references/themes.md](skills/screenplay-md/references/themes.md).

## Use the CLI

From a clone, run `node cli/screenplay-md.mjs <command>`.

```text
screenplay-md validate <script.fountain>
screenplay-md render   <script.fountain> [--format screenplay|stageplay|reading] [--theme <id>] [--paper letter|a4] [--scene-numbers] [--out script.html]
screenplay-md preview  <script.fountain> [--themes a,b,c] [--out previews.html]
screenplay-md pdf      <script.html> [--out script.pdf]    # only when Playwright is installed
screenplay-md themes
```

## Develop

Run `npm install` once. It fetches [skill-kit](https://github.com/isatimur/skill-kit), which runs the checks below.

```bash
npm test             # engine, XSS, CLI and repo tests (node --test)
npm run check        # manifests, versions, layout, site links, npm pack contents
npm run print-check  # the examples print on the expected pages (needs Playwright)
npm run site         # rebuild site/examples, site/shots and the sitemap (needs Playwright)
npm run og           # rebuild og.png, the favicons and the plugin icon (needs Playwright)
npm run shots        # screenshot the site at 1440, 768 and 390 px (needs Playwright)
```

Set `PLAYWRIGHT_PATH` if Playwright is installed where Node cannot find it. See [CONTRIBUTING.md](CONTRIBUTING.md).

## More agent skills

[storyboard-md](https://github.com/isatimur/storyboard-md) (storyboards), [comic-md](https://github.com/isatimur/comic-md) (comics), [bookcover-md](https://github.com/isatimur/bookcover-md) (book covers) and [presentation-md](https://github.com/isatimur/presentation-md) (slide decks).

## License

MIT. See [LICENSE](LICENSE). Report security problems in private, as [SECURITY.md](SECURITY.md) explains.

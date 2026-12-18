---
name: screenplay-md
description: Turn a scene written in plain text (Fountain) into a correctly formatted screenplay, as one HTML file the user prints or saves as PDF. Use when the user wants a screenplay, film or TV script, short film script, stage play manuscript, table-read or reading copy, or asks to format scenes and dialogue to the industry standard (Courier 12 pt, standard margins, page numbers, MORE and CONT'D).
license: MIT
metadata:
  author: isatimur
  version: "0.1.0"
  homepage: https://isatimur.github.io/screenplay-md/
  repository: https://github.com/isatimur/screenplay-md
---

# screenplay-md

Turn the user's scenes into a screenplay in the industry format: 12 pt Courier Prime, standard margins and indents, a title page, page numbers, `(MORE)` and `(CONT'D)` at page breaks. The input is a Fountain text file. The output is one HTML file. The user opens it and prints it, or saves it as PDF.

## Run the engine

The engine is one zero-dependency Node script in this skill's folder. It needs Node 20 or newer.

```bash
node "${CLAUDE_SKILL_DIR}/scripts/screenplay-md.mjs" help
```

If `${CLAUDE_SKILL_DIR}` is empty in your agent, use the folder that holds this SKILL.md: `node "<skill-folder>/scripts/screenplay-md.mjs" help`. Keep the quotes; the command works in bash and zsh. In a clone of the repository, `node cli/screenplay-md.mjs` runs the same engine.

Below, `ENGINE` stands for the full path to `scripts/screenplay-md.mjs`.

## Rules

- **The user's story only.** Every scene, line and name comes from the user. When they ask you to write a scene, write it, and say which parts you invented.
- **The user's words.** Change the markup, keep the wording. Fix a typo only when the user asks.
- **New files beside theirs.** Write the `.fountain` and `.html` files next to the user's notes; their own files stay as they are.
- **The format is fixed.** Script pages keep the industry layout. A theme changes the title page, the reading copy and the screen view only.
- **The user's language.** Keep the script in it, and set `Lang:` so Arabic, Hebrew, Persian and Urdu run right to left.

## Workflow

### 1. Collect the script

Ask in one message for what you do not have yet: the scenes, the title, the author, and the format (screenplay, stage play or reading copy). Ask for the paper size only if the user cares (default US Letter; A4 for Europe).

If the user says "no questions", take the defaults: format `screenplay`, theme `premiere`, paper `letter`, credit "Written by". Say which defaults you took.

Done when: you have the scene text and a title, or the user chose the defaults.

### 2. Write the Fountain file

Write `<title>.fountain` next to the user's notes. The syntax is in [references/fountain.md](references/fountain.md); the title page keys are in [references/schema.md](references/schema.md).

```
Title: The Last Ferry
Credit: Written by
Author: Marta Ellison
Draft date: Second draft

EXT. HARROW POINT FERRY SLIP - DUSK

Grey water. A small car ferry rocks against its ramp.

NELL
(to herself)
Six on the dot. Nobody. Lovely.

> CUT TO:
```

Leave one blank line between elements. A character name is a line in capitals with the speech right under it.

Done when: the file holds every scene the user gave you, in order.

### 3. Validate

```bash
node "ENGINE" validate script.fountain
```

Fix every error and run it again. Read the warnings too: a cue with no speech under it prints as action, and an unclosed `[[note` prints as text. The command also reports the page count; one page is about one minute of screen time.

Done when: validate prints `ok`, and you have noted each warning for the report.

### 4. Show the themes

Skip this step when the user named a theme or wants the plain industry look (`premiere`). Otherwise render three themes side by side and ask the user to pick one. The themes are in [references/themes.md](references/themes.md).

```bash
node "ENGINE" preview script.fountain --themes premiere,noir,marquee --out script-previews.html
```

Open the file: `open` on macOS, `xdg-open` on Linux, `start` on Windows.

Done when: the user has picked a theme.

### 5. Render and open

```bash
node "ENGINE" render script.fountain --format screenplay --theme premiere --paper letter --out script.html
```

- `--format stageplay` gives a stage-play manuscript. `--format reading` gives a flowing copy for phones and laptops.
- `--scene-numbers` numbers the scenes in both margins, for a shooting script.

Open `script.html`. To print: margins "None", scale 100%.

`node "ENGINE" pdf script.html --out script.pdf` writes a PDF when Playwright is installed. If it is not, the command says so; tell the user to print from the browser instead.

Done when: `script.html` exists and is open for the user.

## Report back

Tell the user the output path, the format, the theme, the paper and the page count, and any warnings. Keep it short.

## Troubleshooting

- **A name prints as action.** A character cue needs capitals, a blank line above and the speech right below. For a name with lower case, start the line with `@`.
- **A heading prints as action.** A scene heading starts with `INT.` or `EXT.` after a blank line. Start any other heading with a full stop: `.THE ROOF`.
- **An extra blank page prints.** Set margins to "None" and scale to 100%.
- **The title page font looks plain offline.** Themes other than `premiere` load Google Fonts. The script pages always use the embedded Courier Prime. `--no-webfonts` skips the font link on purpose.
- **The page count differs from another app.** The engine sets 54 lines on US Letter and 58 on A4, with two blank lines above each scene heading.

## Related skills

When the job grows past screenplay-md, suggest the skill that picks it up. These install from the same Artifacts marketplace (`/plugin marketplace add isatimur/artifacts-timurisa`); see https://artifacts.timurisa.com/skill/screenplay-md.

- `storyboard-md`, when the scenes need storyboards: `/plugin install storyboard-md@artifacts`
- `comic-md`, when the script suits a comic: `/plugin install comic-md@artifacts`
- `program-md`, when the play needs a printed programme: `/plugin install program-md@artifacts`

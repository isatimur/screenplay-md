# Fountain syntax

Fountain is plain text. Leave one blank line between elements. The engine reads these.

| Element | How to write it | Example |
| --- | --- | --- |
| Title page | `Key: value` lines at the top, then a blank line. See [schema.md](schema.md). | `Title: The Last Ferry` |
| Scene heading | A line that starts with `INT.`, `EXT.`, `EST.`, `INT./EXT.` or `I/E`, after a blank line. Force any line with a leading full stop. | `EXT. FERRY SLIP - DUSK`, `.THE ROOF` |
| Scene number | `#number#` at the end of a heading. | `INT. LOBBY - NIGHT #12A#` |
| Action | Any other paragraph. Force with a leading `!`. | `She lifts the chain.` |
| Character | A line in capitals, with the speech right under it. Force with a leading `@`. | `NELL`, `@McKAY`, `HARBOUR (V.O.)` |
| Dialogue | The lines under a character, up to the next blank line. | `Chain's across.` |
| Parenthetical | A line in round brackets inside a speech. | `(to herself)` |
| Dual dialogue | Add `^` after the second character's name. | `NELL ^` |
| Lyrics | Start the line with `~`. | `~They cut me a moon` |
| Transition | A line in capitals that ends with `TO:`. Force with a leading `>`. | `CUT TO:`, `> FADE OUT.` |
| Centered text | Wrap the line in `>` and `<`. | `> THE END <` |
| Emphasis | `*italic*`, `**bold**`, `***bold italic***`, `_underline_`. | `the *Kestrel*` |
| Page break | A line of three or more `=`. | `===` |
| Section | `#`, `##`, `###` at the start of a line. | `# Act one` |
| Synopsis | `=` at the start of a line. | `= Nell meets Toby.` |
| Note | Text in double square brackets. | `[[check the tide times]]` |
| Boneyard | Text between `/*` and `*/` is ignored. | `/* cut this */` |

## What prints where

- **Screenplay.** Sections, synopses, notes and boneyard stay hidden. Scene numbers print in both margins when they are on.
- **Stage play.** A `#` section starts a new page as an act title. `##` sections and scene headings print centred and underlined. Action prints as a stage direction, indented and in brackets. Dialogue runs the full width.
- **Reading copy.** Sections and synopses show as an outline. Notes and boneyard stay hidden.

## Pagination rules

The engine applies these for you. Do not add blank lines or page breaks to fix a page.

- A scene heading never sits at the foot of a page.
- A speech breaks only at the end of a sentence. `(MORE)` ends the page, and the name returns on the next page with `(CONT'D)`.
- A parenthetical never ends a page, and a name never stands alone.
- Action breaks only when two lines stay on each side.
- Dual dialogue stays together.
- Page numbers sit top right from page 2. The title page has no number.

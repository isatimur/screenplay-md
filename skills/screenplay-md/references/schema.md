# Title page keys

The title page is a block of `Key: value` lines at the top of the Fountain file. It ends at the first blank line. Keys are not case sensitive. For a value of more than one line, leave the key line empty and indent each line with four spaces.

```
Title: Night Desk
Credit: Screenplay by
Author: Idris Okafor
Source: From a story by Idris Okafor and Wen Halloran
Draft date: Shooting draft, 2 June
Contact:
    Lantern Row Pictures
    desk@lanternrow.example.com
Theme: noir
Paper: a4
```

## Printed keys

| Key | Prints |
| --- | --- |
| `Title` | The title. Without it there is no title page, and validate warns. |
| `Credit` | The line above the author. Default "Written by". |
| `Author` | The author. `Authors` works too. One name per line. |
| `Source` | A line under the author, such as "Based on the novel by ...". |
| `Draft date` | Foot of the title page, right side. |
| `Revision` | Under the draft date. |
| `Copyright` | Under the revision. |
| `Notes` | A short note for the reader, foot of the title page. |
| `Contact` | Foot of the title page, left side. |

Other keys are allowed. They do not print, and validate lists them in a warning.

## Option keys

Each option also exists as a command-line flag. The flag wins.

| Key | Values | Default | Flag |
| --- | --- | --- | --- |
| `Format` | `screenplay`, `stageplay`, `reading` | `screenplay` | `--format` |
| `Theme` | `premiere`, `noir`, `marquee`, `playbill`, `daylight` | `premiere` | `--theme` |
| `Paper` | `letter`, `a4` | `letter` | `--paper` |
| `Scene Numbers` | `on`, `off` | `on` when a heading carries `#number#` | `--scene-numbers`, `--no-scene-numbers` |
| `Lang` | a BCP 47 tag such as `en`, `pt-BR`, `he` | `en` | none |

`Lang` sets the page language. Arabic (`ar`), Hebrew (`he`), Persian (`fa`) and Urdu (`ur`) mirror the page: the text block, the indents and the page number. With no `Lang`, the engine reads the direction from the script text.

A wrong value is an error, and the message lists the values to use.

The same keys are in [../schema.json](../schema.json) as a JSON Schema.

## Page format

| Measure | Screenplay | Stage play |
| --- | --- | --- |
| Type | Courier Prime 12 pt, 6 lines to the inch | the same |
| Left margin | 1.5 in | 1.5 in |
| Text width | 6 in (60 characters) | 6 in |
| Top and bottom margin | 1 in | 1 in |
| Lines per page | 54 on US Letter, 58 on A4 | the same |
| Action | full width | indented 2 in, in brackets |
| Character name | 3.7 in from the page edge | 4 in from the page edge |
| Dialogue | 2.5 in from the page edge, 35 characters wide | full width |
| Parenthetical | 3.1 in from the page edge | 3 in from the page edge |
| Transition | flush right | flush right |
| Page number | top right, from page 2 | the same |

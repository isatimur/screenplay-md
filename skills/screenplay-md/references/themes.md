# Themes

A theme styles three things: the title page, the reading copy and the screen view around the pages. The script pages keep the industry format in every theme. List the themes with `node "ENGINE" themes`.

| Theme | Look | Good for |
| --- | --- | --- |
| `premiere` | The industry title page in Courier Prime. Off-white paper on a black screen, one cinema red. | Submissions, competitions, anything a reader or agent will judge. The safe default. |
| `noir` | A black poster block with a tall condensed headline, mono credits and one amber line. | Thrillers, crime, a pitch pack that needs a cover. |
| `marquee` | Art deco picture house: sunburst, bulb rows and a double frame in navy and gold. | Musicals, comedies, period pieces. |
| `playbill` | A theatre programme: heavy didone title, Caslon credits, a green band and brass stars. | Stage plays and table reads. |
| `daylight` | A festival one-sheet: large light serif title low on the page, a blue sun, small sans credits. | Shorts, indie drama, a reading copy for phones. |

## Pick a theme

- The user named one: use it.
- The script goes to a competition, an agent or a producer: `premiere`. Readers expect the plain title page.
- A stage play: `playbill`.
- A reading copy to share on screen: `daylight` for light, `premiere` or `noir` for dark.
- Not sure: render the preview and let the user choose.

## Print

Every theme prints the title page on white paper. `noir` swaps its black block for a black rule, so it does not flood the page with ink. Themes other than `premiere` load their title fonts from Google Fonts; the script pages always use the embedded Courier Prime.

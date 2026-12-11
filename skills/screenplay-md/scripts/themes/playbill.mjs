// playbill: a theatre programme. Heavy didone title, Caslon credits, a green band and brass stars on ivory.

export default {
  id: 'playbill',
  label: 'Playbill',
  mood: 'Theatre programme: heavy didone title, Caslon credits, green band and brass stars.',
  fonts: 'https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,700;0,900;1,900&family=Libre+Caslon+Text:ital,wght@0,400;0,700;1,400&display=swap',
  css: `
$ { --bg: #0f3329; --glow: radial-gradient(100% 70% at 50% 0%, #1b5142 0%, #0c2a22 75%); --paper: #f8f4e9; --accent: #b08a3c; --green: #123f31;
  --bar-bg: rgba(12,42,34,.95); --bar-ink: #f8f4e9; --bar-line: #2a5f50; --btn-bg: #f8f4e9; --btn-ink: #123f31;
  --ui: "Libre Caslon Text", "Big Caslon", Georgia, serif; --shadow: 0 1px 2px rgba(0,0,0,.4), 0 26px 54px rgba(0,0,0,.45); }
$ .tp { padding: 0 1in .7in; text-align: center; color: #171612; font: 400 10pt/1.6 "Libre Caslon Text", "Big Caslon", Georgia, serif; border-bottom: .26in solid var(--green); }
$ .tp-deco { display: none; }
$ .tp-kind { margin: 0 -1in; padding: .78in 0 .5in; background: var(--green); color: #f8f4e9; font-style: italic; font-size: 15pt; letter-spacing: .02em; box-shadow: 0 5pt 0 var(--paper), 0 6.5pt 0 var(--accent); }
$ .tp-kind::before { content: "A "; }
$ .tp-main { margin: auto 0; padding: .3in 0; }
$ .tp-title { font: 900 60pt/.98 "Playfair Display", "Bodoni 72", Didot, Georgia, serif; letter-spacing: -.012em; margin: 0; overflow-wrap: anywhere; }
$ .tp[data-len="m"] .tp-title { font-size: 44pt; }
$ .tp[data-len="l"] .tp-title { font-size: 30pt; line-height: 1.05; }
$ .tp-title::after { content: "\\2726\\2002\\2726\\2002\\2726"; display: block; font: 400 12pt/1 Georgia, serif; letter-spacing: 0; color: var(--accent); margin: .36in 0 .3in; }
$ .tp-credit { margin: 0 0 6pt; font-style: italic; font-size: 13pt; }
$ .tp-author { font: 700 22pt/1.15 "Playfair Display", "Bodoni 72", Didot, Georgia, serif; }
$ .tp-source { margin-top: 12pt; font-style: italic; }
$ .tp-foot { display: flex; justify-content: space-between; align-items: flex-end; gap: .4in; text-align: start; padding-top: .16in; border-top: 3pt double #171612; font-size: 9.5pt; }
$ .tp-meta { text-align: end; }
@media print { $ .tp-kind { box-shadow: 0 5pt 0 #fff, 0 6.5pt 0 var(--accent); } }

$ { --r-bg: #f8f4e9; --r-ink: #1a1915; --r-muted: #6b6759; --r-line: #d9d2bd;
  --r-font: "Libre Caslon Text", "Big Caslon", Georgia, serif; --r-size: 1.09rem; --m-font: "Playfair Display", "Bodoni 72", Didot, Georgia, serif; --m-weight: 900; }
$[data-format="reading"] { --bar-bg: rgba(18,63,49,.97); }
$ .rt { text-align: center; border-bottom: 3px double var(--r-ink); }
$ .rt .tp-title { font-size: clamp(2.6rem, 10vw, 5.2rem); line-height: .98; letter-spacing: -.012em; }
$ .rt .tp-kind { font-style: italic; color: var(--green); }
$ .rt .tp-credit { font-style: italic; }
$ .rt .tp-author { font: 700 1.5rem/1.2 var(--m-font); }
$ .r-scene { font: italic 900 1.55rem/1.15 "Playfair Display", "Bodoni 72", Didot, Georgia, serif; color: var(--green); }
$ .r-cue { font-weight: 700; font-variant-caps: all-small-caps; letter-spacing: .1em; font-size: 1.05rem; color: var(--green); }
$ .r-paren { font-style: italic; }
$ .r-section { font: 700 1rem/1.3 var(--m-font); text-align: center; letter-spacing: .3em; text-transform: uppercase; color: var(--accent); }
$ .r-action { font-style: italic; color: #3a382f; }
`,
};

// daylight: a modern festival one-sheet. Large light serif title low on the page, a blue sun, small sans credits.

export default {
  id: 'daylight',
  label: 'Daylight',
  mood: 'Festival one-sheet: large light serif title, a blue sun, small sans credits on white.',
  fonts: 'https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&family=DM+Sans:wght@400;500;700&display=swap',
  css: `
$ { --bg: #e3e9f4; --glow: linear-gradient(180deg, #edf1f8, #d9e1ef); --paper: #ffffff; --accent: #2456e6; --ink: #0b1020;
  --bar-bg: rgba(255,255,255,.92); --bar-ink: #0b1020; --bar-line: #cfd7e6; --btn-bg: #2456e6; --btn-ink: #ffffff;
  --ui: "DM Sans", "Helvetica Neue", Arial, sans-serif; --shadow: 0 1px 2px rgba(20,35,80,.1), 0 22px 48px rgba(20,35,80,.18); }
$ .tp { padding: .9in; color: var(--ink); font: 400 9.5pt/1.55 "DM Sans", "Helvetica Neue", Arial, sans-serif; }
$ .tp-deco i:first-child { position: absolute; top: -.7in; inset-inline-end: -.7in; width: 3.3in; height: 3.3in; border-radius: 50%; background: var(--accent); }
$ .tp-deco i:last-child { position: absolute; top: 2.75in; inset-inline-end: 2.3in; width: .34in; height: .34in; border-radius: 50%; border: 1.5pt solid var(--accent); }
$ .tp-kind { margin: 0; text-transform: uppercase; letter-spacing: .2em; font-weight: 700; font-size: 8.5pt; }
$ .tp-kind::before { content: ""; display: inline-block; width: .09in; height: .09in; border-radius: 50%; background: var(--accent); margin-inline-end: .1in; }
$ .tp-main { margin-top: auto; }
$ .tp-title { font: 400 86pt/.9 "Instrument Serif", "Times New Roman", Georgia, serif; letter-spacing: -.02em; margin: 0 0 .4in; overflow-wrap: anywhere; }
$ .tp[data-len="m"] .tp-title { font-size: 62pt; }
$ .tp[data-len="l"] .tp-title { font-size: 42pt; line-height: .98; }
$ .tp-credit { margin: 0 0 2pt; text-transform: uppercase; letter-spacing: .2em; font-size: 8pt; color: #5b6478; }
$ .tp-author { font: italic 400 26pt/1.1 "Instrument Serif", "Times New Roman", Georgia, serif; }
$ .tp-source { margin-top: 8pt; color: #5b6478; }
$ .tp-foot { margin-top: .5in; padding-top: .18in; border-top: 1pt solid var(--ink); display: flex; justify-content: space-between; align-items: flex-start; gap: .4in; }
$ .tp-meta { text-align: end; }

$ { --r-bg: #ffffff; --r-ink: #0b1020; --r-muted: #5b6478; --r-line: #dfe5f0;
  --r-font: "DM Sans", "Helvetica Neue", Arial, sans-serif; --r-size: 1.0625rem; --m-font: "Instrument Serif", "Times New Roman", Georgia, serif; --m-weight: 400; }
$ .rt .tp-title { font-size: clamp(3rem, 12vw, 6.4rem); line-height: .92; letter-spacing: -.02em; }
$ .rt .tp-kind, $ .rt .tp-credit { text-transform: uppercase; letter-spacing: .2em; font-size: .72rem; font-weight: 700; color: var(--r-muted); }
$ .rt .tp-author { font: italic 400 1.9rem/1.1 var(--m-font); }
$ .rt { border-bottom: 1px solid var(--r-ink); }
$ .r-scene { font: 400 1.9rem/1.1 "Instrument Serif", "Times New Roman", Georgia, serif; letter-spacing: -.01em; }
$ .r-scene .r-num { color: var(--accent); }
$ .r-cue { font-weight: 700; font-size: .74rem; letter-spacing: .16em; color: var(--accent); }
$ .r-paren { color: var(--r-muted); }
$ .r-section { font-weight: 700; font-size: .74rem; letter-spacing: .2em; text-transform: uppercase; color: var(--accent); }
$ .r-speech { border-inline-start: 2px solid var(--r-line); padding-inline-start: 1.1rem; margin-inline-start: 0; }
`,
};

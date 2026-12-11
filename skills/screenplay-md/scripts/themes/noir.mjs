// noir: a black poster block with a condensed headline, mono credits and one amber line. Light through blinds on screen.

export default {
  id: 'noir',
  label: 'Noir',
  mood: 'Poster block with a tall condensed headline, mono credits, one amber line.',
  fonts: 'https://fonts.googleapis.com/css2?family=Bebas+Neue&family=IBM+Plex+Mono:wght@400;500&family=IBM+Plex+Serif:ital,wght@0,400;0,600;1,400&display=swap',
  css: `
$ { --bg: #17181a; --glow: repeating-linear-gradient(172deg, rgba(255,255,255,.04) 0 16px, rgba(255,255,255,0) 16px 46px), linear-gradient(180deg, #202124, #121314);
  --paper: #f5f4f0; --accent: #f2b632; --bar-bg: rgba(18,19,20,.94); --bar-ink: #f5f4f0; --bar-line: #33353a; --btn-bg: #f2b632; --btn-ink: #121314;
  --ui: "IBM Plex Mono", ui-monospace, Menlo, monospace; --shadow: 0 1px 2px rgba(0,0,0,.5), 0 26px 50px rgba(0,0,0,.5); }
$ .tp { padding: 0; font: 9.5pt/1.55 "IBM Plex Mono", ui-monospace, Menlo, monospace; color: #121314; }
$ .tp-deco { display: none; }
$ .tp-kind { position: absolute; top: .85in; inset-inline-start: .9in; margin: 0; color: var(--accent); letter-spacing: .32em; text-transform: uppercase; font-weight: 500; z-index: 1; }
$ .tp-main { flex: 0 0 64%; background: #0d0d0e; color: #fff; display: flex; flex-direction: column; justify-content: flex-end; padding: 1.4in .9in .6in; border-bottom: .2in solid var(--accent); }
$ .tp-title { font: 400 84pt/.88 "Bebas Neue", "Arial Narrow", Impact, sans-serif; letter-spacing: .01em; text-transform: uppercase; margin: 0 0 .35in; overflow-wrap: anywhere; }
$ .tp[data-len="m"] .tp-title { font-size: 62pt; }
$ .tp[data-len="l"] .tp-title { font-size: 42pt; line-height: .95; }
$ .tp-credit { margin: 0 0 4pt; color: var(--accent); letter-spacing: .24em; text-transform: uppercase; }
$ .tp-author { font: 400 24pt/1.05 "Bebas Neue", "Arial Narrow", Impact, sans-serif; letter-spacing: .04em; }
$ .tp-source { margin-top: 8pt; color: #b9b9b4; }
$ .tp-foot { margin-top: auto; padding: 0 .9in .85in; display: flex; justify-content: space-between; align-items: flex-end; gap: .5in; }
$ .tp-meta { text-align: end; }
@media print {
  $ .tp-main { background: #fff; color: #0d0d0e; border-top: .28in solid #0d0d0e; border-bottom-color: #0d0d0e; border-bottom-width: 3pt; }
  $ .tp-kind { color: #0d0d0e; top: 1.1in; }
  $ .tp-credit { color: #0d0d0e; }
  $ .tp-source { color: #444; }
}

$ { --r-bg: #121314; --r-ink: #e8e6e1; --r-muted: #96948e; --r-line: #33353a;
  --r-font: "IBM Plex Serif", Georgia, serif; --r-size: 1.0625rem; --m-font: "Bebas Neue", "Arial Narrow", Impact, sans-serif; --m-weight: 400; }
$ .rt .tp-title { font-size: clamp(3.4rem, 14vw, 7.5rem); line-height: .88; text-transform: uppercase; letter-spacing: .01em; }
$ .rt .tp-credit, $ .rt .tp-kind { font-family: var(--ui); color: var(--accent); letter-spacing: .24em; text-transform: uppercase; font-size: .75rem; }
$ .rt { border-bottom: 10px solid var(--accent); }
$ .r-scene { font: 400 1.9rem/1.05 "Bebas Neue", "Arial Narrow", Impact, sans-serif; letter-spacing: .04em; color: var(--accent); text-transform: uppercase; }
$ .r-cue { font: 500 .8rem/1.4 var(--ui); letter-spacing: .16em; color: var(--accent); }
$ .r-paren { font-family: var(--ui); font-size: .8rem; }
$ .r-section { font: 500 .78rem/1.4 var(--ui); letter-spacing: .3em; text-transform: uppercase; color: var(--r-muted); }
$ .r-trans { font-family: var(--ui); font-size: .82rem; letter-spacing: .12em; }
`,
};

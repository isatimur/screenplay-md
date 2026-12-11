// premiere: the industry title page in Courier Prime, off-white paper on a black screening room, one cinema red.
// In the CSS, "$" stands for the theme scope.

export default {
  id: 'premiere',
  label: 'Premiere',
  mood: 'Industry title page in Courier Prime. Black, off-white and cinema red.',
  fonts: '',
  css: `
$ { --bg: #0b0b0b; --glow: radial-gradient(120% 80% at 50% 0%, #1d1c1a 0%, #0b0b0b 60%); --paper: #ece7dc; --accent: #b3261e;
  --bar-bg: rgba(11,11,11,.92); --bar-ink: #ece7dc; --bar-line: #2a2927; --btn-bg: #b3261e; --btn-ink: #fff5ee;
  --ui: "Courier Prime", "Courier New", Courier, monospace; --shadow: 0 1px 2px rgba(0,0,0,.5), 0 30px 60px rgba(0,0,0,.55);
  --sheen: linear-gradient(100deg, rgba(255,255,255,.22), rgba(255,255,255,0) 45%, rgba(0,0,0,.05)); }
$ .tp { font: 12pt/12pt "Courier Prime", "Courier New", Courier, monospace; padding: 1in 1in 1in 1.5in; }
$ .tp-kind, $ .tp-deco { display: none; }
$ .tp-main { margin-top: 3in; text-align: center; }
$ .tp-title { font: inherit; font-weight: 700; text-transform: uppercase; text-decoration: underline; text-underline-offset: 2pt; margin: 0 0 36pt; }
$ .tp-credit { margin: 0 0 12pt; }
$ .tp-source { margin-top: 36pt; }
$ .tp-foot { margin-top: auto; display: flex; justify-content: space-between; align-items: flex-end; gap: .5in; }
$ .tp-meta { text-align: end; }

$ { --r-bg: #0b0b0b; --r-ink: #e9e4d8; --r-muted: #9c968a; --r-line: #2a2927;
  --r-font: "Courier Prime", "Courier New", Courier, monospace; --r-size: 1rem; --m-font: "Courier Prime", "Courier New", monospace; --m-weight: 700; }
$ .rt { border-bottom: 0; }
$ .rt .tp-title { font-size: clamp(2rem, 7vw, 3.6rem); line-height: 1.08; text-transform: uppercase; }
$ .rt .tp-title::after { content: ""; display: block; width: 4.5rem; height: 6px; background: var(--accent); margin-top: 1.4rem; border-radius: 1px; }
$ .r-scene { font-weight: 700; text-transform: uppercase; border-inline-start: 5px solid var(--accent); padding-inline-start: .9rem; }
$ .r-cue { font-weight: 700; color: #fff; }
$ .r-section { color: var(--accent); font-weight: 700; text-transform: uppercase; letter-spacing: .12em; font-size: .85rem; }
`,
};

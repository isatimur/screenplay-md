// marquee: an art deco picture-house bill. Sunburst, bulb rows, a double frame, navy and gold on cream.

export default {
  id: 'marquee',
  label: 'Marquee',
  mood: 'Art deco picture house: sunburst, bulb rows and a double frame in navy and gold.',
  fonts: 'https://fonts.googleapis.com/css2?family=Limelight&family=Josefin+Sans:wght@400;600&family=Cormorant+Garamond:ital,wght@0,500;0,700;1,500&display=swap',
  css: `
$ { --bg: #0c1838; --glow: radial-gradient(90% 60% at 50% 0%, rgba(215,161,59,.28), rgba(215,161,59,0) 70%), linear-gradient(180deg, #101f47, #0a1330);
  --paper: #f8f1df; --accent: #d7a13b; --navy: #0f1d44; --bar-bg: rgba(10,19,48,.94); --bar-ink: #f8f1df; --bar-line: #26376b; --btn-bg: #d7a13b; --btn-ink: #0a1330;
  --ui: "Josefin Sans", "Gill Sans", "Century Gothic", sans-serif; --shadow: 0 1px 2px rgba(0,0,0,.4), 0 26px 54px rgba(0,0,0,.5); }
$ .tp { padding: 1.25in 1.2in 1.15in; text-align: center; color: var(--navy); font: 400 9.5pt/1.6 "Josefin Sans", "Gill Sans", "Century Gothic", sans-serif; letter-spacing: .08em; }
$ .tp::before, $ .tp::after { content: ""; position: absolute; pointer-events: none; }
$ .tp::before { inset: .45in; border: 2.5pt solid var(--navy); }
$ .tp::after { inset: .56in; border: .75pt solid var(--accent); }
$ .tp-deco i { position: absolute; inset-inline: .95in; height: .14in; background: radial-gradient(circle, var(--accent) 0 36%, rgba(215,161,59,0) 40%) 0 0 / .28in .14in repeat-x; }
$ .tp-deco i:first-child { top: .78in; }
$ .tp-deco i:last-child { bottom: .78in; }
$ .tp-kind { margin: .1in 0 0; text-transform: uppercase; letter-spacing: .46em; font-weight: 600; }
$ .tp-kind::before, $ .tp-kind::after { content: ""; display: inline-block; width: .5in; height: .75pt; background: var(--accent); vertical-align: middle; margin: 0 .16in; }
$ .tp-main { margin: auto 0; }
$ .tp-main::before { content: ""; display: block; width: 2.6in; height: 1.3in; margin: 0 auto .42in; border-radius: 2.6in 2.6in 0 0;
  background: radial-gradient(circle at 50% 100%, var(--paper) 0 22%, rgba(248,241,223,0) 23%), repeating-conic-gradient(from -90deg at 50% 100%, var(--accent) 0 5deg, rgba(215,161,59,0) 5deg 10deg); border-bottom: 2pt solid var(--navy); }
$ .tp-title { font: 400 44pt/1.08 "Limelight", "Copperplate", Georgia, serif; letter-spacing: .01em; margin: 0 0 .4in; overflow-wrap: anywhere; text-transform: uppercase; }
$ .tp[data-len="m"] .tp-title { font-size: 34pt; }
$ .tp[data-len="l"] .tp-title { font-size: 25pt; }
$ .tp-credit { margin: 0 0 4pt; text-transform: uppercase; letter-spacing: .4em; font-size: 8.5pt; }
$ .tp-author { font: italic 500 23pt/1.2 "Cormorant Garamond", Garamond, Georgia, serif; letter-spacing: 0; }
$ .tp-source { margin-top: 10pt; font: italic 500 13pt/1.3 "Cormorant Garamond", Garamond, Georgia, serif; letter-spacing: 0; }
$ .tp-foot { display: flex; justify-content: space-between; align-items: flex-end; gap: .4in; text-align: start; font-size: 8.5pt; padding-top: .14in; border-top: .75pt solid var(--accent); }
$ .tp-meta { text-align: end; }
@media print { $ .tp-main::before { background: radial-gradient(circle at 50% 100%, #fff 0 22%, rgba(255,255,255,0) 23%), repeating-conic-gradient(from -90deg at 50% 100%, var(--accent) 0 5deg, rgba(215,161,59,0) 5deg 10deg); } }

$ { --r-bg: #0c1838; --r-ink: #f4ecd8; --r-muted: #a9b0c9; --r-line: #2a3b70;
  --r-font: "Cormorant Garamond", Garamond, Georgia, serif; --r-size: 1.3rem; --m-font: "Limelight", "Copperplate", Georgia, serif; --m-weight: 400; }
$ .rt { text-align: center; border-bottom: 0; background: radial-gradient(circle, var(--accent) 0 34%, rgba(215,161,59,0) 38%) 50% 100% / 26px 12px repeat-x; padding-bottom: 3rem; }
$ .rt .tp-title { font-size: clamp(2.2rem, 8vw, 4.4rem); line-height: 1.08; color: var(--accent); text-transform: uppercase; }
$ .rt .tp-credit, $ .rt .tp-kind { font-family: var(--ui); letter-spacing: .4em; text-transform: uppercase; font-size: .72rem; }
$ .rt .tp-author { font-style: italic; font-size: 1.7rem; }
$ .r-scene { font: 600 .82rem/1.5 var(--ui); letter-spacing: .3em; text-transform: uppercase; color: var(--accent); text-align: center; display: flex; align-items: center; gap: 1rem; }
$ .r-scene::before, $ .r-scene::after { content: ""; flex: 1; height: 1px; background: var(--r-line); }
$ .r-speech { text-align: center; }
$ .r-cue { font: 600 .78rem/1.5 var(--ui); letter-spacing: .28em; color: var(--accent); }
$ .r-paren { font-style: italic; }
$ .r-section { font: 400 1.5rem/1.2 "Limelight", Georgia, serif; text-align: center; color: var(--accent); }
$ .r-trans { font: 600 .78rem/1.5 var(--ui); letter-spacing: .28em; }
`,
};

// Theme registry. A theme styles the title page, the reading copy and the screen view.
// The script pages keep the industry format in every theme.
// To add a theme: copy a theme file, give it a new id, import it here,
// and add the id to the "theme" enum in both schema files.

import premiere from './premiere.mjs';
import noir from './noir.mjs';
import marquee from './marquee.mjs';
import playbill from './playbill.mjs';
import daylight from './daylight.mjs';

// "$" is the theme scope. Title page parts are styled only inside a page (.tp), so the reading copy keeps its own masthead.
const scoped = (t) => ({ ...t, css: t.css.replaceAll('$ .tp-', '$ .tp .tp-').replaceAll('$', `[data-theme="${t.id}"]`) });

export const THEMES = Object.fromEntries([premiere, noir, marquee, playbill, daylight].map((t) => [t.id, scoped(t)]));
export const THEME_IDS = Object.keys(THEMES);
export const DEFAULT_THEME = 'premiere';

// Courier Prime, embedded in every output file so the page measures the same on every machine.
// Courier Prime is under the SIL Open Font License 1.1 (see ../fonts/OFL.txt).

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const dir = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'fonts');
const FACES = [
  ['CourierPrime-Regular.woff2', 400, 'normal'],
  ['CourierPrime-Bold.woff2', 700, 'normal'],
  ['CourierPrime-Italic.woff2', 400, 'italic'],
  ['CourierPrime-BoldItalic.woff2', 700, 'italic'],
];
let cache = null;

/** The @font-face rules for Courier Prime, as data URIs. */
export function courierPrimeCss() {
  if (cache) return cache;
  cache = FACES.map(([file, weight, style]) => {
    const data = fs.readFileSync(path.join(dir, file)).toString('base64');
    return `@font-face{font-family:"Courier Prime";font-weight:${weight};font-style:${style};font-display:block;src:url(data:font/woff2;base64,${data}) format("woff2")}`;
  }).join('\n');
  return cache;
}

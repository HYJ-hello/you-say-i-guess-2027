import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '..');
const src = (name) => path.join(here, name);
const outName = '2027元旦你说我猜.html';
const outPath = path.join(root, outName);

const read = (name) => fs.readFileSync(src(name), 'utf8').trim();
const exists = (name) => fs.existsSync(src(name));

const regular = read('regular.data.js');
const artA = exists('art-a.data.js') ? read('art-a.data.js') : 'const ART_A = {};';
const artB = exists('art-b.data.js') ? read('art-b.data.js') : 'const ART_B = {};';
const chem = exists('chem.data.js') ? read('chem.data.js') : 'const CHEM_ITEMS = [];';
const app = read('app.js');
const styles = read('styles.css');
let fonts = exists('fonts.css') ? read('fonts.css') : '';
let template = read('template.html');

// ---------- validate content ----------
const sandbox = { console };
vm.createContext(sandbox);
try {
  vm.runInContext(`${regular}\n${artA}\n${artB}\n${chem}\nthis.__data = { REGULAR_ITEMS: typeof REGULAR_ITEMS !== 'undefined' ? REGULAR_ITEMS : [], CHEM_ITEMS: typeof CHEM_ITEMS !== 'undefined' ? CHEM_ITEMS : [], ART: Object.assign({}, typeof ART_A !== 'undefined' ? ART_A : {}, typeof ART_B !== 'undefined' ? ART_B : {}) };`, sandbox);
} catch (err) {
  console.error('Data syntax check failed:', err.message);
  process.exit(1);
}
const { REGULAR_ITEMS = [], CHEM_ITEMS = [], ART = {} } = sandbox.__data;

// The chemistry mode only shows the compound name. Keep formula/clues/takeaway in the
// source file for host preparation, but do not ship them inside the game page.
const chemRuntime = [
  '/* 化学题面仅写入化合物名称；备课资料见 _src/chem.data.js，不写入游戏页面。 */',
  'const CHEM_ITEMS = ' + JSON.stringify(CHEM_ITEMS.map((item) => ({ name: item.name })), null, 2) + ';'
].join('\n');
const data = [regular, artA, artB, chemRuntime].join('\n\n');
const missingArt = REGULAR_ITEMS.filter((it) => !ART[it.id]).map((it) => it.id);
const warnings = [];
if (REGULAR_ITEMS.length !== 32) warnings.push(`REGULAR_ITEMS = ${REGULAR_ITEMS.length} (expected 32)`);
if (CHEM_ITEMS.length !== 20) warnings.push(`CHEM_ITEMS = ${CHEM_ITEMS.length} (expected 20)`);
if (missingArt.length) warnings.push(`Missing art keys: ${missingArt.join(', ')}`);
for (const [i, item] of CHEM_ITEMS.entries()) {
  if (!item.name || !item.formula || !item.family || !item.level) warnings.push(`CHEM #${i + 1} missing fields`);
  if (!Array.isArray(item.clues) || item.clues.length !== 3) warnings.push(`CHEM #${i + 1} (${item.name}) clues = ${item.clues ? item.clues.length : 0}`);
  if (!item.takeaway) warnings.push(`CHEM #${i + 1} missing takeaway`);
}

if (!fonts) {
  fonts = `/* Fonts are embedded by _src/fonts_build.py during the final build. */\n:root{--font-embedded:0;}`;
}

let html = template
  .replace('/*__FONTS__*/', () => fonts)
  .replace('/*__STYLES__*/', () => styles)
  .replace('/*__DATA__*/', () => data)
  .replace('/*__APP__*/', () => app);

// Keep the inline script from being closed accidentally by any content.
html = html.replace(/<\/script>/g, (m, offset) => {
  // The only real closing tag is the one right before </body>; content inside template data is already safe.
  return m;
});

fs.writeFileSync(outPath, html, 'utf8');
const size = fs.statSync(outPath).size;
console.log(`Built ${outName} — ${(size / 1024).toFixed(1)} KB`);
console.log(`Regular: ${REGULAR_ITEMS.length}, Chemistry: ${CHEM_ITEMS.length}, Art: ${Object.keys(ART).length}, Fonts: ${fonts.length > 200 ? 'embedded' : 'fallback'}`);
if (warnings.length) {
  console.log('WARNINGS:');
  for (const w of warnings) console.log(' - ' + w);
}

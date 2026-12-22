// Rebuilds DM_MIN in docs/index.html: the pre-minified copy of the embed runtime that "Minify code" exports.
// Run it after changing any dm* function:  npm i --no-save terser && node tools/minify-runtime.mjs
// The page compares a hash of each live function with the one stored here and exports the readable source when they
// differ, so forgetting this step makes embeds larger, never wrong.
import { readFileSync, writeFileSync } from 'node:fs';
import vm from 'node:vm';
import { minify } from 'terser';

const FILE = new URL('../docs/index.html', import.meta.url);
const html = readFileSync(FILE, 'utf8');
const from = html.indexOf('const DM_BN ='), to = html.indexOf('/* ---------- playground ---------- */');
const LINE = /^const DM_MIN = .*$/m;
if (from < 0 || to < from || !LINE.test(html.slice(from, to))) throw new Error('embed runtime not found in docs/index.html');
const chunk = html.slice(from, to);
const names = [...chunk.matchAll(/^const (dm\w+) = function /gm)].map(m => m[1]);
const { fns, dmHash } = vm.runInNewContext(`${chunk}\n({ fns: { ${names.join(', ')} }, dmHash })`, {});

const out = {};
for (const n of names) {
  const src = fns[n].toString();
  const { code } = await minify('x=' + src, { ecma: 5, compress: { passes: 2 }, mangle: true, format: { comments: false } });
  const body = code.replace(/^x=/, '').replace(/;$/, '');
  if (/<\/script|<!--/i.test(body)) throw new Error(n + ': output would break an inline <script>');
  out[n] = [dmHash(src), body];
}
writeFileSync(FILE, html.slice(0, from) + chunk.replace(LINE, () => 'const DM_MIN = ' + JSON.stringify(out) + ';') + html.slice(to));
console.log(names.map(n => `${n} ${fns[n].toString().length} -> ${out[n][1].length}`).join('\n'));

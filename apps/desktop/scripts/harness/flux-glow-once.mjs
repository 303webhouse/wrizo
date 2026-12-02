// FLUX'S GLOW IS READ ONCE (Fable, Dec 1, 4:46 pm, on the Glow's read: "flux3-layer.ts's getters call getComputedStyle on every read. Read the four values once per
// repaintGlow and per frame start, and keep them"). The drawing layer's tones carry the glow as getters; each draw reads them for every link, so a read must cost a
// lookup, not a style calculation. BROWSER-FREE: the module is loaded alone (type-stripped by vite's esbuild, as flux3-layer.mjs does), with a document whose
// getComputedStyle counts its calls.
//   O1  the module exports refreshGlow(), the one place the room's four glow values are read
//   O2  a thousand reads of every glow getter, in both tones, cost at most one style read (the first, if nothing has primed it)
//   O3  the values are right: the defaults when the room has none, and the room's own once refreshGlow() has read them
//   O4  refreshGlow() is the one thing that reads again: it costs one style read, and the getters show the new colours after it
//   O5  until refreshGlow() runs the getters keep the colours they had (a glow set on the root in between is not seen: that is what "once" means)
// Run: node scripts/harness/flux-glow-once.mjs   (from apps/desktop; no browser)
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { transformWithEsbuild } from 'vite';

const checks = [];
const ok = (name, pass, detail = '') => { checks.push({ name, pass: !!pass }); console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${detail ? `  [${typeof detail === 'string' ? detail : JSON.stringify(detail)}]` : ''}`); };

const here = path.dirname(fileURLToPath(import.meta.url));
const SRC = path.resolve(here, '..', '..', 'src', 'flux3', 'flux3-layer.ts');
const vars = {};
let calls = 0;
globalThis.document = { documentElement: {} };
globalThis.getComputedStyle = () => { calls += 1; return { getPropertyValue: (n) => vars[n] ?? '' }; };

const out = await transformWithEsbuild(fs.readFileSync(SRC, 'utf8'), 'flux3-layer.ts', { format: 'esm', target: 'es2020' });
const M = await import(`data:text/javascript;base64,${Buffer.from(out.code).toString('base64')}`);

const readAll = () => {
  const seen = [];
  for (const tone of ['dark', 'light']) { const T = M.TONES[tone]; seen.push(T.hot, T.cyan, T.flash, T.glow, T.end); }
  return seen.join('|');
};

ok('O1 the module exports refreshGlow(), the one place the glow is read', typeof M.refreshGlow === 'function');
calls = 0;
let first = '';
for (let i = 0; i < 1000; i++) first = readAll();
ok('O2 a thousand reads of every glow getter, in both tones, cost at most one style read', calls <= 1, { calls });
ok('O3 with no glow on the room the getters give the defaults', /#00C2FF/.test(first) && /0, 194, 255/.test(first) && /#00719C/.test(first) && /0, 150, 200/.test(first), first);

Object.assign(vars, { '--flux-glow': '#FF3E9E', '--flux-glow-rgb': '255, 62, 158', '--flux-glow-deep': '#B01C68', '--flux-glow-edge-rgb': '196, 48, 122' });
const before = readAll();
ok('O5 until refreshGlow() runs the getters keep what they had', before === first);
calls = 0;
if (typeof M.refreshGlow === 'function') M.refreshGlow();
const after = readAll();
for (let i = 0; i < 1000; i++) readAll();
ok('O4 refreshGlow() reads once, and the getters then show the new colours', calls === 1 && /#FF3E9E/.test(after) && /255, 62, 158/.test(after) && /#B01C68/.test(after) && /196, 48, 122/.test(after), { calls, after });

const failed = checks.filter((c) => !c.pass).length;
console.log(`\nFLUX-GLOW-ONCE VERIFY: ${failed ? `FAIL - ${failed}/${checks.length} failed` : `PASS - ${checks.length}/${checks.length}`}`);
process.exit(failed ? 1 : 0);

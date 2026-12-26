// EVERY RULE IN ITS OWN DRAWER (Fable, Dec 26; scripts/css/spread-is.mjs). As the app is built, a rule that ends in :is(.a, .b) is written out as one selector a word, so the browser tries it only on what has
// the class. That may change nothing a rule matches, and nothing of how strong it is. The proofs, over every such selector in our own sheets:
//   SI1  each word of it is written out and none is lost; what can't be written out exactly stays letter for letter (a word a browser may not know, a pseudo-element, a bare :hover)
//   SI2  each is as strong as the one it stands for, by the BROWSER'S own count: laid over each other in both orders, the later wins both times
//   SI3  together they match just what it matched, on a tree made of its own classes, tags and attributes (and most of them do match something there)
//   SI4  the built sheets hold it: no more than ENDS rules that end in :is() with nothing to file them by
//   SI5  the control: with the strength left out of one word, SI2 is red; with a word left out, SI3 is red
// Run: node scripts/harness/spread-is-dec26.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { spread, spreadList, splitTop, lastPart, simples } from '../css/spread-is.mjs';
const { withHarness } = await import('../runtime-verify.mjs');
const HERE = path.dirname(fileURLToPath(import.meta.url)), ROOT = path.resolve(HERE, '../..');
const NAMES = ['SI1', 'SI2', 'SI3', 'SI4', 'SI5'], ENDS = 60;
const checks = [];
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail: typeof detail === 'string' ? detail : JSON.stringify(detail).slice(0, 1400) });

// every selector of ours that is written out, with what stands for it
const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(path.join(d, e.name)) : e.name.endsWith('.css') ? [path.join(d, e.name)] : []));
const rules = [];
for (const f of walk(path.join(ROOT, 'src'))) {
  const css = fs.readFileSync(f, 'utf8').replace(/\/\*[\s\S]*?\*\//g, ' ').replace(/\r/g, '');
  for (const m of css.matchAll(/(^|[{}])\s*([^{}@;]*:is\([^{}]*?)\s*(?=\{)/g)) for (const s of splitTop(m[2], ',')) if (s.includes(':is(')) rules.push(s.trim().replace(/\s+/g, ' '));
}
const all = [...new Set(rules)], pairs = all.map((s) => [s, spread(s)]).filter(([, g]) => g);
const bare = (s) => s.replace(/::[-\w]+(\([^)]*\))?$/, '');

{
  const words = (s) => { const xs = simples(lastPart(s)[1]) ?? []; return xs.filter((x) => x.startsWith(':is(')).map((x) => splitTop(x.slice(4, -1), ',').length); };
  const short = pairs.filter(([s, g]) => !words(s).includes(g.length));
  const kept = ['.z :is(.a, :popover-open)', '.z :is(.a, .b::before)', '.z :is(.a, :hover)', '.z .k:is(.a, .b)', 'a:is(.a, .b)', '.z :is(.a, .b *)', '.z :where(.a, .b)'].filter((s) => spread(s) !== null);
  const said = spreadList('.p :is(.a, .b), .q') ?? [];
  ok(`SI1 ${pairs.length} selectors of ours are written out, a selector a word; what can't be done exactly stays as it stood`, pairs.length > 250 && !short.length && !kept.length && said.join('|') === '.p .a|.p .b|.q', { of: all.length, short: short.slice(0, 3), kept, said });
}

const OVER = `(pairs) => { const bad = []; let read = 0;
  const host = document.createElement('div'), st = document.createElement('style'); document.head.appendChild(st); document.body.appendChild(host);
  // an <i> is matched by :is(i, X) as strongly as X is, whatever X asks for
  for (const [s, got] of pairs) for (const g of got) { const i = document.createElement('i'); host.replaceChildren(i);
    const at = (a, b) => { st.textContent = ':is(i, ' + a + '){--si:1} :is(i, ' + b + '){--si:2}'; return st.sheet.cssRules.length === 2 ? getComputedStyle(i).getPropertyValue('--si').trim() : 'unread'; };
    read += 1; const x = at(s, g), y = at(g, s); if (x !== '2' || y !== '2') bad.push([s.slice(0, 160), g.slice(0, 160), x, y]); }
  st.remove(); host.remove(); return { read, bad: bad.length, first: bad.slice(0, 4) }; }`;
// a tree of what the selector itself speaks of: its classes, tags, ids and attributes, given out by a fixed throw of the dice
const TREE = `(pairs) => { const bad = []; let hits = 0, n = 0; const host = document.createElement('div'); document.body.appendChild(host);
  for (const [s, got] of pairs) { let seed = 7; const rnd = (k) => { seed = (seed * 48271) % 2147483647; return seed % k; };
    const cls = [...new Set([...s.matchAll(/\\.([-\\w]+)/g)].map((m) => m[1]))], ids = [...new Set([...s.matchAll(/#([-\\w]+)/g)].map((m) => m[1]))].filter((x) => x !== '_'), at = [...new Set([...s.matchAll(/\\[([-\\w]+)(?:[~|^$*]?=['"]?([^'"\\]]*)['"]?)?\\]/g)].map((m) => m[1] + '\\n' + (m[2] ?? '')))].map((x) => x.split('\\n'));
    const tags = [...new Set(['div', 'span', ...[...s.replace(/\\[[^\\]]*\\]/g, '').matchAll(/(?:^|[\\s>+~(,])([a-z][a-z0-9]*)(?=[.#:\\s>+~),]|$)/g)].map((m) => m[1])])].filter((t) => !['not', 'is', 'has', 'where', 'html', 'body', 'head'].includes(t));
    host.replaceChildren(); const all = [host];
    for (let i = 0; i < 90; i += 1) { const e = document.createElement(tags[rnd(tags.length)]); for (const c of cls) if (rnd(3) === 0) e.classList.add(c); for (const [k, v] of at) if (rnd(3) === 0) e.setAttribute(k, v); if (ids.length && rnd(4) === 0) e.id = ids[rnd(ids.length)]; all[rnd(all.length)].appendChild(e); all.push(e); }
    // (:root is this window's own; here the tree's top stands for it)
    const q = (x) => x.replace(/:root(?![-\\w])/g, ':scope').replace(/^(:scope)((?:\\[[^\\]]*\\]|:not\\([^)]*\\)|:is\\([^)]*\\)|:scope)*)/, '$1');
    let a, b; try { a = [...host.querySelectorAll(q(s))]; b = new Set(got.flatMap((g) => [...host.querySelectorAll(q(g))])); } catch (e) { bad.push([s.slice(0, 160), String(e).slice(0, 90)]); continue; }
    n += 1; if (a.length) hits += 1; if (a.length !== b.size || a.some((e) => !b.has(e))) bad.push([s.slice(0, 200), a.length, b.size]); }
  host.remove(); return { n, hits, bad: bad.length, first: bad.slice(0, 4) }; }`;

await withHarness(async (app) => {
  const run = (fn, arg) => app.evalJs(`(${fn})(${JSON.stringify(arg)})`);
  const plain = pairs.map(([s, g]) => [bare(s), g.map(bare)]);
  const over = await run(OVER, plain);
  ok('SI2 each is as strong as the one it stands for, by the browser\'s own count, both ways round', over.read >= pairs.length * 2 && over.bad === 0, over);
  const tree = await run(TREE, plain);
  ok('SI3 together they match what it matched, on a tree of its own classes, tags and attributes', tree.bad === 0 && tree.n === plain.length && tree.hits > plain.length * 0.5, tree);

  const built = await app.evalJs(`(() => { const out = []; const go = (rs) => { for (const r of rs) { if (r.selectorText) out.push(r.selectorText); if (r.cssRules?.length) go(r.cssRules); } }; for (const s of document.styleSheets) { try { go(s.cssRules); } catch {} } return out; })()`);
  const ends = built.flatMap((l) => splitTop(l, ',')).map((s) => s.trim()).filter((s) => { const xs = simples(lastPart(s)[1]) ?? []; const e = xs.findIndex((x) => x.startsWith('::')); const own = e < 0 ? xs : xs.slice(0, e); return own.some((x) => /^:is\(/.test(x) && splitTop(x.slice(4, -1), ',').length > 1) && !own.some((x) => x[0] === '.' || x[0] === '#' || x[0] === '[' || (x[0] !== ':' && x !== '*')); });
  ok(`SI4 the built sheets: ${built.length} rules read, no more than ${ENDS} that end in :is() with nothing to file them by`, built.length > 3000 && ends.length <= ENDS, { ends: ends.length, first: ends.slice(0, 6) });

  const weak = await run(OVER, [['.p :is(.a, .b .c)', ['.p .a', '.p .c:where(.b .c):not(._)']]]);
  const lost = await run(TREE, [['.p :is(.a, .b)', ['.p .a']]]);
  ok('SI5 the control: a word made weaker is seen, and a word left out is seen', weak.bad === 1 && lost.bad === 1, { weak, lost });
}, { label: 'spread-is-dec26' });

for (const n of NAMES) if (!checks.some((c) => c.name.startsWith(`${n} `))) ok(`${n} did not run`, false);
let failed = 0;
for (const c of checks) { if (!c.pass) failed += 1; console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}${c.pass ? '' : `  ${c.detail}`}`); }
console.log(`\nSPREAD-IS-DEC26 VERIFY: ${failed ? `FAIL - ${failed}/${checks.length} failed` : `PASS (${checks.length} checks)`}`);
process.exit(failed ? 1 : 0);

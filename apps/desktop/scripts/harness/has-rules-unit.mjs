// A RULE THAT IS ASKED OF EVERY LINE OF HER PAGE (Fable, Dec 24). A browser reads a rule from its last part: one that ends in a bare tag with :has() (`… > div:has(> .x)`) is asked of every div it styles, and her
// lines are divs. Two such rules, for the World room's map in Arbor, made an Enter at 50,000 words some 3 ms dearer (L113's speed table found it; the Page has no map on it at all). A name on the element, a class or
// an attribute, costs nothing: the browser looks no further where it is missing.
//   H1  in every sheet of the app, no rule ends in a bare div, span, p, * or a part with no name at all, that carries :has()
//   H2  the sheets were read (their rules are counted), and the three shapes of the mistake are caught in a planted sheet
// Pure: it reads files. Run: node scripts/harness/has-rules-unit.mjs   (from apps/desktop)
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const SRC = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', '..', 'src');
let fails = 0;
const ok = (name, pass, detail) => { if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${detail === undefined ? '' : `  [${typeof detail === 'string' ? detail : JSON.stringify(detail).slice(0, 1200)}]`}`); };
const sheets = [];
const walk = (d) => { for (const f of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, f.name); if (f.isDirectory()) walk(p); else if (f.name.endsWith('.css')) sheets.push(p); } };
walk(SRC);

// split at the top level: `on` says where, brackets and strings are stepped over
function cut(s, on) {
  const out = []; let depth = 0, from = 0, quote = '';
  for (let i = 0; i < s.length; i += 1) {
    const c = s[i];
    if (quote) { if (c === '\\') i += 1; else if (c === quote) quote = ''; continue; }
    if (c === '"' || c === "'") quote = c;
    else if (c === '(' || c === '[') depth += 1;
    else if (c === ')' || c === ']') depth -= 1;
    else if (depth === 0 && on.includes(c)) { out.push(s.slice(from, i)); from = i + 1; }
  }
  out.push(s.slice(from));
  return out.map((x) => x.trim()).filter(Boolean);
}
// the last part of a selector, and of each choice in an :is() or :where() it is made of
function lasts(selector) {
  const parts = cut(selector, ' >+~\n\t'), last = parts[parts.length - 1] ?? '';
  const inner = [...last.matchAll(/:(?:is|where)\(/g)].flatMap((m) => {
    let depth = 1, i = m.index + m[0].length; const from = i;
    for (; i < last.length && depth; i += 1) { if (last[i] === '(') depth += 1; else if (last[i] === ')') depth -= 1; }
    return cut(last.slice(from, i - 1), ',').flatMap(lasts);
  });
  return [last, ...inner];
}
const bare = (part) => {
  if (!part.includes(':has(')) return false;
  let depth = 0, own = '';   // what stands outside every bracket but an attribute's own
  for (const c of part) { if (c === '(') depth += 1; if (!depth) own += c; if (c === ')') depth -= 1; }
  if (!own.includes(':has')) return false;   // its :has() is inside a choice, read there by itself
  if (/[.#[]/.test(own)) return false;
  // an :is() or :where() all of whose choices are named is a name too
  for (const m of part.matchAll(/:(?:is|where)\(/g)) { let d = 1, i = m.index + m[0].length; const from = i; for (; i < part.length && d; i += 1) { if (part[i] === '(') d += 1; else if (part[i] === ')') d -= 1; } if (cut(part.slice(from, i - 1), ',').every((c) => /[.#[]/.test(cut(c, ' >+~').pop() ?? ''))) return false; }
  const tag = /^[a-z*][a-z0-9-]*/i.exec(own)?.[0]?.toLowerCase() ?? '';
  return tag === '' ? !/^:root\b/.test(own) : ['div', 'span', 'p', '*'].includes(tag);
};
function rulesOf(css) {
  const plain = css.replace(/\/\*[\s\S]*?\*\//g, ''), out = [];
  for (const m of plain.matchAll(/([^{}]*)\{/g)) { const s = m[1].slice(m[1].lastIndexOf(';') + 1).trim(); if (s && !s.startsWith('@')) out.push(s); }
  return out;
}
const wrong = (css) => rulesOf(css).flatMap((r) => cut(r, ',')).filter((s) => s.includes(':has(') && lasts(s).some(bare));

let read = 0, asked = 0;
const found = sheets.flatMap((f) => { const css = fs.readFileSync(f, 'utf8'); const rules = rulesOf(css); read += rules.length; asked += rules.filter((r) => r.includes(':has(')).length; return wrong(css).map((s) => `${path.relative(SRC, f)}: ${s.replace(/\s+/g, ' ').slice(0, 200)}`); });
ok('H1 no rule ends in a bare tag with :has(): it would be asked of every line of her Page', found.length === 0, found.length ? found : `${sheets.length} sheets, ${read} rules, ${asked} with :has()`);
const planted = [".a > div:has(> .b){ left:0; }", ".a > :is(.c, div:has(> .b)){ left:0; }", ".a :has(> .b){ left:0; }", ".a *:has(.b), .d{ left:0; }"];
const fine = [".a :is(.b, .c):has(> .d){ left:0; }", ":root:has(.b) .c{ left:0; }", ".a:has(> .b){ left:0; }", ".x div:has(.b) > .c{ left:0; }", "div[data-q]:has(> .b){ left:0; }", ".a:not(:has(.b)){ left:0; }", "li:has(> .b){ left:0; }"];
ok('H2 the sheets were read, a planted mistake is caught in each of its shapes, and a named part is not one', sheets.length > 40 && read > 3000 && asked > 200 && planted.every((c) => wrong(c).length === 1) && fine.every((c) => wrong(c).length === 0), { sheets: sheets.length, read, asked, planted: planted.map((c) => wrong(c).length), fine: fine.map((c) => wrong(c).length) });
console.log(`\nHAS-RULES VERIFY: ${fails ? `FAIL (${fails})` : 'PASS'}`);
process.exit(fails ? 1 : 0);

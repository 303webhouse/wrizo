// EVERY RULE IN ITS OWN DRAWER (Fable, Dec 26). The browser files a rule under what its last part names: `.a .b` is only ever tried on what has the class b. A rule that ends in `:is(.b, .c)`
// can't be filed, so it is tried on EVERY element at every restyle: 399 rules of ours ended so, about 550 tries for each element, 61 % of what a restyle cost (a 48,000-word Page: 3,500 elements, a
// dozen restyles of the whole window as it opens). As the app is built, such an ending is written out, one selector for each of its words: `.a :is(.b, .c)` becomes `.a .b, .a .c`, which means the same.
// NOTHING A RULE MATCHES OR HOW STRONGLY MAY CHANGE. `:is()` is as strong as its strongest word, so a weaker one is made up to it (`:not(._)` and its like match everything and add only strength); a word
// with a space or an arrow in it keeps its whole test (`:is(.b .c)` is `.c:where(.b .c)`, made up the same way). What can't be written out exactly stays as it stood. The sources are not touched.
// scripts/harness/spread-is-dec26.mjs holds the proofs.

const OPEN = '([', CLOSE = ')]';

/** The pieces of `s` between the separators that stand outside brackets and quotes. */
export function splitTop(s, sep) {
  const out = []; let depth = 0, quote = '', from = 0;
  for (let i = 0; i < s.length; i += 1) {
    const c = s[i];
    if (c === '\\') { i += 1; continue; }
    if (quote) { if (c === quote) quote = ''; continue; }
    if (c === '"' || c === "'") quote = c;
    else if (OPEN.includes(c)) depth += 1;
    else if (CLOSE.includes(c)) depth -= 1;
    else if (c === sep && depth === 0) { out.push(s.slice(from, i)); from = i + 1; }
  }
  out.push(s.slice(from)); return out;
}

/** A selector as [everything before its last part, its last part]. */
export function lastPart(sel) {
  let depth = 0, quote = '', at = 0; const s = sel.trim();
  for (let i = 0; i < s.length; i += 1) {
    const c = s[i];
    if (c === '\\') { i += 1; continue; }
    if (quote) { if (c === quote) quote = ''; continue; }
    if (c === '"' || c === "'") quote = c;
    else if (OPEN.includes(c)) depth += 1;
    else if (CLOSE.includes(c)) depth -= 1;
    else if (depth === 0 && (/\s/.test(c) || '>+~'.includes(c))) at = i + 1;
  }
  return [s.slice(0, at), s.slice(at)];
}

/** One part as its simple selectors: `button.a:is(.b, .c)::before` is ['button', '.a', ':is(.b, .c)', '::before']. null where it can't be read. */
export function simples(part) {
  const out = []; let i = 0;
  while (i < part.length) {
    const rest = part.slice(i); let m;
    if (rest[0] === '[') { const n = closing(part, i); if (n < 0) return null; out.push(part.slice(i, n + 1)); i = n + 1; continue; }
    if ((m = /^::?[-\w]+/.exec(rest))) { let n = i + m[0].length; if (part[n] === '(') { n = closing(part, n); if (n < 0) return null; n += 1; } out.push(part.slice(i, n)); i = n; continue; }
    if ((m = /^[.#](?:\\.|[-\w\u0080-\uffff])+/.exec(rest)) || (m = /^(?:\*|(?:\\.|[-\w\u0080-\uffff])+)/.exec(rest))) { out.push(m[0]); i += m[0].length; continue; }
    return null;
  }
  return out;
}
function closing(s, at) {
  let depth = 0, quote = '';
  for (let i = at; i < s.length; i += 1) {
    const c = s[i];
    if (c === '\\') { i += 1; continue; }
    if (quote) { if (c === quote) quote = ''; continue; }
    if (c === '"' || c === "'") quote = c;
    else if (OPEN.includes(c)) depth += 1;
    else if (CLOSE.includes(c)) { depth -= 1; if (depth === 0) return i; }
  }
  return -1;
}

const inside = (s) => s.slice(s.indexOf('(') + 1, -1);
const more = (a, b) => (a[0] - b[0]) || (a[1] - b[1]) || (a[2] - b[2]);
const sum = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const most = (list) => list.reduce((m, x) => (more(x, m) > 0 ? x : m), [0, 0, 0]);
const LEGACY = /^:(before|after|first-line|first-letter)$/;

/** How strong a selector is: [ids, classes, tags]. */
export function strength(sel) {
  let total = [0, 0, 0], s = sel.trim();
  while (s) {
    const [before, part] = lastPart(s);
    for (const x of simples(part) ?? []) {
      if (x === '*') continue;
      if (x[0] === '#') total = sum(total, [1, 0, 0]);
      else if (x[0] === '.' || x[0] === '[') total = sum(total, [0, 1, 0]);
      else if (x.startsWith('::') || LEGACY.test(x)) total = sum(total, [0, 0, 1]);
      else if (/^:where\(/.test(x)) continue;
      else if (/^:(is|not|has|-webkit-any|-moz-any)\(/.test(x)) total = sum(total, most(splitTop(inside(x), ',').map(strength)));
      else if (x[0] === ':') { total = sum(total, [0, 1, 0]); const of = /^:nth-(?:last-)?child\([^)]*?\sof\s+([\s\S]+)\)$/.exec(x); if (of) total = sum(total, most(splitTop(of[1], ',').map(strength))); }
      else total = sum(total, [0, 0, 1]);
    }
    s = before.replace(/[\s>+~]+$/, '');
  }
  return total;
}

// what a browser we serve is sure to know: a word it doesn't is let go inside :is(), and would take the whole rule with it outside
const KNOWN = /^:(hover|focus|focus-visible|focus-within|active|disabled|enabled|checked|empty|root|target|link|any-link|visited|placeholder-shown|read-only|read-write|first-child|last-child|only-child|first-of-type|last-of-type|only-of-type|nth-child\(|nth-last-child\(|nth-of-type\(|nth-last-of-type\(|not\(|is\(|where\(|has\()/;
const plain = (x) => x[0] !== ':' || (KNOWN.test(x) && !x.startsWith('::') && !LEGACY.test(x) && !/::/.test(x));
const KEY = (x) => x[0] === '.' || x[0] === '#' || x[0] === '[' || (x[0] !== ':' && x !== '*');
const tag = (x) => x[0] !== ':' && x[0] !== '.' && x[0] !== '#' && x[0] !== '[' && x !== '*';
const fill = ([a, b, c]) => ':not(#_)'.repeat(a) + ':not(._)'.repeat(b) + ':not(_)'.repeat(c);
const short = (want, has) => { const d = [want[0] - has[0], want[1] - has[1], want[2] - has[2]]; return d.every((n) => n >= 0) ? d : null; };

/** The selectors that stand for this one, or null when it stays as it is. */
export function spread(sel) {
  const [before, part] = lastPart(sel);
  if (!/:is\(/.test(part)) return null;
  const xs = simples(part); if (!xs) return null;
  const pseudo = xs.findIndex((x) => x.startsWith('::') || LEGACY.test(x)), end = pseudo < 0 ? xs.length : pseudo;
  if (xs.slice(0, end).some(KEY)) return null;   // it is filed already
  for (let k = 0; k < end; k += 1) {
    if (!/^:is\(/.test(xs[k])) continue;
    const words = splitTop(inside(xs[k]), ',').map((w) => w.trim());
    const got = writeOut(words); if (!got) continue;
    const head = xs.slice(0, k).filter((x) => x !== '*'), tail = xs.slice(k + 1);
    return got.map(({ name, rest }) => `${before}${name}${head.join('')}${rest}${tail.join('')}`);
  }
  return null;
}

/** Each word of an `:is()` as its tag (which has to stand first) and the rest, all as strong as the strongest; null when one can't be written out exactly. */
function writeOut(words) {
  if (words.some((w) => !w || w.includes('&'))) return null;
  const want = most(words.map(strength)), out = [];
  for (const w of words) {
    const [before, last] = lastPart(w), xs = simples(last);
    if (!xs || !xs.every(plain) || !xs.some(KEY)) return null;
    if (before && !splitSimples(before)) return null;
    const lacks = short(want, strength(w));
    if (!before && lacks) { const name = xs.find(tag) ?? ''; out.push({ name, rest: xs.filter((x) => x !== name && x !== '*').join('') + fill(lacks) }); continue; }
    // a word of several parts, or one with more tags than the strongest has: named by one of its own, the whole test kept at no strength
    const key = xs.find((x) => x[0] === '.') ?? xs.find((x) => x[0] === '#') ?? xs.find((x) => x[0] === '[') ?? xs.find(tag);
    const left = short(want, strength(key)), name = left && tag(key) ? key : '';
    // (a single word inside :where() is filed under that word, so even one that can't lend its name is tried where it belongs)
    out.push(left ? { name, rest: `${name ? '' : key}:where(${w})${fill(left)}` } : { name: '', rest: `:where(${w})${fill(want)}` });
  }
  return out;
}
/** Every part of what stands before is one a browser is sure to know. */
function splitSimples(before) {
  let s = before.replace(/[\s>+~]+$/, '');
  while (s) { const [b, p] = lastPart(s), xs = simples(p); if (!xs || !xs.every(plain)) return false; s = b.replace(/[\s>+~]+$/, ''); }
  return true;
}

/** A whole selector list. */
export function spreadList(list) {
  let changed = false; const out = [];
  for (const s of splitTop(list, ',')) { const got = spread(s.trim()); if (got) { changed = true; out.push(...got); } else out.push(s.trim()); }
  return changed ? out : null;
}

/** The step the build runs (vite.config.ts, vite.mobile.config.ts). */
export const spreadIs = () => ({
  postcssPlugin: 'wrizo-spread-is',
  OnceExit(root) {
    root.walkRules((rule) => {
      if (!rule.selector.includes(':is(') || rule.parent?.type === 'rule') return;   // (a rule written inside another reads its ending from there)
      const got = spreadList(rule.selector); if (got) rule.selector = got.join(',');
    });
  },
});
spreadIs.postcss = true;

// BROWSERLESS CHECK for STUDIO'S DICE, THE PURE FILES (TUTOR-B; Fable, Dec 22, 7:05 am: "build now what no door changes: tables.ts, nameForge.ts, D1 to D4, and the pure files' half of D5 and D6, red first"; 9:25 am for the columns).
// The studio-client-unit pattern: apps/desktop/src/studio/dice/*.ts are loaded through TypeScript and run as they are.
//   D1  every table has its die's count of entries; no entry is empty, longer than two words or repeated in its table; Roll has a place (size, age, terrain, weather) and a person (role, manner, want), Roll the Room has time, weather, light, ways out
//   D2  the Name Forge, 300 seeds on three sets of her names: twenty results, all different, none one of her names, no stutter, no letter and no run of consonants or vowels that her names lack, and no ending her names do not end with
//   D3  what it cannot do it says, and it never pads: one name, names with no vowel, another alphabet, and two short names (fewer than twenty)
//   D4  a locked line keeps its word, every other line gets a new one, a seed repeats, and every word is from its table
//   D5  the pure files import nothing from the app, and the tray and its door import no store, no Tutor and no Board (so STUDIO's room can take them as they are)
//   D15 where a named Card goes: the first free place in view, never over one of hers, and none when there is none
//   D6  nothing in src/studio/dice reaches the network, the browser's storage or the app's saved data
// RED on the tree without the build. Run (from apps/desktop): node scripts/harness/studio-dice-unit.mjs
import fs from 'node:fs';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const ts = require('typescript');
const lf = (s) => s.split('\r\n').join('\n');
const DIR = new URL('../../src/studio/dice/', import.meta.url);
let fails = 0; let checks = 0;
const ok = (cond, msg, detail = '') => { checks += 1; console.log(`${cond ? 'PASS' : 'FAIL'}  ${msg}${detail ? `  [${String(detail).slice(0, 600)}]` : ''}`); if (!cond) fails += 1; };
const verdict = () => { console.log(fails === 0 ? `\nSTUDIO-DICE-UNIT VERIFY: PASS (${checks} checks)` : `\nSTUDIO-DICE-UNIT VERIFY: FAIL - ${fails}/${checks} failed`); };

if (!fs.existsSync(new URL('tables.ts', DIR)) || !fs.existsSync(new URL('nameForge.ts', DIR))) {
  ok(false, 'D1..D6 the app files apps/desktop/src/studio/dice/tables.ts and nameForge.ts exist');
  verdict(); process.exit(1);
}
const src = (name) => lf(fs.readFileSync(new URL(name, DIR), 'utf8'));
const load = (text) => {
  const out = ts.transpileModule(text, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 } }).outputText;
  const m = { exports: {} };
  new Function('require', 'module', 'exports', out)((p) => { throw new Error('a pure file imports ' + p); }, m, m.exports);
  return m.exports;
};
const seeded = (a) => () => { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const T = load(src('tables.ts'));
const F = load(src('nameForge.ts'));

// ---- D1 ----
{
  // PARKED (Fable, Dec 22, 8:18 pm: "Age" becomes "Condition", the word and its key, so a rolled word finds the Place Card's field), the old line verbatim:
  //  const WANT = { place: [['size', 8], ['age', 8], ['terrain', 20], ['weather', 12]], person: [['role', 20], ['manner', 12], ['want', 12]], room: [['time', 12], ['weather', 12], ['light', 8], ['ways', 6]] };
  const WANT = { place: [['size', 8], ['condition', 8], ['terrain', 20], ['weather', 12]], person: [['role', 20], ['manner', 12], ['want', 12]], room: [['time', 12], ['weather', 12], ['light', 8], ['ways', 6]] };
  const got = Object.fromEntries(Object.entries(T.TABLES).map(([set, lines]) => [set, lines.map((l) => [l.id, l.table.length])]));
  ok(JSON.stringify(got) === JSON.stringify(WANT), 'D1a the three sets and their lines, each table the size of its die', JSON.stringify(got));
  const all = Object.values(T.TABLES).flat();
  const bad = all.flatMap((l) => l.table.filter((w) => !w.trim() || w !== w.trim() || w.split(/\s+/).length > 2).map((w) => `${l.id}:${w}`));
  ok(bad.length === 0, 'D1b no entry is empty or longer than two words', bad.join(', '));
  const twice = all.flatMap((l) => l.table.filter((w, i) => l.table.indexOf(w) !== i).map((w) => `${l.id}:${w}`));
  ok(twice.length === 0, 'D1c no entry is repeated within its table', twice.join(', '));
  ok(all.every((l) => typeof l.label === 'string' && /^[A-Z][A-Za-z]*( [A-Z][A-Za-z]*)?$/.test(l.label)), 'D1d every line has a Title Case label (the name a Card field is matched by)', all.map((l) => l.label).join(', '));
}

const SETS = [['Varn', 'Orrin', 'Kettle', 'Maren', 'Hallow'], ['Varn', 'Orrin', 'Kettle'], ['Aelindra', 'Thorne', 'Maren']];
const isV = (c) => 'aeiouyàáâäãåæèéêëìíîïòóôöõøùúûüœ'.includes(c);
const runs = (w) => { const out = []; let cur = ''; for (const c of w) { if (cur && isV(c) !== isV(cur[0])) { out.push(cur); cur = ''; } cur += c; } if (cur) out.push(cur); return out; };
// ---- D2 ----
{
  const short = []; const same = []; const hers = []; const stutter = []; const foreign = []; const tails = [];
  for (const set of SETS) {
    const low = set.map((s) => s.toLowerCase());
    const have = low.flatMap((w) => runs(w));
    for (let seed = 0; seed < 300; seed++) {
      const names = F.forge(set, seeded(seed)).names; const n = names.map((x) => x.toLowerCase());
      if (names.length !== 20) short.push(`${set[0]} ${seed}: ${names.length}`);
      if (new Set(n).size !== n.length) same.push(`${set[0]} ${seed}`);
      for (const w of n) {
        if (low.includes(w)) hers.push(w);
        if (/(.{2,3})\1/.test(w) || /(.)\1\1/.test(w)) stutter.push(w);
        if (!runs(w).every((r) => r.length === 1 ? low.some((s) => s.includes(r)) : have.some((h) => h.includes(r)))) foreign.push(w);
        let from = w.length - 1; while (from > 0 && !isV(w[from])) from -= 1;   // the last vowel and whatever follows it
        if (!low.some((s) => s.endsWith(w.slice(from)))) tails.push(w);
      }
    }
  }
  ok(short.length === 0, 'D2a 300 seeds x three sets of her names: twenty results every time', short.slice(0, 5).join('; '));
  ok(same.length === 0, 'D2b the twenty are all different', same.slice(0, 5).join('; '));
  ok(hers.length === 0, 'D2c none of her own names comes back', hers.slice(0, 5).join(', '));
  ok(stutter.length === 0, 'D2d no stutter and no letter three times running', stutter.slice(0, 5).join(', '));
  ok(foreign.length === 0, 'D2e every letter, and every run of consonants or of vowels, is one her names have', foreign.slice(0, 8).join(', '));
  ok(tails.length === 0, 'D2h a name ends as one of hers ends (its last vowel and whatever follows it): no "Orriw", no "Orrirn"', tails.slice(0, 8).join(', '));
  const eye = F.forge(SETS[0], seeded(7)).names;
  ok(eye.every((w) => /^\p{Lu}/u.test(w) && w.length >= 3 && w.length <= 14), 'D2f each is a capitalised word of a name\'s length', eye.join(' '));
  ok(JSON.stringify(F.forge(SETS[0], seeded(7)).names) === JSON.stringify(eye) && JSON.stringify(F.forge(SETS[0], seeded(8)).names) !== JSON.stringify(eye), 'D2g a seed repeats and another seed differs', '');
}

// ---- D3 ----
{
  const say = (input) => { const r = F.readSamples(input); const out = F.forge(r.names, seeded(1)); return { used: r.names, names: out.names, line: F.forgeLine(r, out) }; };
  const one = say('Varn');
  ok(one.names.length === 0 && one.line === 'two', 'D3a one name: no results, and it asks for two', JSON.stringify(one));
  const none = say('th, rr, zzt');
  ok(none.names.length === 0 && none.line === 'vowel', 'D3b names with no vowel: no results, and it says it needs vowels', JSON.stringify(none));
  const other = say('Ярослав, Мирослава');
  ok(other.names.length === 0 && other.line === 'vowel', 'D3c another alphabet: no results, and the same line (Latin letters for now)', JSON.stringify(other));
  const two = say('Varn, Tern');
  ok(two.names.length > 0 && two.names.length < 20 && two.line === 'few' && new Set(two.names).size === two.names.length, 'D3d two short names: fewer than twenty, said so, never padded', JSON.stringify(two));
  const full = say('Varn, Orrin, Kettle');
  ok(full.names.length === 20 && full.line === null, 'D3e three names: twenty and no line', JSON.stringify(full.line));
  const read = F.readSamples("  Varn;Orrin  ,Kettle\nD'Arn - varn, " + 'x'.repeat(40) + 'a, b2c3');
  ok(JSON.stringify(read.names) === JSON.stringify(['Varn', 'Orrin', 'Kettle', 'Arn']), 'D3f her line is read into names: commas, spaces, apostrophes and hyphens part them; repeats, over-long ones and ones with no vowel are left out', JSON.stringify(read));
  ok(F.readSamples('ab cd ef gu hi ja ko lu me ni po qua ru se ti').names.length <= 12, 'D3g at most twelve names are read', '');
}

// ---- D4 ----
{
  const inTable = (set, v) => T.TABLES[set].every((l) => l.table.includes(v[l.id]));
  let outside = 0; let moved = 0; let stuck = 0; let repeatOk = true;
  for (const set of Object.keys(T.TABLES)) {
    const ids = T.TABLES[set].map((l) => l.id);
    for (let seed = 0; seed < 200; seed++) {
      const first = T.roll(set, seeded(seed));
      const locked = new Set(ids.filter((_, i) => (seed >> i) & 1));
      const next = T.roll(set, seeded(seed + 1000), first, locked);
      if (!inTable(set, first) || !inTable(set, next)) outside += 1;
      for (const id of ids) { if (locked.has(id) && next[id] !== first[id]) moved += 1; if (!locked.has(id) && next[id] === first[id]) stuck += 1; }
      if (JSON.stringify(T.roll(set, seeded(seed))) !== JSON.stringify(first)) repeatOk = false;
    }
  }
  ok(outside === 0, 'D4a every rolled word is from its own table', String(outside));
  ok(moved === 0, 'D4b a locked line keeps its word', String(moved));
  ok(stuck === 0, 'D4c every line that is not locked gets a new word on Roll Again', String(stuck));
  ok(repeatOk, 'D4d a seed repeats', '');
  const seen = new Set(); for (let s = 0; s < 2000; s++) { const v = T.roll('place', seeded(s)); seen.add(v.terrain); }
  ok(seen.size === T.TABLES.place.find((l) => l.id === 'terrain').table.length, 'D4e every face of the die can come up', String(seen.size));
}

// ---- D5 / D6 ----
{
  const imports = ['tables.ts', 'nameForge.ts'].flatMap((n) => [...src(n).matchAll(/^\s*(?:import|export)\b[^\n]*\bfrom\s+['"]([^'"]+)['"]/gm)].map((m) => `${n} <- ${m[1]}`));
  ok(imports.length === 0, 'D5 the tables and the forge import nothing', imports.join(', '));
  const moves = ['DiceDoor.tsx', 'studioDice.tsx', 'host.ts'].filter((n) => fs.existsSync(new URL(n, DIR)));
  // SUPERSEDED (Fable, Dec 23, the L111 join: the tray begins where an open side menu ends, by TUTOR-B's useClearOfMenus.ts, which imports React alone and reads two boxes). The former line, verbatim:
  //> const tied = moves.flatMap((n) => [...src(n).matchAll(/^import (?!type )[^\n]*from\s+['"]([^'"]+)['"]/gm)].filter((m) => !['react', './nameForge', './tables', './host', './dieMarks'].includes(m[1])).map((m) => `${n} <- ${m[1]}`));
  const clear = [...src('../useClearOfMenus.ts').matchAll(/from\s+['"]([^'"]+)['"]/g)].every((m) => m[1] === 'react');
  // SUPERSEDED (Fable, Dec 24, L113: a Person Card asks for the tray's Silhouettes through studio/people/askTray.ts, a count in memory that imports React alone). The former line, verbatim:
  //> const tied = moves.flatMap((n) => [...src(n).matchAll(/^import (?!type )[^\n]*from\s+['"]([^'"]+)['"]/gm)].filter((m) => !['react', './nameForge', './tables', './host', './dieMarks', ...(clear ? ['../useClearOfMenus'] : [])].includes(m[1])).map((m) => `${n} <- ${m[1]}`));
  const asks = [...src('../people/askTray.ts').matchAll(/from\s+['"]([^'"]+)['"]/g)].every((m) => m[1] === 'react');
  // SUPERSEDED (INK, Dec 27: the tray's Faces mark asks its window, studio/faces/askFaces.ts, which imports React and types alone, and reads which marks stand from store/facesGate.ts, a file of words that imports
  // nothing; Fable, 2:07 am: the check's). The former line, verbatim:
  //> const tied = moves.flatMap((n) => [...src(n).matchAll(/^import (?!type )[^\n]*from\s+['"]([^'"]+)['"]/gm)].filter((m) => !['react', './nameForge', './tables', './host', './dieMarks', ...(clear ? ['../useClearOfMenus'] : []), ...(asks ? ['../people/askTray'] : [])].includes(m[1])).map((m) => `${n} <- ${m[1]}`));
  const faces = [...src('../faces/askFaces.ts').matchAll(/^import (?!type )[^\n]*from\s+['"]([^'"]+)['"]/gm)].every((m) => m[1] === 'react');
  const gate = !/^import /m.test(src('../../store/facesGate.ts'));
  const tied = moves.flatMap((n) => [...src(n).matchAll(/^import (?!type )[^\n]*from\s+['"]([^'"]+)['"]/gm)].filter((m) => !['react', './nameForge', './tables', './host', './dieMarks', ...(clear ? ['../useClearOfMenus'] : []), ...(asks ? ['../people/askTray'] : []), ...(faces ? ['../faces/askFaces'] : []), ...(gate ? ['../../store/facesGate'] : [])].includes(m[1])).map((m) => `${n} <- ${m[1]}`));
  ok(moves.length === 3 && tied.length === 0, 'D5b the tray and its door import only React and each other\'s files (no store, no Tutor, no Board)', moves.length === 3 ? tied.join(', ') : 'files: ' + moves.join(' '));
  const files = fs.readdirSync(DIR).filter((n) => /\.tsx?$/.test(n));
  const reach = files.flatMap((n) => { const code = src(n).replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:])\/\/.*$/gm, '$1'); const hit = code.match(/\bfetch\(|XMLHttpRequest|sendBeacon|WebSocket|\blocalStorage\b|\bsessionStorage\b|indexedDB|store\/persistence/g); return hit ? [`${n}: ${hit.join(' ')}`] : []; });
  ok(reach.length === 0, `D6 nothing in src/studio/dice (${files.length} files) reaches the network, the browser's storage or the saved data`, reach.join('; '));
}

// ---- D15: the placer ----
if (!fs.existsSync(new URL('freeSpot.ts', DIR))) ok(false, 'D15 src/studio/dice/freeSpot.ts exists');
else {
  const P = load(src('freeSpot.ts'));
  const view = { x: 0, y: 0, w: 1, h: 0.5 };
  const hit = (s, t) => s && s.x < t.x + t.w && t.x < s.x + 0.2 && s.y < t.y + t.h && t.y < s.y + 0.08;
  const bare = P.freeSpot(view, [], 0.2, 0.08);
  ok(!!bare && bare.x < 0.05 && bare.y < 0.05, 'D15a on a bare Board the first place is at the top left of what she sees', JSON.stringify(bare));
  const die = seeded(5); let over = 0; let out = 0; let found = 0;
  for (let n = 0; n < 500; n++) {
    const taken = Array.from({ length: 1 + Math.floor(die() * 14) }, () => ({ x: die() * 0.9, y: die() * 0.45, w: 0.08 + die() * 0.3, h: 0.04 + die() * 0.16 }));
    const s = P.freeSpot(view, taken, 0.2, 0.08);
    if (!s) continue;
    found += 1;
    if (taken.some((t) => hit(s, t))) over += 1;
    if (s.x < 0 || s.y < 0 || s.x + 0.2 > 1 || s.y + 0.08 > 0.5) out += 1;
  }
  ok(found > 100 && over === 0 && out === 0, 'D15b over 500 crowded Boards a place it gives covers no Card and stays in view', JSON.stringify({ found, over, out }));
  ok(P.freeSpot(view, [{ x: 0, y: 0, w: 1, h: 0.5 }], 0.2, 0.08) === null, 'D15c with no room it says none', '');
}

verdict();
process.exit(fails === 0 ? 0 : 1);

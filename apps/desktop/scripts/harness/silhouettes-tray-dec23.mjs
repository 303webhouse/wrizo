// SILHOUETTES: THE TRAY'S STATE, BROWSERLESS (INK, Dec 23; silhouettes brief, section 3 and the 9:05 pm box): studio/people/tray.ts, the reducer under the tray's screen. Each check goes red first (its mutant is a line of the source made wrong).
//   A  START   twelve on the sheet, nobody pointed at or pressed, nothing locked, Roll Again not quiet; the same start gives the same sheets
//   B  ROLL    a throw: twelve other people, none of the line before, the line before kept for the arrow; the arrow brings it back, and only as far as there is
//   C  POINT   pointing at a person is what the Card's Portrait tries on, and nobody once she points away; the arrows move in the line (one stop), Enter presses
//   D  LOCK    a padlock belongs to the one pressed; it holds that part's name through every throw, and the other parts are thrown; pressing it again opens it
//   E  WORLD   a world pressed lets go of a locked part with no place in it (the padlock opens, and says so once); pressed again, all worlds; the next throw is of the worlds pressed
//   F  QUIET   all seven locked: Roll Again does nothing; one opened: it does
//   G  PICK    a press on a part's picture opens that part's shapes (those that still go with the other six); one picked changes the person she pressed, and a locked part follows its pick
// Run: node scripts/harness/silhouettes-tray-dec23.mjs   (from apps/desktop; browserless: needs no box turn)
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(here, '..', '..'), SRC = path.join(ROOT, 'src'), DIR = path.join(SRC, 'studio', 'people');
const esbuild = createRequire(createRequire(path.join(ROOT, 'package.json')).resolve('vite'))('esbuild');
const lf = (s) => s.split('\r\n').join('\n');
const J = JSON.stringify;
const TRAY = lf(fs.readFileSync(path.join(DIR, 'tray.ts'), 'utf8'));
let n = 0, total = 0, failed = 0;

async function load(over) {
  try {
    const res = await esbuild.build({ stdin: { contents: "export * from './studio/people/tray'; export { SHAPES } from './studio/people/shapes'; export { PALETTES } from './studio/people/palettes'; export { fits } from './studio/people/throw';", resolveDir: SRC, loader: 'ts' }, bundle: true, write: false, format: 'esm', platform: 'node',
      plugins: [{ name: 'src', setup(b) { b.onLoad({ filter: /people[\\/]tray\.ts$/ }, () => ({ contents: over ?? TRAY, loader: 'ts' })); } }] });
    return await import('data:text/javascript;base64,' + Buffer.from(res.outputFiles[0].text + `\n//${n++}`).toString('base64'));
  } catch (e) { return { error: String(e.message).split('\n')[0].slice(0, 140) }; }
}
const mut = (from, to) => { if (!TRAY.includes(from)) throw new Error('mutant anchor missing: ' + from.slice(0, 60)); return TRAY.replace(from, to); };
const KINDS = ['face', 'hair', 'beard', 'hat', 'build', 'clothes', 'item'];
const key = (p) => KINDS.map((k) => p[k]).join('/');

async function checks(src) {
  const T = await load(src);
  const out = []; const ok = (name, pass, detail) => out.push([name, !!pass, detail]);
  if (T.error) { ok('A: the module loads', false, T.error); return out; }
  const S = T.SHAPES, R = (s, a) => T.reduce(s, a);
  const s0 = T.trayStart(12345), again = T.trayStart(12345);
  // A
  ok('A1 the tray opens with twelve, nobody pointed at or pressed, nothing locked, not quiet; the same start the same twelve; another start another', s0.line.length === 12 && s0.chosen === null && s0.pointed === null && Object.keys(s0.locks).length === 0 && T.quiet(s0) === false && J(s0.line) === J(again.line) && J(s0.line) !== J(T.trayStart(54321).line) && T.triedOf(s0) === null);
  // B
  const s1 = R(s0, { t: 'roll' }), s2 = R(s1, { t: 'roll' });
  const seen0 = new Set(s0.line.map(key)), repeats = s1.line.filter((p) => seen0.has(key(p))).length;
  const b1 = R(s2, { t: 'back' }), b2 = R(b1, { t: 'back' }), b3 = R(b2, { t: 'back' });
  const r2 = R(R(T.trayStart(12345), { t: 'roll' }), { t: 'roll' });
  const lk5 = { face: 'plain', clothes: 'suit', beard: 'none', hat: 'none', item: 'none' }, uni = []; for (const bd of Object.keys(S.builds)) for (const h of [...Object.keys(S.hair), 'none']) { const p = { ...lk5, build: bd, hair: h }; if (T.fits(p, null)) uni.push(p); }
  const isU = (p) => p.build === 'giant' || p.build === 'child', crowd = { ...s0, locks: lk5, line: uni.filter((p) => !isU(p)) }, afterCrowd = R(crowd, { t: 'roll' });
  ok('B1 a throw is twelve other people (none of the line before, while the parts make others), the line before is kept, and the same start throws the same sheets', afterCrowd.line.length === 12 && afterCrowd.line.every(isU) && s1.line.length === 12 && repeats === 0 && s1.before.length === 1 && J(s1.before[0]) === J(s0.line) && J(s1.line) !== J(s0.line) && J(r2.line) === J(s2.line));
  ok('B2 the arrow brings back the twelve before, one throw at a time, and does nothing when there is no throw before', J(b1.line) === J(s1.line) && b1.before.length === 1 && J(b2.line) === J(s0.line) && b2.before.length === 0 && b3 === b2);
  // C
  const p3 = R(s0, { t: 'point', i: 3 }), p0 = R(p3, { t: 'point', i: null });
  const k1 = R(s0, { t: 'arrow', by: 1 }), k2 = R(s0, { t: 'arrow', by: -1 }), k3 = R(R(k1, { t: 'arrow', by: 1 }), { t: 'arrow', by: 1 }), kEnd = [...Array(20)].reduce((st) => R(st, { t: 'arrow', by: 1 }), s0), kStart = [...Array(20)].reduce((st) => R(st, { t: 'arrow', by: -1 }), kEnd);
  const en = R(k3, { t: 'enter' });
  ok('C1 what she points at is what the Card tries on (the person on the sheet, and nobody once she points away)', J(T.triedOf(p3)) === J((({ colours, ...r }) => r)(s0.line[3])) && T.triedOf(p0) === null);
  ok('C2 the line is one stop: the arrows move in it from nowhere to the first (right) or the last (left), stop at the ends, and Enter presses the one pointed at; Enter with none does nothing', k1.pointed === 0 && k2.pointed === 11 && k3.pointed === 2 && kEnd.pointed === 11 && kStart.pointed === 0 && en.chosen === 2 && R(s0, { t: 'enter' }) === s0, { k1: k1.pointed, k2: k2.pointed, kEnd: kEnd.pointed, kStart: kStart.pointed, en: en.chosen });
  // D
  const noChosen = R(s0, { t: 'lock', kind: 'build' }), pr = R(s0, { t: 'press', i: 4 }), lk = R(pr, { t: 'lock', kind: 'build' }), lk2 = R(lk, { t: 'lock', kind: 'clothes' });
  let st = lk2; const rolled = []; for (let i = 0; i < 4; i++) { st = R(st, { t: 'roll' }); rolled.push(st.line); }
  const build4 = s0.line[4].build, clothes4 = s0.line[4].clothes;
  const spread = (line, k) => new Set(line.map((p) => p[k])).size;
  const unlocked = R(lk2, { t: 'lock', kind: 'build' });
  ok('D1 a padlock belongs to the one pressed (none pressed: nothing); it holds that part\'s name; pressing it again opens it', noChosen === s0 && pr.chosen === 4 && lk.locks.build === build4 && lk2.locks.clothes === clothes4 && lk2.locks.build === build4 && unlocked.locks.build === undefined && unlocked.locks.clothes === clothes4, { locks: lk2.locks });
  ok('D2 a locked part stays through every throw (four throws, all twelve each) and the other parts are thrown', rolled.every((line) => line.length === 12 && line.every((p) => p.build === build4 && p.clothes === clothes4)) && rolled.every((line) => spread(line, 'face') >= 4) && st.locks.build === build4, { n: rolled.map((l) => l.length), faces: rolled.map((l) => spread(l, 'face')) });
  // E
  const withHood = (() => { let x = R(T.trayStart(777), { t: 'press', i: 0 }); x = { ...x, line: x.line.map((p, i) => i === 0 ? { ...p, face: 'plain', hair: 'loose', beard: 'none', hat: 'none', build: 'tall', clothes: 'hoodie', item: 'none' } : p) }; return R(x, { t: 'lock', kind: 'clothes' }); })();
  const w1 = R(withHood, { t: 'world', letter: 'f' }), w2 = R(w1, { t: 'world', letter: 'f' }), w3 = R(R(R(withHood, { t: 'world', letter: 't' }), { t: 'world', letter: 'ab' }), { t: 'world', letter: 'x' });
  const wRoll = R(w1, { t: 'roll' }), ofF = (p) => [p.face, p.hair, p.beard, p.hat, p.clothes, p.item].filter((id) => id !== 'none').every((id, i) => true);
  const inF = wRoll.line.every((p) => { for (const [k, rec] of [['face', 'faces'], ['hair', 'hair'], ['beard', 'beards'], ['hat', 'hats'], ['clothes', 'clothes'], ['item', 'items']]) if (p[k] !== 'none' && !S[rec][p[k]].world.includes('f')) return false; return true; });
  ok('E1 a world pressed lets go of a locked part with no place in it (a hoodie in Fantasy): the padlock opens and says so; a world that has a place for it lets nothing go', withHood.locks.clothes === 'hoodie' && w1.worlds === 'f' && w1.locks.clothes === undefined && J(w1.released) === J(['clothes']) && R(withHood, { t: 'world', letter: 't' }).locks.clothes === 'hoodie' && R(withHood, { t: 'world', letter: 't' }).released.length === 0, { w1: [w1.worlds, w1.locks, w1.released] });
  ok('E2 pressed again it is no world, which is all of them; a letter that is not one letter is nothing; the next throw is of the worlds pressed, and says nothing more of the padlock', w2.worlds === '' && w3.worlds === 't' && wRoll.line.length === 12 && inF && wRoll.released.length === 0 && wRoll.locks.clothes === undefined, { w2: w2.worlds });
  // F
  const full = (() => { let x = R(T.trayStart(31), { t: 'press', i: 2 }); for (const k of KINDS) x = R(x, { t: 'lock', kind: k }); return x; })();
  const afterQuiet = R(full, { t: 'roll' }), one = R(full, { t: 'lock', kind: 'hat' }), oneRoll = R(one, { t: 'roll' });
  ok('F1 all seven locked: Roll Again does nothing (the same state); one opened: it throws again', T.quiet(full) === true && afterQuiet === full && T.quiet(one) === false && oneRoll !== one && oneRoll.line.length > 0 && oneRoll.count === one.count + 1, { quiet: T.quiet(full), n: Object.keys(full.locks).length });
  // G
  const g0 = R(s0, { t: 'press', i: 5 }), g1 = R(g0, { t: 'open', kind: 'clothes' }), person = s0.line[5], opts = T.options(person, 'clothes', null);
  const other = opts.find((id) => id !== person.clothes), g2 = R(g1, { t: 'pick', kind: 'clothes', id: other });
  const bad = Object.keys(S.clothes).find((id) => !opts.includes(id)), g3 = R(g1, { t: 'pick', kind: 'clothes', id: bad ?? 'nothing-of-the-kind' });
  const lockedPick = R(R(g0, { t: 'lock', kind: 'clothes' }), { t: 'pick', kind: 'clothes', id: other });
  const o2 = T.options(person, 'hat', null), o3 = T.options(person, 'face', null);
  ok('G1 a press on a part\'s picture opens its shapes (again, shuts them); none pressed: nothing opens', g1.opened === 'clothes' && R(g1, { t: 'open', kind: 'clothes' }).opened === null && R(s0, { t: 'open', kind: 'clothes' }) === s0);
  ok('G2 the shapes offered are those that still go with the other six, from any world, since she picks them herself (all fit, what never goes together does not; "none" where a part may be none, never for a face or clothes); one picked changes the person she pressed and shuts the list; one not offered is not taken', opts.length >= 3 && opts.every((id) => T.fits({ ...person, clothes: id }, null, undefined, true)) && o2.includes('none') && !o3.includes('none') && !opts.includes('none') && g2.line[5].clothes === other && g2.line[4] === s0.line[4] && g2.opened === null && (bad === undefined || g3.line[5].clothes === person.clothes), { opts: opts.length, other, bad });
  ok('G3 a part she has locked follows her pick (the lock holds the new shape)', lockedPick.line[5].clothes === other && lockedPick.locks.clothes === other);
  // H  colour: black is the start, colour is a press
  const PAL = T.PALETTES, hs = T.trayStart(4242), hp = R(hs, { t: 'press', i: 3 }), hOn = R(hs, { t: 'ink' }), hOnTried = T.triedOf(R(hOn, { t: 'point', i: 3 })), hOffTried = T.triedOf(R(hs, { t: 'point', i: 3 }));
  const painted = R(hp, { t: 'paint', press: { skin: PAL.skin[5] } }), setPress = R(hp, { t: 'paint', press: { set: 7 } }), noOne = R(hs, { t: 'paint', press: { skin: PAL.skin[5] } });
  ok('H1 black is the start: nobody on the sheet is shown with her colours and the tried person has none, though every person has hers thrown with her; In Color shows them and tries them on', hs.colour === false && hs.line.every((p) => p.colours && p.colours.skin) && T.shown(hs).every((p) => !('colours' in p)) && T.triedOf(hs) === null && hOffTried && !('colours' in hOffTried) && hOn.colour === true && T.shown(hOn).every((p) => p.colours) && hOnTried.colours.skin === hs.line[3].colours.skin && R(hOn, { t: 'ink' }).colour === false);
  ok('H2 a colour is pressed on the one she pressed and no other: a skin changes her skin only and turns colour on; a set changes her clothes; nobody pressed: nothing; the shapes are not touched', painted.colour === true && painted.line[3].colours.skin === PAL.skin[5] && painted.line.every((p, i) => i === 3 || J(p) === J(hs.line[i])) && ['face', 'hair', 'beard', 'hat', 'build', 'clothes', 'item'].every((k) => painted.line[3][k] === hs.line[3][k]) && painted.line[3].colours.hair === hs.line[3].colours.hair && setPress.line[3].colours.main === PAL.sets[7].main && setPress.line[3].colours.skin === hs.line[3].colours.skin && noOne === hs);
  const rolledAgain = R(hs, { t: 'roll' });
  ok('H3 a roll throws new colours with the new people (a colour is the person\'s, never the line\'s), and colour stays as she had it (on or off)', rolledAgain.line.every((p) => p.colours) && J(rolledAgain.line.map((p) => p.colours)) !== J(hs.line.map((p) => p.colours)) && R(hOn, { t: 'roll' }).colour === true && rolledAgain.colour === false);
  const ms = []; for (let i = 0; i < 31; i++) { const t0 = performance.now(); R(s0, { t: 'roll' }); ms.push(performance.now() - t0); } ms.sort((a, b) => a - b);
  ok('T1 a throw through the tray takes under 10 ms (the median of 31)', ms[15] < 10, Math.round(ms[15] * 10) / 10);
  return out;
}

const MUTANTS = [
  ['Roll Again is not quiet when all are locked', mut('if (quiet(s, shapes)) return s;', ''), /^F1\b/],
  ['the arrow does not keep the line before', mut('before: [...s.before, s.line]', 'before: s.before'), /^B1\b|^B2\b/],
  ['the arrow does not take a throw off', mut('before: s.before.slice(0, -1)', 'before: s.before'), /^B2\b/],
  ['a throw may repeat the line before', mut('thrown(s, keep, s.line, shapes, pal)', 'thrown(s, keep, [], shapes, pal)'), /^B1\b/],
  ['pointing away still tries somebody on', mut('s.pointed !== null ? s.line[s.pointed] ?? null : null', 's.line[s.pointed ?? 0] ?? null'), /^C1\b/],
  ['the arrows run off the ends', mut('Math.max(0, Math.min(s.line.length - 1, s.pointed + a.by))', 's.pointed + a.by'), /^C2\b/],
  ['a padlock needs nobody pressed', mut("if (s.chosen === null) return s;                    // a padlock", "if (false) return s;                    // a padlock"), /^D1\b/],
  ['a padlock holds the wrong name', mut('next[a.kind] = s.line[s.chosen][a.kind];', "next[a.kind] = 'none';"), /^D1\b|^D2\b/],
  ['a lock is lost in a throw', mut('locks: keep, released: [], chosen: null', 'locks: {}, released: [], chosen: null'), /^D2\b/],
  ['a world does not let go of a lock', mut('locks: locksFor(worlds || null, s.locks, shapes), released: gone', 'locks: s.locks, released: gone'), /^E1\b/],
  ['a world does not say it let one go', mut('locks: locksFor(worlds || null, s.locks, shapes), released: gone', 'locks: locksFor(worlds || null, s.locks, shapes), released: []'), /^E1\b/],
  ['a world is never taken off again', mut('if (set.has(a.letter)) set.delete(a.letter); else set.add(a.letter);', 'set.add(a.letter);'), /^E2\b/],
  ['any text is a world', mut("if (a.letter.length !== 1 || !WORLDS.includes(a.letter)) return s;          // one of the thirteen letters, or nothing", ""), /^E2\b/],
  ['a shape not offered is taken', mut('if (!options(now, a.kind, worldsArg(s), shapes).includes(a.id)) return s;', ''), /^G2\b/],
  ['a locked part does not follow her pick', mut('locks: s.locks[a.kind] !== undefined ? { ...s.locks, [a.kind]: a.id } : s.locks', 'locks: s.locks'), /^G3\b/],
  ['the list opens with nobody pressed', mut("case 'open': return s.chosen === null ? s : {", "case 'open': return {"), /^G1\b/],
  ['black shows her colours on the card', mut("const p = s.pointed !== null ? s.line[s.pointed] ?? null : null; return p && !s.colour ? blackOf(p) : p;", "const p = s.pointed !== null ? s.line[s.pointed] ?? null : null; return p;"), /^H1\b/],
  ['the sheet always has her colours', mut("export const shown = (s: TrayState): Person[] => (s.colour ? s.line : s.line.map(blackOf));", "export const shown = (s: TrayState): Person[] => s.line;"), /^H1\b/],
  ['In Color is not a press', mut("case 'ink': return { ...s, colour: !s.colour };", "case 'ink': return s;"), /^H1\b/],
  ['a colour is pressed on everybody', mut("const line = s.line.map((p, i) => (i === s.chosen ? pressed(p, a.press, pal) : p));", "const line = s.line.map((p) => pressed(p, a.press, pal));"), /^H2\b/],
  ['a colour is pressed with nobody pressed', mut("if (s.chosen === null) return s;                    // a colour belongs to the one she pressed", ""), /^H2\b/],
  ['a roll keeps the colours', mut("return paintLine(throwTwelve({ world: w, locks: keep, last, seed }, shapes), seed, pal, w, shapes);", "return throwTwelve({ world: w, locks: keep, last, seed }, shapes).map((p, i) => ({ ...p, colours: PALETTES.sets[0] as never }));"), /^H3\b/],
  ['a throw is slow', mut('const line = thrown(s, keep, s.line, shapes, pal);', 'let line = thrown(s, keep, s.line, shapes, pal); for (let i = 0; i < 40; i++) line = thrown({ ...s, count: s.count + i + 1 }, keep, s.line, shapes, pal);'), /^T1\b/],
];
const base = await checks(undefined);
for (const [name, pass, detail] of base) { total += 1; if (!pass) failed += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass ? '' : '  ' + J(detail ?? {}).slice(0, 700)}`); }
for (const [what, src, re] of MUTANTS) {
  const res = await checks(src).catch((e) => [['CRASH ' + String(e.message).slice(0, 60), false]]);
  const red = res.some(([name, pass]) => (re.test(name) || name.startsWith('CRASH')) && !pass);
  total += 1; if (!red) failed += 1;
  console.log(`${red ? 'PASS' : 'FAIL'}  mutant lands and turns its check red: ${what}`);
}
console.log(`\nSILHOUETTES-TRAY-DEC23 VERIFY: ${failed ? `FAIL - ${failed}/${total} failed` : `PASS (${total} checks)`}`);
process.exit(failed ? 1 : 0);

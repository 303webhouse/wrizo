// nomad-s3b.mjs - BROWSERLESS checks for NOMAD S3b, the progress DRAWN (Fable, Dec 3, 3:18 am: "S3b: go; I read the drawing layer and its typing cost when it is named"). Pictures and the typing cost are read
// elsewhere (the frames job; scripts/nomad-latency.mjs). Here:
//   M1-M2  the arithmetic: how far she is toward this goal, which goal this is; with no goal a figure completes at nine stars (450 words); the goal moment is a goal number that GREW in this session.
//   T1-T2  the typing path: a save only stamps a time; the text is read and counted only after about 1.5 s without a save (her pause), never inside the save's own call; no key listener (nomad-s1 P2).
//   L1-L4  the layer: behind her words and above the room, no pointer; stars by night, the walk by day, one progress; hidden under Distraction Free and "flourish off"; nothing saved.
//   G1-G2  the goal moment: brass joins once, orange lines leg by leg, inside one pulse; reduced motion shows them without a pulse.
//   C1     the calm lifts only while her pointer is off the page (the default) or at the goal (the test mode), and comes back when she writes.
//   D1     the doors: more arrive as she writes, from the Page's own sequence, capped by what the margin holds.
//   MUT    mutants each turn their own line red.
// Run: node apps/desktop/scripts/harness/nomad-s3b.mjs  ->  "NOMAD-S3B VERIFY: PASS (n checks)" or "NOMAD-S3B VERIFY: FAIL (x of n)".
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const DESKTOP = path.resolve(here, '..', '..');
const SRC = path.join(DESKTOP, 'src');
const results = [];
const ok = (name, pass, detail = '') => { results.push({ name, pass: !!pass }); console.log(`${pass ? 'ok  ' : 'FAIL'} ${name}${detail ? ' :: ' + detail : ''}`); };
const read = (p) => { try { return fs.readFileSync(path.join(SRC, p), 'utf8').replace(/\r\n?/g, '\n'); } catch { return null; } };
const require = createRequire(path.join(DESKTOP, 'package.json'));
const { transform } = createRequire(require.resolve('vite'))('esbuild');
const load = async (src) => { const out = await transform(src, { loader: 'ts', format: 'esm' }); return import('data:text/javascript;base64,' + Buffer.from(out.code + '\n//' + Math.random()).toString('base64')); };
const strip = (s) => (s ?? '').replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:'"])\/\/.*$/gm, '$1');
const SCOPE = ":root[data-nomad][data-theme='nomad']";
function parseRules(text) { const out = []; const s = (text ?? '').replace(/\/\*[\s\S]*?\*\//g, ''); const walk = (t, media) => { let i = 0; while (i < t.length) { const open = t.indexOf('{', i); if (open < 0) break; const head = t.slice(i, open).trim(); let depth = 1, j = open + 1; while (j < t.length && depth) { if (t[j] === '{') depth++; else if (t[j] === '}') depth--; j++; } const body = t.slice(open + 1, j - 1); if (head.startsWith('@media')) walk(body, head); else if (!head.startsWith('@')) out.push({ sel: head, body, media }); i = j; } }; walk(s, null); return out; }
const css = read('styles/nomad-v1.css');
const has = (selPart, bodyRe, media) => parseRules(css).some((r) => r.sel.includes(SCOPE) && r.sel.includes(selPart) && bodyRe.test(r.body) && (media === undefined || (r.media ?? '').includes(media)));

// ================= M: THE ARITHMETIC =================
const mathSrc = read('nomad/progressMath.ts');
ok('M0 premise: nomad/progressMath.ts exists', mathSrc !== null);
if (mathSrc !== null) {
  const m = await load(mathSrc);
  const a = m.goalState({ count: 0, goal: 200, words: 0 }), b = m.goalState({ count: 150, goal: 200, words: 150 }), c = m.goalState({ count: 200, goal: 200, words: 200 }), d = m.goalState({ count: 450, goal: 200, words: 450 });
  const n0 = m.goalState({ count: 120, goal: null, words: 120 }), n1 = m.goalState({ count: 460, goal: null, words: 460 });
  ok('M1 how far she is toward this goal, and which goal this is; with no goal the words decide and a figure completes at 450', a.number === 0 && a.frac === 0 && b.number === 0 && b.frac === 0.75 && c.number === 1 && c.frac === 0 && d.number === 2 && d.frac === 0.25 && n0.number === 0 && n0.frac === null && n0.wordsInFigure === 120 && n1.number === 1 && n1.wordsInFigure === 10, JSON.stringify({ b, c, n1 }));
  ok('M2 the goal moment is a goal number that GREW on the same Page in this session: not on opening a long Page, not on another Page, not on cutting', m.reached(null, { pageId: 'a', number: 3 }) === null && m.reached({ pageId: 'a', number: 0 }, { pageId: 'a', number: 1 }) === 0 && m.reached({ pageId: 'a', number: 1 }, { pageId: 'b', number: 2 }) === null && m.reached({ pageId: 'a', number: 2 }, { pageId: 'a', number: 1 }) === null && m.reached({ pageId: 'a', number: 1 }, { pageId: 'a', number: 1 }) === null);
  const mm = await load(mathSrc.replace('next.number > was.number', 'next.number >= was.number'));
  ok('MUT1 a moment that fires with no new goal turns M2 red', mm.reached({ pageId: 'a', number: 1 }, { pageId: 'a', number: 1 }) !== null);
} else for (const n of ['M1', 'M2', 'MUT1']) ok(`${n} (needs nomad/progressMath.ts)`, false);

// ================= T: THE TYPING PATH =================
const prog = read('nomad/progress.ts');
ok('T0 premise: nomad/progress.ts exists', prog !== null);
const onSave = (src) => /subscribe\(\(\) => \{ ([^}]*) \}\)/.exec(strip(src))?.[1] ?? null;
const cheap = (src) => { const body = onSave(src); return !!body && /^changedAt = Date\.now\(\);( onChange\(\);)?$/.test(body.trim()); };
ok('T1 a save only stamps the time: nothing is read or counted inside the save\'s own call', !!prog && cheap(prog), onSave(prog) ?? 'no subscribe');
ok('T2 the text is read only after about 1.5 s without a save', !!prog && /export const PAUSE_MS = 1500/.test(prog) && /Date\.now\(\) - changedAt < PAUSE_MS\)+ return/.test(prog));
ok('MUT2 a save that counts at once turns T1 red', !!prog && !cheap(prog.replace('changedAt = Date.now();', 'changedAt = Date.now(); countNow();')));

// ================= L, G: THE LAYER AND THE MOMENT =================
const sky = read('nomad/SkyLayer.tsx'), mount = read('nomad/mount.tsx');
ok('L0 premise: nomad/SkyLayer.tsx exists', sky !== null);
ok('L1 behind her words and above the room, taking no pointer', has('#nomad-sky', /z-index\s*:\s*-1/) && has('#nomad-sky', /pointer-events\s*:\s*none/) && !!mount && mount.indexOf("host.id = 'nomad-room'") < mount.indexOf("'nomad-sky'"));
ok('L2 stars by night and the walk by day from one progress', !!sky && /room === 'dark'/.test(sky) && /walkFor\(/.test(sky) && /lightOrder\(/.test(sky) && /pickFigure\(/.test(sky + (prog ?? '')));
ok('L3 hidden under Distraction Free and "flourish off"', !!sky && /useDistractionFree\(\)/.test(sky) && /useFlourishChosen\('nomad'\)/.test(sky) && /if \(df \|\| !chosen\) return null;/.test(sky));
// PARKED (S4c, Dec 3): her finished goal IS saved now (Fable's S4 rules). The words below are no longer true of progress.ts, which has the goal kept through nomad/keep.ts; the old line, verbatim:
// ok('L4 nothing is saved: no pref, no storage, no record written by the drawing files', ![sky, prog, read('nomad/calm.ts'), mathSrc].some((s) => /setPref\(|localStorage|saveJournalEntry|saveProject|saveStoryPlan/.test(strip(s))));
ok('L4b the drawing files write nothing themselves: the one write is the finished goal, through nomad/keep.ts', ![sky, prog, read('nomad/calm.ts'), mathSrc].some((s) => /setPref\(|localStorage|saveJournalEntry|saveProject|saveStoryPlan/.test(strip(s))) && /from '\.\/keep'/.test(prog ?? ''));
ok('G1 the goal moment joins in brass once and fades: one animation, one run (inside the flash budget)', has('.nomad-join', /var\(--brass\)/) && has('.nomad-join', /animation\s*:\s*nomad-join [\d.]+s ease-out 1 /) && has('.nomad-leg', /var\(--brass\)/) && has('.nomad-leg', /animation\s*:\s*nomad-leg [\d.]+s ease-out 1 /));
ok('G2 reduced motion: the lines appear, hold and go with no pulse', has('.nomad-join', /animation\s*:\s*nomad-hold/, 'prefers-reduced-motion') && has('.nomad-leg', /animation\s*:\s*nomad-hold/, 'prefers-reduced-motion'));
const calm = read('nomad/calm.ts');
// Dec 5: the store tells its listeners of every record it writes or hears back from the account, so "a save" is not "she wrote". The calm settles on HER Page's words changing, looked at only while it is lifted, and never inside the save's own call.
const settles = (src) => { const body = /const onChange = \(\): void => \{([^\n]*)\};\n/.exec(strip(src).replace(/\r/g, ''))?.[1] ?? null; return body !== null && /if \(isLifted\(\)\) window\.setTimeout\(/.test(body) && /wrote\(\)\) settle\(\)/.test(body) && !/^\s*pending = true;\s*settle\(\);/.test(body); };
ok('C3 the calm comes back for her own writing, not for any save: looked at only while lifted, off the save\'s own call', !!prog && settles(prog) && /export const isLifted = \(\): boolean => lifted;/.test(calm ?? ''));
ok('MUT3 a listener that settles on every save turns C3 red', !!prog && !settles('const onChange = (): void => { pending = true; settle(); };\n'));
ok('C1 the calm lifts only while her pointer is off the page (default) or at the goal (test), and a save brings it back', !!calm && /data-nomad-lift/.test(calm) && /'pointer'/.test(calm) && /'goal'/.test(calm) && /pointermove/.test(calm) && /export function settle\(/.test(calm) && !!prog && /settle\(\)/.test(prog) && has('[data-nomad-lift] .nomad-calm', /display\s*:\s*none/));
// C2: found by the first S3b frames (Dec 3): the calm sat on .mode-page, which spans 92 to 1264 px at 1366 wide, so it hid every star and mark. It belongs behind HER WORDS only, and it stands whether or not the
// flourish is on (her words' contrast rests on it).
const patch = read('nomad/CalmPatch.tsx');
const pageCalm = parseRules(css).some((r) => /\.mode-page(\.focused)?$/.test(r.sel.trim()) && /background-image\s*:\s*var\(--nomad-calm\)/.test(r.body));
// PARKED, NOT DELETED (NOMAD, Dec 18; Fable, Dec 17, 10:32 pm, item 3g: the page is a sheet, #1E0B0D by night and #FDFCF5 by day, and the calm patch is not mounted). The old lines, verbatim, then the successor.
//>  ok('C2 the calm stands behind her writing column only (not the whole page surface), flourish on or off', !pageCalm && !!patch && /\.forward-only-editor/.test(patch) && !/useFlourishChosen|useDistractionFree/.test(patch) && has('.nomad-calm', /background\s*:\s*var\(--nomad-ground\)/) && !!mount && /<CalmPatch \/>/.test(mount));
ok('C2b the calm patch is not mounted in Nomad: the page is a sheet, so nothing lies behind her words to hide [item 3g successor]', !pageCalm && !!mount && !/<CalmPatch\b/.test(mount) && !/^import \{ CalmPatch \}/m.test(mount) && /\.mode-page\{[^}]*var\(--nomad-sheet\)/.test(css.replace(/\/\*[\s\S]*?\*\//g, '')));
// N2: the app's mode notice is worded for another theme's flourish ("The Rhizome is on"); Nomad's own words come with S3c's switch
ok('N2 the other themes\' flourish notice is not shown in Nomad', has('.wz-mode-notice', /display\s*:\s*none/));
const doors = read('nomad/DoorsLayer.tsx');
ok('D1 the doors arrive as she writes, from the Page\'s own sequence, capped by what the margin holds', !!doors && /dimSpan\(/.test(doors) && /DIM_CAP/.test(doors) && /d\.index >= span\.from/.test(doors));

const failed = results.filter((r) => !r.pass);
console.log(failed.length ? `NOMAD-S3B VERIFY: FAIL (${failed.length} of ${results.length})` : `NOMAD-S3B VERIFY: PASS (${results.length} checks)`);
process.exit(failed.length ? 1 : 0);

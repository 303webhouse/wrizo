// W4 "HELP ME CHOOSE" - THE CENSUS HALF (browserless; Fable's brief Oct 23, Downloads\w4-help-me-choose-brief.md; content: Downloads\w3-deck-content.md §3 + the rulings at its top).
// WRITTEN BEFORE THE BUILD (red on main): there is no src/decks/helpMeChoose.ts yet, so every check reads FAIL (never a crash) until the module exists.
// This file is the CONTRACT as much as the test - the module is written to meet it. The DOM half (Arbor's librarian, Flux's RUN DIAGNOSTIC, Esc/focus, "Begin" dealing in the current Drawer, the
// dress, the lime line by thirds, the slide timing) is help-choose.mjs's, on a box turn.
//
// THE MODULE'S CONTRACT (src/decks/helpMeChoose.ts - pure, no React, no storage):
//   export const Q1: readonly string[]                        the ten Q1 answer ids, in the doc's order
//   export const Q3: readonly string[]                        ['little', 'shape', 'everything']
//   export function q2Options(q1: string): readonly string[]  Q2's answer ids for that Q1 ([] when there is no second question)
//   export function pickFor(q1: string, q2: string | null): { pick: Choice; alt: Choice | null; browse: true }
//        Choice = { deck: string /* a DeckDefinition.id in decks/library */, answers: Record<string, string> /* the deck's OWN deal answers (questionId -> option id), {} when the deck asks */ }
//   export const WALK_SHIPPED: boolean                         the ONE switch: false until W1 (the Walk) has merged - then every Q3 answer opens as Open
//   export function q3Landing(q3: string, walkShipped?: boolean): { view: 'walk' | 'open'; helpOpen: boolean }
//   export function whyKeyFor(c: Choice): string               the lexicon key of that pick's "why" line (helpWhy<Pick>)
//   Bound to W3's real registry (decks/library/index.ts DECKS, merged in train #6): every Choice is validated against it below - a deck id that does not exist, or an answer the deck does not ask, FAILS.
//
// RULED (Fable, Oct 24): H1 - "a novel or novella" -> Three-Act deals with answers {} (the deck asks Novel vs Novella itself); H2 - Feature Story's Q2 answers map a person -> profile, a trend -> trend,
//   something I found -> investigative (the deck's own option ids). "Fifteen Beats (Feature, with the Pilot note)" is the deck's OWN pilot option: feature-screenplay { form: 'pilot' } (it deals the Feature
//   beats and carries the Pilot note natively - nothing for W4 to add).
//
// Run (repo root):  node apps/desktop/scripts/harness/help-choose-census.mjs        (W4_REPO=<worktree> to read another checkout)
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { srcText } from '../global-css.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const REPO = resolve(process.env.W4_REPO || join(here, '..', '..', '..', '..'));
const DESKTOP = join(REPO, 'apps', 'desktop');
const SRC = join(DESKTOP, 'src');
const MODULE = join(SRC, 'decks', 'helpMeChoose.ts');

const checks = [];
const ok = (name, pass, detail = '') => { checks.push({ name, pass: !!pass, detail }); console.log((pass ? 'PASS ' : 'FAIL ') + name + (detail ? '  ' + String(detail).slice(0, 240) : '')); };

// ------------------------------------------------------------------ the ORACLE: the content doc's §3, transcribed (this file is the independent reading - the module is checked against it, never against itself)
const Q1 = ['novel', 'short-story', 'screenplay', 'essay', 'research-paper', 'thesis', 'proposal', 'article', 'world-or-cast', 'poems'];
const FICTION = ['person-change', 'events-pressure', 'world-system', 'relationship-cast', 'image-voice'];
const Q2 = {
  novel: FICTION, 'short-story': FICTION,
  screenplay: ['feature', 'pilot'],
  essay: ['position', 'question'],
  'research-paper': ['question-method', 'argument-chapters'], thesis: ['question-method', 'argument-chapters'],
  proposal: ['problem-solution', 'funder-priorities'],
  article: ['person', 'trend', 'found'],
  'world-or-cast': ['world', 'people'],
  poems: [],
};
const Q3 = ['little', 'shape', 'everything'];
const C = (deck, answers = {}) => ({ deck, answers });
const SC = C('story-circle'), HJ = C('hero-journey'), FB = (form) => C('feature-screenplay', { form }), WB = C('worldbuilding'), CS = (count) => C('character-study', count ? { count } : {}), MP = C('from-my-pages'), SS = C('scene-sequel');
const TA = (format) => C('three-act', format ? { format } : {}), AE = (length) => C('argument-essay', { length }), RP = C('research-paper'), TH = (field) => C('thesis', { field }), BP = C('business-proposal'), GA = C('grant'), FS = (kind) => C('feature-story', { kind });
// [q1, q2, pick, alt]
const TABLE = [
  ['novel', 'person-change', SC, HJ], ['novel', 'events-pressure', TA(), FB('novel')], ['novel', 'world-system', WB, HJ], ['novel', 'relationship-cast', CS(), SC], ['novel', 'image-voice', MP, TA()],
  ['short-story', 'person-change', SC, TA('short-story')], ['short-story', 'events-pressure', TA('short-story'), SS], ['short-story', 'world-system', WB, TA('short-story')],
  ['short-story', 'relationship-cast', CS('two'), SS], ['short-story', 'image-voice', MP, SS],
  ['screenplay', 'feature', FB('feature'), SS], ['screenplay', 'pilot', FB('pilot'), SS],
  ['essay', 'position', AE('full'), MP], ['essay', 'question', MP, AE('short')],
  ['research-paper', 'question-method', RP, TH('sciences')], ['research-paper', 'argument-chapters', TH('humanities'), RP],
  ['thesis', 'question-method', TH('sciences'), RP], ['thesis', 'argument-chapters', TH('humanities'), AE('full')],
  ['proposal', 'problem-solution', BP, GA], ['proposal', 'funder-priorities', GA, BP],
  ['article', 'person', FS('profile'), MP], ['article', 'trend', FS('trend'), MP], ['article', 'found', FS('investigative'), MP],
  ['world-or-cast', 'world', WB, CS()], ['world-or-cast', 'people', CS(), WB],
  ['poems', null, MP, null],
];
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
// a Choice normalised for comparison: { deck, answers } with answers' keys sorted
const norm = (c) => (c == null ? null : { deck: c.deck, answers: Object.fromEntries(Object.entries(c.answers || {}).sort(([a], [b]) => (a < b ? -1 : 1))) });

// ------------------------------------------------------------------ bundling (esbuild CLI, the real source)
const pnpmDir = join(REPO, 'node_modules', '.pnpm');
const esbBin = () => join(pnpmDir, readdirSync(pnpmDir).find((d) => /^esbuild@/.test(d)), 'node_modules', 'esbuild', 'bin', 'esbuild');
const tmps = [];
function bundleFile(entry) {
  mkdirSync(join(DESKTOP, 'node_modules', '.cache'), { recursive: true });
  const tmp = mkdtempSync(join(DESKTOP, 'node_modules', '.cache', 'wz-w4-')); tmps.push(tmp);
  const out = join(tmp, 'bundle.mjs');
  execFileSync(process.execPath, [esbBin(), entry, '--bundle', '--format=esm', '--platform=node', `--outfile=${out}`, '--log-level=error', '--external:@fontsource/*', '--external:@fontsource-variable/*',
    '--define:import.meta.env.DEV=false', '--define:import.meta.env.PROD=true'], { stdio: 'pipe', cwd: DESKTOP });
  return out;
}
async function load(entry) {
  if (!existsSync(entry)) return { err: `${entry.replace(REPO, '')} does not exist (red on main, as written)` };
  try {
    globalThis.window = globalThis; globalThis.localStorage = globalThis.localStorage || { getItem: () => null, setItem() {}, removeItem() {} };
    return { m: await import(pathToFileURL(bundleFile(entry)).href + `?t=${Date.now()}-${Math.random()}`) };
  } catch (e) { return { err: String((e && e.message) || e).split('\n')[0].slice(0, 200) }; }
}
const run = async (fn) => { try { return await fn(); } catch (e) { return { threw: String((e && e.message) || e).slice(0, 160) }; } };

const L = await load(MODULE);
const m = L.m || null;
ok('(premise) the module src/decks/helpMeChoose.ts exists and bundles', !!m, L.err || Object.keys(m).join(','));

// C1 - the question lists
ok('C1: Q1 is the ten answers, in the doc\'s order', !!m && same(m.Q1, Q1), m ? JSON.stringify(m.Q1) : '');
ok('C1: Q3 is little / shape / everything', !!m && same(m.Q3, Q3), m ? JSON.stringify(m.Q3) : '');
// C2 - Q2 depends on Q1
{
  const got = m ? await run(() => Object.fromEntries(Q1.map((q) => [q, m.q2Options(q)]))) : null;
  ok('C2: Q2\'s answers are the doc\'s, per Q1 (fiction x5 / screenplay 2 / essay 2 / research+thesis 2 / proposal 2 / article 3 / world-or-cast 2 / poems none)', !!got && !got.threw && Q1.every((q) => same(got[q], Q2[q])), JSON.stringify(got).slice(0, 200));
  ok('C2: Q2 DEPENDS on Q1 - at least seven distinct answer sets, and the fiction Q1s share one', !!got && !got.threw && new Set(Q1.map((q) => JSON.stringify(got[q]))).size >= 7 && same(got.novel, got['short-story']), '');
}
// C3 - the census: every Q1 x Q2 combination -> the right pick + alternative
{
  const bad = []; let seen = 0;
  for (const [q1, q2, pick, alt] of TABLE) {
    const r = m ? await run(() => m.pickFor(q1, q2)) : null;
    seen += 1;
    if (!r || r.threw || !same(norm(r.pick), norm(pick)) || !same(norm(r.alt), norm(alt)) || r.browse !== true) bad.push(`${q1}/${q2}: ${r && r.threw ? r.threw : JSON.stringify(r)}`);
  }
  ok(`C3: the full pick table as a census - all ${TABLE.length} rows (every Q1 x Q2 combination, poems with no Q2) return the doc's pick and alternative, and "browse all" as the third line`, !!m && bad.length === 0 && seen === TABLE.length, bad.slice(0, 3).join(' || '));
  ok('C3: the census is COMPLETE - the oracle covers every Q1 x its Q2 set (a missing row would be invisible to a green run)', Q1.every((q) => (Q2[q].length === 0 ? TABLE.some((r) => r[0] === q && r[1] === null) : Q2[q].every((a) => TABLE.some((r) => r[0] === q && r[1] === a))))
    && TABLE.length === 26, `${TABLE.length} rows (5 + 5 fiction, 2 + 2 + 2 + 2 + 2 + 3 + 2, 1 poems)`);
  ok('C3: a pick is never its own alternative', TABLE.every(([, , p, a]) => a === null || !same(norm(a), norm(p))), '');
  ok('C3: Poems has NO alternative until the Verse Shape ships (W8): pick From my pages, alt null', !!m && (() => { const r = m.pickFor('poems', null); return r && r.pick.deck === 'from-my-pages' && r.alt === null; })(), '');
  ok('C3: the Pilot answer deals the deck\'s OWN pilot option (feature-screenplay, form: pilot - the Feature beats with the Pilot note, natively)', !!m && (() => { const r = m.pickFor('screenplay', 'pilot'); return r && same(norm(r.pick), norm(FB('pilot'))); })(), '');
  ok('C3 (H1, ruled): "a novel or novella" deals Three-Act with NO answers - the deck asks Novel vs Novella itself', !!m && (() => { const r = m.pickFor('novel', 'events-pressure'); return r && r.pick.deck === 'three-act' && Object.keys(r.pick.answers || {}).length === 0; })(), '');
}
// C9 - bound to the REAL registry (W3's decks/library, merged in train #6): every deck id exists and every answer is one the deck actually asks
{
  const R = await load(join(SRC, 'decks', 'library', 'index.ts'));
  const DECKS = R.m ? R.m.DECKS : null;
  const choices = [...new Map(TABLE.flatMap(([, , p, a]) => [p, a]).filter(Boolean).map((c) => [JSON.stringify(norm(c)), c])).values()];
  const problems = [];
  for (const c of choices) {
    const d = DECKS && DECKS.find((x) => x.id === c.deck);
    if (!d) { problems.push(`no deck ${c.deck}`); continue; }
    for (const [qid, oid] of Object.entries(c.answers || {})) {
      const q = d.questions.find((x) => x.id === qid);
      if (!q || !q.options.some((o) => o.id === oid)) problems.push(`${c.deck}: ${qid}=${oid} is not a question/option of that deck`);
    }
  }
  ok(`C9: every pick and alternative in the table (${choices.length} distinct) names a REAL deck in W3's registry and only answers that deck asks`, !!DECKS && problems.length === 0 && choices.length >= 17, problems.slice(0, 3).join(' | ') || (R.err || ''));
  if (m && DECKS) {
    const live = [];
    for (const [q1, q2] of TABLE) { const r = await run(() => m.pickFor(q1, q2)); for (const c of [r && r.pick, r && r.alt]) if (c && !c.threw && !DECKS.some((d) => d.id === c.deck)) live.push(c.deck); }
    ok('C9: ...and the MODULE\'s own output only ever names registered decks', live.length === 0, live.join(','));
  } else ok('C9: ...and the MODULE\'s own output only ever names registered decks', false, 'module absent');
}
// C4 - determinism
{
  let twice = false, shuffled = false;
  if (m) {
    const a = await run(() => TABLE.map(([q1, q2]) => norm(m.pickFor(q1, q2).pick)));
    const b = await run(() => TABLE.map(([q1, q2]) => norm(m.pickFor(q1, q2).pick)));
    twice = !a.threw && !b.threw && same(a, b);
    const order = [...TABLE.keys()].sort((x, y) => ((x * 7) % 26) - ((y * 7) % 26));
    const c = await run(() => order.map((i) => [i, norm(m.pickFor(TABLE[i][0], TABLE[i][1]).pick)]).sort((p, q) => p[0] - q[0]).map((x) => x[1]));
    shuffled = !c.threw && same(a, c);
  }
  ok('C4: determinism - the same answers give the same result twice, and in any order of asking', twice && shuffled, `twice=${twice} shuffled=${shuffled}`);
}
// C5 - nothing stored, nothing random: run the module with traps on every ambient the brief forbids
{
  let touched = [];
  if (m) {
    const trap = (name) => ({ get() { touched.push(name); throw new Error('touched ' + name); }, configurable: true });
    const saved = {};
    for (const k of ['localStorage', 'sessionStorage', 'indexedDB', 'fetch']) { saved[k] = Object.getOwnPropertyDescriptor(globalThis, k); Object.defineProperty(globalThis, k, trap(k)); }
    const rand = Math.random; Math.random = () => { touched.push('Math.random'); throw new Error('touched Math.random'); };
    const now = Date.now; Date.now = () => { touched.push('Date.now'); throw new Error('touched Date.now'); };
    try { for (const [q1, q2] of TABLE) { m.pickFor(q1, q2); m.q2Options(q1); } for (const q of Q3) { m.q3Landing(q, true); m.q3Landing(q, false); } } catch { /* recorded in touched */ }
    Math.random = rand; Date.now = now;
    for (const k of Object.keys(saved)) { if (saved[k]) Object.defineProperty(globalThis, k, saved[k]); else delete globalThis[k]; }
  }
  ok('C5: nothing stored, nothing varying - the whole module runs with localStorage / sessionStorage / indexedDB / fetch / Math.random / Date.now all trapped, and touches none', !!m && touched.length === 0, touched.join(','));
  const text = existsSync(MODULE) ? readFileSync(MODULE, 'utf8').replace(/\/\/.*$/gm, '').replace(/\/\*[\s\S]*?\*\//g, '') : '';
  ok('C5: and the source names none of them (no storage key, no sync, no timer, no model)', !!m && !/localStorage|sessionStorage|indexedDB|fetch\(|Math\.random|Date\.now|new Date|setTimeout|XMLHttpRequest|\bsync\b/.test(text), '');
}
// C6 - Q3 and the W1-absent fallback
{
  const WALK = m ? await run(() => Object.fromEntries(Q3.map((q) => [q, m.q3Landing(q, true)]))) : null;
  const OPEN = m ? await run(() => Object.fromEntries(Q3.map((q) => [q, m.q3Landing(q, false)]))) : null;
  ok('C6: Q3 with the Walk shipped - "a little" opens the Walk with the first step\'s "?" open; "the shape" the Walk, "?" closed; "everything" Open (the table), no Walk',
    !!WALK && !WALK.threw && same(WALK.little, { view: 'walk', helpOpen: true }) && same(WALK.shape, { view: 'walk', helpOpen: false }) && same(WALK.everything, { view: 'open', helpOpen: false }), JSON.stringify(WALK));
  ok('C6: the W1-ABSENT fallback - with the Walk not shipped, ALL THREE answers open as Open, the "?" closed', !!OPEN && !OPEN.threw && Q3.every((q) => same(OPEN[q], { view: 'open', helpOpen: false })), JSON.stringify(OPEN));
  const text = existsSync(MODULE) ? readFileSync(MODULE, 'utf8').replace(/\r\n/g, '\n') : '';
  const flags = [...text.matchAll(/export const WALK_SHIPPED(?::\s*boolean)?\s*=\s*(true|false)\s*;/g)];
  ok('C6: the switch is ONE line - exactly one `export const WALK_SHIPPED = <boolean>;`, and q3Landing\'s default reads it (a one-line change when W1 lands)', flags.length === 1 && /q3Landing\([^)]*walkShipped(?::\s*boolean)?\s*=\s*WALK_SHIPPED/.test(text), `${flags.length} declaration(s)`);
  // ORIGINAL (this check's own live predicate, until W1 merged): ok('C6: until W1 merges the shipped value is false (the fallback is the default, not an opt-in)', flags.length === 1 && flags[0][1] === 'false' && !!m && m.WALK_SHIPPED === false, flags[0] ? flags[0][1] : '');
  // SUPERSEDED (TOOLS #9, Oct 26 - W1 is live and in main): the ruling it pinned ("false until W1 merges") is falsified by W1 merging. The sense is unchanged and is what the successor pins: the switch is the ONE
  // declaration, it now reads true, and with NO argument q3Landing gives the content doc's three landings. The original is run below as a PARKED RECORD (it must now fail, for exactly that reason).
  const origShippedFalse = flags.length === 1 && flags[0][1] === 'false' && !!m && m.WALK_SHIPPED === false;
  const DEFAULT = m ? await run(() => Object.fromEntries(Q3.map((q) => [q, m.q3Landing(q)]))) : null;
  ok('C6 [W1-live successor]: the switch reads true (W1 is live) and the DEFAULT landing (no argument) is Q3\'s - "a little" the Walk with "?" open, "the shape" the Walk, "?" closed, "everything" Open', flags.length === 1 && flags[0][1] === 'true' && !!m && m.WALK_SHIPPED === true && !!DEFAULT && !DEFAULT.threw && same(DEFAULT.little, { view: 'walk', helpOpen: true }) && same(DEFAULT.shape, { view: 'walk', helpOpen: false }) && same(DEFAULT.everything, { view: 'open', helpOpen: false }), JSON.stringify({ flag: flags[0] ? flags[0][1] : null, DEFAULT }));
  ok('C6 [parked record]: the ORIGINAL (WALK_SHIPPED is false) now fails ONLY because W1 merged and the switch was flipped to true', !origShippedFalse && flags.length === 1 && flags[0][1] === 'true', flags[0] ? flags[0][1] : '');
}
// C7 - the "why" lines: one per distinct pick, in the lexicon, one short sentence
{
  const picks = [...new Map(TABLE.map(([, , p]) => [JSON.stringify(norm(p)), norm(p)])).values()];
  const keys = m ? await run(() => picks.map((p) => m.whyKeyFor(p))) : null;
  let lexicon = {};
  try { const raw = srcText(SRC, 'store', 'deskLexicon.ts'); for (const k of (keys && !keys.threw ? keys : [])) { const mm = new RegExp(`^  ${k}:\\s*(['"\`])((?:\\\\.|(?!\\1).)*)\\1,`, 'm').exec(raw); if (mm) lexicon[k] = mm[2]; } } catch { /* the checks record it */ }
  const names = keys && !keys.threw ? keys : [];
  ok(`C7: every distinct pick (${picks.length}) has its own helpWhy<Pick> key, none shared`, !!keys && !keys.threw && names.length === picks.length && new Set(names).size === picks.length && names.every((k) => /^helpWhy[A-Z]/.test(k)), JSON.stringify(names).slice(0, 160));
  ok('C7: each key is in the Arbor lexicon as ONE short sentence (a capital, one terminal stop, <= 18 words) - Fable reviews the strings with the screens', names.length === picks.length && names.every((k) => { const s = lexicon[k]; return typeof s === 'string' && /^[A-Z]/.test(s) && /[.]$/.test(s) && (s.match(/[.!?](\s|$)/g) || []).length === 1 && s.split(/\s+/).length <= 18; }), `${Object.keys(lexicon).length}/${picks.length} present`);
}
// C8 - it never opens itself: the module is inert on import; the live trigger is a single press (the DOM half proves the press). Here: no auto-open path in the source.
{
  const text = existsSync(MODULE) ? readFileSync(MODULE, 'utf8') : '';
  ok('C8: the module is pure data and functions - no React, no effect, no listener, nothing that could open a panel by itself', !!m && !/from 'react'|useEffect|addEventListener|document\.|window\./.test(text.replace(/\/\/.*$/gm, '')), '');
}

// C10 - the panel never opens itself and stores nothing (source half; the DOM half is help-choose.mjs D1 / L2)
{
  const strip = (t) => t.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, '');
  const panel = existsSync(join(SRC, 'components', 'HelpMeChoose.tsx')) ? strip(readFileSync(join(SRC, 'components', 'HelpMeChoose.tsx'), 'utf8')) : '';
  const STORAGE = /localStorage|sessionStorage|indexedDB|wrizo-|saveJournalEntry|scheduleFlush|setWritingSettings|fetch\(/;
  const mounts = ['components/SectionsPopout.tsx', 'components/DeckWizard.tsx'].map((f) => (existsSync(join(SRC, f)) ? strip(readFileSync(join(SRC, f), 'utf8')) : ''));
  // every <HelpMeChoose mount sits behind `{helpOpen &&`, and the only `setHelpOpen(true)` is inside an onClick
  // ORIGINAL (this block's own live predicate, pre Machina Forms): const mountOk = (t) => (t.match(/<HelpMeChoose/g) || []).length === 1 && /\{helpOpen && <HelpMeChoose/.test(t) && (t.match(/setHelpOpen\(true\)/g) || []).length === 1 && /onClick=\{\(\) => setHelpOpen\(true\)\}/.test(t);
  //   and the check that used it: ok('C10: it NEVER opens itself - each of its two hosts mounts it exactly once, behind `{helpOpen &&`, and flips helpOpen to true ONLY from an onClick', mounts.every(mountOk), ...);
  // SUPERSEDED (train #7 red 7, Oct 25 - Machina Forms): DeckWizard now carries TWO doors to the one panel (Machina's Forms panel has its boxed Intake row; Arbor / Flux keep the library's door), so `setHelpOpen(true)` is
  // written twice there - the ORIGINAL pinned the COUNT (exactly 1). The sense is unchanged and is what the successor pins: the panel is mounted once, behind `{helpOpen &&`, and EVERY `setHelpOpen(true)` is an onClick (the
  // count of the onClick form equals the count of the bare call, and is at least 1 - a liveness floor, so an empty match cannot pass). The original is run below as a PARKED RECORD (it must keep failing on DeckWizard for exactly that reason).
  const origMountOk = (t) => (t.match(/<HelpMeChoose/g) || []).length === 1 && /\{helpOpen && <HelpMeChoose/.test(t) && (t.match(/setHelpOpen\(true\)/g) || []).length === 1 && /onClick=\{\(\) => setHelpOpen\(true\)\}/.test(t);
  const opens = (t) => (t.match(/setHelpOpen\(true\)/g) || []).length;
  const clickOpens = (t) => (t.match(/onClick=\{\(\) => setHelpOpen\(true\)\}/g) || []).length;
  const mountOk = (t) => (t.match(/<HelpMeChoose/g) || []).length === 1 && /\{helpOpen && <HelpMeChoose/.test(t) && opens(t) >= 1 && clickOpens(t) === opens(t);
  ok('C10: the panel stores nothing - HelpMeChoose.tsx names no storage, sync or save path', panel.length > 0 && !STORAGE.test(panel), '');
  // ARCHIVED PARK (#13 step 14): archive/help-choose-census.mjs.parked.md record 1
  const mountOk2 = (t) => (t.match(/<HelpMeChoose/g) || []).length === 2 && /\{helpOpen && !machina && <HelpMeChoose/.test(t) && /machina && helpOpen && \(\s*<HelpMeChoose embedded/.test(t) && opens(t) >= 1 && clickOpens(t) === opens(t);
  // PARKED (PRESETS-B, Dec 4: the wizard's two doors to the Guide are one door of the Presets view, so setHelpOpen(true) is written once and handed to it as onGuide; Fable, Dec 4, 5:05 pm). The former checks, verbatim:
  //>ok('C10 [Intake-embedded successor]: it NEVER opens itself - SectionsPopout mounts it once behind `{helpOpen &&`; DeckWizard mounts it twice (embedded in Machina\'s Forms, overlay elsewhere), each behind `helpOpen`; every setHelpOpen(true) is an onClick', mountOk(mounts[0]) && mountOk2(mounts[1]), JSON.stringify({ popout: mountOk(mounts[0]), wizard: mountOk2(mounts[1]), opens: opens(mounts[1]), onClick: clickOpens(mounts[1]) }));
  //>ok('C10 [parked record]: the ORIGINAL (exactly one setHelpOpen(true)) still holds on SectionsPopout and fails on DeckWizard ONLY because it now has two doors, both onClick (opens 2, onClick 2)', origMountOk(mounts[0]) && !origMountOk(mounts[1]) && opens(mounts[1]) === 2 && clickOpens(mounts[1]) === 2, JSON.stringify({ popout: origMountOk(mounts[0]), wizard: origMountOk(mounts[1]), opens: opens(mounts[1]), onClick: clickOpens(mounts[1]) }));
  const view = existsSync(join(SRC, 'components', 'BoardPresets.tsx')) ? strip(readFileSync(join(SRC, 'components', 'BoardPresets.tsx'), 'utf8')) : '';
  const guideOpens = (t) => (t.match(/onGuide=\{pagesFor \? \(\) => setHelpOpen\(true\) : undefined\}/g) || []).length;
  const pressOnly = (v) => (v.match(/onGuide\??\.?\(\)/g) || []).length === 1 && /onClick=\{\(\) => \{ letGo\(\); if \(d === 'guide'\) \{ onGuide\?\.\(\); return; \}/.test(v);
  const mountOk3 = (t, v) => (t.match(/<HelpMeChoose/g) || []).length === 2 && /\{helpOpen && !machina && <HelpMeChoose/.test(t) && /machina && helpOpen && \(\s*<HelpMeChoose embedded/.test(t) && opens(t) === 1 && guideOpens(t) === 1 && pressOnly(v);
  // PARKED (PRESETS-B, Dec 4: the Boards tab's Presets are the same doors, so the pop-out hands its one setHelpOpen(true) to the Guide's door too; Fable, Dec 4, 8:32 pm). The former, verbatim:
  //>ok('C10 [Guide-door successor]: it NEVER opens itself - SectionsPopout mounts it once behind `{helpOpen &&`; DeckWizard mounts it twice, each behind `helpOpen`; its one setHelpOpen(true) goes to the Guide\'s door, which calls it only from a press', mountOk(mounts[0]) && mountOk3(mounts[1], view), JSON.stringify({ popout: mountOk(mounts[0]), wizard: mountOk3(mounts[1], view), opens: opens(mounts[1]), guide: guideOpens(mounts[1]), press: pressOnly(view) }));
  //>ok('C10 [parked record, Guide door]: the ORIGINAL still holds on SectionsPopout and does not on DeckWizard, which mounts it twice and opens it through the door (opens 1, onClick 0)', origMountOk(mounts[0]) && !origMountOk(mounts[1]) && opens(mounts[1]) === 1 && clickOpens(mounts[1]) === 0, JSON.stringify({ popout: origMountOk(mounts[0]), wizard: origMountOk(mounts[1]), opens: opens(mounts[1]), onClick: clickOpens(mounts[1]) }));
  const popGuide = (t) => (t.match(/onGuide=\{\(\) => setHelpOpen\(true\)\}/g) || []).length;
  const mountOkPop = (t, v) => (t.match(/<HelpMeChoose/g) || []).length === 1 && /\{helpOpen && <HelpMeChoose/.test(t) && opens(t) === 1 && popGuide(t) === 1 && pressOnly(v);
  // PARKED, NOT DELETED (NOMAD, Dec 18: Fable, Dec 17, 10:32 pm, item 3e, picture 05 - DeckWizard's Guide is one layer in Nomad as in Machina, so its two mounts read `oneLayer`
  // (const oneLayer = machina || nomad), not `machina`; the sense is unchanged: mounted twice, each behind helpOpen, opened only through the Guide's door by a press). The former, verbatim:
  //>ok('C10 [Boards-tab successor]: it NEVER opens itself - each host mounts it behind `helpOpen` and hands its one setHelpOpen(true) to the Guide\'s door, which calls it only from a press', mountOkPop(mounts[0], view) && mountOk3(mounts[1], view), JSON.stringify({ popout: mountOkPop(mounts[0], view), wizard: mountOk3(mounts[1], view), opens: [opens(mounts[0]), opens(mounts[1])], guide: [popGuide(mounts[0]), guideOpens(mounts[1])], press: pressOnly(view) }));
  // [oneLayer successor] the same predicate as mountOk3, with the one-layer gate: the embedded mount behind `oneLayer && helpOpen`, the overlay behind `helpOpen && !oneLayer`, and oneLayer is Machina or Nomad
  const mountOk4 = (t, v) => (t.match(/<HelpMeChoose/g) || []).length === 2 && /const oneLayer = machina \|\| nomad;/.test(t) && /\{helpOpen && !oneLayer && <HelpMeChoose/.test(t) && /oneLayer && helpOpen && \(\s*<HelpMeChoose embedded/.test(t) && opens(t) === 1 && guideOpens(t) === 1 && pressOnly(v);
  ok('C10 [oneLayer successor]: it NEVER opens itself - each host mounts it behind `helpOpen` and hands its one setHelpOpen(true) to the Guide\'s door, which calls it only from a press (DeckWizard\'s two mounts gated by oneLayer, Machina or Nomad)', mountOkPop(mounts[0], view) && mountOk4(mounts[1], view), JSON.stringify({ popout: mountOkPop(mounts[0], view), wizard: mountOk4(mounts[1], view) }));
  ok('C10 [parked record, Boards tab]: the ORIGINAL holds on neither host now - each opens it through the Guide\'s door (opens 1, onClick 0)', !origMountOk(mounts[0]) && !origMountOk(mounts[1]) && mounts.every((t) => opens(t) === 1 && clickOpens(t) === 0), JSON.stringify(mounts.map((t) => ({ opens: opens(t), onClick: clickOpens(t) }))));
  ok('C10: and it has no timer, no auto-open effect, no interval (the only effects are focus, Esc and focus-return)', panel.length > 0 && !/setTimeout|setInterval|requestAnimationFrame/.test(panel), '');
  const withStorage = STORAGE.test(panel + "\nlocalStorage.setItem('wrizo-help-seen','1');");
  // PARKED (PRESETS-B, Dec 4: the Boards tab's Presets are the same doors, so the pop-out hands its one setHelpOpen(true) to the Guide's door too; Fable, Dec 4, 8:32 pm). The former, verbatim:
  //>const autoOpen = mountOk(mounts[0].replace('onClick={() => setHelpOpen(true)}', 'onClick={() => setHelpOpen(true)}').replace('{helpOpen && <HelpMeChoose', '{<HelpMeChoose'));
  const autoOpen = mountOkPop(mounts[0].replace('{helpOpen && <HelpMeChoose', '{<HelpMeChoose'), view);
  ok('MUTANT: a localStorage write added to the panel - C10 must go RED (the mutation LANDED: the real panel is clean)', panel.length > 0 && !STORAGE.test(panel) && withStorage, '');
  // PARKED (PRESETS-B, Dec 4: the Boards tab's Presets are the same doors, so the pop-out hands its one setHelpOpen(true) to the Guide's door too; Fable, Dec 4, 8:32 pm). The former, verbatim:
  //>ok('MUTANT: the panel mounted without its `helpOpen &&` gate (it would open by itself) - C10 must go RED (the mutation LANDED: the real host passes)', mountOk(mounts[0]) && !autoOpen, '');
  ok('MUTANT: the panel mounted without its `helpOpen &&` gate (it would open by itself) - C10 must go RED (the mutation LANDED: the real host passes)', mountOkPop(mounts[0], view) && !autoOpen, '');
  const popEffect = mounts[0].replace('const [helpOpen, setHelpOpen] = useState(false);', 'const [helpOpen, setHelpOpen] = useState(false);\n  useEffect(() => { setHelpOpen(true); }, []);');
  ok('MUTANT [Boards tab]: an auto-open effect in the pop-out - C10 must go RED (the mutation LANDED: the real host passes)', popEffect !== mounts[0] && mountOkPop(mounts[0], view) && !mountOkPop(popEffect, view), JSON.stringify({ landed: popEffect !== mounts[0] }));
  // the successor's own mutants (it must not have gone blind): an auto-open effect in DeckWizard (a bare setHelpOpen(true) that is not an onClick), and the Forms door losing its onClick
  // SUPERSEDED (PRESETS-B, Dec 25: New's "Not Sure?" opens a Board's Guide at once, so DeckWizard's helpOpen starts from `startHelp` - a press in New, not the mount's own idea). As it stood:
  //> const effectOpen = mounts[1].replace('const [helpOpen, setHelpOpen] = useState(false);', 'const [helpOpen, setHelpOpen] = useState(false);\n  useEffect(() => { setHelpOpen(true); }, []);');
  const effectOpen = mounts[1].replace(/const \[helpOpen, setHelpOpen\] = useState\([^;]*\);/, (m) => m + '\n  useEffect(() => { setHelpOpen(true); }, []);');
  // ARCHIVED PARK (#13 step 14): archive/help-choose-census.mjs.parked.md record 2
  // PARKED (PRESETS-B, Dec 4, with the checks above). The former mutants, verbatim:
  //>ok('MUTANT [Intake-embedded successor]: an auto-open effect in DeckWizard (a bare setHelpOpen(true)) - the successor must go RED (the mutation LANDED: the real host passes)', mountOk2(mounts[1]) && effectOpen !== mounts[1] && !mountOk2(effectOpen), JSON.stringify({ real: mountOk2(mounts[1]), landed: effectOpen !== mounts[1], mutant: mountOk2(effectOpen) }));
  //>const ungatedEmbedded = mounts[1].replace(/machina && helpOpen && \(\s*<HelpMeChoose embedded/, 'machina && ( <HelpMeChoose embedded');
  //>ok('MUTANT [Intake-embedded]: the embedded mount without its `helpOpen` gate (it would open by itself inside Forms) - the successor must go RED (the mutation LANDED)', mountOk2(mounts[1]) && ungatedEmbedded !== mounts[1] && !mountOk2(ungatedEmbedded), JSON.stringify({ landed: ungatedEmbedded !== mounts[1], mutant: mountOk2(ungatedEmbedded) }));
  // PARKED, NOT DELETED (NOMAD, Dec 18: Fable, Dec 17, 10:32 pm, item 3e, picture 05 - DeckWizard's Guide is one layer in Nomad as in Machina, so its two mounts read `oneLayer`
  // (const oneLayer = machina || nomad), not `machina`; the sense is unchanged: mounted twice, each behind helpOpen, opened only through the Guide's door by a press). The former, verbatim:
  //>ok('MUTANT [Guide-door successor]: an auto-open effect in DeckWizard (a bare setHelpOpen(true)) - the successor must go RED (the mutation LANDED: the real host passes)', mountOk3(mounts[1], view) && effectOpen !== mounts[1] && !mountOk3(effectOpen, view), JSON.stringify({ real: mountOk3(mounts[1], view), landed: effectOpen !== mounts[1], mutant: mountOk3(effectOpen, view) }));
  //>const ungatedEmbedded = mounts[1].replace(/machina && helpOpen && \(\s*<HelpMeChoose embedded/, 'machina && ( <HelpMeChoose embedded');
  //>ok('MUTANT [Guide-door, embedded]: the embedded mount without its `helpOpen` gate (it would open by itself) - the successor must go RED (the mutation LANDED)', mountOk3(mounts[1], view) && ungatedEmbedded !== mounts[1] && !mountOk3(ungatedEmbedded, view), JSON.stringify({ landed: ungatedEmbedded !== mounts[1], mutant: mountOk3(ungatedEmbedded, view) }));
  ok('MUTANT [oneLayer successor]: an auto-open effect in DeckWizard (a bare setHelpOpen(true)) - the successor must go RED (the mutation LANDED: the real host passes)', mountOk4(mounts[1], view) && effectOpen !== mounts[1] && !mountOk4(effectOpen, view), JSON.stringify({ real: mountOk4(mounts[1], view), landed: effectOpen !== mounts[1], mutant: mountOk4(effectOpen, view) }));
  const ungatedEmbedded4 = mounts[1].replace(/oneLayer && helpOpen && \(\s*<HelpMeChoose embedded/, 'oneLayer && ( <HelpMeChoose embedded');
  ok('MUTANT [oneLayer, embedded]: the embedded mount without its `helpOpen` gate (it would open by itself) - the successor must go RED (the mutation LANDED)', mountOk4(mounts[1], view) && ungatedEmbedded4 !== mounts[1] && !mountOk4(ungatedEmbedded4, view), JSON.stringify({ landed: ungatedEmbedded4 !== mounts[1], mutant: mountOk4(ungatedEmbedded4, view) }));
  const doubled4 = mounts[1].replace('{helpOpen && !oneLayer && <HelpMeChoose', '{helpOpen && <HelpMeChoose');
  ok('MUTANT [oneLayer, the overlay]: the overlay mount without `!oneLayer` (the Guide would open twice in Nomad or Machina) - the successor must go RED (the mutation LANDED)', mountOk4(mounts[1], view) && doubled4 !== mounts[1] && !mountOk4(doubled4, view), JSON.stringify({ landed: doubled4 !== mounts[1], mutant: mountOk4(doubled4, view) }));
  const selfOpening = view.replace('const root = useRef<HTMLDivElement>(null);', 'const root = useRef<HTMLDivElement>(null);\n  useEffect(() => { onGuide?.(); }, []);');
  // PARKED, NOT DELETED (NOMAD, Dec 18: Fable, Dec 17, 10:32 pm, item 3e, picture 05 - DeckWizard's Guide is one layer in Nomad as in Machina, so its two mounts read `oneLayer`
  // (const oneLayer = machina || nomad), not `machina`; the sense is unchanged: mounted twice, each behind helpOpen, opened only through the Guide's door by a press). The former, verbatim:
  //>ok('MUTANT [Guide-door, the view]: the view calling the Guide from an effect - the successor must go RED (the mutation LANDED)', selfOpening !== view && !mountOk3(mounts[1], selfOpening), JSON.stringify({ landed: selfOpening !== view }));
  ok('MUTANT [oneLayer, the view]: the view calling the Guide from an effect - the successor must go RED (the mutation LANDED; the real host passes)', mountOk4(mounts[1], view) && selfOpening !== view && !mountOk4(mounts[1], selfOpening), JSON.stringify({ landed: selfOpening !== view }));
  const noMatches = mountOk('{helpOpen && <HelpMeChoose />}');
  ok('MUTANT (liveness): a host with the gated mount but NO door at all must not pass (the successor demands at least one onClick open)', noMatches === false, String(noMatches));
}

// C11 - TOOLS #9: the hosts HONOUR q3Landing (Fable, Oct 26). The token round trip is the module's (browserless); the wiring is read from source (the DOM half is help-choose.mjs L4/L5 on a box turn).
{
  const strip = (t) => t.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, '');
  const rd = (f) => (existsSync(join(SRC, f)) ? strip(readFileSync(join(SRC, f), 'utf8').replace(/\r\n/g, '\n')) : '');
  const TOK = [{ view: 'open', helpOpen: false }, { view: 'walk', helpOpen: false }, { view: 'walk', helpOpen: true }];
  const rt = m ? await run(() => TOK.map((l) => m.landingFromToken(m.landingToken(l)))) : null;
  ok('C11: the landing rides the address as a token and comes back whole - open / walk / walk-help round-trip, each its own token', !!rt && !rt.threw && rt.every((l, i) => same(l, TOK[i])) && new Set(TOK.map((l) => m.landingToken(l))).size === 3, JSON.stringify(rt));
  const junk = m ? await run(() => [null, undefined, '', 'Open', 'walk-help ', 'everything', 'walk,open'].map((x) => m.landingFromToken(x))) : null;
  ok('C11: an unknown or missing token is "no landing" (null) - never a guess', !!junk && !junk.threw && junk.every((x) => x === null), JSON.stringify(junk));
  const unborn = rd('store/unbornPage.ts'), popout = rd('components/SectionsPopout.tsx'), wizard = rd('components/DeckWizard.tsx'), editor = strip(srcText(SRC, 'components/BoardEditor.tsx').replace(/\r\n/g, '\n')), walk = rd('components/Walk.tsx'), stepHelp = rd('components/StepHelp.tsx');
  const unbornOk = (t) => /landing: rawDeck && rawDeck\.trim\(\) \? landingFromToken\(q\.get\('land'\)\) : null/.test(t) && /if \(d\.deck && d\.landing\) q\.set\('land', landingToken\(d\.landing\)\)/.test(t);
  const popoutOk = (t) => /const helpBegin = \(choice: [^)]*\}, landing: HelpLanding\)/.test(t) && /unbornHref\(\{ kind: 'board', deck: choice\.deck, deckAnswers: encodeDeckAnswers\(choice\.answers\), landing,/.test(t);
  const wizardOk = (t) => /beginChoice = \(choice: [^)]*\}, landing: HelpLanding\)/.test(t) && /onLanding\?\.\(landing\)/.test(t) && /onBegin=\{\(choice, landing\) => beginChoice\(choice, landing\)\}/.test(t);
  // SUCCESSOR (FIX, Dec 26: a Timeline with no landing lands on its line, one statement between the use and the landing). As it stood, verbatim:
//> const editorOk = (t) => /landingRef = useRef<HelpLanding \| null>\(unborn\?\.descriptor\.landing \?\? null\)/.test(t) && /if \(landing\.view === 'open'\) setBoardMode\('open'\)/.test(t) && /if \(landing\.helpOpen && .*&& result\.firstCardId\) setWalkHelpId\(result\.firstCardId\)/.test(t)
//> && /onLanding=\{\(l\) => \{ landingRef\.current = l; \}\}/.test(t) && /helpCardId=\{walkHelpId\}/.test(t) && /onHelpShown=\{\(\) => setWalkHelpId\(null\)\}/.test(t) && /landingRef\.current = null;\s*\n\s*if \(landing\)/.test(t);
  const editorOk = (t) => /landingRef = useRef<HelpLanding \| null>\(unborn\?\.descriptor\.landing \?\? null\)/.test(t) && /if \(landing\.view === 'open'\) setBoardMode\('open'\)/.test(t) && /if \(landing\.helpOpen && .*&& result\.firstCardId\) setWalkHelpId\(result\.firstCardId\)/.test(t)
    && /onLanding=\{\(l\) => \{ landingRef\.current = l; \}\}/.test(t) && /helpCardId=\{walkHelpId\}/.test(t) && /onHelpShown=\{\(\) => setWalkHelpId\(null\)\}/.test(t) && /landingRef\.current = null;\s*\n(\s*if \(!landing && presetBorn[^\n]*\n)?\s*if \(landing\)/.test(t);
  const walkOk = (t) => /openOnce=\{p\.helpCardId === card\.id\} onOpened=\{p\.onHelpShown\}/.test(t);
  const stepOk = (t) => /if \(!openOnce\) \{ shown\.current = false; return; \}\s*\n\s*if \(at == null \|\| shown\.current\) return;[^\n]*\n\s*shown\.current = true;\s*\n\s*setOpen\(true\);\s*\n\s*onOpened\?\.\(\);/.test(t)
    && /\}, \[open\]\);/.test(t) && !/\}, \[open, at\]\);/.test(t);   // the popover's position effect sets state: keyed on `at` (every keystroke in a growing card) it was a render loop (React #185)
  ok('C11: the address carries the landing - readDescriptor reads `land` (only beside a deck) and unbornHref writes it (only beside a deck)', unbornOk(unborn), '');
  ok('C11: the Boards pop-out\'s Begin hands the pick\'s landing to the address (helpBegin takes it and puts it in unbornHref)', popoutOk(popout), '');
  ok('C11: the wizard\'s own Begin tells its host the landing BEFORE the deal (beginChoice -> onLanding)', wizardOk(wizard), '');
  ok('C11: the board applies it ONCE at the deal - "everything" -> setBoardMode(\'open\'); "a little" -> the first dealt card\'s "?" one-shot; cleared on use and when the wizard closes; the Walk gets the one-shot props', editorOk(editor), '');
  ok('C11: the Walk opens the one card\'s "?" once (openOnce on the matching card) and StepHelp opens then reports it', walkOk(walk) && stepOk(stepHelp), '');
  const muts = [
    ['the pop-out drops the landing from the address', popout, (t) => t.replace('encodeDeckAnswers(choice.answers), landing,', 'encodeDeckAnswers(choice.answers),'), popoutOk],
    ['the wizard never tells its host the landing', wizard, (t) => t.replace('onLanding?.(landing);', ''), wizardOk],
    ['"everything" no longer opens the board as Open', editor, (t) => t.replace("if (landing.view === 'open') setBoardMode('open');", "if (landing.view === 'open') { /* nothing */ }"), editorOk],
    // SUCCESSOR (FIX, Dec 26, the same line). As it stood, verbatim:
//> ['the landing is never consumed (it would apply to every later deal)', editor, (t) => t.replace(/landingRef\.current = null;(\s*\n\s*if \(landing\))/, '$1'), editorOk],
    ['the landing is never consumed (it would apply to every later deal)', editor, (t) => t.replace(/landingRef\.current = null;(\s*\n(?:\s*if \(!landing && presetBorn[^\n]*\n)?\s*if \(landing\))/, '$1'), editorOk],
    ['readDescriptor ignores `land`', unborn, (t) => t.replace("landingFromToken(q.get('land'))", 'null'), unbornOk],
    ['the Walk never asks the "?" to open', walk, (t) => t.replace('openOnce={p.helpCardId === card.id}', 'openOnce={false}'), walkOk],
    ['StepHelp never opens on openOnce', stepHelp, (t) => t.replace('setOpen(true);\n    onOpened?.();', 'onOpened?.();'), stepOk],
    ['the popover position effect is keyed on the "?" position again (the render loop on long typing)', stepHelp, (t) => t.replace('}, [open]);', '}, [open, at]);'), stepOk],
  ];
  for (const [name, text, mutate, pred] of muts) {
    const next = mutate(text);
    ok(`MUTANT: ${name} - its C11 check must go RED (the mutation LANDED: the real source passes)`, next !== text && pred(text) && !pred(next), '');
  }
}

// C12 - TOOLS #9: Machina's INTAKE is a dress and a form over the SAME table (source half; machina-intake.mjs is the DOM half). No second table, no new logic, nothing stored, no motion.
{
  const strip = (t) => t.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, '');
  const panel = existsSync(join(SRC, 'components', 'HelpMeChoose.tsx')) ? strip(readFileSync(join(SRC, 'components', 'HelpMeChoose.tsx'), 'utf8').replace(/\r\n/g, '\n')) : '';
  const variantOk = (t) => /theme === 'machina' \? 'intake'/.test(t);
  const fieldsOk = (t) => /slug: 'document'[^\n]*ids: Q1/.test(t) && /slug: 'carried'[^\n]*ids: q1 != null \? q2Options\(q1\) : \[\]/.test(t) && /slug: 'briefing'[^\n]*ids: Q3/.test(t) && /\{step < 3 \? fields\.map\(/.test(t);
  const stillOk = (t) => /const still = variant === 'intake' \|\|/.test(t);
  const sameTableOk = (t) => /pickFor\(q1, hasQ2 \? q2 : null\)/.test(t) && !/\bTABLE\b|\bQ2_BY_Q1\b|'novel\/person-change'/.test(t) && /import \{ Q1, Q3, q2Options, pickFor, q3Landing, whyKeyFor/.test(t);
  const inPlaceOk = (t) => /\)\) : result \? \(\s*<>\s*<div className="help-readout">/.test(t) && !/help-show-result|setShowResult|onShowResult/.test(t);
  ok('C12: Machina maps to the Intake variant (and only Machina)', variantOk(panel) && /theme === 'plateau' \? 'librarian' : theme === 'flux' \? 'diagnostic' : theme === 'machina' \? 'intake' : 'plain'/.test(panel), '');
  ok('C12: Intake is ONE form with three fields on screen at once - DOCUMENT = Q1, CARRIED BY = Q2 (its answers follow Document), BRIEFING = Q3 - all drawn together while the result is not yet there', fieldsOk(panel), '');
  ok('C12: the result appears IN PLACE (the readout replaces the fields) - there is no button or state that asks for it', inPlaceOk(panel), '');
  ok('C12: Intake reads the SAME census table (pickFor / q2Options / Q1 / Q3 / q3Landing / whyKeyFor from decks/helpMeChoose) and holds no second table', sameTableOk(panel), '');
  ok('C12: Intake is still - no motion (the step is marked data-still under it)', stillOk(panel), '');
  const imuts = [
    ['Machina falls back to the plain panel', (t) => t.replace("theme === 'machina' ? 'intake'", "theme === 'machina' ? 'plain'"), variantOk],
    ['only the current field is drawn (the other two vanish)', (t) => t.replace('{step < 3 ? fields.map(', '{step < 3 ? fields.filter((f) => f.n === openField).map('), fieldsOk],
    ['Intake grows a second table of its own', (t) => t.replace('pickFor(q1, hasQ2 ? q2 : null)', "TABLE[q1 + '/' + q2]"), sameTableOk],
    ['Intake slides (not still)', (t) => t.replace("const still = variant === 'intake' ||", 'const still ='), stillOk],
  ];
  for (const [name, mutate, pred] of imuts) {
    const next = mutate(panel);
    ok(`MUTANT: ${name} - its C12 check must go RED (the mutation LANDED: the real panel passes)`, next !== panel && pred(panel) && !pred(next), '');
  }
}

// ------------------------------------------------------------------ MUTANTS: each rewrites the REAL module, asserts the mutation LANDED, bundles it, and re-runs the check it targets - which must go RED
if (m) {
  const moduleText = readFileSync(MODULE, 'utf8').replace(/\r\n/g, '\n');
  const mutated = async (name, from, to, redIf) => {
    const next = moduleText.replace(from, to);
    if (next === moduleText) { ok(`MUTANT: ${name} - the mutation LANDED`, false, 'did not land: ' + String(from).slice(0, 60)); return; }
    const dir = mkdtempSync(join(DESKTOP, 'node_modules', '.cache', 'wz-w4m-')); tmps.push(dir);
    const file = join(dir, 'helpMeChoose.ts'); writeFileSync(file, next);
    const r = await load(file);
    if (!r.m) { ok(`MUTANT: ${name} - the mutated module bundles (a crash is not a kill)`, false, r.err); return; }
    const red = await run(() => redIf(r.m));
    ok(`MUTANT: ${name} - its check must go RED (the mutation LANDED and the module still bundles)`, red === true, String(red && red.threw ? red.threw : red));
  };
  const rowsWrong = (mm) => TABLE.some(([q1, q2, pick, alt]) => { const r = mm.pickFor(q1, q2); return !same(norm(r.pick), norm(pick)) || !same(norm(r.alt), norm(alt)); });
  await mutated('Story Circle swapped for the Hero\'s Journey in the first row (C3)', "'novel/person-change': [STORY_CIRCLE, HERO]", "'novel/person-change': [HERO, STORY_CIRCLE]", rowsWrong);
  await mutated('the Pilot answer is dropped to the plain Feature form (C3)', "'screenplay/pilot': [beats('pilot'), SCENE_SEQUEL]", "'screenplay/pilot': [beats('feature'), SCENE_SEQUEL]", rowsWrong);
  await mutated('Poems gains an alternative before the Verse Shape exists (C3)', "'poems/': [MY_PAGES, null]", "'poems/': [MY_PAGES, SCENE_SEQUEL]", rowsWrong);
  await mutated('Q2 collapses to ONE shared answer list (C2: Q2 no longer depends on Q1)', "return Q2_BY_Q1[q1] ?? [];", "return FICTION;", (mm) => !same(mm.q2Options('poems'), Q2.poems) || !same(mm.q2Options('essay'), Q2.essay));
  // ORIGINAL (parked, W1-absent era): await mutated('the Walk is declared shipped (C6: the W1-absent fallback)', 'export const WALK_SHIPPED = false;', 'export const WALK_SHIPPED = true;', (mm) => !same(mm.q3Landing('little'), { view: 'open', helpOpen: false }));
  // SUCCESSOR (W1 live): the same switch the other way - declared NOT shipped, the default landing must go wrong (the Walk would silently disappear from Q3).
  await mutated('the Walk is declared NOT shipped (C6: the W1-live default)', 'export const WALK_SHIPPED = true;', 'export const WALK_SHIPPED = false;', (mm) => !same(mm.q3Landing('little'), { view: 'walk', helpOpen: true }));
  await mutated('a Math.random tie-break is added to the pick (C5: nothing varying)', "const row = TABLE[`${q1}/${q2 ?? ''}`];", "const row = Math.random() < 2 ? TABLE[`${q1}/${q2 ?? ''}`] : undefined;", (mm) => { const rand = Math.random; let touched = false; Math.random = () => { touched = true; return 0; }; try { mm.pickFor('novel', 'person-change'); } finally { Math.random = rand; } return touched; });
  await mutated('a pick names a deck that does not exist (C9)', "const STORY_CIRCLE = C('story-circle');", "const STORY_CIRCLE = C('story-wheel');", (mm) => mm.pickFor('novel', 'person-change').pick.deck === 'story-wheel');
}

for (const t of tmps) rmSync(t, { recursive: true, force: true });
const bad = checks.filter((c) => !c.pass).length;
console.log(bad === 0 ? `\nHELP-CHOOSE-CENSUS VERIFY: PASS (${checks.length} checks)` : `\nHELP-CHOOSE-CENSUS VERIFY: FAIL - ${bad}/${checks.length} failed`);
process.exit(bad === 0 ? 0 : 1);

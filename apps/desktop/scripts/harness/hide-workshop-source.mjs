// HIDE-WORKSHOP (Nick's ruling, Oct 23 11:01 am, relayed by Fable): the Workshop tab in the mode strip is HIDDEN in EVERY theme until Workshop is
// built (Arbor Workshop, Flux Relay, Machina Workshop, Nomad Commune, Volant's glyph). ABSENT, not greyed; its "coming soon" flash goes with it.
//
// THE CENSUS (stated, not remembered; grep `[Ww]orkshop` over apps/desktop/src at the branch point, origin/main 1456da5c): 20 occurrences in 10 files.
//   FOUR render sites (the tab itself): ModeStrip.tsx (the framed strip's `key: 'workshop'` item), PageEditor.tsx and QuickSprint.tsx (ModeSwitcher's
//   `actions` list), JournalEntry.tsx (the legacy loose-entry tab row). Those four are what this ruling hides.
//   THREE lexicon entries (deskLexicon.ts: the `modeWorkshop` type member, its canonical 'Workshop', Flux's 'Relay') - KEPT on purpose: they are the
//   per-theme words for the day the tab comes back, and no render site reads them any more. (Nomad/Volant/Machina have no ThemeId yet.)
//   THIRTEEN comments/docs mentions (index.css x2, ModeStage, ScriptEditor, WritingIncentives, ModeSwitcher x3, ModeStrip x4 - ModeStrip's header updated).
// HARNESS CENSUS (apps/desktop/scripts): files that READ the tab: ab1 (3 checks), ab2 (1), cd1 (1), item112a (1, the flash CONTROL), th2 (1 locator by
// INDEX); flux-v2.mjs only holds the lexicon table (unaffected). Every one of those is parked verbatim with a successor (th2 is a labelled
// maintenance re-anchor - its claim, "the Publish action opens its dialog", is unchanged).
//
// WHY ONE FLASH SURVIVES: ModeStrip's `flashSoon` also serves the screenplay's deferred Free Write / Revise, and ModeSwitcher's serves the deferred
// Format mode - so only WORKSHOP's own flash goes; the machinery stays.
//
// What is proven (browserless - a pure source read, the typewriter-scope-source.mjs idiom; the DOM-level proof is the parked successors in
// ab1/ab2/cd1/item112a, which need a box turn):
//   T1 ModeStrip's item list has no 'workshop' item and still has freewrite/draft/revise/publish
//   T2 ModeSwitcher's two `actions` lists (PageEditor, QuickSprint) carry no Workshop and still carry Publish
//   T3 the legacy JournalEntry tab row carries no Workshop and still carries Draft/Format/Publish
//   T4 no render site reads the Workshop word any more (no `modeWorkshop` call anywhere in components/ or pages/) - so NO theme can show it
//   T5 Workshop's own flash is gone (no `flashSoon(t('modeWorkshop'))`) while the flash machinery survives for the other deferred postures
//   MUTANTS (each turns its check RED): re-add Workshop to ModeStrip (T1), to PageEditor's actions (T2), to JournalEntry's row (T3)
//
// Run (repo root, no server/grant needed): node apps/desktop/scripts/harness/hide-workshop-source.mjs
//
// #13 STEP 11 (Fable, Nov 5): pages/JournalEntry.tsx is deleted as dead code (unrouted since FX14), so T3 and its mutant RETIRE: the surface
// they guarded no longer exists. Both are kept verbatim below, no longer run; the parked block's record proves the file is unreachable
// (no src file imports it) while it exists, and gone after.
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { srcText } from '../global-css.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const SRC = join(here, '..', '..', 'src');
const src = (rel) => readFileSync(join(SRC, rel), 'utf8').replace(/\r\n/g, '\n');
const checks = [];
const ok = (name, pass, detail = '') => { checks.push({ name, pass, detail }); console.log((pass ? 'PASS ' : 'FAIL ') + name + (detail ? '  ' + detail : '')); };

const strip = src('components/ModeStrip.tsx');
const pe = src('pages/PageEditor.tsx');
// ---- PARKED - RETIRED by #13 step 12a: the read survives only where the file still exists (the retirement record reads it, never a live check).
// const qs = src('pages/QuickSprint.tsx');
const qs = existsSync(join(SRC, 'pages/QuickSprint.tsx')) ? src('pages/QuickSprint.tsx') : null;
// ---- PARKED - RETIRED by #13 step 11: the read survives only where the file still exists (the retirement record reads it, never a live check).
// const je = src('pages/JournalEntry.tsx');
const je = existsSync(join(SRC, 'pages/JournalEntry.tsx')) ? src('pages/JournalEntry.tsx') : null;

const noComments = (s) => s.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
const itemsBlock = (s) => { const m = s.match(/const items:[\s\S]*?\n  \];/); return m ? noComments(m[0]) : ''; };
const actionsBlock = (s) => { const m = s.match(/actions=\{\[[\s\S]*?\]\}/); return m ? noComments(m[0]) : ''; };
const journalRow = (s) => { const m = s.match(/\{\['Draft'[^\]]*\]\.map\(label/); return m ? m[0] : ''; };

// T1
const keys = [...itemsBlock(strip).matchAll(/key: '([a-z]+)'/g)].map((m) => m[1]);
// ---- PARKED - SUPERSEDED (Nov 30, Nick: Workshop gets its tab and its split, nov30-review-plan.md sections 1.1 and 2; POLISH). The original, verbatim:
// ok('T1: ModeStrip\'s item list is freewrite / draft / revise / publish - no workshop item', JSON.stringify(keys) === JSON.stringify(['freewrite', 'draft', 'revise', 'publish']), JSON.stringify(keys));
// Successor T1-B: the strip reads Free Write, Draft, Revise, Workshop, Publish, and the Workshop tab is drawn only where a host gives it a door.
// PARKED 2026-12-02 (POLISH, D12, the Workshop gate: the tab stands only on a device that opened ?workshop=1, Nick's yes Dec 1; store/workshopGate.ts). The lines as they stood, verbatim; live successor below:
// ok('T1-B: ModeStrip\'s items are freewrite / draft / revise / workshop / publish, and Workshop only with a host\'s door',
// JSON.stringify(keys) === JSON.stringify(['freewrite', 'draft', 'revise', 'workshop', 'publish']) && /\.\.\.\(onWorkshop \? \[\{\s*key: 'workshop'/.test(itemsBlock(strip)), JSON.stringify(keys));
// PARKED 2026-12-05 (POLISH; Nick: "Workshop should always be showing", Fable 4:05 pm: the device's gate is out). The lines as they stood, verbatim; live successor below:
// ok('T1-C: ModeStrip\'s items are freewrite / draft / revise / workshop / publish, and Workshop only with a host\'s door AND the device\'s ?workshop=1 gate (D12)',
//   JSON.stringify(keys) === JSON.stringify(['freewrite', 'draft', 'revise', 'workshop', 'publish']) && /\.\.\.\(onWorkshop && WORKSHOP_GATE \? \[\{\s*key: 'workshop'/.test(itemsBlock(strip)), JSON.stringify(keys));
const t1d = (src) => JSON.stringify([...itemsBlock(src).matchAll(/key: '([a-z]+)'/g)].map((m) => m[1])) === JSON.stringify(['freewrite', 'draft', 'revise', 'workshop', 'publish'])
  && /\.\.\.\(onWorkshop \? \[\{\s*key: 'workshop'/.test(itemsBlock(src)) && !/WORKSHOP_GATE|workshopGate/.test(src.replace(/\/\/.*$/gm, ''));
ok('T1-D: ModeStrip\'s items are freewrite / draft / revise / workshop / publish, and Workshop wherever a host has a door, with no device gate', t1d(strip), JSON.stringify(keys));

// T2
const peActions = actionsBlock(pe);
ok('T2: PageEditor\'s ModeSwitcher actions carry Publish and no Workshop', /lex\('publish'\)/.test(peActions) && !/Workshop/i.test(peActions), peActions.replace(/\s+/g, ' '));
// ---- PARKED - RETIRED by #13 step 12a (Nick's dormant answers, Oct 29): pages/QuickSprint.tsx is deleted, so its actions are no surface any
// more. Kept VERBATIM below and no longer run; its record is in the parked block. Successor: T2-ALL, every ModeSwitcher actions host in src.
//
// const qsActions = actionsBlock(qs);
// ok('T2: QuickSprint\'s ModeSwitcher actions carry Publish and no Workshop', /lex\('publish'\)/.test(qsActions) && !/Workshop/i.test(qsActions), qsActions.replace(/\s+/g, ' '));
const hostsOf = (files) => files.map(([p, s]) => [p, actionsBlock(s)]).filter(([, a]) => a);
const t2All = (hosts) => hosts.length > 0 && hosts.every(([, a]) => /lex\('publish'\)/.test(a) && !/Workshop/i.test(a));
const walk12a = (d) => readdirSync(d).flatMap((f) => { const p = join(d, f); return statSync(p).isDirectory() ? walk12a(p) : [p]; });
const srcFiles12a = walk12a(SRC).filter((p) => /\.tsx$/.test(p)).map((p) => [p.replace(SRC, ''), readFileSync(p, 'utf8').replace(/\r\n/g, '\n')]);
const hosts12a = hostsOf(srcFiles12a);
ok('T2-ALL [c13-12a successor]: every ModeSwitcher actions host in src carries Publish and no Workshop', t2All(hosts12a), JSON.stringify(hosts12a.map(([p]) => p)));
ok('MUTANT: a ModeSwitcher actions host with Workshop - T2-ALL must go RED', !t2All([...hosts12a, ['planted.tsx', "actions={[ { label: 'Workshop' }, { label: lex('publish') } ]}"]]), '');

// T3
// ---- PARKED - RETIRED by #13 step 11 (Fable, Nov 5): pages/JournalEntry.tsx is deleted, so its tab row is no surface any more. Kept VERBATIM
// below and no longer run; its record is in the parked block.
//
// const row = journalRow(je);
// ok('T3: the legacy JournalEntry tab row is Draft / Format / Publish - no Workshop', /'Draft', 'Format', lex\('publish'\)/.test(row) && !/Workshop/i.test(row), row);
// ------------------------------------------------------------------

// T4 - no render site reads the word, so no theme (Workshop / Relay / a future Commune) can show it
const walk = (d) => readdirSync(d).flatMap((f) => { const p = join(d, f); return statSync(p).isDirectory() ? walk(p) : /\.(tsx|ts)$/.test(f) ? [p] : []; });
const readers = ['components', 'pages'].flatMap((d) => walk(join(SRC, d))).filter((p) => /modeWorkshop/.test(noComments(readFileSync(p, 'utf8'))));
// ---- PARKED - SUPERSEDED (Nov 30, Nick: Workshop gets its tab and its split, nov30-review-plan.md sections 1.1 and 2; POLISH). The original, verbatim:
// ok('T4: no component or page reads the modeWorkshop term - every theme\'s word for the tab is unreachable until it is re-added', readers.length === 0, JSON.stringify(readers.map((p) => p.replace(SRC, ''))));
// Successor T4-B: the word is read by the strip's tab and by Workshop's own side, and by nothing else.
const wsReaders = ['components', 'pages', 'reorg'].flatMap((d) => walk(join(SRC, d))).filter((p) => /modeWorkshop/.test(noComments(readFileSync(p, 'utf8')))).map((p) => p.replace(SRC, '').replace(/\\/g, '/')).sort();
// SUCCESSOR (Fable, Dec 26: Find anything names every mode, so it reads the word too). As it stood, verbatim:
//> ok('T4-B: only ModeStrip and Workshop\'s side read the modeWorkshop word', JSON.stringify(wsReaders) === JSON.stringify(['/components/ModeStrip.tsx', '/reorg/split/WorkshopSide.tsx']), JSON.stringify(wsReaders));
ok('T4-B: only ModeStrip, Find anything and Workshop\'s side read the modeWorkshop word', JSON.stringify(wsReaders) === JSON.stringify(['/components/ModeStrip.tsx', '/reorg/find/findTools.ts', '/reorg/split/WorkshopSide.tsx']), JSON.stringify(wsReaders));
ok('T4: the lexicon KEEPS the term (canonical + Flux\'s Relay) so un-hiding is a one-line re-add per site', /modeWorkshop: 'Workshop'/.test(srcText(SRC, 'store/deskLexicon.ts').replace(/\r\n/g, '\n')) && /modeWorkshop: 'Relay'/.test(srcText(SRC, 'store/deskLexicon.ts').replace(/\r\n/g, '\n')), '');

// T5
const stripCode = noComments(strip);
ok('T5: Workshop\'s own "coming soon" flash is gone', !/flashSoon\(t\('modeWorkshop'\)\)/.test(stripCode), '');
// ---- PARKED - SUPERSEDED (Fable, Dec 25, from the menu review: Revise is not drawn on a script until it works there, so its flash is gone too). The original, verbatim:
//>ok('T5: the flash machinery SURVIVES for the other deferred postures (screenplay Free Write / Revise)', /flashSoon\(t\('modeFreeWrite'\)\)/.test(stripCode) && /flashSoon\(t\('modeRevise'\)\)/.test(stripCode), '');
ok('T5 [revise successor]: the flash machinery survives for the one deferred posture left (a page with no Free Write), and Revise has none: where it is not enabled it is not drawn', /flashSoon\(t\('modeFreeWrite'\)\)/.test(stripCode) && !/flashSoon\(t\('modeRevise'\)\)/.test(stripCode) && /\.\.\.\(reviseEnabled \? \[\{ key: 'revise'/.test(stripCode), '');

// MUTANTS - each re-adds the tab; the matching check must go RED (and the edit must have landed)
{
  // ---- PARKED - SUPERSEDED (Nov 30, Nick: Workshop gets its tab and its split, nov30-review-plan.md sections 1.1 and 2; POLISH): re-adding the tab is no longer a fault. The originals, verbatim:
  // const m1 = strip.replace("    { key: 'publish'", "    { key: 'workshop', label: t('modeWorkshop'), live: false, active: false, onClick: () => flashSoon(t('modeWorkshop')) },\n    { key: 'publish'");
  // const k1 = [...itemsBlock(m1).matchAll(/key: '([a-z]+)'/g)].map((m) => m[1]);
  // ok('MUTANT: Workshop re-added to ModeStrip - T1 must go RED', m1 !== strip && JSON.stringify(k1) !== JSON.stringify(['freewrite', 'draft', 'revise', 'publish']), JSON.stringify(k1));
  // Successor: the door's condition dropped, so a host with no Workshop would draw a dead tab - T1-B must go RED.
  // PARKED 2026-12-02 (POLISH, D12, the Workshop gate: the tab stands only on a device that opened ?workshop=1, Nick's yes Dec 1; store/workshopGate.ts). The lines as they stood, verbatim; live successor below:
  // const m1 = strip.replace('...(onWorkshop ? [{', '...([{').replace('}] : []),', '}]),');
  // ok('MUTANT: the Workshop tab drawn without a host\'s door - T1-B must go RED', m1 !== strip && !/\.\.\.\(onWorkshop \? \[\{\s*key: 'workshop'/.test(itemsBlock(m1)), '');
  // PARKED 2026-12-05 (POLISH; Nick: "Workshop should always be showing", Fable 4:05 pm: the device's gate is out). The lines as they stood, verbatim; live successor below:
  // const m1 = strip.replace('...(onWorkshop && WORKSHOP_GATE ? [{', '...(onWorkshop ? [{');
  // ok('MUTANT: the Workshop tab drawn without the device\'s gate - T1-C must go RED', m1 !== strip && !/\.\.\.\(onWorkshop && WORKSHOP_GATE \? \[\{\s*key: 'workshop'/.test(itemsBlock(m1)), '');
  const m1 = strip.replace('...(onWorkshop ? [{', '...([{').replace('}] : []),', '}]),');
  ok('MUTANT: the Workshop tab drawn without a host\'s door - T1-D must go RED', m1 !== strip && !t1d(m1), '');
  const m1g = strip.replace('...(onWorkshop ? [{', '...(onWorkshop && WORKSHOP_GATE ? [{');
  ok('MUTANT: the device\'s gate put back - T1-D must go RED', m1g !== strip && !t1d(m1g), '');
  const m2 = pe.replace("            { label: lex('publish')", "            { label: 'Workshop', sub: 'coming soon', deferred: true },\n            { label: lex('publish')");
  ok('MUTANT: Workshop re-added to PageEditor\'s actions - T2 must go RED', m2 !== pe && /Workshop/i.test(actionsBlock(m2)), '');
  // ARCHIVED PARK (#13 step 14): archive/hide-workshop-source.mjs.parked.md record 1
}

// === PARKED - gated behind HARNESS_PARKED=1, skipped by default. #13 step 11 retires T3 and its mutant: the record holds what makes a
// retirement (not a loss) true - JournalEntry.tsx is imported by no src file, so no writer can reach the row the two checks guarded.
const parkedChecks = [];
if (process.env.HARNESS_PARKED === '1') {
  const importers = walk(SRC).filter((p) => /(from\s*|import\s*\(\s*)['"][^'"]*\/JournalEntry['"]/.test(readFileSync(p, 'utf8'))).map((p) => p.replace(SRC, ''));
  const rec = { importers, exists: je !== null };
  for (const n of ['T3: the legacy JournalEntry tab row is Draft / Format / Publish - no Workshop', 'MUTANT: Workshop re-added to JournalEntry\'s row - T3 must go RED']) {
    parkedChecks.push({ name: `PARKED (was "${n}") - RETIRED by #13 step 11: pages/JournalEntry.tsx is unreachable (imported by no src file) and deleted`, pass: importers.length === 0, detail: JSON.stringify(rec) });
  }
  // #13 step 12a: QuickSprint's T2 row. Before the delete the file exists and App routes /sprint to it; after, the file is gone and /sprint
  // is the legacy redirect - either way /sprint is never left without a route (c13-12a-doors.mjs D3 lands it home).
  const app12a = readFileSync(join(SRC, 'App.tsx'), 'utf8');
  const sprintRoute = (/<Route path="\/sprint" element=\{<(QuickSprint|LegacyProjectRedirect) \/>\} \/>/.exec(app12a) || [])[1] || null;
  const rec12a = { exists: qs !== null, sprintRoute };
  parkedChecks.push({ name: 'PARKED (was "T2: QuickSprint\'s ModeSwitcher actions carry Publish and no Workshop") - RETIRED by #13 step 12a: QuickSprint is deleted; successor T2-ALL',
    pass: (rec12a.exists && sprintRoute === 'QuickSprint') || (!rec12a.exists && sprintRoute === 'LegacyProjectRedirect'), detail: JSON.stringify(rec12a) });
  for (const c of parkedChecks) console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}  ${c.detail}`);
  console.log(parkedChecks.every((c) => c.pass) ? `\nHIDE-WORKSHOP-SOURCE PARKED: PASS (${parkedChecks.length} records) - HARNESS_PARKED=1 armed; #13 step 11 retires T3 and its mutant`
    : `\nHIDE-WORKSHOP-SOURCE PARKED: FAIL - ${parkedChecks.filter((c) => !c.pass).length}/${parkedChecks.length}`);
}

const bad = checks.filter((c) => !c.pass).length + parkedChecks.filter((c) => !c.pass).length;
console.log(bad === 0 ? `\nHIDE-WORKSHOP-SOURCE VERIFY: PASS (${checks.length} checks)` : `\nHIDE-WORKSHOP-SOURCE VERIFY: FAIL - ${bad}/${checks.length}`);
process.exit(bad === 0 ? 0 : 1);

// SCRIPT batch 3, item 13: A SCREENPLAY'S WORDS ARE COUNTED ONCE PER SAVE. The Sections list and the top rail are read again while she types, and a feature script's text is long
// (about 18,000 words: about 1 ms a count on a fast desktop), so listing it must not count it again until it changes. The real reorg/parts.ts is transpiled and run on an in-memory
// store whose word counter notes every text it is handed.
//   ONCE   listing a Doc again counts no screenplay Part's text a second time
//   NEW    a Part whose script is saved is counted again, and reads the new number
//   RIGHT  (control) the numbers are the words of each Part
// Run: node scripts/harness/script-words-once.mjs   (from apps/desktop; browserless: needs no box turn)
import fs from 'node:fs';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const ts = require('typescript');
const lf = (s) => s.split('\r\n').join('\n');
const read = (rel) => lf(fs.readFileSync(new URL(rel, import.meta.url), 'utf8'));
const run = (src, mods) => {
  const out = ts.transpileModule(src, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 } }).outputText;
  const module = { exports: {} };
  new Function('require', 'exports', 'module', out)((p) => { if (mods && p in mods) return mods[p]; throw new Error('unstubbed import ' + p); }, module.exports, module);
  return module.exports;
};
const checks = [];
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail });

const rows = [];
const script = (id, orderIndex, text) => ({ id, projectId: 'd1', pageType: 'script', orderIndex, text, script: { v: 1, scenes: [] }, createdAt: `2026-01-01T00:00:0${orderIndex}Z`, updatedAt: 'a' });
rows.push(script('one', 0, 'INT. KITCHEN - DAY\n\nShe waits by the window.'), script('two', 1, 'EXT. YARD - DAY\n\nRain.'));
const counted = [];
const count = (t) => { const s = String(t ?? '').trim(); return s ? s.split(/\s+/).length : 0; };
const api = {
  //> (FIX, Dec 26: a Doc's Sections are found by a look that copies nothing, so the stand-in answers that look too. As it stood:) getJournalEntries: () => rows.map((r) => ({ ...r })), getJournalEntry: (id) => { const r = rows.find((x) => x.id === id); return r ? { ...r } : null; },
  getJournalEntries: () => rows.map((r) => ({ ...r })), peekJournalEntries: () => rows, getJournalEntry: (id) => { const r = rows.find((x) => x.id === id); return r ? { ...r } : null; },
  getProject: (id) => ({ id, title: 'The Doc' }), getSystemKind: () => null, isPairedPlanBoard: () => false, isAutoSet: () => false,
  firstPlainLine: (t) => String(t).split('\n')[0],
};
const P = run(read('../../src/reorg/parts.ts'), {
  '../types': { PAGE_SETTINGS_FALLBACK: {} }, '../store/markRuns': run(read('../../src/store/markRuns.ts')), './footnotes': run(read('../../src/reorg/footnotes.ts')),
  '../store/boxTombstones': { liveBoxes: (b) => b ?? [] }, '../store/persistence': api, '../store/persistence/restore': api, '../store/place': api, '../store/entryText': api, '../store/pageDefaults': api,
  // SUCCESSOR (FIX, Jan 1: parts.ts reads store/ownKeys.ts and store/fontSize.ts now; the real modules). The old line:
  //> '../store/wordCount': { wordCount: (t) => { counted.push(t); return count(t); } },
  '../store/wordCount': { wordCount: (t) => { counted.push(t); return count(t); } },
  '../store/ownKeys': run(read('../../src/store/ownKeys.ts')), '../store/fontSize': run(read('../../src/store/fontSize.ts')),
  './docSettings': { carryStyleGuide: () => {} },
  '../store/scriptMetrics': run(read('../../src/store/scriptMetrics.ts'), {}),   // a script's layout, a screenplay's or a play's (L119): the real module
  '../store/track': run(read('../../src/store/track.ts'), { './markRuns': run(read('../../src/store/markRuns.ts')) }),   // Track Changes' kept copy (L118): the real module
  '../store/partMarks': run(read('../../src/store/partMarks.ts'), { './marks': run(read('../../src/store/marks.ts')) }),   // her marks (Marks tip 0): the real helpers, as markRuns is
});

const first = P.partsOfDoc('d1').map((p) => p.words);
counted.length = 0;
const again = [P.partsOfDoc('d1'), P.partsOfDoc('d1')].map((l) => l.map((p) => p.words));
const recounts = counted.filter((t) => rows.some((r) => r.text === t)).length;
ok('ONCE: listing a Doc again counts no screenplay Part\'s text a second time', recounts === 0, { recounts });
ok('RIGHT (control): the numbers are the words of each Part', JSON.stringify(first) === JSON.stringify(rows.map((r) => count(r.text))) && JSON.stringify(again[1]) === JSON.stringify(first), { first, again });
rows[0] = { ...rows[0], text: rows[0].text + '\n\nShe leaves.', updatedAt: 'b' };
counted.length = 0;
const after = P.partsOfDoc('d1').map((p) => p.words);
ok('NEW: a Part whose script is saved is counted again, and reads the new number', counted.includes(rows[0].text) && after[0] === count(rows[0].text) && after[1] === first[1], { after });

for (const c of checks) console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}  [${JSON.stringify(c.detail)}]`);
const passed = checks.filter((c) => c.pass).length;
console.log(passed === checks.length ? `\nSCRIPT-WORDS-ONCE VERIFY: PASS (${checks.length} checks)` : `\nSCRIPT-WORDS-ONCE VERIFY: FAIL - ${checks.length - passed}/${checks.length} failed`);
process.exit(passed === checks.length ? 0 : 1);

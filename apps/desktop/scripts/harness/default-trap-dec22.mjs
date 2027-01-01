// HER DEFAULT STAYS OFF HER OLD PAGES (Fable, Dec 22, 2:04 pm). Colouring or naming a Section, or picking a style guide, on an old Page with no settings of its own wrote her saved Default onto it (her margins,
// spacing, face) - so a Page that showed the plain settings changed its look. Each write now starts from what the Page shows (store/wholePageSettings.ts). Browserless: the real reorg/parts.ts,
// docSettings.ts and docKindActs.ts over a plain store.
//   D1  colour, name: a Section with no settings takes the key alone on the plain settings; nothing of her Default (margins, spacing, face) goes with it
//   D2  a loose Page: its guide-walk place and its style guide (docSettings.ts, the two writes) the same
//   D3  a style guide over a Doc of Sections with no settings sets what the guide sets and nothing of her Default
//   D4  control: a Page with settings of its own keeps them; her Default is read by none of these
import fs from 'node:fs';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const ts = require('typescript');
const REORG = new URL('../../src/reorg/', import.meta.url);
const lf = (s) => s.split('\r\n').join('\n');
const readSrc = (name) => lf(fs.readFileSync(new URL(name, REORG), 'utf8'));
const ACTS = 'docKindActs.ts';

const checks = [];
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail });
const clone = (v) => (v === undefined ? v : JSON.parse(JSON.stringify(v)));
const J = (v) => JSON.stringify(v);
const FALLBACK = { margins: 'normal', lineSpacing: 1.6, pageNumbers: { on: false, placement: 'bottom-center' }, headers: { on: false, text: '' }, footers: { on: false, text: '' } };
const TS_OPTS = { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 } };
const WHOLE = (() => { const o = ts.transpileModule(lf(fs.readFileSync(new URL('../../src/store/wholePageSettings.ts', import.meta.url), 'utf8')), TS_OPTS).outputText; const m = { exports: {} }; new Function('require', 'exports', 'module', o)((p) => { if (p === '../types') return { PAGE_SETTINGS_FALLBACK: FALLBACK }; throw new Error('unstubbed ' + p); }, m.exports, m); return m.exports; })();

function makeStore() {
  const S = { rows: [], projects: [], seq: 0, clock: 0, log: [], onWrite: null, defaults: null };
  const iso = () => new Date(Date.UTC(2026, 0, 1, 0, 0, S.clock++)).toISOString();
  const live = () => S.rows.filter((r) => !r.deletedAt);
  const note = (op, id, extra = {}) => { S.log.push({ op, id, ...extra }); if (S.onWrite) S.onWrite(op, id); };
  const api = {
    //> (FIX, Dec 26: a Doc's Sections are found by a look that copies nothing, so the stand-in answers that look too. As it stood:) getJournalEntries: () => live().map(clone),
    getJournalEntries: () => live().map(clone), peekJournalEntries: () => live(),
    getJournalEntry: (id) => { const r = live().find((x) => x.id === id); return r ? clone(r) : null; },
    peekJournalEntry: (id) => api.getJournalEntry(id),   // what a Section added to a Doc wears (reorg/parts.ts dressForNext, L135): a live row or null, as the real one
    getJournalEntryIncludingDeleted: (id) => { const r = S.rows.find((x) => x.id === id); return r ? clone(r) : null; },
    saveJournalEntry: (e) => { const row = clone(e); row.updatedAt = iso(); const i = S.rows.findIndex((x) => x.id === row.id); if (i >= 0) S.rows[i] = row; else S.rows.push(row); note('save', row.id, { text: row.text }); },
    softDeleteEntry: (id) => { const r = S.rows.find((x) => x.id === id); if (!r) return; r.deletedAt = iso(); note('delete', id); },
    restoreEntry: (id) => { const r = S.rows.find((x) => x.id === id); if (r) { delete r.deletedAt; note('restore', id); } },
    createBinderPage: (docId, pageType) => { const e = { id: `p${(S.seq += 1)}`, text: '', projectId: docId, pageType, source: 'page', origin: 'project', pageSettings: { ...FALLBACK, size: 11 }, createdAt: iso(), updatedAt: iso() }; S.rows.push(e); note('create', e.id); return clone(e); },
    createBinder: (title, kind, drawerId, type = 'creative') => { const p = { id: `d${(S.seq += 1)}`, title: title.trim() || 'Untitled', type, kind, storyPlanId: null, createdAt: iso(), updatedAt: iso(), ...(drawerId ? { drawerId } : {}) }; S.projects.push(p); note('project', p.id); return clone(p); },
    getProject: (id) => { const p = S.projects.find((x) => x.id === id); return p ? clone(p) : null; },
    getSystemKind: () => null, isPairedPlanBoard: () => false, flushNow: () => {},
    // place.ts reorderSections, verbatim in behaviour: write orderIndex only where it changes
    reorderSections: (ids) => { let n = 0; ids.forEach((id, i) => { const e = api.getJournalEntry(id); if (!e || e.orderIndex === i) return; api.saveJournalEntry({ ...e, orderIndex: i }); n += 1; }); return n; },
    firstPlainLine: (t) => { for (const l of String(t).split('\n')) { const s = l.replace(/[*_#>]/g, '').trim(); if (s) return s; } return undefined; },
    // what stands for a name moved to entryText.ts (Fable, Dec 26, L123): its own rule, on the line above
    firstWords: (t, n = 6) => { const line = api.firstPlainLine(t); if (!line) return ''; const w = line.split(/\s+/); return w.length > n ? `${w.slice(0, n).join(' ')}...` : line; },
    getUserPageDefaults: () => S.defaults,
    isAutoSet: (p) => !!p && (p.id.startsWith('top-set-') || p.id.startsWith('auto-set-')),
  };
  return { S, api };
}

const realOf = (rel, req = () => ({})) => { const o = ts.transpileModule(lf(fs.readFileSync(new URL('../../src/' + rel, import.meta.url), 'utf8')), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 } }).outputText; const m = { exports: {} }; new Function('require', 'module', 'exports', o)(req, m, m.exports); return m.exports; };
const PARTMARKS = realOf('store/partMarks.ts', (p) => { if (p === './marks') return realOf('store/marks.ts'); throw new Error('unstubbed import ' + p); });   // her marks (Marks tip 0): the real helpers, as markRuns is
const MARKRUNS = (() => { const o = ts.transpileModule(lf(fs.readFileSync(new URL('../../src/store/markRuns.ts', import.meta.url), 'utf8')), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 } }).outputText; const m = { exports: {} }; new Function('module', 'exports', o)(m, m.exports); return m.exports; })();
const METRICS = realOf('store/scriptMetrics.ts', (p) => { throw new Error('unstubbed import ' + p); });   // a script's layout, a screenplay's or a play's (L119): the real module
const TRACK = realOf('store/track.ts', (p) => { if (p === './markRuns') return MARKRUNS; throw new Error('unstubbed import ' + p); });   // Track Changes' kept copy (L118): the real module

// ---- every module of the layer, transpiled and wired to each other; only the store is stubbed -----------------------------------------------------------
function loadAll() {
  const { S, api } = makeStore();
  api.saveProject = (p) => { const row = clone(p); row.updatedAt = 'u' + (S.clock++); const i = S.projects.findIndex((x) => x.id === row.id); if (i >= 0) S.projects[i] = row; else S.projects.push(row); S.log.push({ op: 'project', id: row.id }); };   // the Doc's own record (docSettings.ts)
  const ext = {
    '../store/ownKeys': realOf('store/ownKeys.ts'),   // a Section's own keys (reorg/parts.ts asks isOwn, L135): the real module
    '../store/fontSize': realOf('store/fontSize.ts'),   // the Page size a Doc starts at (reorg/parts.ts): the real module
    '../types': { PAGE_SETTINGS_FALLBACK: FALLBACK }, '../store/persistence': api, '../store/persistence/restore': api, '../store/place': api, '../store/entryText': api, '../store/pageDefaults': api,
    '../store/wordCount': { wordCount: (t) => { const s = String(t ?? '').trim(); return s ? s.split(/\s+/).length : 0; } }, '../store/markRuns': MARKRUNS, '../store/partMarks': PARTMARKS, '../store/track': TRACK, '../store/scriptMetrics': METRICS,
    '../store/boxTombstones': { liveBoxes: (b) => (b ?? []).filter((x) => !x.deletedAt && !x.purgedAt) }, './flag': { REORG: false },
    // (FIX, Dec 31: the menu's acts read the export memory, which asks this module for a safe file name; the stand-in lacked it)
    '../store/pageExport': { safeFilenameBase: (s) => String(s ?? '') },
    '../store/wholePageSettings': WHOLE, '../store/scriptDoc': { createEmptyScriptDoc: () => ({ elements: [] }) }, '../store/scriptText': { serializeScriptDoc: () => '' },
    '../store/worldSections': { buildsOf: (e) => { const b = e?.pageSettings?.builds; return b && typeof b.kind === 'string' && !!b.board?.id ? b : null; } },   // a Section from her World (TRUST, Dec 24): its own two lines
  };
  const cache = {};
  const mod = (rel) => {
    const file = rel.replace('./', '') + '.ts';
    if (cache[file]) return cache[file].exports;
    const src = readSrc(file);
    const out = ts.transpileModule(src, TS_OPTS).outputText;
    const m = { exports: {} }; cache[file] = m;
    new Function('require', 'exports', 'module', 'window', out)((p) => { if (p in ext) return ext[p]; if (p.startsWith('./')) return mod(p); throw new Error('unstubbed import ' + p); }, m.exports, m, undefined);
    return m.exports;
  };
  return { A: mod('./docKindActs'), P: mod('./parts'), D: mod('./docSettings'), S, api };
}


// her saved Default: everything a plain Page does not show
const DEFAULT = { margins: 'wide', lineSpacing: 2, face: { name: 'EB Garamond', generic: 'serif', source: 'bundled' }, pageNumbers: { on: true, placement: 'top-right' }, headers: { on: true, text: 'Mine' }, footers: { on: false, text: '' } };
const plain = (p) => !!p && p.margins === 'normal' && p.lineSpacing === 1.6 && !('face' in p) && p.pageNumbers.on === false && p.headers.on === false;

function fixture() {
  const L = loadAll();
  L.S.defaults = clone(DEFAULT);
  L.S.projects.push({ id: 'doc1', title: 'The Doc', type: 'creative', kind: 'book', storyPlanId: null, createdAt: 'x', updatedAt: 'x', drawerId: 'dr1' });
  const make = (i, extra) => { const e = L.api.createBinderPage('doc1', 'manuscript'); const row = { ...L.api.getJournalEntry(e.id), text: 'Words ' + i, orderIndex: i, ...extra }; if (!extra.pageSettings) delete row.pageSettings; L.api.saveJournalEntry(row); return e.id; };
  return { ...L, make };
}
const ps = (L, id) => (L.api.getJournalEntry(id) || {}).pageSettings;

try {
  {
    const L = fixture(); const a = L.make(0, {}), b = L.make(1, {});
    L.P.setPartColor(a, 'a'); L.P.renamePart(b, 'Named');
    ok('D1 a colour or a name on a Section with no settings brings nothing of her Default', plain(ps(L, a)) && ps(L, a).color === 'a' && plain(ps(L, b)) && ps(L, b).name === 'Named', J([ps(L, a), ps(L, b)]));
  }
  {
    const L = loadAll(); L.S.defaults = clone(DEFAULT);
    const loose = (id) => L.api.saveJournalEntry({ id, text: 'x', projectId: null, source: 'page', origin: 'loose', createdAt: 'x', updatedAt: 'x' });
    loose('w'); loose('g');
    L.D.setDocSetting('w', { walk: { stepId: 's1' } }); L.D.setDocSetting('g', { styleGuide: 'mla' });
    ok('D2 a loose Page\'s walk place and style guide bring nothing of her Default', plain(ps(L, 'w')) && ps(L, 'w').walk?.stepId === 's1' && plain(ps(L, 'g')) && ps(L, 'g').styleGuide === 'mla', J([ps(L, 'w'), ps(L, 'g')]));
  }
  {
    const L = fixture(); const ids = [L.make(0, {}), L.make(1, {})];
    const r = L.A.applyStyleGuide(ids[0], 'mla');
    const set = ids.map((id) => ps(L, id));
    ok('D3 a style guide over Sections with no settings sets its own keys and nothing of her Default', r.ok && set.every((p) => p && !('face' in p) && p.margins === 'normal' && p.lineSpacing === 2 && p.headers.on === false), J({ r, set }));
  }
  {
    const L = fixture(); const own = { margins: 'narrow', lineSpacing: 1.2, pageNumbers: { on: false, placement: 'bottom-center' }, headers: { on: false, text: '' }, footers: { on: false, text: '' } };
    const a = L.make(0, { pageSettings: clone(own) });
    L.P.setPartColor(a, 'b');
    const p = ps(L, a);
    ok('D4 a Page with settings of its own keeps them', p.margins === 'narrow' && p.lineSpacing === 1.2 && !('face' in p) && p.color === 'b', J(p));
  }
} catch (e) {
  ok('the checks ran', false, String(e && e.stack || e).slice(0, 700));
}
for (const c of checks) console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}${c.pass ? '' : `  [${String(c.detail).slice(0, 700)}]`}`);
const passed = checks.filter((c) => c.pass).length;
console.log(passed === checks.length && checks.length === 4 ? `\nDEFAULT-TRAP-DEC22 VERIFY: PASS (${checks.length} checks)` : `\nDEFAULT-TRAP-DEC22 VERIFY: FAIL - ${checks.length - passed}/${checks.length} failed`);
process.exit(passed === checks.length && checks.length === 4 ? 0 : 1);

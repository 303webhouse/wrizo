// HER EXPORT CHOICES ARE KEPT WITH THE PAGE (EXPORT; Nick, Dec 26, 2:41 am: "Yeah, keep the pages export settings saved"; Fable's eight points of 2:42 am). The rules of the record, without a browser;
// the window itself: export-keep-settings-live-dec26.mjs.
//   KS1  a Page that never chose keeps nothing
//   KS2  her picks on a loose Page: pageSettings.export.picks, sent to her account, and stamped after the copy
//   KS3  the same again writes nothing
//   KS4  "As My Pages Have It": the key off whole; the way out and the file name stay
//   KS5  a value that is not ours reads as not set, key by key; a font she no longer has reads as kept
//   KS6  a key a newer app kept is carried
//   KS7  a document she made: docSettings.export, nothing on its Sections, its other settings kept
//   KS8  a second Page and a second document are untouched
//   KS9  the Author: kept as typed, on a Page and a document; emptied, kept empty (her next book has none either)
//   KS10 a loose Page made into a document (Split Here): the picks are the document's; the new Section carries none
//   KS11 copied to another Project: the picks and the Author go too, for a document and for a loose Page
//   KS12 "Make Default" never carries them
// Run: node scripts/harness/export-keep-settings-unit-dec26.mjs  (from apps/desktop; browserless: needs no box turn)
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url)), DESKTOP = path.resolve(here, '..', '..'), require = createRequire(path.join(DESKTOP, 'package.json'));
const { build } = createRequire(require.resolve('vite'))('esbuild');
const SRC = path.join(DESKTOP, 'src');
const J = (v) => JSON.stringify(v);

let count = 0, fails = 0;
const ok = (name, pass, detail) => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || detail === undefined ? '' : `  [${J(detail).slice(0, 900)}]`}`); };
const done = () => { console.log(fails || count !== 14 ? `\nEXPORT-KEEP-SETTINGS-UNIT-DEC26 VERIFY: FAIL - ${fails} failed of ${count} (14 expected)` : `\nEXPORT-KEEP-SETTINGS-UNIT-DEC26 VERIFY: PASS (${count} checks)`); process.exit(fails || count !== 14 ? 1 : 0); };
const sorted = (v) => (v && typeof v === 'object' && !Array.isArray(v) ? Object.fromEntries(Object.keys(v).sort().map((k) => [k, sorted(v[k])])) : v);
const same = (a, b) => J(sorted(a)) === J(sorted(b));   // (the order of the keys is nobody's business)

try {
  const res = await build({
    stdin: {
      contents: [
        "export * from './store/persistence';",
        "export * as Memory from './reorg/exportMemory';",
        "export { setDocSetting, docSettingsOf } from './reorg/docSettings';",
        "export { splitPart } from './reorg/parts';",
        "export { copyDoc } from './reorg/pageActs';",
        "export { setUserPageDefaults, getUserPageDefaults } from './store/pageDefaults';",
      ].join('\n'),
      resolveDir: SRC, loader: 'ts',
    },
    bundle: true, write: false, format: 'cjs', platform: 'node', logLevel: 'silent', loader: { '.css': 'empty' }, jsx: 'automatic',
    plugins: [{ name: 'files', setup(b) {
      b.onResolve({ filter: /\?worker/ }, (a) => ({ path: a.path, namespace: 'worker' })); b.onLoad({ filter: /.*/, namespace: 'worker' }, () => ({ contents: 'module.exports = class {};', loader: 'js' }));
      b.onResolve({ filter: /\?url$/ }, (a) => ({ path: a.path, namespace: 'url' })); b.onLoad({ filter: /.*/, namespace: 'url' }, () => ({ contents: "module.exports = '';", loader: 'js' }));
      b.onResolve({ filter: /^@fontsource.*\.css$/ }, (a) => ({ path: a.path, namespace: 'css' })); b.onLoad({ filter: /.*/, namespace: 'css' }, () => ({ contents: '', loader: 'js' }));
    } }],
  });
  const map = new Map();
  globalThis.localStorage = { getItem: (k) => (map.has(k) ? map.get(k) : null), setItem: (k, v) => { map.set(k, String(v)); }, removeItem: (k) => { map.delete(k); }, clear: () => map.clear(), key: (i) => [...map.keys()][i] ?? null, get length() { return map.size; } };
  const el = () => ({ style: {}, setAttribute() {}, appendChild() {}, remove() {}, getBoundingClientRect: () => ({ height: 115, width: 0 }), getContext: () => ({ font: '', measureText: (t) => ({ width: [...t].length * 10 }) }) });
  globalThis.window = { addEventListener() {}, removeEventListener() {}, dispatchEvent() {}, setTimeout, clearTimeout, matchMedia: () => ({ matches: false, addEventListener() {} }) };
  globalThis.document = { visibilityState: 'visible', addEventListener() {}, removeEventListener() {}, querySelectorAll: () => [], querySelector: () => null, createElement: el, body: { appendChild() {} }, documentElement: { getAttribute: () => null } };
  globalThis.location = { protocol: 'https:', origin: 'https://app.test', href: 'https://app.test/#/', search: '' };
  Object.defineProperty(globalThis, 'navigator', { value: { userAgent: 'Mozilla/5.0 Chrome/128', onLine: true }, configurable: true, writable: true });
  globalThis.fetch = async () => { throw new Error('offline'); };
  const m = { exports: {} };
  new Function('require', 'module', 'exports', res.outputFiles[0].text)(require, m, m.exports);
  const S = m.exports, M = S.Memory;
  const kept = (id) => M.keptOf?.(id) ?? null;
  const keep = (id, patch) => M.keepExport?.(id, patch) ?? false;
  const entry = (id) => S.getJournalEntry(id);
  const raw = (id) => entry(id)?.pageSettings?.export;
  const loose = (text, extra = {}) => { const e = S.createJournalPage({ text, origin: 'journal' }); if (Object.keys(extra).length) S.saveJournalEntry({ ...entry(e.id), pageSettings: { ...(entry(e.id).pageSettings ?? {}), ...extra } }); return e.id; };
  const drawer = S.createDrawer('The Keeper');
  const made = (title, texts) => { const doc = S.createBinder(title, 'essay', drawer.id, 'academic'); return { doc, ids: texts.map((text, i) => { const p = S.createBinderPage(doc.id, 'manuscript'); S.saveJournalEntry({ ...entry(p.id), text, orderIndex: i }); return p.id; }) }; };
  const PICKS = { face: 'Lora', points: 12.5, align: 'justify', paras: 'indent', setup: { stock: '6x9', lineSpacing: 1.5 } };

  const a = loose('The harbor keeps its own hours.'), other = loose('A second page.');
  ok('KS1 a Page that never chose keeps nothing', same(kept(a), { picks: {}, author: null }) && raw(a) === undefined, { kept: kept(a), raw: raw(a) });

  S.markClean(Object.entries(S.getDirtyRecords()).flatMap(([collection, list]) => list.map((r) => ({ collection, id: r.id }))));
  const was = entry(a).updatedAt, wasOther = J(entry(other));
  const wrote = keep(a, { picks: PICKS });
  const dirty = S.getDirtyRecords().journalEntries.map((e) => e.id);
  ok('KS2 her picks on a loose Page: kept on it, sent, and stamped after the copy', wrote === true && same(raw(a)?.picks, PICKS) && same(kept(a)?.picks, PICKS) && Date.parse(entry(a).updatedAt) > Date.parse(was) && dirty.includes(a) && entry(a).text === 'The harbor keeps its own hours.', { wrote, raw: raw(a), was, now: entry(a).updatedAt, dirty });

  const then = entry(a).updatedAt;
  const again = keep(a, { picks: { setup: { lineSpacing: 1.5, stock: '6x9' }, paras: 'indent', align: 'justify', points: 12.5, face: 'Lora' } });
  ok('KS3 the same again writes nothing', again === false && entry(a).updatedAt === then, { again, then, now: entry(a).updatedAt });

  const s = loose('Signed.', { export: { last: 'pdf', name: 'The Tide', picks: { caps: true } } });
  keep(s, { picks: {} });
  ok('KS4 "As My Pages Have It" takes the key off whole; the way out and the file name stay', same(raw(s), { last: 'pdf', name: 'The Tide' }), raw(s));

  const bad = loose('Off.', { export: { picks: { face: 'Fable Script Nobody Has', points: 200, align: 'middle', paras: 'indent', names: 'right', caps: 'yes', setup: { stock: 'a3', lineSpacing: 1.5, margins: 'tiny', headers: { on: true } } }, author: 7 } });
  ok('KS5 a value that is not ours reads as not set, key by key; a font she no longer has reads as kept', same(kept(bad), { picks: { face: 'Fable Script Nobody Has', paras: 'indent', setup: { lineSpacing: 1.5 } }, author: null }), kept(bad));

  const newer = loose('Newer.', { export: { picks: { caps: true, somethingNewer: 'x', setup: { stock: 'a4', alsoNewer: 2 } } } });
  keep(newer, { picks: { caps: true, align: 'justify', setup: { stock: 'a4' } } });
  const n = raw(newer)?.picks ?? {};
  ok('KS6 a key a newer app kept is carried', n.somethingNewer === 'x' && n.setup?.alsoNewer === 2 && n.align === 'justify' && n.caps === true && n.setup?.stock === 'a4' && !('somethingNewer' in (kept(newer)?.picks ?? {})), { raw: n, kept: kept(newer) });

  const d = made('The Long Watch', ['One. The ferry.', 'Two. The lamp.']), d2 = made('Low Water', ['Three.']);
  S.setDocSetting(d.ids[0], { styleGuide: 'mla', export: { last: 'docx' } });
  const project = () => S.getProject(d.doc.id);
  keep(d.ids[1], { picks: PICKS });
  const o = loose('Opening.'), odd = loose('Odd.', { export: { picks: { opening: 'tall', caps: true } } });
  keep(o, { picks: { opening: 'drop', caps: true } });
  ok('KS13 (L124) her Chapter Openings are kept with the rest; a value that is not one of ours is not there', same(kept(o)?.picks, { opening: 'drop', caps: true }) && same(kept(odd)?.picks, { caps: true }), { kept: kept(o), odd: kept(odd) });

  const h = loose('Heads.'), oddH = loose('Odd heads.', { export: { picks: { heads: { left: 7, right: 'Tides' } } } });
  keep(h, { picks: { heads: { left: 'On the Sea', right: '' }, setup: { stock: '6x9' } } });
  ok('KS14 (L124) her two running heads are kept as typed, an emptied side empty; what is not words reads as not set', same(kept(h)?.picks, { heads: { left: 'On the Sea', right: '' }, setup: { stock: '6x9' } }) && same(kept(oddH)?.picks, { heads: { right: 'Tides' } }), { kept: kept(h), odd: kept(oddH) });

  ok('KS7 a document she made: kept in its own settings, nothing on its Sections, the rest of its settings kept', same(project().docSettings?.export?.picks, PICKS) && project().docSettings?.styleGuide === 'mla' && project().docSettings?.export?.last === 'docx' && d.ids.every((id) => raw(id) === undefined) && same(kept(d.ids[0])?.picks, PICKS), { doc: project().docSettings, raws: d.ids.map(raw) });

  ok('KS8 a second Page and a second document are untouched', J(entry(other)) === wasOther && !S.getProject(d2.doc.id).docSettings && same(kept(d2.ids[0]), { picks: {}, author: null }), { other: entry(other), d2: S.getProject(d2.doc.id).docSettings });

  keep(a, { author: 'Nan Odile' });
  const typed = raw(a)?.author;
  keep(a, { author: '' });
  keep(d.ids[0], { author: 'Nan Odile' });
  ok('KS9 the Author: kept as typed, on a Page and a document; emptied, kept empty (her next book has none either)', typed === 'Nan Odile' && raw(a)?.author === '' && kept(a)?.author === '' && same(raw(a)?.picks, PICKS) && project().docSettings?.export?.author === 'Nan Odile' && kept(d.ids[1])?.author === 'Nan Odile', { typed, raw: raw(a), doc: project().docSettings });

  const grow = loose('Above the cut.\n\nBelow the cut.');
  keep(grow, { picks: PICKS, author: 'Nan Odile' });
  const split = S.splitPart(grow, 'Above the cut.\n\n'.length);
  const set = split.ok ? S.getProject(entry(grow).projectId) : null;
  ok('KS10 a loose Page made into a document: the picks are the document\'s; the new Section carries none', !!set && same(set.docSettings?.export?.picks, PICKS) && set.docSettings?.export?.author === 'Nan Odile' && same(kept(grow)?.picks, PICKS) && split.ok && raw(split.tailId) === undefined, { split: split.ok, doc: set?.docSettings, tail: split.ok ? raw(split.tailId) : null });

  const to = S.createDrawer('Elsewhere');
  const copyMade = S.copyDoc(d.ids[0], to.id, 'Untitled', 'Copy');
  const lone = loose('Alone.');
  keep(lone, { picks: PICKS });
  const copyLoose = S.copyDoc(lone, to.id, 'Untitled', 'Copy');
  ok('KS11 copied to another Project, a document and a loose Page take their picks and Author', !!copyMade && same(kept(copyMade)?.picks, PICKS) && kept(copyMade)?.author === 'Nan Odile' && !!copyLoose && same(kept(copyLoose)?.picks, PICKS), { copyMade: copyMade && kept(copyMade), copyLoose: copyLoose && kept(copyLoose) });

  S.setUserPageDefaults(entry(a).pageSettings);
  ok('KS12 "Make Default" never carries them', !!raw(a)?.picks && S.getUserPageDefaults()?.export === undefined, { raw: raw(a), def: S.getUserPageDefaults() });
} catch (e) { ok('the run ended', false, String((e && e.stack) || e).slice(0, 600)); }
done();

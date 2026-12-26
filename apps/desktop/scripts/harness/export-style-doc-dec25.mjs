// THE STYLE GUIDE ON A PAPER THAT GROWS (EXPORT's student walk, Dec 25). Browserless: the real store and the real acts, bundled and run in Node.
//   SG1  an APA Paper given its list of sources: the new Section is under APA, and the list prints in APA's form (it printed in MLA's)
//   SG2  a plain Section added to an APA Paper prints its cites in APA too
//   SG3  a Paper with no guide grows with none
//   SG4  None, chosen on any Section, is None for every Section, the first one too
//   SG5  a guide chosen on a loose Page filed in a Drawer leaves the Drawer's other Pages as they were
//   SG6  Page Setup on a loose Page in a Drawer is that Page's alone (the Drawer's set is not a Doc)
// Run: node scripts/harness/export-style-doc-dec25.mjs  (from apps/desktop; browserless: needs no box turn)
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const DESKTOP = path.resolve(here, '../..');
const SRC = path.join(DESKTOP, 'src');
const require = createRequire(path.join(DESKTOP, 'package.json'));
const { build } = createRequire(require.resolve('vite'))('esbuild');

let count = 0, fails = 0;
const ok = (name, pass, detail) => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || detail === undefined ? '' : `  [${JSON.stringify(detail).slice(0, 500)}]`}`); };

const res = await build({
  stdin: {
    contents: [
      "export * from './store/persistence';",
      "export { applyStyleGuide, addSpecialPart } from './reorg/docKindActs';",
      "export { newPart } from './reorg/parts';",
      "export { styleGuideOf, docSettingsOf } from './reorg/docSettings';",
      "export { sourceList } from './store/builtSources';",
      "export { guideOf } from './store/citePrinter';",
      "export { ensureSet } from './store/place';",
      "export { writePage, sectionIdsOf } from './reorg/pageSetupScope';",
    ].join('\n'),
    resolveDir: SRC, loader: 'ts',
  },
  bundle: true, write: false, format: 'esm', platform: 'node', logLevel: 'silent', nodePaths: [path.join(DESKTOP, 'node_modules')],
});

const map = new Map();
globalThis.localStorage = {
  getItem: (k) => (map.has(k) ? map.get(k) : null), setItem: (k, v) => { map.set(k, String(v)); }, removeItem: (k) => { map.delete(k); }, clear: () => map.clear(),
  key: (i) => [...map.keys()][i] ?? null, get length() { return map.size; },
};
globalThis.window = { addEventListener() {}, removeEventListener() {}, dispatchEvent() {} };
globalThis.document = { visibilityState: 'visible', addEventListener() {}, removeEventListener() {}, querySelectorAll: () => [], documentElement: { getAttribute: () => null } };
globalThis.location = { protocol: 'https:', origin: 'https://app.test', href: 'https://app.test/#/', search: '' };
Object.defineProperty(globalThis, 'navigator', { value: { userAgent: 'Mozilla/5.0 Chrome/128', onLine: true }, configurable: true, writable: true });
const S = await import('data:text/javascript;base64,' + Buffer.from(res.outputFiles[0].text).toString('base64'));

// a source card on a Board of a Drawer (a Paper cites any of the account's)
const drawer = S.createDrawer('School');
const set = S.ensureSet(drawer.id);
const board = S.createBoardPage(set.id);
S.saveJournalEntry({ ...S.getJournalEntry(board.id), boxes: [{ id: 'bell', kind: 'text', cardKind: 'source', x: 0, y: 0, w: 0.2, h: 0.1, z: 1, text: 'Bell', fields: { 'src-type': 'Book', 'src-authors': 'Bell, Ada', 'src-year': '1998', 'src-title': 'The Keeper at Night', 'src-publisher': 'Harbor Press' } }] });

const paper = (guide) => { const p = S.createJournalPage({ text: 'Lighthouse keepers were paid badly.' }); if (guide) S.applyStyleGuide(p.id, guide); return p.id; };

const a = paper('apa');
const premise = S.styleGuideOf(a);
const refs = S.addSpecialPart(a, 'sources');
const list = refs.ok ? S.sourceList(refs.id, ['bell']) : '';
ok('SG1 an APA Paper given its list of sources: the list is under APA and prints in APA\'s form', premise === 'apa' && refs.ok && S.styleGuideOf(refs.id) === 'apa' && /^Bell, A\. /.test(list) && list.includes('(1998)'),
  { premise, refs, guide: refs.ok ? S.styleGuideOf(refs.id) : null, list });

const b = paper('apa');
const second = S.newPart(null, { afterId: b });
ok('SG2 a plain Section added to an APA Paper is under APA', !!second && S.guideOf(second) === 'apa', { second, guide: second ? S.guideOf(second) : null });

const c = paper(null);
const plain = S.addSpecialPart(c, 'sources');
ok('SG3 a Paper with no guide grows with none', plain.ok && S.docSettingsOf(c).styleGuide === undefined && S.styleGuideOf(c) === null && S.styleGuideOf(plain.id) === null,
  { plain, doc: S.docSettingsOf(c), first: S.styleGuideOf(c) });

const d = paper('apa');
const dRefs = S.addSpecialPart(d, 'sources');
if (dRefs.ok) S.applyStyleGuide(dRefs.id, 'none');
ok('SG4 None, chosen on any Section, is None for every Section', dRefs.ok && S.guideOf(d) === null && S.guideOf(dRefs.id) === null,
  { first: S.guideOf(d), list: dRefs.ok ? S.guideOf(dRefs.id) : null });

const one = S.createBinderPage(set.id, 'manuscript'), two = S.createBinderPage(set.id, 'manuscript');
for (const [p, words] of [[one, 'An essay.'], [two, 'A letter to a friend.']]) S.saveJournalEntry({ ...S.getJournalEntry(p.id), text: words });
const before = JSON.stringify(S.getJournalEntry(two.id).pageSettings ?? null);
S.applyStyleGuide(one.id, 'apa');
const after = JSON.stringify(S.getJournalEntry(two.id).pageSettings ?? null);
ok('SG5 a guide chosen on a loose Page in a Drawer leaves the Drawer\'s other Pages as they were', S.styleGuideOf(one.id) === 'apa' && after === before, { chosen: S.styleGuideOf(one.id), before, after });

const three = S.createBinderPage(set.id, 'manuscript');
S.saveJournalEntry({ ...S.getJournalEntry(three.id), text: 'A shopping list.' });
const b3 = JSON.stringify(S.getJournalEntry(three.id).pageSettings ?? null);
const alone = S.sectionIdsOf(three.id).length;
S.writePage(one.id, { margins: 'narrow' });
ok('SG6 a margin set on a loose Page in a Drawer is that Page\'s alone', alone === 1 && S.getJournalEntry(one.id).pageSettings.margins === 'narrow' && JSON.stringify(S.getJournalEntry(three.id).pageSettings ?? null) === b3,
  { sections: alone, other: S.getJournalEntry(three.id).pageSettings });

console.log(`EXPORT-STYLE-DOC-DEC25 VERIFY: ${fails ? 'FAIL' : 'PASS'} - ${count - fails} of ${count}`);
process.exit(fails ? 1 : 0);

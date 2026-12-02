// MOBILE-B (Dec 2) - SEND TO DESK, THE QUIET MARK ON THE DESK'S ASSETS TAB. RED FIRST: written before src/store/phoneMark.ts existed.
// Fable, Dec 2, 2:15 am: "(a), a per-device key on the desktop. It is device memory like the last-place pointer: localStorage, not synced, not an account field, nothing on the server."
// A note sent from the phone is a Card whose id begins n- (the phone makes it, noteQueue.ts), so "from the phone" needs no field. The mark says: a Board connected to this Doc holds a phone card newer than the last time she
// looked at the Doc's Assets tab. Looking is remembered on this device only.
//   PM-SHOWS    a phone card on a Board filed in the Doc, never looked at: the mark shows; so does one on a Board connected through the Doc's Assets
//   PM-ONLY     a card of her own (no n- id), a phone card on another Doc's Board, a deleted phone card, and a Doc with no Boards: no mark
//   PM-SEEN     once she looks, the mark goes; a phone card that arrives after it brings it back, one older than her look does not
//   PM-KEY      what she has seen is one localStorage key on this device and nothing else: no row, no field, nothing synced (the store is unchanged by looking)
//   PM-LOOSE    a loose page's Assets are the Boards linked to it; a phone card there shows the mark too
// Browserless. Run: node scripts/harness/mobile-phone-mark-unit.mjs   (from apps/desktop)
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const DESKTOP = path.resolve(here, '..', '..');
const SRC = path.join(DESKTOP, 'src');
const require = createRequire(path.join(DESKTOP, 'package.json'));
const { build } = createRequire(require.resolve('vite'))('esbuild');

if (!fs.existsSync(path.join(SRC, 'store', 'phoneMark.ts'))) {
  console.log('FAIL src/store/phoneMark.ts does not exist yet\n\n0/5 pass\nMOBILE-PHONE-MARK VERIFY: FAIL (0 checks run)');
  process.exit(1);
}

const bundled = await build({
  stdin: {
    contents: ["export * as store from './store/persistence';", "export * as mark from './store/phoneMark';", "export * as docs from './reorg/docSettings';"].join('\n'),
    resolveDir: SRC, loader: 'ts',
  },
  bundle: true, write: false, format: 'esm', platform: 'node', logLevel: 'silent',
  nodePaths: [path.join(DESKTOP, 'node_modules')],
  loader: { '.css': 'empty', '.png': 'empty', '.svg': 'empty', '.woff2': 'empty' },
  define: { 'import.meta.env.DEV': 'false', 'import.meta.env.PROD': 'true', 'import.meta.env.MODE': '"production"' },
});

const map = new Map();
const storage = { getItem: (k) => (map.has(k) ? map.get(k) : null), setItem: (k, v) => { map.set(k, String(v)); }, removeItem: (k) => { map.delete(k); }, clear: () => map.clear(), key: (i) => [...map.keys()][i] ?? null, get length() { return map.size; } };
globalThis.window = { addEventListener() {}, removeEventListener() {}, dispatchEvent() {}, localStorage: storage, location: { hash: '', search: '' }, setTimeout, clearTimeout };
globalThis.document = { visibilityState: 'visible', addEventListener() {}, removeEventListener() {}, querySelectorAll: () => [], querySelector: () => null, documentElement: { getAttribute: () => null, setAttribute() {} } };
globalThis.location = { protocol: 'https:', origin: 'https://app.test', href: 'https://app.test/', search: '', hash: '' };
globalThis.localStorage = storage;
Object.defineProperty(globalThis, 'navigator', { value: { userAgent: 'Mozilla/5.0 Chrome/128' }, configurable: true, writable: true });
const { store: s, mark: m, docs } = await import('data:text/javascript;base64,' + Buffer.from(bundled.outputFiles[0].text).toString('base64'));

const checks = [];
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail });
const scenario = (name, fn) => { try { const [pass, detail] = fn(); ok(name, pass, detail); } catch (e) { ok(name, false, 'the check threw: ' + (e && e.message || e)); } };

// ---- her things, born through the app's own functions ------------------------------------------------------------------------------------------------------
const card = (id, text, at, extra = {}) => ({ id, kind: 'text', x: 0.1, y: 0.1, w: 0.3, h: 0.1, z: 1, text, updatedAt: at, ...extra });
const T = (n) => new Date(Date.UTC(2026, 11, 2, 9, n)).toISOString();
let order = 0;
const part = (docId, text) => { const p = s.createBinderPage(docId, 'manuscript'); s.saveJournalEntry({ ...s.getJournalEntry(p.id), text, orderIndex: order++ }); return p.id; };
const drawer = s.createDrawer('Novels');
const doc = s.createBinder('The Salt Road', 'book', drawer.id); const docPart = part(doc.id, 'The ferry left at dawn.');
const other = s.createBinder('Elsewhere', 'book', drawer.id); const otherPart = part(other.id, 'Another Doc.');
const filed = s.createBoardPage(doc.id, 'Research wall');                       // filed in the Doc
const linked = s.createJournalPage({ text: 'Weather wall', pageType: 'board', boxes: [], origin: 'loose' });
docs.addDocAsset(docPart, { entryId: linked.id });                              // connected through the Doc's Assets
const elsewhere = s.createBoardPage(other.id, 'Elsewhere wall');
const bare = s.createBinder('No Boards', 'book', drawer.id); const barePart = part(bare.id, 'Nothing connected.');
const loose = s.createLooseHomePage(); s.saveJournalEntry({ ...s.getJournalEntry(loose.id), text: 'A loose page' });
const looseWall = s.createJournalPage({ text: 'Loose page wall', pageType: 'board', boxes: [], origin: 'loose' });
s.addPageLink(loose.id, { bEntryId: looseWall.id });
const rows = () => JSON.stringify([s.getJournalEntries(), s.getProjects(), s.getDrawers()]);

scenario('PM-ONLY nothing yet: no phone card anywhere, no mark; her own cards, another Doc\'s and a Doc with no Board give none', () => {
  s.saveBoardBoxes(filed.id, [card('c-own', 'her own card', T(1))]);
  s.saveBoardBoxes(elsewhere.id, [card('n-theirs', 'a note for another Doc', T(2))]);
  const got = [m.hasUnseenPhoneCards(docPart), m.hasUnseenPhoneCards(otherPart) , m.hasUnseenPhoneCards(barePart)];
  return [got.join() === 'false,true,false', got.join()];
});
scenario('PM-SHOWS a phone card on a Board filed in the Doc shows the mark; so does one on a Board connected through the Assets', () => {
  s.saveBoardBoxes(filed.id, [card('c-own', 'her own card', T(1)), card('n-filed', 'from the phone', T(3))]);
  const a = m.hasUnseenPhoneCards(docPart);
  s.saveBoardBoxes(filed.id, [card('c-own', 'her own card', T(1))]);
  const none = m.hasUnseenPhoneCards(docPart);
  s.saveBoardBoxes(linked.id, [card('n-linked', 'from the phone, to a Board in the Assets', T(4))]);
  const b = m.hasUnseenPhoneCards(docPart);
  return [a === true && none === false && b === true, [a, none, b].join()];
});
scenario('PM-ONLY a deleted phone card gives no mark', () => {
  s.saveBoardBoxes(linked.id, [card('n-linked', 'gone', T(4), { deletedAt: T(5) })]);
  const got = m.hasUnseenPhoneCards(docPart);
  return [got === false, String(got)];
});
scenario('PM-SEEN once she looks the mark goes; a card after her look brings it back, an older one does not', () => {
  s.saveBoardBoxes(filed.id, [card('n-a', 'first', T(6))]);
  const before = m.hasUnseenPhoneCards(docPart);
  m.markSeen(docPart, T(10));
  const after = m.hasUnseenPhoneCards(docPart);
  s.saveBoardBoxes(filed.id, [card('n-a', 'first', T(6)), card('n-b', 'second', T(11))]);
  const later = m.hasUnseenPhoneCards(docPart);
  m.markSeen(docPart, T(12));
  const again = m.hasUnseenPhoneCards(docPart);
  return [before === true && after === false && later === true && again === false, [before, after, later, again].join()];
});
scenario('PM-SEEN the Doc is the mark\'s unit: looking from one Part of the Doc clears it for all of them', () => {
  const second = part(doc.id, 'The second Part.');
  s.saveBoardBoxes(filed.id, [card('n-a', 'first', T(6)), card('n-b', 'second', T(11)), card('n-c', 'third', T(20))]);
  const a = m.hasUnseenPhoneCards(second);
  m.markSeen(docPart, T(30));
  const b = m.hasUnseenPhoneCards(second);
  return [a === true && b === false, [a, b].join()];
});
scenario('PM-KEY what she has seen is one localStorage key on this device, and looking changes no row of the store', () => {
  const rowsBefore = rows();
  m.markSeen(docPart, T(40));
  const keys = [...map.keys()].filter((k) => k.toLowerCase().includes('phone'));
  return [rows() === rowsBefore && keys.length === 1, `keys=${JSON.stringify(keys)} rowsChanged=${rows() !== rowsBefore}`];
});
scenario('PM-LOOSE a loose page\'s Assets are the Boards linked to it: a phone card there shows the mark', () => {
  const none = m.hasUnseenPhoneCards(loose.id);
  s.saveBoardBoxes(looseWall.id, [card('n-loose', 'from the phone', T(50))]);
  const got = m.hasUnseenPhoneCards(loose.id);
  return [none === false && got === true, [none, got].join()];
});

const bad = checks.filter((c) => !c.pass);
for (const c of checks) console.log((c.pass ? 'PASS ' : 'FAIL ') + c.name + (c.detail ? '  [' + c.detail + ']' : ''));
console.log(`\n${checks.length - bad.length}/${checks.length} pass`);
console.log(`MOBILE-PHONE-MARK VERIFY: ${bad.length ? 'FAIL' : 'PASS'} (${checks.length} checks)`);
process.exit(bad.length ? 1 : 0);

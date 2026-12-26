// HER BOOK'S COVER, KEPT WITH ITS DOCUMENT (EXPORT, L124; Fable, Dec 26: "look whether it can ride the road a Page's own pictures ride (the same smaller copy, the same sync, gone with the Page).
// If it can, build it."). The file store is stood in for; the memory, the Doc settings and persistence are the real ones. The window: export-kept-cover-live-dec26.mjs.
//   KC1  nothing kept: no cover key anywhere
//   KC2  a loose Page keeps the stored picture's name in its own Export memory
//   KC3  a document keeps it in its settings, not on the Page; every Part of it reads it
//   KC4  none takes it off, and leaves her picks, author and last way out as they were
//   KC5  what is not a stored picture's name is refused, and reads as none
//   KC6  keeping picks and author afterwards leaves the cover
//   KC7  the picture goes to the file store first: taken, its name is kept; refused, the one before is taken off; picked again meanwhile, nothing is written and its file is removed
//   KC8  read back: the stored JPEG as it is; nothing kept or not to be had: none
//   KC9  a copy of the document or the Page takes the cover with it (so the server keeps the file while either names it)
// Run: node scripts/harness/export-kept-cover-unit-dec26.mjs (from apps/desktop; browserless: needs no box turn)
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url)), DESKTOP = path.resolve(here, '..', '..'), require = createRequire(path.join(DESKTOP, 'package.json'));
const { build } = createRequire(require.resolve('vite'))('esbuild');
const SRC = path.join(DESKTOP, 'src');
const J = (v) => JSON.stringify(v);
const NAMES = ['KC1', 'KC2', 'KC3', 'KC4', 'KC5', 'KC6', 'KC7', 'KC8', 'KC9'];
let count = 0, fails = 0;
const ok = (name, pass, detail) => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || detail === undefined ? '' : `  [${J(detail).slice(0, 900)}]`}`); };
const done = () => { console.log(fails || count !== NAMES.length ? `\nEXPORT-KEPT-COVER-UNIT-DEC26 VERIFY: FAIL - ${fails} failed of ${count} (${NAMES.length} expected)` : `\nEXPORT-KEPT-COVER-UNIT-DEC26 VERIFY: PASS (${count} checks)`); process.exit(fails || count !== NAMES.length ? 1 : 0); };

const FILES = `const F = globalThis.__files;
module.exports = {
  addFile: async (blob, name) => { F.added.push({ name, type: blob.type, size: blob.size }); if (F.hold) await F.hold; return F.answer; },
  fileUrl: async (ref) => F.urls[ref] ?? null,
  removeFile: async (ref) => { F.removed.push(ref); return true; },
};`;
const F = globalThis.__files = { added: [], removed: [], urls: {}, answer: null, hold: null };
const entries = (cover) => ({
  stdin: {
    contents: [
      "export * from './store/persistence';",
      "export * as Memory from './reorg/exportMemory';",
      "export { docSettingsOf } from './reorg/docSettings';",
      "export { copyDoc } from './reorg/pageActs';",
      ...(cover ? ["export * as Cover from './reorg/keptCover';"] : []),
    ].join('\n'),
    resolveDir: SRC, loader: 'ts',
  },
  bundle: true, write: false, format: 'cjs', platform: 'node', logLevel: 'silent', loader: { '.css': 'empty' }, jsx: 'automatic',
  plugins: [{ name: 'files', setup(b) {
    b.onResolve({ filter: /(^|\/)store\/files$/ }, () => ({ path: 'files', namespace: 'files' })); b.onLoad({ filter: /.*/, namespace: 'files' }, () => ({ contents: FILES, loader: 'js' }));
    b.onResolve({ filter: /\?worker/ }, (a) => ({ path: a.path, namespace: 'worker' })); b.onLoad({ filter: /.*/, namespace: 'worker' }, () => ({ contents: 'module.exports = class {};', loader: 'js' }));
    b.onResolve({ filter: /\?url$/ }, (a) => ({ path: a.path, namespace: 'url' })); b.onLoad({ filter: /.*/, namespace: 'url' }, () => ({ contents: "module.exports = '';", loader: 'js' }));
    b.onResolve({ filter: /^@fontsource.*\.css$/ }, (a) => ({ path: a.path, namespace: 'css' })); b.onLoad({ filter: /.*/, namespace: 'css' }, () => ({ contents: '', loader: 'js' }));
  } }],
});

try {
  let res, coverBuilt = true;
  try { res = await build(entries(true)); } catch { coverBuilt = false; res = await build(entries(false)); }
  const map = new Map();
  globalThis.localStorage = { getItem: (k) => (map.has(k) ? map.get(k) : null), setItem: (k, v) => { map.set(k, String(v)); }, removeItem: (k) => { map.delete(k); }, clear: () => map.clear(), key: (i) => [...map.keys()][i] ?? null, get length() { return map.size; } };
  const el = () => ({ style: {}, setAttribute() {}, appendChild() {}, remove() {}, getBoundingClientRect: () => ({ height: 115, width: 0 }), getContext: () => ({ font: '', measureText: (t) => ({ width: [...t].length * 10 }) }) });
  globalThis.window = { addEventListener() {}, removeEventListener() {}, dispatchEvent() {}, setTimeout, clearTimeout, matchMedia: () => ({ matches: false, addEventListener() {} }) };
  globalThis.document = { visibilityState: 'visible', addEventListener() {}, removeEventListener() {}, querySelectorAll: () => [], querySelector: () => null, createElement: el, body: { appendChild() {} }, documentElement: { getAttribute: () => null } };
  globalThis.location = { protocol: 'https:', origin: 'https://app.test', href: 'https://app.test/#/', search: '' };
  Object.defineProperty(globalThis, 'navigator', { value: { userAgent: 'Mozilla/5.0 Chrome/128', onLine: true }, configurable: true, writable: true });
  globalThis.fetch = async () => { throw new Error('offline'); };
  globalThis.createImageBitmap = async () => ({ width: 1600, height: 2560, close() {} });
  const m = { exports: {} };
  new Function('require', 'module', 'exports', res.outputFiles[0].text)(require, m, m.exports);
  const S = m.exports, M = S.Memory, C = S.Cover;
  const entry = (id) => S.getJournalEntry(id);
  const kept = (id) => M.keptOf(id);
  const keep = (id, patch) => M.keepExport(id, patch);
  const raw = (id) => entry(id)?.pageSettings?.export;
  const loose = (text) => S.createJournalPage({ text, origin: 'journal' }).id;
  const drawer = S.createDrawer('The Keeper');
  const made = (title, texts) => { const doc = S.createBinder(title, 'essay', drawer.id, 'academic'); return { doc, ids: texts.map((text, i) => { const p = S.createBinderPage(doc.id, 'manuscript'); S.saveJournalEntry({ ...entry(p.id), text, orderIndex: i }); return p.id; }) }; };
  const A = 'file:aaaaaaaa11111111', B = 'file:bbbbbbbb22222222';

  const a = loose('The harbor keeps its own hours.');
  ok('KC1 nothing kept: no cover key anywhere', !('cover' in kept(a)) && raw(a) === undefined, { kept: kept(a), raw: raw(a) });

  keep(a, { cover: A });
  ok('KC2 a loose Page keeps the stored picture\'s name in its own Export memory', kept(a).cover === A && raw(a)?.cover === A, { kept: kept(a), raw: raw(a) });

  const d = made('Keeping the Light', ['Chapter one.', 'Chapter two.']);
  keep(d.ids[1], { cover: B });
  ok('KC3 a document keeps it in its settings, not on the Page; every Part reads it', S.getProject(d.doc.id)?.docSettings?.export?.cover === B && kept(d.ids[0]).cover === B && raw(d.ids[1])?.cover === undefined, { settings: S.getProject(d.doc.id)?.docSettings?.export, raw: raw(d.ids[1]) });

  keep(a, { picks: { face: 'Lora' }, author: 'Nan Odile' }); M.rememberExport(a, { last: 'epub' });
  keep(a, { cover: null });
  ok('KC4 none takes it off and leaves her picks, author and last way out', !('cover' in kept(a)) && raw(a)?.cover === undefined && kept(a).picks.face === 'Lora' && kept(a).author === 'Nan Odile' && raw(a)?.last === 'epub', { kept: kept(a), raw: raw(a) });

  const refused = [keep(a, { cover: 'https://example.test/c.jpg' }), keep(a, { cover: 'file:x' }), keep(d.ids[0], { cover: '/api/file/abc' })];
  S.saveJournalEntry({ ...entry(a), pageSettings: { ...entry(a).pageSettings, export: { ...raw(a), cover: 'junk' } } });
  ok('KC5 what is not a stored picture\'s name is refused, and reads as none', refused.every((r) => r === false) && !('cover' in kept(a)) && S.getProject(d.doc.id)?.docSettings?.export?.cover === B, { refused, kept: kept(a) });

  keep(a, { cover: A });
  keep(a, { picks: { face: 'Lora', points: 11 }, author: 'N. Odile' }); keep(d.ids[0], { picks: { caps: true }, author: null });
  ok('KC6 keeping picks and author afterwards leaves the cover', kept(a).cover === A && kept(a).picks.points === 11 && kept(d.ids[0]).cover === B && kept(d.ids[0]).picks.caps === true, { a: kept(a), d: kept(d.ids[0]) });

  const jpeg = new Uint8Array([0xff, 0xd8, 0xff, 0xe0, 1, 2, 3]), hers = { jpeg, pw: 1600, ph: 2560 };
  if (coverBuilt) {
    F.answer = { ok: true, ref: B, name: 'cover.jpg', type: 'image/jpeg', size: 7, waiting: true };
    await C.keepCover(a, hers, () => true);
    const taken = kept(a).cover, sent = F.added.at(-1);
    F.answer = { ok: false, why: 'full' };
    await C.keepCover(a, hers, () => true);
    const refusedNow = 'cover' in kept(a);
    keep(a, { cover: A });
    F.answer = { ok: true, ref: B, name: 'cover.jpg', type: 'image/jpeg', size: 7, waiting: false };
    let go; F.hold = new Promise((r) => { go = r; });
    let turn = 1;
    const late = C.keepCover(a, hers, () => turn === 1);
    turn = 2; await C.keepCover(a, null, () => true); go(); await late; F.hold = null;
    ok('KC7 the picture goes to the file store first: taken, kept; refused, the one before off; picked again meanwhile, not written and removed',
      taken === B && sent?.type === 'image/jpeg' && sent?.size === 7 && !refusedNow && !('cover' in kept(a)) && F.removed.includes(B), { taken, sent, refusedNow, kept: kept(a), removed: F.removed });

    keep(a, { cover: A });
    F.urls[A] = 'blob:cover-a';
    globalThis.fetch = async (url) => (url === 'blob:cover-a' ? { ok: true, blob: async () => new Blob([jpeg], { type: 'image/jpeg' }) } : { ok: false });
    const got = await C.keptCover(a);
    const none = await C.keptCover(loose('No cover here.'));
    F.urls[A] = 'blob:gone';
    const gone = await C.keptCover(a);
    globalThis.fetch = async () => { throw new Error('offline'); };
    const off = await C.keptCover(a);
    ok('KC8 read back: the stored JPEG as it is; nothing kept or not to be had: none', !!got && got.pw === 1600 && got.ph === 2560 && J([...got.jpeg]) === J([...jpeg]) && none === null && gone === null && off === null, { got: got && { pw: got.pw, ph: got.ph, n: got.jpeg.length }, none, gone, off });
  } else {
    ok('KC7 the picture goes to the file store first', false, 'reorg/keptCover.ts is not here');
    ok('KC8 read back', false, 'reorg/keptCover.ts is not here');
  }

  keep(a, { cover: A });
  const to = S.createDrawer('Elsewhere');
  const copyMade = S.copyDoc(d.ids[0], to.id, 'Untitled', 'Copy'), copyLoose = S.copyDoc(a, to.id, 'Untitled', 'Copy');
  ok('KC9 a copy of the document or the Page takes the cover with it', !!copyMade && kept(copyMade).cover === B && !!copyLoose && kept(copyLoose).cover === A, { made: copyMade && kept(copyMade), loose: copyLoose && kept(copyLoose) });
} catch (e) { ok('the run ended', false, String((e && e.stack) || e).slice(0, 600)); }
done();

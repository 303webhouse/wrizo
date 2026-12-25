// FACES ON A BOARD'S CARDS (PRESETS-B; Fable, Dec 24, 1:51 am: "yes, faces on Board Cards, pictures and kept persons alike"). Machina, seeded through the seams:
//   F1  at 2560: her picture and a kept person 72 by 96, a House's mark 72 square, her words beside them; a Card whose Portrait holds nothing is drawn as it always was
//   F2  at 1366: 42 by 56, the mark 42 square
//   F3  a Card too narrow to give the words 140 px beside the face shows none
//   F4  opening the Board saves nothing
//   F5  long words beside a face are all shown (the Card grows), and the Card's text is her words alone
// Run (needs a box turn, or Actions):  node apps/desktop/scripts/harness/board-faces-dec24.mjs
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const here = path.dirname(fileURLToPath(import.meta.url)), DESKTOP = path.resolve(here, '..', '..'), require = createRequire(path.join(DESKTOP, 'package.json'));
const { build } = createRequire(require.resolve('vite'))('esbuild');
const res = await build({ stdin: { contents: "export { throwTwelve } from './studio/people/throw'; export { keptValue } from './store/keptPerson';", resolveDir: path.join(DESKTOP, 'src'), loader: 'ts' }, bundle: true, write: false, format: 'esm', platform: 'node', logLevel: 'silent' });
const lib = await import('data:text/javascript;base64,' + Buffer.from(res.outputFiles[0].text).toString('base64'));
const KEPT = lib.keptValue(lib.throwTwelve({ world: null, locks: {}, seed: 7 })[0]);

const checks = [];
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const J = (v) => JSON.stringify(v);
process.env.WS_PLACE = '1'; process.env.WS_REORG = '1';
const { withHarness } = await import('../runtime-verify.mjs');
const fs = await import('node:fs'); const FRAMES = process.env.WR_FRAMES;
const WANT = 5;
const T = '2026-04-01T00:00:00.000Z';

const FAKE_SERVER = `(() => {
  const orig = window.fetch.bind(window);
  const json = (o, status = 200) => new Response(JSON.stringify(o), { status, headers: { 'Content-Type': 'application/json' } });
  window.fetch = async (url, init) => {
    const u = String(url);
    if (u.includes('/auth/me')) return json({ id: 'test-user', email: 'writer@example.invalid', name: 'Test' });
    if (u.includes('/api/sync')) return json({ serverTime: new Date().toISOString(), pull: {} });
    if (u.includes('/api/file/')) throw new TypeError('Failed to fetch');   // the picture waits on the device and shows from the device's own copy
    if (/\\/api\\/(prefs|rail|page-defaults|proofing|theme-unlock)/.test(u)) return json({}, 404);
    return orig(url, init);
  };
})();`;
const DRAW = `window.__portrait = () => new Promise((res) => { const c = document.createElement('canvas'); c.width = 320; c.height = 400; const g = c.getContext('2d');
  g.fillStyle = '#c5cbd3'; g.fillRect(0, 0, 320, 400); g.fillStyle = '#3c434c'; g.beginPath(); g.arc(160, 140, 72, 0, 7); g.fill(); g.beginPath(); g.ellipse(160, 370, 130, 140, 0, 0, 7); g.fill(); c.toBlob(res, 'image/png'); });`;
const LONG = 'Hesper Oake\nKept the harbour before Maren and still checks the tide book every morning, counts the hulls twice, and will not say who holds the second key to the salt store.';

await withHarness(async (app) => {
  const q = (js) => app.evalJs(js);
  const shot = async (name) => { if (FRAMES) fs.writeFileSync(path.join(FRAMES, `${name}.png`), Buffer.from(await app.screenshot(), 'base64')); };
  const waitSoft = async (expr, label) => { try { await app.waitFor(expr, { label, timeout: 20000 }); return true; } catch { return false; } };
  await app.cdp('Page.addScriptToEvaluateOnNewDocument', { source: FAKE_SERVER });
  const card = (id, words, extra = {}) => ({ id, kind: 'text', x: 0.1, y: 0.1, w: 0.2, h: 0.1, z: 1, text: words, updatedAt: T, ...extra });
  const def = (id, name, fields = []) => ({ id: `kind-${id}`, kind: 'connection', x: 0, y: 0, w: 0, h: 0, z: 0, updatedAt: T, cardKindDef: { id, name, fields } });

  await app.emulateDpr(1, 2560, 1250);
  await app.goto('/');
  await q("localStorage.clear(); sessionStorage.clear(); indexedDB.deleteDatabase('wrizo-files'); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-theme','machina'); null");
  await app.reload();
  await app.waitFor("typeof window.wrizoFiles === 'object' && typeof window.wrizoCreateJournalPage === 'function'", { label: 'the seams', timeout: 30000 });
  await sleep(1200);
  await q(DRAW + 'null');
  const ref = await q("(async () => { const a = await wrizoFiles.addFile(await __portrait(), 'face.png'); return a.ref || a.why; })()");
  const to = (b) => ({ e: 'board-face', b });
  const boxes = [
    def('person', 'Person', [{ id: 'portrait', name: 'Portrait', type: 'link' }]), def('house', 'House', [{ id: 'crest', name: 'Crest', type: 'link' }]),
    card('pic', 'Maren Oake\nHarbourmaster.', { cardKind: 'person', x: 0.02, y: 0.02, fields: { portrait: to('ph') } }),
    card('kept', 'Brother Ilse\nKeeps the ledger.', { cardKind: 'person', x: 0.26, y: 0.02, fields: { portrait: KEPT } }),
    card('none', 'The Hull-Counter', { cardKind: 'person', x: 0.5, y: 0.02 }),
    card('house', 'Oake\nHarbour-keepers of Varn.', { cardKind: 'house', x: 0.74, y: 0.02, fields: { crest: to('ph') } }),
    card('long', LONG, { cardKind: 'person', x: 0.02, y: 0.35, fields: { portrait: to('ph') } }),
    card('thin', 'Pip', { cardKind: 'person', x: 0.3, y: 0.35, w: 0.07, fields: { portrait: to('ph') } }),
    card('ph', 'A likeness', { x: 0.5, y: 0.35, file: ref }),
  ];
  await q(`(() => { window.wrizoCreateJournalPage(${J({ id: 'board-face', pageType: 'board', text: 'People', boxes, createdAt: T, origin: 'loose', source: 'page' })}); window.wrizoFlushNow(); return null; })()`);
  await sleep(400);
  const saved = () => q("(() => { window.wrizoFlushNow(); return JSON.stringify(window.wrizoStoredBoxes('board-face')); })()");
  const before = await saved();
  const open = async () => {
    await q("location.hash = '#/'"); await sleep(300); await q("location.hash = '#/page/board-face'");
    await waitSoft("!!document.querySelector('[data-box-id=\"pic\"] .wz-bc-face img') && !!document.querySelector('[data-box-id=\"kept\"] .wz-bc-face svg')", 'the faces'); await sleep(1500);
  };
  const look = () => q(`(() => Object.fromEntries(['pic','kept','none','house','long','thin'].map((id) => { const b = document.querySelector('[data-box-id="' + id + '"]'); if (!b) return [id, null]; const t = b.querySelector('.board-text'), f = b.querySelector('.wz-bc-face'), w = b.querySelector('.board-face-words');
    const r = f?.getBoundingClientRect(), wr = w?.getBoundingClientRect();
    return [id, { face: f ? [Math.round(r.width), Math.round(r.height)] : null, beside: !!(f && wr && wr.left >= r.right - 1), words: w ? Math.round(wr.width) : null, plain: !t.classList.contains('board-face-card'), cut: t.scrollHeight - t.clientHeight, text: t.textContent }]; })))()`);
  const near = (a, b) => !!a && Math.abs(a[0] - b[0]) <= 2 && Math.abs(a[1] - b[1]) <= 2;

  await open();
  const big = await look();
  await shot('board-faces-2560');
  ok('F1: at 2560 her picture and a kept person are 72 by 96, a House\'s mark 72 square, the words beside; an empty Portrait leaves the Card as it was', near(big.pic?.face, [72, 96]) && near(big.kept?.face, [72, 96]) && near(big.house?.face, [72, 72]) && big.pic.beside && big.kept.beside && big.house.beside && big.none?.face === null && big.none.plain, J({ pic: big.pic?.face, kept: big.kept?.face, house: big.house?.face, none: big.none }));
  ok('F5: long words beside a face are all shown, and the Card\'s text is her words alone', big.long?.face && big.long.cut <= 2 && big.long.words >= 140 && big.long.text.replace(/\s+/g, ' ').includes('second key to the salt store') && big.kept.text.replace(/\s+/g, ' ').trim().startsWith('Brother Ilse'), J(big.long));
  const after = await saved();
  ok('F4: opening the Board saves nothing', after === before, J({ same: after === before }));

  await app.emulateDpr(1, 1366, 768); await sleep(600);
  await open();
  const small = await look();
  await shot('board-faces-1366');
  ok('F2: at 1366 the faces are 42 by 56 and the mark 42 square, on every Card wide enough', (small.pic?.face === null || near(small.pic?.face, [42, 56])) && near(small.long?.face, [42, 56]) && (small.house?.face === null || near(small.house?.face, [42, 42])) && [small.pic, small.kept, small.long].some((c) => c?.face) && [small.pic, small.kept, small.house, small.long].every((c) => !c?.face || c.words >= 138), J({ pic: small.pic?.face, kept: small.kept?.face, house: small.house?.face, long: small.long?.face }));
  ok('F3: a Card too narrow to give the words 140 px beside the face shows none', big.thin?.face === null && small.thin?.face === null && big.thin.plain, J({ big: big.thin, small: small.thin }));
});

const failed = checks.filter((c) => !c.pass);
for (const c of checks) console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}  [${String(c.detail).slice(0, 700)}]`);
const good = !failed.length && checks.length === WANT;
console.log(`\nBOARD-FACES VERIFY: ${good ? `PASS (${checks.length} checks)` : `FAIL - ${failed.length}/${checks.length} failed`}`);
process.exit(good ? 0 : 1);

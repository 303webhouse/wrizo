// WHAT WAITS FOR NICK'S WORD (INK; Fable, Dec 26, 10:44 pm; store/facesGate.ts). Each word is read from the source, and the screen is held to what it says, whichever way it stands: flip a word and run this again.
// (Fable, Dec 31: no Board shows the die to a writer any more. 'wrizo-die' = '1' is a builder's key that shows it, so that what is in the tray stays checked here; that no writer sees it is import-board-dec31's to say.)
//   W1  the hand of a cast (HAND_KEPT): off, the window has no row of hands; on, a row of the open hands, a press draws everybody so and the Project (or the Board outside one) keeps the word; nobody's parts change
//   W2  off, nothing is ever written of a hand; on, the face on the Card is drawn in it
//   W3  the Silhouettes' door (SILHOUETTES_DOOR): open, the tray's mark, the Card's row and Find hold it; shut, none does, and a Card with a Silhouette kept still offers it from its own picture
// Run: node scripts/harness/faces-words-that-wait-dec26.mjs (from apps/desktop, after the web build).
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
Object.assign(process.env, { WS_REORG: '1', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const gate = fs.readFileSync(path.join(ROOT, 'src', 'store', 'facesGate.ts'), 'utf8');
const word = (name) => { const m = new RegExp(`export const ${name}: boolean = (true|false);`).exec(gate); if (!m) throw new Error(`no word ${name}`); return m[1] === 'true'; };
// PARKED (INK, Dec 27; Nick, 2:26 am: the pen and ink stops, for good: no third door, no word for one), the old lines verbatim:
//> const HAND = word('HAND_KEPT'), SIL = word('SILHOUETTES_DOOR'), ANIME = word('ANIME_OPEN');
//> console.log(`      HAND_KEPT ${HAND}, SILHOUETTES_DOOR ${SIL}`);
//>   const open = ['novel', 'lino'];
const HAND = word('HAND_KEPT'), SIL = word('SILHOUETTES_DOOR');
const J = JSON.stringify, sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const checks = [], EXPECTED = 3;
const ok = (name, pass, got) => { checks.push(pass); console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass ? '' : `  -- ${J(got).slice(0, 900)}`}`); };
const T = '2026-04-01T00:00:00.000Z';
console.log(`      HAND_KEPT ${HAND}, SILHOUETTES_DOOR ${SIL}`);

await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  const until = (cond, label, timeout = 20000) => app.waitFor(cond, { label, timeout }).then(() => true, () => false);
  const press = async (sel, wait = 700) => {
    const at = await ev(`(() => { const e = document.querySelector(${J(sel)}); if (!e) return null; e.scrollIntoView({ block: 'nearest' }); const r = e.getBoundingClientRect(); return r.width ? { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) } : null; })()`);
    if (!at) return false;
    await app.mouseMove(at.x, at.y); await app.mouseDown(at.x, at.y); await sleep(40); await app.mouseUp(at.x, at.y); await sleep(wait);
    return true;
  };
  const card = (id, words, extra = {}) => ({ id, kind: 'text', x: 0.1, y: 0.1, w: 0.2, h: 0.1, z: 1, text: words, updatedAt: T, ...extra });
  const def = (id, name, fields = []) => ({ id: `kind-${id}`, kind: 'connection', x: 0, y: 0, w: 0, h: 0, z: 0, updatedAt: T, cardKindDef: { id, name, fields } });
  const SILHOUETTE = { e: '', sil: { v: 1, face: 'plain', hair: 'none', beard: 'none', hat: 'none', build: 'even', clothes: 'overcoat', item: 'none' } };
  const boxes = [def('person', 'Person', [{ id: 'portrait', name: 'Portrait', type: 'link' }]), card('ilse', 'Brother Ilse', { cardKind: 'person' }), card('tam', 'Tam', { cardKind: 'person', x: 0.5, fields: { portrait: SILHOUETTE } })];
  await app.emulateDpr(1, 1366, 768);
  await app.goto('/');
  await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-die','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); null");
  await app.reload();
  await until("typeof window.wrizoCreateJournalPage === 'function'", 'the seams', 40000);
  await until("!document.querySelector('.wz-splash')", 'splash gone');
  await ev("window.wrizoTheme.set('machina'); null"); await sleep(400);
  const project = await ev("(() => { const p = window.wrizoCreateProject('Bees'); return typeof p === 'string' ? p : p.id; })()");
  await ev(`window.wrizoCreateJournalPage(${J({ id: 'board-cast', pageType: 'board', text: 'People', boxes, createdAt: T, origin: 'project', source: 'page' })}); window.wrizoPatchEntry('board-cast', ${J({ projectId: project })}); window.wrizoFlushNow(); null`);
  await ev(`window.wrizoCreateJournalPage(${J({ id: 'board-loose', pageType: 'board', text: 'Others', boxes, createdAt: T, origin: 'loose', source: 'page' })}); window.wrizoFlushNow(); null`);
  await ev(`window.wrizoCreateJournalPage(${J({ id: 'page-prose', text: 'Ada came in.', source: 'page', origin: 'loose', createdAt: T })}); localStorage.setItem('wrizo-mode-page-page-prose', 'drafting'); window.wrizoFlushNow(); null`);
  await sleep(500);
  const kept = () => ev(`(() => { window.wrizoFlushNow(); const all = JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]'), ps = JSON.parse(localStorage.getItem('writer-studio-projects') || '[]'); const meta = (id) => (all.find((x) => x.id === id)?.boxes ?? []).find((b) => b.kind === 'board-meta' && !b.deletedAt)?.castHand ?? null; const b = (id) => (all.find((x) => x.id === id)?.boxes ?? []).find((x) => x.id === 'ilse')?.fields?.portrait ?? null; return { project: ps.find((p) => p.id === ${J(project)})?.docSettings?.castHand ?? null, board: meta('board-cast'), loose: meta('board-loose'), face: b('board-cast') }; })()`);
  const board = async (id) => { await ev("location.hash = '#/'; null"); await sleep(300); await ev(`location.hash = '#/page/${id}'; null`); await until("!!document.querySelector('[data-box-id=\"ilse\"]')", 'the Board'); await sleep(900); };
  const openCard = async (who) => {
    const at = await ev(`(() => { const r = document.querySelector('[data-box-id="${who}"]').getBoundingClientRect(); return { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + 14) }; })()`);
    await app.doubleClick(at.x, at.y);
    await until("!!document.querySelector('.board-popup-backdrop [role=\"dialog\"]')", 'the Card'); await sleep(900);
  };
  const windowUp = () => until("!!document.querySelector('[data-faces-window] [data-faces-person]')", 'the window', 20000);
  const big = () => ev("(() => { const c = document.querySelector('[data-faces-big] canvas'); if (!c) return null; const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let h = 0; for (let i = 0; i < d.length; i += 97) h = (h * 31 + d[i]) >>> 0; return h; })()");

  const run = async (id, home) => {
    await board(id); await openCard('ilse');
    await press('.board-popup-backdrop [data-faces-row]', 900); await windowUp(); await sleep(900);
    await press('[data-faces-person="1"]', 900);
    const row = await ev("[...document.querySelectorAll('[data-faces-hand]')].map((x) => x.getAttribute('data-faces-hand'))");
    const was = await big();
    if (HAND) { await press('[data-faces-hand="lino"]', 900); }
    const now = await big();
    await press('[data-faces-keep="here"]', 900); await sleep(2600);
    const after = await kept();
    const onCard = HAND ? await ev("(() => { const i = document.querySelector('.board-popup-backdrop svg.wz-kept[data-face] image'); return i ? i.getAttribute('href') : null; })()") : null;
    await press('.board-popup-done', 900);
    return { id, home, row, was, now, after, onCard };
  };
  const inProject = await run('board-cast', 'project');
  const open = ['novel', 'lino'];
  if (!HAND) ok('W1: the word off: no row of hands, nothing drawn another way', inProject.row.length === 0, inProject);
  else {
    const loose = await run('board-loose', 'loose');
    ok('W1: a row of the open hands; a press draws everybody so; the Project keeps the word, a Board outside one keeps its own; nobody\'s parts change', J(inProject.row) === J(open) && inProject.was !== inProject.now && inProject.after.project === 'lino' && inProject.after.board === null && loose.after.loose === 'lino' && !('hand' in (inProject.after.face?.face ?? {})), { inProject, loose });
  }
  const written = await kept();
  if (!HAND) ok('W2: off, nothing is ever written of a hand', written.project === null && written.board === null && written.loose === null && !!written.face, written);
  else {
    await board('board-cast'); await openCard('ilse');
    const href = await until("!!document.querySelector('.board-popup-backdrop svg.wz-kept[data-face] image')", 'the face on the Card', 15000);
    ok('W2: the face on the Card is drawn, in the Project\'s hand', href && written.project === 'lino', { href, written });
    await press('.board-popup-done', 900);
  }

  await board('board-cast'); await openCard('ilse');
  const onRow = await ev("!!document.querySelector('.board-popup-backdrop [data-silhouettes-row]')");
  await press('.board-popup-done', 900);
  await press('[data-dice-mark]', 900);
  const mark = await ev("!!document.querySelector('[data-dice-tool=\"people\"]')");
  await press('[data-dice-mark]', 700);
  await ev("location.hash = '#/page/page-prose'; null"); await until("!!document.querySelector('.forward-only-editor')", 'a Page of prose', 30000); await sleep(1200);   // (the Silhouettes' row is offered on a Page with Names)
  await app.keyCombo('k'); await until("!!document.querySelector('[data-find-q]')", 'Find', 8000);
  await app.cdp('Input.insertText', { text: 'silhouettes' }); await sleep(600);
  const found = await ev("[...document.querySelectorAll('[data-find-row]')].map((r) => r.getAttribute('data-find-row'))");
  await app.key('Escape'); await sleep(400);
  await board('board-cast'); await openCard('tam');
  await press('.board-popup-backdrop .wz-cf-face-open', 700);
  const fromPicture = await ev("!!document.querySelector('[data-face-silhouettes]')");
  await press('.board-popup-done', 900);
  ok('W3: the Silhouettes\' door as its word says: the tray\'s mark, the Card\'s row, Find; shut, the kept one still opens from its picture', SIL ? onRow && mark && found.includes('silhouettes') && !fromPicture : !onRow && !mark && !found.includes('silhouettes') && found.includes('faces') && fromPicture, { SIL, onRow, mark, found: found.slice(0, 4), fromPicture });
}, process.env.WR_DIST ? { dist: path.resolve(process.env.WR_DIST) } : undefined);
const fails = checks.filter((c) => !c).length + (checks.length === EXPECTED ? 0 : 1);
console.log(fails ? `\nFACES-WORDS-THAT-WAIT VERIFY: FAIL - ${fails}/${EXPECTED} failed` : `\nFACES-WORDS-THAT-WAIT VERIFY: PASS (${checks.length} checks)`);
process.exit(fails ? 1 : 0);

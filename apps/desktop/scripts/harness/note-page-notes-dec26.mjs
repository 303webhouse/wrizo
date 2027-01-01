// THE COMPUTER'S NOTES SHOW A DRAWN NOTE (MOBILE-B; Fable, Dec 26, 9:52 pm: "on the computer it stands among the Notes with its drawing small"; 11:36 pm: it waits until it does). A note with ink or a
// picture is a Page of type 'note'; in Notes it stands among her Cards, newest first, with its words, its picture and its drawing small; a press opens its Page; it can be thrown away from there and
// brought back. Her Cards are as they were. On the computer, seeded through the app's own seams.
// Run:  node apps/desktop/scripts/harness/note-page-notes-dec26.mjs   (on a runner; a box turn on this machine)
import { withHarness } from '../runtime-verify.mjs';

Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const J = JSON.stringify;
const checks = [];
const ok = (name, pass, detail = '') => { checks.push({ name, pass: !!pass }); console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || !detail ? '' : `  [${J(detail).slice(0, 700)}]`}`); };
const WANT = 4;
const STROKES = [{ points: [...Array(20).keys()].map((i) => ({ x: 0.1 + i * 0.03, y: 0.2 + (i % 2) * 0.04 })), tip: 'pen', nib: 'broad', ink: 'walnut' }];
const card = (id, text, madeAt, y) => ({ id, kind: 'text', x: 0.05, y, w: 0.3, h: 0.1, z: 1, text, madeAt, updatedAt: madeAt });

await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  const soft = async (expr, timeout = 20000) => { try { await app.waitFor(expr, { label: expr.slice(0, 60), timeout }); return true; } catch { return false; } };
  const up = async () => { await app.waitFor("typeof window.wrizoCreateJournalPage === 'function'", { label: 'the seams', timeout: 30000 }); await soft("!document.querySelector('.wz-splash')"); };
  const fresh = async () => { await ev('window.__was = 1; null'); await app.reload(); await soft('!window.__was'); await up(); };
  await app.emulateDpr(1, 1366, 768);
  await ev("location.hash = '#/'; null"); await sleep(400);
  await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-first-run-done','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); null");
  await fresh();
  await ev(`(() => { const W = window;
    W.wrizoCreateJournalPage({ id: 'np-notes', pageType: 'board', text: 'Notes', origin: 'system', source: 'page', createdAt: '2026-12-01T00:00:00.000Z', boxes: ${J([{ id: 'np-meta', kind: 'board-meta', x: 0, y: 0, w: 0, h: 0, z: 0, systemKind: 'notes' }, card('np-old', 'An old line about the tide.', '2026-12-02T10:00:00.000Z', 0.05), card('np-new', 'The newest card, about the bell.', '2026-12-09T10:00:00.000Z', 0.3)])} });
    W.wrizoCreateJournalPage({ id: 'np-ink', pageType: 'note', text: 'The causeway, as Hesper draws it.', strokes: ${J(STROKES)}, origin: 'loose', source: 'page', createdAt: '2026-12-05T10:00:00.000Z' });
    W.wrizoCreateJournalPage({ id: 'np-pic', pageType: 'note', text: 'The print of the harbour.\\n\\n![](file:ab12cd34ef){w=640 h=480}', origin: 'loose', source: 'page', createdAt: '2026-12-07T10:00:00.000Z' });
    W.wrizoFlushNow(); return null; })()`);
  await ev("history.replaceState(null, '', '/#/page/np-notes'); null"); await fresh();
  await soft("!!document.querySelector('[data-notes-home]')");
  await ev("(() => { const b = document.querySelector('[data-notes-reach=\"all\"]'); if (b && b.getAttribute('aria-pressed') !== 'true') b.click(); return true; })()");
  await soft("document.querySelectorAll('[data-note-card]').length >= 2"); await sleep(1200);
  const read = () => ev(`(() => { const all = [...document.querySelectorAll('[data-notes-home] .wz-noteshome-note')].map((e) => ({ page: e.dataset.notePage || null, card: e.dataset.noteCard || null, words: e.textContent.replace(/\\s+/g, ' ').trim().slice(0, 60), picture: !!e.querySelector('[data-note-picture]'), ink: (() => { const c = e.querySelector('canvas[data-note-drawing]'); if (!c || !c.width) return null; const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let n = 0; for (let i = 3; i < d.length; i += 4) if (d[i] > 40) n += 1; return { n, w: Math.round(c.getBoundingClientRect().width) }; })() })); return { all, count: document.querySelector('[data-notes-count]')?.textContent || '' }; })()`);
  const got = await read();
  const order = got.all.map((x) => x.page || x.card);
  const ink = got.all.find((x) => x.page === 'np-ink'), pic = got.all.find((x) => x.page === 'np-pic');
  // SUCCESSOR (FIX, Jan 1: L137 puts + New Note first among the sheets, with no note of its own). The old line:
  //> ok('D1 the drawn note and the pictured one stand among her Cards, newest first, with their words, the picture and the drawing small', J(order) === J(['np-new', 'np-pic', 'np-ink', 'np-old']) && /causeway/.test(ink?.words || '') && ink?.ink?.n > 20 && ink.ink.w <= 160 && pic?.picture && /print of the harbour/.test(pic.words) && !/file:/.test(pic.words), { order, ink, pic });
  ok('D1 the drawn note and the pictured one stand among her Notes, newest first, with their words, the picture and the drawing small', J(order.filter(Boolean)) === J(['np-new', 'np-pic', 'np-ink', 'np-old']) && /causeway/.test(ink?.words || '') && ink?.ink?.n > 20 && ink.ink.w <= 160 && pic?.picture && /print of the harbour/.test(pic.words) && !/file:/.test(pic.words), { order, ink, pic });
  ok('D2 they are counted among her notes, and her Cards are as they were', /\b4\b/.test(got.count) && got.all.filter((x) => x.card).length === 2, { count: got.count });
  const box = await ev("(() => { const e = document.querySelector('[data-note-page=\"np-ink\"]'); if (!e) return null; const r = e.getBoundingClientRect(); return { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + 12) }; })()");
  let opened = false, gone = null, back = null;
  if (box) {
    await app.mouseMove(box.x, box.y); await app.mouseDown(box.x, box.y); await app.mouseUp(box.x, box.y); await sleep(900);
    opened = (await ev('location.hash')).includes('np-ink') && await soft("!!document.querySelector('.forward-only-editor')");
    await ev("history.replaceState(null, '', '/#/page/np-notes'); null"); await fresh(); await soft("!!document.querySelector('[data-note-page=\"np-pic\"]')"); await sleep(900);
    // thrown away from Notes, and brought back
    await ev("(() => { const e = document.querySelector('[data-note-page=\"np-pic\"]'); e?.focus(); e?.dispatchEvent(new KeyboardEvent('keydown', { key: 'Delete', bubbles: true })); return null; })()"); await sleep(700);
    await ev("(() => { const b = document.querySelector('.wz-delete-go'); if (b) b.click(); return !!b; })()"); await sleep(900);
    gone = await ev("(() => { window.wrizoFlushNow(); const e = JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]').find((x) => x.id === 'np-pic'); return { binned: !!e?.deletedAt, shown: !!document.querySelector('[data-note-page=\"np-pic\"]') }; })()");
    await ev("(() => { const b = document.querySelector('[data-view-undo]'); b?.click(); return null; })()"); await sleep(900);
    back = await ev("(() => { window.wrizoFlushNow(); const e = JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]').find((x) => x.id === 'np-pic'); return { binned: !!e?.deletedAt, shown: !!document.querySelector('[data-note-page=\"np-pic\"]') }; })()");
  }
  ok('D3 a press opens its Page', opened, { box, opened });
  ok('D4 thrown away from Notes it goes to the Trash, and Undo brings it back', gone?.binned && !gone.shown && back && !back.binned && back.shown, { gone, back });
});

const failed = checks.filter((c) => !c.pass).length + (checks.length === WANT ? 0 : 1);
console.log(`\nNOTE-PAGE-NOTES VERIFY: ${failed ? `FAIL - ${failed}/${checks.length} failed` : `PASS (${checks.length} checks)`}`);
process.exit(failed ? 1 : 0);

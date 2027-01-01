// A NOTE IS A NOTE AT THE COMPUTER TOO (MOBILE-B; Fable, Dec 26, 11:46 pm): a note Page stands in Notes only, not among her Pages or on the Shelf; Find or Do finds it by its words, as a note; in its own
// menu "Make It a Page" takes the type away, and then it stands among her Pages; Undo gives it back. Nothing new is saved. Seeded through the app's own seams.
// Run:  node apps/desktop/scripts/harness/note-page-lists-dec26.mjs   (on a runner; a box turn on this machine)
import { withHarness } from '../runtime-verify.mjs';

Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const J = JSON.stringify;
const checks = [];
const ok = (name, pass, detail = '') => { checks.push({ name, pass: !!pass }); console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || !detail ? '' : `  [${J(detail).slice(0, 700)}]`}`); };
const WANT = 4;

await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  const soft = async (expr, timeout = 20000) => { try { await app.waitFor(expr, { label: expr.slice(0, 60), timeout }); return true; } catch { return false; } };
  const up = async () => { await app.waitFor("typeof window.wrizoCreateJournalPage === 'function'", { label: 'the seams', timeout: 30000 }); await soft("!document.querySelector('.wz-splash')"); };
  const fresh = async () => { await ev('window.__was = 1; null'); await app.reload(); await soft('!window.__was'); await up(); };
  const click = async (sel) => { const at = await ev(`(() => { const e = document.querySelector(${J(sel)}); if (!e) return null; const r = e.getBoundingClientRect(); return { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) }; })()`); if (!at) return false; await app.mouseMove(at.x, at.y); await app.mouseDown(at.x, at.y); await app.mouseUp(at.x, at.y); await sleep(700); return true; };
  const goNotes = async () => { await ev("history.replaceState(null, '', '/#/page/np-notes'); null"); await fresh(); await soft("!!document.querySelector('[data-notes-home]')"); await ev("(() => { const b = document.querySelector('[data-notes-reach=\"all\"]'); if (b && b.getAttribute('aria-pressed') !== 'true') b.click(); return true; })()"); await sleep(900); };
  const pages = async () => { await ev("history.replaceState(null, '', '/#/page/np-loose'); null"); await fresh(); await soft("!!document.querySelector('.forward-only-editor')"); await click('[data-reorg-rail] [data-category="reorg-docs"]'); await soft("!!document.querySelector('[data-onelist]')", 10000); await sleep(500); await ev("(() => { const b = document.querySelector('[data-onelist] [data-fold=\"none\"] button.wz-one-open'); if (b && b.getAttribute('aria-expanded') !== 'true') b.click(); return null; })()"); await soft("document.querySelectorAll('[data-onelist] li.wz-one-row').length > 0", 10000); await sleep(600);  return ev("[...document.querySelectorAll('[data-onelist] li.wz-one-row .wz-one-name')].map((e) => e.textContent.trim())"); };
  await app.emulateDpr(1, 1366, 768);
  await ev("location.hash = '#/'; null"); await sleep(400);
  await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-first-run-done','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); null");
  await fresh();
  await ev(`(() => { const W = window;
    W.wrizoCreateJournalPage({ id: 'np-notes', pageType: 'board', text: 'Notes', origin: 'system', source: 'page', createdAt: '2026-12-01T00:00:00.000Z', boxes: ${J([{ id: 'np-meta', kind: 'board-meta', x: 0, y: 0, w: 0, h: 0, z: 0, systemKind: 'notes' }])} });
    W.wrizoCreateJournalPage({ id: 'np-loose', text: 'The lamp room.', origin: 'loose', source: 'page', createdAt: '2026-12-03T10:00:00.000Z' });
    W.wrizoCreateJournalPage({ id: 'np-ink', pageType: 'note', text: 'Causeway stones, counted at low water.', strokes: ${J([{ points: [{ x: 0.1, y: 0.1 }, { x: 0.3, y: 0.15 }], tip: 'pen', nib: 'broad', ink: 'walnut' }])}, origin: 'loose', source: 'page', createdAt: '2026-12-05T10:00:00.000Z' });
    W.wrizoCreateJournalPage({ id: 'np-pic', pageType: 'note', text: '![](file:ab12cd34ef){w=640 h=480}\\n\\nTide table, copied.', origin: 'loose', source: 'page', createdAt: '2026-12-04T10:00:00.000Z' });
    W.wrizoFlushNow(); return null; })()`);

  const listed = await pages();
  await app.cdp('Input.dispatchKeyEvent', { type: 'keyDown', key: 'k', code: 'KeyK', modifiers: 2, windowsVirtualKeyCode: 75 });
  await app.cdp('Input.dispatchKeyEvent', { type: 'keyUp', key: 'k', code: 'KeyK', modifiers: 2, windowsVirtualKeyCode: 75 });
  await sleep(900);
  await app.typeKeys('Causeway');
  await sleep(1200);
  const found = await ev("[...document.querySelectorAll('[data-find-row]')].map((e) => ({ key: e.dataset.findRow, says: e.textContent.replace(/\\s+/g, ' ').trim().slice(0, 90) }))");
  ok('E1 a note is not among her Pages: the Pages list names her loose Page and not the note', listed.some((n) => /lamp room/i.test(n)) && !listed.some((n) => /Causeway/i.test(n)), { listed });
  ok('E2 Find or Do finds it by its words, as a note', found.some((r) => /Causeway/.test(r.says) && /Note/.test(r.says)), { found });

  await goNotes();
  const at = await ev("(() => { const e = document.querySelector('[data-note-page=\"np-pic\"]'); if (!e) return null; const r = e.getBoundingClientRect(); return { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + 14) }; })()");
  let item = null, after = null, said = '', nowListed = [], undone = null;
  if (at) {
    await app.cdp('Input.dispatchMouseEvent', { type: 'mousePressed', x: at.x, y: at.y, button: 'right', clickCount: 1 });
    await app.cdp('Input.dispatchMouseEvent', { type: 'mouseReleased', x: at.x, y: at.y, button: 'right', clickCount: 1 });
    await sleep(700);
    // SUCCESSOR (Fable, Jan 1, 2027: no "a" in the app's menus; Nick, 12:05 am). The old line, verbatim:
    //> item = await ev("(() => { const b = [...document.querySelectorAll('[role=\"menuitem\"], .context-menu button, .wz-context-menu button')].find((e) => e.textContent.trim() === 'Make It a Page'); if (!b) return null; b.click(); return true; })()");
    item = await ev("(() => { const b = [...document.querySelectorAll('[role=\"menuitem\"], .context-menu button, .wz-context-menu button')].find((e) => e.textContent.trim() === 'Make Into Page'); if (!b) return null; b.click(); return true; })()");
    await sleep(900);
    after = await ev("(() => { window.wrizoFlushNow(); const e = JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]').find((x) => x.id === 'np-pic'); return { type: e?.pageType ?? null, strokes: e?.strokes?.length ?? 0, text: e?.text, inNotes: !!document.querySelector('[data-note-page=\"np-pic\"]') }; })()");
    said = await ev("document.querySelector('[data-view-said]')?.textContent ?? ''");
    await ev("(() => { document.querySelector('[data-view-undo]')?.click(); return null; })()"); await sleep(900);
    undone = await ev("(() => { window.wrizoFlushNow(); const e = JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]').find((x) => x.id === 'np-pic'); return { type: e?.pageType ?? null, inNotes: !!document.querySelector('[data-note-page=\"np-pic\"]') }; })()");
    // once more, and it stands among her Pages
    await app.cdp('Input.dispatchMouseEvent', { type: 'mousePressed', x: at.x, y: at.y, button: 'right', clickCount: 1 });
    await app.cdp('Input.dispatchMouseEvent', { type: 'mouseReleased', x: at.x, y: at.y, button: 'right', clickCount: 1 });
    await sleep(700);
    // SUCCESSOR (Fable, Jan 1, 2027: no "a" in the app's menus; Nick, 12:05 am). The old line, verbatim:
    //> await ev("(() => { [...document.querySelectorAll('[role=\"menuitem\"], .context-menu button, .wz-context-menu button')].find((e) => e.textContent.trim() === 'Make It a Page')?.click(); return null; })()");
    await ev("(() => { [...document.querySelectorAll('[role=\"menuitem\"], .context-menu button, .wz-context-menu button')].find((e) => e.textContent.trim() === 'Make Into Page')?.click(); return null; })()");
    await sleep(900);
    nowListed = await pages();
  }
  // PARKED - SUPERSEDED (MOBILE-B, Dec 27; Fable, Dec 26, 11:54 pm: "Make It a Page" is not offered on a note with a drawing, where her words would wrap again). E3 stood on the drawn note np-ink:
  //> ok('E3 "Make It a Page" takes the type away: it leaves Notes and stands among her Pages with its words and its drawing; Undo gives it back', item && after && after.type === null && after.strokes === 1 && /Causeway/.test(after.text || '') && !after.inNotes && /is a Page now/.test(said) && undone?.type === 'note' && undone.inNotes && nowListed.some((n) => /Causeway/.test(n)), { item, after, said, undone, nowListed });
  ok('E3 "Make It a Page" takes the type away: it leaves Notes and stands among her Pages with its words and its picture; Undo gives it back', item && after && after.type === null && /Tide table/.test(after.text || '') && !after.inNotes && /is a Page now/.test(said) && undone?.type === 'note' && undone.inNotes && nowListed.some((n) => /Tide table/.test(n)), { item, after, said, undone, nowListed });
  await goNotes();
  const inked = await ev("(() => { const e = document.querySelector('[data-note-page=\"np-ink\"]'); if (!e) return null; const r = e.getBoundingClientRect(); return { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + 14) }; })()");
  let offered = null;
  if (inked) {
    await app.cdp('Input.dispatchMouseEvent', { type: 'mousePressed', x: inked.x, y: inked.y, button: 'right', clickCount: 1 });
    await app.cdp('Input.dispatchMouseEvent', { type: 'mouseReleased', x: inked.x, y: inked.y, button: 'right', clickCount: 1 });
    await sleep(700);
    offered = await ev("[...document.querySelectorAll('[role=\"menuitem\"], .context-menu button, .wz-context-menu button')].map((e) => e.textContent.trim())");
  }
  // SUCCESSOR (Fable, Jan 1, 2027: no "a" in the app's menus; Nick, 12:05 am). The old line, verbatim:
  //> ok('E4 a note with a drawing is not offered "Make It a Page"', Array.isArray(offered) && offered.length > 0 && !offered.includes('Make It a Page'), { offered });
  ok('E4 a note with a drawing is not offered "Make It a Page"', Array.isArray(offered) && offered.length > 0 && !offered.includes('Make Into Page'), { offered });
});

const failed = checks.filter((c) => !c.pass).length + (checks.length === WANT ? 0 : 1);
console.log(`\nNOTE-PAGE-LISTS VERIFY: ${failed ? `FAIL - ${failed}/${checks.length} failed` : `PASS (${checks.length} checks)`}`);
process.exit(failed ? 1 : 0);

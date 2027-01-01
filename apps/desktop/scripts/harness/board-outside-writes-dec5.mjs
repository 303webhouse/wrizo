// WHAT IS WRITTEN TO THE OPEN BOARD FROM OUTSIDE ITS OWN EDITOR MUST SHOW AND STAY (Fable, Dec 5, 1:51 am: the sweep after the placed Page and the copied Card).
// Two more such writers, read live in the redesign with a real pointer:
//   U  from the rail's Unfiled, she files a Page onto the Board she is on:  U1 it shows at once;  U2 it is still stored after she adds a Card
//   S  a card arrives for the open Board from elsewhere (the account's pull: a phone note):  S1 it shows;  S2 it is still stored after she adds a Card
//      S3 taking it owes no save: the Board stays as the account sent it until she changes something
//   C  a change made elsewhere to a Card it already holds (mend 1, Fable, Dec 5, 4:21 am):  C1 it shows;  C2 it is still stored after she adds a Card
//   D  where both changed that Card, hers stands: she drags it and the change from elsewhere arrives before her save
//   E  a Page saved beside the open Board reads none of its Cards (Fable, 4:57 am); a change to the Board itself still does (the count counts)
// Run (from apps/desktop): node scripts/harness/board-outside-writes-dec5.mjs
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');
// SUPERSEDED (FIX, Dec 25: the menu review's piece E, one list - Nick's yes; the brief: "The ⋯ on every row"): a row's icons (pin, File, Trash) are lines of its ⋯ and right-click in the list. Each old
// line is kept verbatim (//>) with its successor.
import { rowMenu, pick } from './one-list/doors.mjs';

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const J = (v) => JSON.stringify(v);
let fails = 0, count = 0;
const ok = (name, pass, got) => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'} ${name}${pass ? '' : ` :: ${J(got)}`}`); };

for (const part of ['U', 'S', 'C', 'D', 'E']) {
  try { await withHarness(async (app) => {
    const ev = (js) => app.evalJs(js);
    const press = async (find) => {
      // SUCCESSOR (CHAT 1, Dec 23; L110's one pointer rule): a row's doors wake under a pointer, so it goes to the row before the reach is read
      const row = await ev(`(() => { const b = (${find}); const r0 = b && b.closest('.wz-reorg-list-row, li'); if (!r0) return null; r0.scrollIntoView({ block: 'nearest' }); const r = r0.getBoundingClientRect(); return { x: r.left + 20, y: r.top + r.height / 2 }; })()`);
      if (row) { await app.mouseMove(row.x, row.y); await sleep(300); }
      const p = await ev(`(() => { const b = (${find}); if (!b) return null; b.scrollIntoView({ block: 'nearest' }); const r = b.getBoundingClientRect(); const x = r.left + r.width / 2, y = r.top + r.height / 2; const h = document.elementFromPoint(x, y); return h && (h === b || b.contains(h)) ? { x, y } : null; })()`);
      if (!p) return false;
      await app.mouseMove(p.x, p.y); await app.mouseDown(p.x, p.y); await app.mouseUp(p.x, p.y); await sleep(1200);
      return true;
    };
    const first = (sel, re) => `[...document.querySelectorAll('${sel}')].find((e) => e.getClientRects().length && ${re}.test(e.textContent.trim()))`;
    const stored = () => ev("(() => { const e = JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]').find((x) => x.id === 'ow-b'); return (e?.boxes || []).filter((b) => !b.deletedAt).map((b) => ({ id: b.id, kind: b.kind, text: (b.text || '').slice(0, 30) })); })()");
    const onBoard = (id) => ev(`!!document.querySelector('.board-canvas .board-box[data-box-id=${J(id || 'none')}]')`);
    const addCard = async () => {
      // SUPERSEDED (Dec 25, piece H: a Board's side handles are gone; its tools are the squares on its edges, its other views and its filter stand under More), verbatim:
      //> const open = (await ev("document.querySelector('.wz-sliver')?.getAttribute('data-open') === 'true'")) || await press("document.querySelector('.wz-sliver-grip')");
      //> const added = open && await press(first('.wz-sliver-panel .wz-sliver-item-btn', '/^Add Card$/i'));
      const open = true;
      const added = await press("document.querySelector('[data-board-edge=\"card\"]')");
      await press("document.querySelector('.board-popup-done')");
      await sleep(3200);   // past the Board's own 2 s save
      return !!added;
    };
    const arrive = async () => {
      // SUPERSEDED (Dec 25, piece H: a Board's side handles are gone; its tools are the squares on its edges, its other views and its filter stand under More), verbatim:
      //> await app.waitFor("!!document.querySelector('.board-canvas') && !!document.querySelector('.wz-sliver-grip') && !document.querySelector('.wz-splash')", { label: 'the Board', timeout: 20000 }).catch(() => {});
      await app.waitFor("!!document.querySelector('.board-canvas') && !!document.querySelector('[data-board-strip]') && !document.querySelector('.wz-splash')", { label: 'the Board', timeout: 20000 }).catch(() => {});
      await sleep(1500);
    };
    const board = { id: 'ow-b', text: 'Open board', pageType: 'board', boxes: [{ id: 'ow-have', kind: 'text', text: 'Alpha', x: 0.5, y: 0.02, w: 0.2, h: 0.08, z: 0 }], createdAt: '2026-04-01T00:00:00.000Z', updatedAt: '2026-04-01T00:00:00.000Z', origin: 'loose', source: 'page', projectId: null };

    await app.emulateDpr(1, 1366, 768);
    await app.goto('/');
    await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-theme','machina'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-version','5'); null");
    await app.reload();
    await app.waitFor("typeof window.wrizoCreateJournalPage === 'function' && typeof window.wrizoApplyRemoteBoard === 'function'", { label: 'the seams', timeout: 20000 });

    if (part === 'U') {
      await ev(`(() => { const d = window.wrizoCreateDrawer('Case'); const p = window.wrizoCreateProject('Plots'); window.wrizoSetProjectDrawer(p.id, d.id);
        window.wrizoCreateJournalPage(Object.assign(${J(board)}, { projectId: p.id }));
        window.wrizoCreateJournalPage({ id: 'ow-p', text: 'The flood scene', createdAt: '2026-04-02T00:00:00.000Z', origin: 'loose', source: 'page' }); return null; })()`);
      await ev("location.hash = '#/page/ow-b'");
      await arrive();
      const worn = await ev("document.documentElement.getAttribute('data-theme')");
      const rail = await press("document.querySelector('.desk-frame-strip [data-category=\"reorg-unfiled\"]')");
      //> const file = rail && await press("document.querySelector('[data-unfiled-file=\"ow-p\"]')");
      // SUPERSEDED (Fable, Dec 26: the old Add to sheet is gone from the list; a Page goes onto a Board from there by Pin to a Board…), verbatim:
      //> const file = rail && !!(await rowMenu(app, 'ow-p')) && await pick(app, '/^Add to a Project…$/');
      // SUCCESSOR (Fable, Jan 1, 2027: no "a" in the app's menus; Nick, 12:05 am). The old line, verbatim:
      //> const file = rail && !!(await rowMenu(app, 'ow-p')) && await pick(app, '/^Pin to a Board…$/');
      const file = rail && !!(await rowMenu(app, 'ow-p')) && await pick(app, '/^Pin to Board…$/');
      //> const drawer = file && await press(first('.board-sheet .dz-row', '/Case/'));
      //> const project = drawer && await press(first('.board-sheet .dz-row', '/Plots/'));
      //> const onto = project && await press(first('.board-sheet .dz-row', '/Open board/'));
      const onto = file && await press(first('[data-page-act-pick]', '/^Open board/'));
      await sleep(900);
      const s1 = await stored();
      const added1 = s1.find((b) => b.id !== 'ow-have');
      ok('U1 a Page filed onto the open Board from Unfiled shows at once', worn === 'machina' && !!onto && !!added1 && await onBoard(added1.id), { worn, rail, file, onto, s1 });
      await press("document.querySelector('.desk-frame-strip [data-category=\"reorg-unfiled\"]')");
      const added = await addCard();
      const s2 = await stored();
      ok('U2 after she adds a Card, what was filed is still stored beside it', added && !!added1 && s2.some((b) => b.id === added1.id) && s2.length === 3, { added, s2 });
    } else if (part === 'E') {
      await ev(`window.wrizoApplyRemoteBoard(${J(board)}); null`);
      await ev("window.wrizoCreateJournalPage({ id: 'ow-side', text: 'Beside', createdAt: '2026-04-02T00:00:00.000Z', origin: 'loose', source: 'page' }); window.wrizoFlushNow(); null");
      await ev("location.hash = '#/page/ow-b'");
      await arrive();
      // counts each time the open Board writes its held Card out as text to compare it (a call with a replacer, as useBoardTakes makes)
      await ev("(() => { const real = JSON.stringify; window.__owReads = 0; JSON.stringify = function (v, r) { if (typeof r === 'function' && v && v.id === 'ow-have') window.__owReads += 1; return real.apply(this, arguments); }; return null; })()");
      await ev("window.wrizoPatchEntry('ow-side', { text: 'Typed beside the Board' }); window.wrizoFlushNow(); null");
      await sleep(900);
      const side = await ev('window.__owReads');
      await ev(`(() => { const e = JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]').find((x) => x.id === 'ow-b'); const at = new Date(Date.now() + 60000).toISOString();
        window.wrizoApplyRemoteBoard(Object.assign({}, e, { updatedAt: at, boxes: e.boxes.map((b) => Object.assign({}, b, { text: 'Changed on the phone', updatedAt: at })) })); return null; })()`);
      await sleep(900);
      const own = await ev('window.__owReads');
      ok('E a Page saved beside the open Board reads none of its Cards; a change to the Board does', side === 0 && own > side, { side, own });
    } else if (part === 'C' || part === 'D') {
      await ev(`window.wrizoApplyRemoteBoard(${J(board)}); null`);
      await ev("location.hash = '#/page/ow-b'");
      await arrive();
      const worn = await ev("document.documentElement.getAttribute('data-theme')");
      const shown = () => ev("document.querySelector('.board-canvas .board-box[data-box-id=\\\"ow-have\\\"]')?.textContent.trim() ?? null");
      const have = () => ev("(() => { const b = JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]').find((x) => x.id === 'ow-b')?.boxes.find((x) => x.id === 'ow-have'); return b ? { text: b.text, x: Math.round(b.x * 1000), y: Math.round(b.y * 1000) } : null; })()");
      const change = () => ev(`(() => { const e = JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]').find((x) => x.id === 'ow-b');
        const at = new Date(Date.now() + 60000).toISOString();
        window.wrizoApplyRemoteBoard(Object.assign({}, e, { updatedAt: at, boxes: e.boxes.map((b) => b.id === 'ow-have' ? Object.assign({}, b, { text: 'Changed on the phone', updatedAt: at }) : b) })); return true; })()`);
      if (part === 'C') {
        await change();
        await sleep(1500);
        const v = await shown();
        ok('C1 words changed elsewhere on a Card the open Board holds show on it', worn === 'machina' && /Changed on the phone/.test(v || ''), { worn, v, stored: await have() });
        const added = await addCard();
        const h = await have();
        ok('C2 after she adds a Card, the words changed elsewhere are still stored', added && h?.text === 'Changed on the phone', { added, h });
      } else {
        const was = await have();
        const p = await ev("(() => { const el = document.querySelector('.board-canvas .board-box[data-box-id=\\\"ow-have\\\"]'); if (!el) return null; const r = el.getBoundingClientRect(); const x = r.left + r.width / 2, y = r.top + r.height / 2; const h = document.elementFromPoint(x, y); return h && el.contains(h) ? { x, y } : null; })()");
        if (p) { await app.mouseMove(p.x, p.y); await app.mouseDown(p.x, p.y); await app.mouseMove(p.x - 90, p.y + 80); await app.mouseMove(p.x - 180, p.y + 160); await app.mouseUp(p.x - 180, p.y + 160); }
        await sleep(150);
        const unsaved = await have();
        await change();
        await sleep(3500);
        const h = await have(), v = await shown();
        ok('D where she has moved the Card and not yet saved, hers stands: her place and her words', !!p && !!was && !!h && unsaved?.x === was.x && h.x !== was.x && h.text === 'Alpha' && /Alpha/.test(v || ''), { was, unsaved, h, v });
      }
    } else {
      // the Board comes from the account, so it is a clean one here; then the phone's note arrives on it by the same pull
      await ev(`window.wrizoApplyRemoteBoard(${J(board)}); null`);
      await ev("location.hash = '#/page/ow-b'");
      await arrive();
      const worn = await ev("document.documentElement.getAttribute('data-theme')");
      const was = await stored();
      const pulled = await ev(`(() => { const e = JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]').find((x) => x.id === 'ow-b');
        const at = new Date(Date.now() + 60000).toISOString(); window.__owAt = at;
        return window.wrizoApplyRemoteBoard(Object.assign({}, e, { updatedAt: at, boxes: (e.boxes || []).concat([{ id: 'ow-phone', kind: 'text', text: 'From the phone', x: 0.05, y: 0.4, w: 0.2, h: 0.08, z: 9 }]) })).map((b) => b.id); })()`);
      await sleep(1500);
      ok('S1 a card pulled from the account for the open Board shows on it', worn === 'machina' && pulled.includes('ow-phone') && await onBoard('ow-phone'), { worn, was, pulled });
      await sleep(3200);   // past the Board's own 2 s save
      const kept = await ev("[window.__owAt, JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]').find((x) => x.id === 'ow-b')?.updatedAt]");
      ok('S3 taking the pulled card owes no save of its own', await onBoard('ow-phone') && !!kept[0] && kept[0] === kept[1], kept);
      const added = await addCard();
      const s2 = await stored();
      ok('S2 after she adds a Card, the pulled card is still stored beside it', added && s2.some((b) => b.id === 'ow-phone') && s2.length === 3, { added, s2 });
    }
  }); } catch (e) { ok(`HARNESS [${part}] the pass ran to its end`, false, String((e && e.stack) || e).slice(0, 600)); }
}
console.log(`\nBOARD-OUTSIDE-WRITES-DEC5 VERIFY: ${fails ? 'FAIL' : 'PASS'} (${count - fails}/${count} checks)`);
process.exit(fails ? 1 : 0);

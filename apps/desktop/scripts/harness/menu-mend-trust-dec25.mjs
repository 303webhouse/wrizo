// MENU MEND, TRUST (Fable, Dec 25, 12:28 am; the menu review). (a) THE BIN UNDER THIS PAGE TAKES THE PAGE: its ask names the Page and says how many Sections go with it, they all go at one moment, and a
// Restore in the Trash brings them back whole; the Trash on a Recent row does the same. (b) SEARCH OPENS WHERE IT SAID IT WOULD ARRIVE LATER: on a Board (her Cards, and a press opens the Card), on the
// Notes home and on the World. CHECK FIRST, RED BEFORE. Four themes, 2560 x 1250. Seeded through the seams; nothing is written raw.
// Run (from apps/desktop, after build:web): node scripts/harness/menu-mend-trust-dec25.mjs (a box turn)
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');
import { typeInBox, shutBox } from './find-box/doors.mjs';
import { pressFindKey } from '../find-door.mjs';
// SUPERSEDED (FIX, Dec 25: the menu review's piece E, one list - Nick's yes; Fable, 1:43 am: "Move, Copy, Trash and Export for this Page: under the Page's ⋯"): "This Page"'s buttons are lines of the
// Page's row menu in the list. Each old line is kept verbatim (//>) with its successor.
import { pageAct, rowMenu, pick } from './one-list/doors.mjs';

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const THEMES = [['plateau', 'arbor'], ['machina', 'machina'], ['flux', 'flux'], ['nomad', 'nomad']];
const EXPECTED = THEMES.length * 9;
let count = 0, fails = 0;
const ok = (name, pass, got) => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || got === undefined ? '' : `  ${JSON.stringify(got).slice(0, 500)}`}`); };

try {
  await withHarness(async (app) => {
    const ev = (js) => app.evalJs(js);
    const soft = async (expr, timeout = 8000) => { try { await app.waitFor(expr, { label: expr.slice(0, 60), timeout }); return true; } catch { return false; } };
    await app.emulateDpr(1, 2560, 1250);
    const entries = () => ev(`(() => { window.wrizoFlushNow(); try { return JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]'); } catch { return []; } })()`);
    const tide = async () => (await entries()).filter((e) => /^tide-/.test(e.id)).sort((a, b) => a.id.localeCompare(b.id));
    const at = (hash, ready) => ev(`location.hash = '${hash}'; true`).then(() => soft(`${ready} && !document.querySelector('.wz-splash')`, 25000)).then(async (r) => { await sleep(900); return r; });
    const click = (sel) => ev(`(() => { const e = document.querySelector(${JSON.stringify(sel)}); if (!e) return false; e.click(); return true; })()`);
    const openPages = async () => {
      //> if (await ev(`!!document.querySelector('[data-reorg-group="recent"]')`)) return;
      if (await ev(`!!document.querySelector('[data-onelist], [data-reorg-group="recent"]')`)) return;
      await click('[data-reorg-rail] [data-category="reorg-docs"]');
      //> await soft(`!!document.querySelector('[data-reorg-group="recent"]')`);
      await soft(`!!document.querySelector('[data-onelist], [data-reorg-group="recent"]')`);
      await sleep(300);
    };
    const askTitle = () => ev(`(document.querySelector('.wz-delete-title') || {}).textContent || ''`);
    const restoreOne = async () => {
      const opened = await ev(`(() => { const b = [...document.querySelectorAll('.board-box')].find((x) => /Tide one/.test(x.textContent)); if (!b) return false; const r = b.getBoundingClientRect();
        b.dispatchEvent(new MouseEvent('contextmenu', { bubbles: true, cancelable: true, button: 2, clientX: r.left + 20, clientY: r.top + 20 })); return true; })()`);
      await sleep(500);
      const done = await ev(`(() => { const i = [...document.querySelectorAll('.wz-ctx .wz-ctx-item')].find((x) => x.textContent.trim() === 'Restore'); if (!i) return false; i.click(); return true; })()`);
      await sleep(900);
      return opened && done;
    };
    // PARKED (EXPORT; piece J, Dec 25: the top row's Search opens the box, "Find or Do"). As the lines stood, verbatim:
    //   const search = async (word) => {
    //     const pressed = await click('.reorg-top [data-top-search]');
    //     const open = await soft(`!!document.querySelector('[data-search-menu] [data-search-q]')`, 6000);
    //     const soon = await ev(`!!document.querySelector('.reorg-top-soon')`);
    //     if (open && word) { await sleep(400); await ev(`(() => { const i = document.querySelector('[data-search-q]'); i.focus(); i.select(); return true; })()`); await app.cdp('Input.insertText', { text: word }); await sleep(800); }
    //     const hits = open ? await ev(`[...document.querySelectorAll('[data-search-hit]')].map((b) => b.textContent.trim()).slice(0, 6)`) : [];
    //     return { pressed, open, soon, hits };
    //   };
    //   const shut = async () => { await click('[data-search-back]'); await sleep(500); };
    const search = async (word) => {
      // SUCCESSOR (FIX; Nick, Dec 30, 7:14: the top row is the modes'; New Note, Export and Search left it). The old line, verbatim:
      //> const pressed = await click('.reorg-top [data-top-search]');
      // SUCCESSOR (FIX; Nick, Dec 30, 10:52 pm: Search has no sign on either rail; it is Ctrl + K, and the first row behind the three dots). The old line, verbatim:
      //> const pressed = await click('[data-rail-search]');
      const pressed = await pressFindKey(app);
      const open = await soft(`!!document.querySelector('[data-find-or-do] [data-find-q]')`, 6000);
      const soon = await ev(`!!document.querySelector('.reorg-top-soon')`);
      if (open && word) { await sleep(400); await typeInBox(app, word); await sleep(300); }
      const hits = open ? await ev(`[...document.querySelectorAll('[data-find-or-do] #wz-find-list [data-find-row]')].map((b) => b.textContent.trim()).slice(0, 9)`) : [];   // "In your work": her finds, not the tools
      return { pressed, open, soon, hits };
    };
    const shut = async () => { await shutBox(app); };

    for (const [theme, name] of THEMES) {
      await app.goto('/');
      await ev(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-theme','${theme}'); ${theme === 'nomad' ? "localStorage.setItem('wrizo-nomad-tour-seen','1'); " : ''}true`);
      await app.reload();
      await app.waitFor("typeof window.wrizoCreateJournalPage === 'function' && typeof window.wrizoCreateBinder === 'function'", { label: 'seams', timeout: 30000 });
      const drawer = await ev(`(() => {
        const now = Date.now(); const when = (n) => new Date(now - n * 60000).toISOString();
        const K = window.wrizoCreateDrawer('Kingdom'); const T = window.wrizoCreateBinder('Tidebreak', 'book', K.id);
        const page = (id, text, n) => window.wrizoCreateJournalPage({ id, text, createdAt: when(n), origin: 'project', source: 'page', projectId: T.id, pageType: 'manuscript' });
        page('tide-1', 'Tide one: the water came up before dawn.', 9); page('tide-2', 'Tide two: nobody on the quay had slept.', 8); page('tide-3', 'Tide three: the boats went out anyway.', 7);
        window.wrizoPatchEntry('tide-1', { orderIndex: 1 }); window.wrizoPatchEntry('tide-2', { orderIndex: 2 }); window.wrizoPatchEntry('tide-3', { orderIndex: 3 });
        window.wrizoCreateJournalPage({ id: 'bd-1', text: 'Harbour things', createdAt: when(5), origin: 'loose', source: 'page', pageType: 'board', boxes: [{ id: 'c1', kind: 'text', x: 0.1, y: 0.08, w: 0.22, h: 0.1, z: 1, text: 'A lantern on the quay' }] });
        ['tide-1', 'tide-2', 'tide-3'].forEach((id) => localStorage.setItem('wrizo-mode-page-' + id, 'drafting'));
        window.wrizoFlushNow(); return K.id; })()`);
      await app.reload();
      await at('#/page/tide-2', "!!document.querySelector('.forward-only-editor')");

      // (a) the bin under This Page
      await openPages();
      //> await click('[data-page-act="trash"]');
      await pageAct(app, 'trash');
      await soft(`!!document.querySelector('.wz-delete-dialog')`);
      const t1 = await askTitle();
      ok(`[${name}] B1 the bin under This Page names the Page and says how many Sections go with it`, /Tidebreak/.test(t1) && /3 Sections/.test(t1), t1);
      await click('.wz-delete-go');
      await sleep(1000);
      const gone = await tide();
      ok(`[${name}] B2 all three Sections go to the Trash, at one moment`, gone.length === 3 && gone.every((e) => !!e.deletedAt && !e.purgedAt) && new Set(gone.map((e) => e.deletedAt)).size === 1, gone.map((e) => [e.id, e.deletedAt]));
      await at('#/trash', "!!document.querySelector('.board-box')");
      const restored = await restoreOne();
      const back = await tide();
      ok(`[${name}] B3 a Restore in the Trash brings the Page back whole, its Sections in their order`, restored && back.every((e) => !e.deletedAt) && back.map((e) => e.orderIndex).join() === '1,2,3', { restored, back: back.map((e) => [e.id, e.deletedAt ?? null]) });

      // the Trash on a Recent row takes the Page too
      await at('#/page/bd-1', "!!document.querySelector('.board-canvas [data-box-id]')");
      await openPages();
      //> const rowPressed = await ev(`(() => { const b = [...document.querySelectorAll('[data-reorg-group="recent"] [data-row-more]')].find((x) => /^tide-/.test(x.getAttribute('data-row-more'))); if (!b) return false; b.click(); return true; })()`);
      const rowPressed = (await ev("!!document.querySelector('[data-onelist]')")) ? !!(await rowMenu(app, 'tide-1', 'tide-2', 'tide-3')) : await ev(`(() => { const b = [...document.querySelectorAll('[data-reorg-group="recent"] [data-row-more]')].find((x) => /^tide-/.test(x.getAttribute('data-row-more'))); if (!b) return false; b.click(); return true; })()`);
      await sleep(500);
      await ev(`(() => { const i = [...document.querySelectorAll('.wz-ctx .wz-ctx-item')].find((x) => x.textContent.trim() === 'Trash'); if (i) i.click(); return !!i; })()`);
      await soft(`!!document.querySelector('.wz-delete-dialog')`);
      const t2 = await askTitle();
      await click('.wz-delete-go');
      await sleep(1000);
      const gone2 = await tide();
      ok(`[${name}] B4 the Trash on a Recent row asks the same way and takes all three`, rowPressed && /3 Sections/.test(t2) && gone2.every((e) => !!e.deletedAt), { rowPressed, t2, left: gone2.filter((e) => !e.deletedAt).map((e) => e.id) });
      await at('#/trash', "!!document.querySelector('.board-box')");
      await restoreOne();

      // (b) search
      await at('#/page/bd-1', "!!document.querySelector('.board-canvas [data-box-id]')");
      const b = await search('lantern');
      ok(`[${name}] S1 on a Board the search opens, and says nothing about arriving later`, b.pressed && b.open && !b.soon, b);
      ok(`[${name}] S2 it finds the word on her Card`, b.hits.some((h) => /lantern/i.test(h)), b.hits);
      // PARKED (EXPORT; piece J, Dec 25: the top row's Search opens the box, "Find or Do"). As the lines stood, verbatim:
      //   await click('[data-search-hit]');
      await click('[data-find-or-do] #wz-find-list [data-find-row*="|"]');   // the first Card among her finds (a Card's key holds its Board and its box)
      const popup = await soft(`!!document.querySelector('.board-popup')`, 5000);
      ok(`[${name}] S3 a press on the find opens that Card`, popup, popup);
      if (popup) { await ev(`window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })); document.activeElement && document.activeElement.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })); true`); await sleep(700); }
      await shut();

      // SUCCESSOR (FIX; Nick, Dec 30, 10:52 pm: Search has no sign on either rail; it is Ctrl + K, and the first row behind the three dots). The old line, verbatim:
      //> await at('#/journal', "!!document.querySelector('[data-top-search]')");
      await at('#/journal', "!!document.querySelector('.wz-rail-more')");
      const n = await search(null);
      ok(`[${name}] S4 on the Notes home the search opens`, n.pressed && n.open && !n.soon, n);
      if (n.open) await shut();

      await at(`#/world/${drawer}`, "!!document.querySelector('[data-world-pages]')");
      const w = await search('Tide');
      ok(`[${name}] S5 on the World the search opens and finds her words`, w.pressed && w.open && !w.soon && w.hits.some((h) => /Tide/.test(h)), w);
      if (w.open) await shut();
    }
  });
} catch (e) {
  fails += 1;
  console.log(`HARNESS ERROR ${e && e.stack ? e.stack : e}`);
}
const pass = fails === 0 && count === EXPECTED;
console.log(pass ? `\nMENU-MEND-TRUST-DEC25 VERIFY: PASS (${count} checks)` : `\nMENU-MEND-TRUST-DEC25 VERIFY: FAIL - ${fails}/${count} failed (of ${EXPECTED})`);
process.exit(pass ? 0 : 1);

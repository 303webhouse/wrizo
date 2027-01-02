// THE SMALL WINDOWS, ONE FAMILY (Fable, Dec 27, 5:14 am: the Export window is the parent, the small ones are its children).
//   W1  a Trash ask: 440 wide at 1366, square, Cancel before the act, the act filled in the letter's own ink (no orange), the keys begin on Trash
//   W2  a list is rows, not boxes: no outline round a row, New Project last, the arrows walk it, Cancel at the foot
//   W3  once a place is picked, the keys are on the filled press
//   W4  Save as Preset: the name filled in and selected, the press says what the head says and works at once, no Cancel
//   W5  Import References: no press until there is something to act on, then "Import References" right of Cancel
//   W6  New Note: Keep comes with the first word
//   W7  Add a Page: head and Cancel, no x, each row says the Project it lies in, New Page last
//   W8  Empty Trash and Delete for Good say what goes, that it cannot be undone, and the keys begin on Cancel
//   W9  at 2560 the window is 560 wide
//   W10 Arbor wears the New window's paper: cream by day, the act filled in its letter (Fable, Dec 27, 5:56 am)
// Run (from apps/desktop; dist-web built; needs a box turn):  node scripts/harness/small-windows-dec27.mjs
import { withHarness } from '../runtime-verify.mjs';

const checks = [];
const ok = (name, pass, detail) => { checks.push(!!pass); console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || detail === undefined ? '' : `  ${JSON.stringify(detail).slice(0, 500)}`}`); };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
Object.assign(process.env, { WS_REORG: '1' });

try {
  await withHarness(async (app) => {
    const ev = (js) => { return app.evalJs(js); };
    const click = async (expr, wait = 700) => { const hit = await ev(`(() => { const e = ${expr}; if (!e) return false; e.scrollIntoView({ block: 'nearest' }); e.click(); return true; })()`); await sleep(wait); return hit; };
    const q = (s) => { return `document.querySelector(${JSON.stringify(s)})`; };
    const item = (re) => { return `[...document.querySelectorAll('.wz-ctx .wz-ctx-item')].find((x) => ${re}.test(x.textContent.trim()))`; };
    const key = async (name, code, vk, mod = 0) => { await app.cdp('Input.dispatchKeyEvent', { type: 'rawKeyDown', key: name, code, windowsVirtualKeyCode: vk, modifiers: mod }); await app.cdp('Input.dispatchKeyEvent', { type: 'keyUp', key: name, code, windowsVirtualKeyCode: vk, modifiers: mod }); await sleep(350); };
    await app.emulateDpr(1, 1366, 768);
    await app.goto('/');
    await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); null");
    await app.reload();
    await app.waitFor("typeof window.wrizoCreateDrawer === 'function' && typeof window.wrizoParts === 'object'", { label: 'the seams', timeout: 30000 });
    const ids = await ev(`(() => { const W = window, P = W.wrizoParts; const d = W.wrizoCreateDrawer('The Salt Road').id; const set = W.wrizoCreateBinder('The Salt Road', 'book', d).id; const one = P.newPart(set); W.wrizoPatchEntry(one, { text: 'Ilse counted the sandbags.' }); P.renamePart(one, 'Low Water'); const two = P.newPart(set); P.renamePart(two, 'Sources');
      const d2 = W.wrizoCreateDrawer('The Tide Table').id; const s2 = W.wrizoCreateBinder('Ebb', 'book', d2).id; const e1 = P.newPart(s2); W.wrizoPatchEntry(e1, { text: 'low water again' });
      W.wrizoCreateJournalPage({ id: 'sw-loose', text: 'A loose page about gulls.', origin: 'loose', source: 'page' });
      W.wrizoCreateJournalPage({ id: 'sw-board', text: 'People', origin: 'loose', source: 'page' }); W.wrizoPatchEntry('sw-board', { pageType: 'board', projectId: set, boxes: [] }); W.wrizoFlushNow(); return { one, two }; })()`);
    const open = async (route, { theme = 'machina', w = 1366, h = 768, trashed = false } = {}) => {
      await app.emulateDpr(1, w, h);
      await ev(`(() => { window.wrizoPatchEntry('sw-loose', ${trashed} ? { deletedAt: new Date().toISOString() } : {}); window.wrizoFlushNow(); window.wrizoTheme.set('${theme}'); localStorage.setItem('wrizo-mode-page-${ids.one}', 'drafting'); localStorage.setItem('wrizo-mode-page-${ids.two}', 'drafting'); history.replaceState(null, '', '/?reorg=1#${route}'); return null; })()`);
      await app.reload();
      await app.waitFor("!!document.querySelector('[data-reorg-top], .forward-only-editor, [data-reorg-rail]') && !document.querySelector('.wz-splash')", { label: route, timeout: 30000 }).catch(() => {});
      await sleep(1200);
    };
    const rowMenu = async (name) => { if (!(await ev("!!document.querySelector('[data-onelist]')"))) await click(q('[data-reorg-rail] [data-category="reorg-docs"]'), 900); await click(`[...document.querySelectorAll('[data-onelist] li.wz-one-row:not([data-deep])')].find((li) => li.textContent.includes(${JSON.stringify(name)}))?.querySelector('[data-row-more]')`, 500); };
    const projectMenu = async () => { if (!(await ev("!!document.querySelector('[data-onelist]')"))) await click(q('[data-reorg-rail] [data-category="reorg-docs"]'), 900); await click(q('[data-onelist] .wz-one-project [data-row-more]'), 500); };
    // what stands in the window: its box, its foot's presses in order with whether each can be seen, its head, its rows, and where the keys are
    const seen = (sel) => { return ev(`(() => { const d = document.querySelector(${JSON.stringify(sel)}); if (!d) return null; const cs = getComputedStyle(d), r = d.getBoundingClientRect(), shown = (e) => e.getClientRects().length > 0;
      const press = (e) => { const s = getComputedStyle(e); return { word: e.textContent.trim(), x: Math.round(e.getBoundingClientRect().left), fill: s.backgroundColor, ink: s.color, keys: e === document.activeElement }; };
      return { width: Math.round(r.width), radius: cs.borderTopLeftRadius, paper: cs.backgroundColor, letter: cs.color, head: d.querySelector('.wz-win-head')?.textContent?.trim() ?? null, note: d.querySelector('[data-delete-note]')?.textContent ?? null,
        foot: [...d.querySelectorAll('.wz-win-foot button')].filter(shown).map(press), rows: [...d.querySelectorAll('.wz-win-row')].map((e) => ({ word: e.textContent.trim(), edge: getComputedStyle(e).borderTopWidth, at: e.querySelector('.wz-win-at')?.textContent ?? null, keys: e === document.activeElement })),
        x: [...d.querySelectorAll('button')].filter((e) => shown(e) && e.textContent.trim() === '\\u00d7').length }; })()`); };
    const shut = async () => { await key('Escape', 'Escape', 27); await sleep(300); };
    const words = (s) => { return (s?.foot ?? []).map((b) => b.word); };

    await open(`/page/${ids.one}`);
    await rowMenu('The Salt Road'); await click(item('/^Trash$/'));
    const trash = await seen('.wz-delete-dialog');
    ok('W1 a Trash ask: 440 wide, square, Cancel then Trash, Trash filled in the letter\'s ink, the keys on Trash', trash && trash.width === 440 && trash.radius === '0px' && words(trash).join() === 'Cancel,Trash' && trash.foot[1].fill === trash.letter && trash.foot[1].keys, trash);
    await shut();

    await rowMenu('The Salt Road'); await click(item('/^Move/'));
    const move = await seen('[data-page-act-dialog]');
    await key('ArrowDown', 'ArrowDown', 40);
    const moved = await seen('[data-page-act-dialog]');
    // SUPERSEDED (Fable, Dec 31: a Page in a Project can be taken out of it, so "Not in a Project" stands among the rows). As it stood, verbatim:
    //> ok('W2 the Projects are rows with no outline, New Project last, the arrows walk them, Cancel at the foot', move && move.rows.length === 2 && move.rows.every((r) => r.edge === '0px') && /^\+ /.test(move.rows[1].word) && move.rows[0].keys && moved.rows[1].keys && words(move).join() === 'Cancel', { move, after: moved?.rows });
    // SUCCESSOR (Fable, Jan 1, 2027: no "a" in the app's menus; Nick, 12:05 am). The old line, verbatim:
    //> ok('W2 the Projects are rows with no outline, New Project last, the arrows walk them, Cancel at the foot', move && move.rows.length === 3 && move.rows[1].word === 'Not in a Project' && move.rows.every((r) => r.edge === '0px') && /^\+ /.test(move.rows[2].word) && move.rows[0].keys && moved.rows[1].keys && words(move).join() === 'Cancel', { move, after: moved?.rows });
    ok('W2 the Projects are rows with no outline, New Project last, the arrows walk them, Cancel at the foot', move && move.rows.length === 3 && move.rows[1].word === 'No Project' && move.rows.every((r) => r.edge === '0px') && /^\+ /.test(move.rows[2].word) && move.rows[0].keys && moved.rows[1].keys && words(move).join() === 'Cancel', { move, after: moved?.rows });
    await click(q('[data-page-act-pick]:not([data-page-act-pick="new"])'), 600);
    const sure = await seen('[data-page-act-dialog]');
    ok('W3 once a place is picked the keys are on the filled press', sure && words(sure).join() === 'Cancel,Move' && sure.foot[1].keys && sure.foot[1].fill === sure.letter, sure);
    await shut();

    await projectMenu(); await click(item('/^Save as Preset/'), 1200);
    const preset = await seen('[data-save-project-preset]');
    const name = await ev("(() => { const i = document.querySelector('[data-sap-name]'); return i ? { value: i.value, picked: i.selectionStart === 0 && i.selectionEnd === i.value.length && document.activeElement === i } : null; })()");
    ok('W4 Save as Preset: the name filled in and selected, the press "Save as Preset" there at once, no Cancel', preset && name && name.value === 'The Salt Road' && name.picked && words(preset).length === 0 && (await ev("(() => { const b = document.querySelector('[data-save-preset-save]'); return !!b && !b.disabled && b.textContent.trim() === 'Save as Preset' && !document.querySelector('[data-save-preset-cancel]'); })()")), { name, preset: preset && preset.head });
    await shut();

    await open(`/page/${ids.two}`);
    await click(q('[data-template-pick="import"]'), 900);
    const empty = await seen('[data-refs] .wz-refs');
    await ev("document.querySelector('[data-refs-paste]')?.focus(); null"); await app.type('Varro, Ilse. The Tern Light. 1921.'); await sleep(400);
    const filled = await seen('[data-refs] .wz-refs');
    // SUCCESSOR (Fable, Jan 1, 2027: no "a" in the app's menus; Nick, 12:05 am). The old line, verbatim:
    //> ok('W5 Import References: no press until there is something, then "Import References" right of Cancel; "Choose a File" is ours', empty && words(empty).join() === 'Cancel' && words(filled).join() === 'Cancel,Import References' && (await ev("document.querySelector('[data-refs] .wz-win-pick')?.textContent === 'Choose a File'")), { empty: words(empty), filled: words(filled) });
    ok('W5 Import References: no press until there is something, then "Import References" right of Cancel; "Choose a File" is ours', empty && words(empty).join() === 'Cancel' && words(filled).join() === 'Cancel,Import References' && (await ev("document.querySelector('[data-refs] .wz-win-pick')?.textContent === 'Choose File'")), { empty: words(empty), filled: words(filled) });
    await shut();

    await open(`/page/${ids.one}`);
    // SUCCESSOR (Fable, Dec 30; Nick, 7:14 am: the top row is the modes'): on a Page a new note opens in her Notes tab now; this window stands where there is no such menu, and every door of it is one event (store/newNote.ts). As it stood, verbatim:
    //> await click(q('.reorg-top-notes:not([data-top-export])'), 900);
    await ev("window.dispatchEvent(new CustomEvent('wrizo:new-note')); null"); await sleep(900);
    const keep = () => { return ev("(() => { const b = document.querySelector('[data-new-note-keep]'); return b ? b.getClientRects().length : null; })()"); };
    const before = await keep();
    await app.type('a word'); await sleep(300);
    const after = await keep();
    ok('W6 New Note: Keep comes with the first word', before === 0 && after > 0, { before, after });
    await app.cdp('Input.dispatchKeyEvent', { type: 'rawKeyDown', key: 'a', code: 'KeyA', windowsVirtualKeyCode: 65, modifiers: 2 }); await key('Backspace', 'Backspace', 8); await shut();

    await open('/page/sw-board');
    await ev("(() => { const b = document.querySelector('.wz-board-canvas, [data-board-canvas], .board-canvas') || document.body; const r = b.getBoundingClientRect(); b.dispatchEvent(new MouseEvent('contextmenu', { bubbles: true, cancelable: true, clientX: r.right - 200, clientY: r.bottom - 200, button: 2 })); return null; })()"); await sleep(600);
    // SUCCESSOR (Fable, Jan 1, 2027: no "a" in the app's menus; Nick, 12:05 am). The old line, verbatim:
    //> await click(item('/^A Page$/'), 900);
    await click(item('/^Page$/'), 900);
    const add = await seen('[data-place-page] .wz-win');
    // SUCCESSOR (Fable, Jan 1, 2027: no "a" in the app's menus; Nick, 12:05 am). The old line, verbatim:
    //> ok('W7 Add a Page: its head, Cancel and no x, each row by its name with its Project, New Page last', add && add.head === 'Add a Page' && words(add).join() === 'Cancel' && add.x === 0 && add.rows.length >= 3 && add.rows.some((r) => r.at === 'The Tide Table') && /^\+ /.test(add.rows[add.rows.length - 1].word) && add.rows.every((r) => r.edge === '0px'), add);
    // SUCCESSOR (FIX, Jan 1: her Pages are chosen as sheets, with a drawn × at the head (Fable, Jan 1, 11:39: "old design", L137)). The old line:
    //> ok('W7 Add a Page: its head, Cancel and no x, each row by its name with its Project, New Page last', add && add.head === 'Add Page' && words(add).join() === 'Cancel' && add.x === 0 && add.rows.length >= 3 && add.rows.some((r) => r.at === 'The Tide Table') && /^\+ /.test(add.rows[add.rows.length - 1].word) && add.rows.every((r) => r.edge === '0px'), add);
    ok('W7 Add a Page: its head, one drawn × and no Cancel, each sheet by its name with its Project, New Page first', add && add.head === 'Add Page' && words(add).length === 0 && add.x === 0 && await ev("!!document.querySelector('[data-place-page] [data-place-cancel] svg')") && add.rows.length >= 3 && add.rows.some((r) => r.at === 'The Tide Table') && /New Page$/.test(add.rows[0].word) && add.rows.every((r) => r.edge === '0px'), add);
    await shut();

    await open('/trash', { trashed: true });
    await ev("(() => { const e = [...document.querySelectorAll('[data-box-id]')].find((x) => /gulls/.test(x.textContent)); if (!e) return null; const r = e.getBoundingClientRect(); e.dispatchEvent(new MouseEvent('contextmenu', { bubbles: true, cancelable: true, clientX: r.left + 10, clientY: r.top + 10, button: 2 })); return null; })()"); await sleep(600);
    await click(item('/Delete for Good/'), 900);
    const one = await seen('.wz-delete-dialog');
    await shut();
    await open('/trash', { trashed: true });
    await ev("(() => { const b = document.querySelector('.wz-board-canvas, [data-board-canvas], .board-canvas, [data-reorg-board]') || document.querySelector('[data-box-id]')?.parentElement; const r = (b || document.body).getBoundingClientRect(); (b || document.body).dispatchEvent(new MouseEvent('contextmenu', { bubbles: true, cancelable: true, clientX: r.right - 120, clientY: r.bottom - 120, button: 2 })); return null; })()"); await sleep(600);
    await click(item('/Empty Trash/'), 900);
    const all = await seen('.wz-delete-dialog');
    ok('W8 Delete for Good names the thing, Empty Trash counts by kind; "This cannot be undone."; the keys on Cancel', one && all && one.head === 'Delete “A loose page about gulls.” for good?' && all.head === 'Delete 1 Page for good?' && [one, all].every((d) => d.note === 'This cannot be undone.' && words(d).join() === 'Cancel,Delete' && d.foot[0].keys), { one, all });
    await shut();

    await open(`/page/${ids.one}`, { w: 2560, h: 1250 });
    await rowMenu('The Salt Road'); await click(item('/^Trash$/'));
    const wide = await seen('.wz-delete-dialog');
    ok('W9 at 2560 the window is 560 wide', wide && wide.width === 560, wide && wide.width);
    await shut();

    await open(`/page/${ids.one}`, { theme: 'plateau' });
    await rowMenu('The Salt Road'); await click(item('/^Trash$/'));
    const arbor = await seen('.wz-delete-dialog');
    const room = await ev("document.documentElement.getAttribute('data-arbor2-room')");
    const light = (arbor?.paper.match(/\d+/g) || []).slice(0, 3).reduce((n, v) => n + Number(v), 0);
    ok('W10 Arbor by day wears the New window\'s cream, and its press is filled in its letter', room === 'day' && light > 600 && arbor.foot[1]?.fill === arbor.letter, { room, arbor });
  }, { room: 'day' });
  const failed = checks.filter((c) => !c).length;
  console.log(`SMALL-WINDOWS VERIFY: ${failed ? `FAIL - ${failed}/${checks.length} failed (of ${checks.length})` : `PASS (${checks.length} checks)`}`);
  process.exit(failed ? 1 : 0);
} catch (err) {
  console.error(err);
  process.exit(1);
}

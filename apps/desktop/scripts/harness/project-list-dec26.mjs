// A PROJECT'S OWN LIST (Fable, Dec 26: a writer could make a Project five ways and could never throw one away). One list wherever a Project stands: Open, the Room, Rename, Pin, Box Settings, Save as Preset,
// Export, Trash. Trash takes all of it at one moment, asked first; Put It Back and the Trash's own Cards bring it back; nothing new is saved. Signed in, then signed out.
// Run:  node apps/desktop/scripts/harness/project-list-dec26.mjs      (WS_SHOTS=<folder> also writes the frames)
import fs from 'node:fs';
import path from 'node:path';
import { withHarness } from '../runtime-verify.mjs';

const checks = [];
const ok = (name, pass, detail) => { checks.push(!!pass); console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || detail === undefined ? '' : `  ${JSON.stringify(detail).slice(0, 900)}`}`); };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const SHOTS = process.env.WS_SHOTS || '';

try {
  await withHarness(async (app) => {
    const js = (e) => app.evalJs(e);
    const until = async (expr, ms = 15000) => { for (let t = 0; t < ms; t += 200) { try { if (await js(`!!(${expr})`)) return true; } catch { /* loading */ } await sleep(200); } return false; };
    const at = (expr) => js(`(() => { const e = ${expr}; if (!e) return null; e.scrollIntoView({ block: 'nearest' }); const r = e.getBoundingClientRect(); return r.width ? { x: r.left + r.width / 2, y: r.top + r.height / 2 } : null; })()`);
    const press = async (expr, wait = 500) => { const p = await at(expr); if (!p) return false; await app.mouseMove(p.x, p.y); await app.mouseDown(p.x, p.y); await app.mouseUp(p.x, p.y); await sleep(wait); return true; };
    const q = (sel) => `document.querySelector(${JSON.stringify(sel)})`;
    const lines = () => js("[...document.querySelectorAll('.wz-ctx .wz-ctx-item')].map((b) => b.textContent.trim())");
    const pick = async (word, wait = 700) => press(`[...document.querySelectorAll('.wz-ctx .wz-ctx-item')].find((x) => x.textContent.trim().startsWith(${JSON.stringify(word)}))`, wait);
    const shot = async (name) => { if (!SHOTS) return; fs.mkdirSync(SHOTS, { recursive: true }); fs.writeFileSync(path.join(SHOTS, `${name}.png`), Buffer.from(await app.screenshot(), 'base64')); };
    const tab = async (id) => press(q(`[data-onelist] [role="tab"][data-tab="${id}"]`), 500);
    const railOpen = async () => { if (await js("!!document.querySelector('[data-onelist]')")) return true; await press(q('[data-reorg-rail] [data-category="reorg-docs"]'), 700); return until("document.querySelector('[data-onelist]')"); };
    const ROW = (id) => `[data-onelist] li.wz-reorg-row[data-reorg-project="${id}"] [data-row-more]`;
    const HEAD = '[data-onelist] .wz-one-project [data-row-more]';
    const FOLD = (id) => `[data-onelist] [data-fold="${id}"] .wz-one-fold-head [data-row-more]`;

    await app.emulateDpr(1, 1366, 625);
    await app.goto('/');
    await js("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); null");
    await app.reload();
    await app.waitFor("typeof window.wrizoParts === 'object' && typeof window.wrizoCreateBinder === 'function' && typeof window.wrizoCreateDrawer === 'function' && typeof window.wrizoCreateJournalPage === 'function'", { label: 'seams', timeout: 30000 });
    // The Salt Road: two Pages (one of two Sections, with a Board of its own) and one Board; The Tide Table beside it; a loose note
    const ids = await js(`(() => { const W = window, P = W.wrizoParts;
      const salt = W.wrizoCreateDrawer('The Salt Road').id;
      const boat = W.wrizoCreateBinder('The Ninth Boat', 'book', salt).id;
      const low = P.newPart(boat); W.wrizoPatchEntry(low, { text: 'Low water came before the count.' }); P.renamePart(low, 'Low Water');
      const wall = P.newPart(boat); W.wrizoPatchEntry(wall, { text: 'The wall held one more night.' }); P.renamePart(wall, 'The Wall');
      const own = W.wrizoCreateBinder('Counting the Dead at Sea', 'book', salt).id;
      const paper = P.newPart(own); W.wrizoPatchEntry(paper, { text: 'Counting is harder than it sounds.' }); P.renamePart(paper, 'Counting the Dead at Sea');
      W.wrizoCreateJournalPage({ id: 'saltboard', text: 'Harbour Map', origin: 'loose', source: 'page' }); W.wrizoPatchEntry('saltboard', { pageType: 'board', boxes: [], projectId: boat });
      W.wrizoCreateJournalPage({ id: 'ownboard', text: 'Plan of the count', origin: 'loose', source: 'page' }); W.wrizoPatchEntry('ownboard', { pageType: 'board', boxes: [] });
      W.wrizoPatchEntry(paper, { planBoardId: 'ownboard' });
      const tide = W.wrizoCreateDrawer('The Tide Table').id; const eb = W.wrizoCreateBinder('Ebb', 'book', tide).id; const ebb = P.newPart(eb); W.wrizoPatchEntry(ebb, { text: 'low water again' }); P.renamePart(ebb, 'Ebb');
      W.wrizoCreateJournalPage({ id: 'loose1', text: 'A note about gulls', origin: 'loose', source: 'page' });
      W.wrizoFlushNow();
      return { salt, tide, boat, low, wall, paper, ebb }; })()`);

    const open = async (theme, entry = ids.low, w = 1366, h = 625) => {
      await app.emulateDpr(1, w, h);
      await js(`window.wrizoTheme.set('${theme}'); localStorage.setItem('wrizo-nomad-tour-seen', '1'); localStorage.setItem('wrizo-mode-page-${entry}', 'drafting'); null`);
      await js(`history.replaceState(null, '', '/?reorg=1#/page/${entry}')`);
      await app.reload();
      await until("document.querySelector('.forward-only-editor') && !document.querySelector('.wz-splash')", 30000);
      await sleep(700);
      await railOpen();
    };
    // what the device holds, read from the app's own rows
    const rows = () => js(`(async () => { window.wrizoFlushNow(); await new Promise((r) => setTimeout(r, 450));
      const all = []; for (const k of Object.keys(localStorage)) { try { const v = JSON.parse(localStorage.getItem(k)); if (Array.isArray(v)) all.push(...v); } catch { /* not a list */ } }
      const by = (id) => all.find((r) => r && r.id === id) || null;
      const one = (id) => { const r = by(id); return r ? { id, del: r.deletedAt || null, set: r.projectId ?? null, order: r.orderIndex ?? null, plan: r.planBoardId ?? null, purged: !!r.purgedAt, name: r.name ?? null } : null; };
      return { low: one('${ids.low}'), wall: one('${ids.wall}'), paper: one('${ids.paper}'), saltboard: one('saltboard'), ownboard: one('ownboard'), salt: one('${ids.salt}'), boat: one('${ids.boat}'), ebb: one('${ids.ebb}') }; })()`);
    const INSIDE = ['low', 'wall', 'paper', 'saltboard', 'ownboard'];
    const placed = (r) => JSON.stringify(INSIDE.map((k) => [r[k]?.set, r[k]?.order, r[k]?.plan]));
    const allGone = (r) => !!r.salt?.del && INSIDE.every((k) => r[k]?.del === r.salt.del) && r.boat?.del === r.salt.del && !r.ebb?.del;
    const allBack = (r) => !r.salt?.del && !r.boat?.del && INSIDE.every((k) => r[k] && !r[k].del);

    // ---- L · the list, line for line, in the three places and the four looks -----------------------------------------------------------------------------------
    const ROWS = ['Open', 'Open the Project Room', 'Rename', 'Pin', 'Box Settings', 'Save as Preset', 'Export', 'Trash'];
    const same = (got, want) => JSON.stringify(got) === JSON.stringify(want);
    const without = (list, drop) => list.filter((x) => !drop.includes(x));
    for (const theme of ['machina', 'plateau', 'flux', 'nomad']) {
      await open(theme);
      await tab('projects');
      await press(q(ROW(ids.salt)), 500); const row = await lines(); await shot(`list-row-${theme}`); await app.key('Escape'); await sleep(300);
      await tab('pages');
      await press(q(HEAD), 500); const head = await lines(); await app.key('Escape'); await sleep(300);
      await press(q(FOLD(ids.tide)), 500); const fold = await lines(); await app.key('Escape'); await sleep(300);
      // a look without plans offers no preset of hers
      const want = row.includes('Save as Preset') ? ROWS : without(ROWS, ['Save as Preset']);
      const sorted = head.filter((x) => !/^(By |Sort|Newest|Latest|Words|Name|Changed)/.test(x));
      ok(`L ${theme}: a Project's list in its row, in its head and on its fold`, same(row, want) && same(sorted, want) && same(fold, want), { row, head, fold });
    }

    // ---- R · Rename, where the name stood ----------------------------------------------------------------------------------------------------------------------
    await open('machina');
    await tab('projects');
    const rename = async (more, keys, typed) => {
      await press(q(more), 500); await pick('Rename');
      const field = await until("document.activeElement && document.activeElement.matches('[data-project-name]')", 4000);
      if (typed !== null) { await js("document.activeElement.select?.(); null"); if (typed) await app.type(typed); else await app.key('Backspace'); }
      await app.key(keys); await sleep(700);
      return field;
    };
    const nameOf = async () => (await rows()).salt.name;
    const f1 = await rename(ROW(ids.salt), 'Enter', 'The Salt Road North');
    const n1 = await nameOf();
    const f2 = await rename(ROW(ids.salt), 'Escape', 'Nothing');
    const n2 = await nameOf();
    await rename(ROW(ids.salt), 'Enter', '');
    const n3 = await nameOf();
    const listStands = await js("!!document.querySelector('[data-onelist]')");
    ok('R1 signed in: Rename in the row is a field; Enter keeps it, Escape leaves it, an empty one changes nothing, and the list stands', f1 && f2 && n1 === 'The Salt Road North' && n2 === n1 && n3 === n1 && listStands, { f1, f2, n1, n2, n3, listStands });
    await tab('pages');
    const f3 = await rename(HEAD, 'Enter', 'The Salt Road');
    const f4 = await rename(FOLD(ids.tide), 'Enter', 'The Tide Table II');
    ok('R2 and from the head and from a fold', f3 && f4 && (await nameOf()) === 'The Salt Road' && (await js("[...document.querySelectorAll('[data-onelist] [data-fold] .wz-one-name')].some((x) => x.textContent === 'The Tide Table II')")), { f3, f4 });

    // ---- E · Export, on This Project ----------------------------------------------------------------------------------------------------------------------------
    await press(q(HEAD), 500); await pick('Export', 1500);
    const win = await js("document.querySelector('[data-export-window]')?.getAttribute('data-scope') ?? null");
    ok('E1 Export opens the window on This Project', win === 'project', win);
    await app.key('Escape'); await sleep(600);

    // ---- T · Trash, asked first; all of it at one moment; Put It Back -------------------------------------------------------------------------------------------
    await tab('projects');
    await press(q(ROW(ids.salt)), 500); await pick('Pin'); await sleep(300);
    const before = await rows();
    await press(q(ROW(ids.salt)), 500); await pick('Trash', 900);
    const asked = await js("document.querySelector('.wz-delete-title')?.textContent ?? null");
    await shot('ask');
    await press("[...document.querySelectorAll('.wz-delete-dialog button')].find((b) => /cancel|keep/i.test(b.textContent))", 700);
    const kept = await rows();
    ok('T1 it asks, with the counts, and Cancel leaves all of it', /^Send “The Salt Road”, its \d+ Pages and \d+ Boards to the Trash\?$/.test(asked || '') && allBack(kept), { asked, kept: kept.salt });

    await railOpen(); await tab('projects');
    const yes = async () => { await press("[...document.querySelectorAll('.wz-delete-dialog button')].filter((b) => !/cancel|keep/i.test(b.textContent)).pop()", 1500); };
    const throwSalt = async () => { await press(q(ROW(ids.salt)), 500); await pick('Trash', 900); await yes(); };
    await throwSalt();
    const gone = await rows();
    const said = await js("document.querySelector('[data-page-trashed-said]')?.textContent ?? null");
    const where = await js('location.hash');
    await shot('gone-with-line');
    ok('T2 every Page, Board, set and the Project go at one moment; the Project beside it stays', allGone(gone), gone);
    ok('T3 she stood in it: she is taken on, and the line names the Project', said === '“The Salt Road” is in the Trash.' && !where.includes(ids.low), { said, where });
    await press(q('[data-page-put-back]'), 1500);
    const back = await rows();
    const pinBack = await js("[...document.querySelectorAll('.wz-reorg-pin')].length");
    ok('T4 Put It Back brings every Page and Board back to its place, its order, its own Board and its pin', allBack(back) && placed(back) === placed(before) && pinBack > 0, { was: placed(before), now: placed(back), pinBack });

    // gone from her lists
    await open('machina'); await tab('projects'); await throwSalt();
    await railOpen();
    const seen = [];
    for (const t of ['projects', 'pages', 'boards']) { await tab(t); seen.push(await js("document.querySelector('[data-onelist]')?.textContent ?? ''")); }
    const pins = await js("[...document.querySelectorAll('.wz-reorg-pin')].map((p) => p.getAttribute('aria-label') || p.textContent).join('|')");
    const typeFind = (v) => js(`(() => { const f = document.querySelector('[data-one-find]'); const set = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set; set.call(f, ${JSON.stringify(v)}); f.dispatchEvent(new Event('input', { bubbles: true })); return null; })()`);
    await typeFind('Salt'); await sleep(600);
    const found = await js("[...document.querySelectorAll('[data-one-found] .wz-one-name')].map((x) => x.textContent)");
    await typeFind('');
    ok('T5 it is gone from Projects, Pages, Boards, Find and the rail', seen.every((s) => !/Salt Road|Low Water|Counting the Dead|Harbour Map|Plan of the count/.test(s)) && !/Salt Road/.test(pins) && !found.some((x) => /Salt|Low Water|Count/.test(x)), { pins, found, seen: seen.map((s) => s.slice(0, 200)) });
    // put it all back by the Trash list's own line, for what follows
    await tab('trash');
    await press(`[...document.querySelectorAll('[data-onelist] .wz-one-row')].find((li) => li.textContent.includes('Harbour Map'))?.querySelector('[data-row-more]')`, 500);
    await pick('Restore All of', 1200);
    ok('T6 Restore All, from the Trash list', allBack(await rows()), await rows());

    // ---- C · the Trash's own Cards: Restore, and Restore All ----------------------------------------------------------------------------------------------------
    await open('machina', ids.ebb); await tab('projects');
    await press(q(ROW(ids.salt)), 500); await pick('Trash', 900); await yes();
    const elsewhere = await js("!document.querySelector('[data-page-trashed]')");
    ok('C1 thrown from elsewhere: she stays on her Page, and no line', allGone(await rows()) && elsewhere && /\/page\//.test(await js('location.hash')), { elsewhere });
    await railOpen(); await tab('trash');
    const trashRow = `[...document.querySelectorAll('[data-onelist] .wz-one-row')].find((li) => li.textContent.includes('Harbour Map'))?.querySelector('[data-row-more]')`;
    await press(trashRow, 500); const trashLines = await lines(); await app.key('Escape'); await sleep(300);
    ok('C2 the Trash list offers Restore All of The Salt Road', trashLines.includes('Restore All of The Salt Road'), trashLines);
    await js("history.replaceState(null, '', '/?reorg=1#/shelf'); null");
    await press(q('[data-onelist] [data-open-trash]'), 1500);
    const card = (word) => `[...document.querySelectorAll('[data-box-id]')].find((b) => b.textContent.includes(${JSON.stringify(word)}))`;
    const onBoard = await until(card('Harbour Map'), 15000);
    const rightClick = async (expr) => js(`(() => { const e = ${expr}; if (!e) return false; const r = e.getBoundingClientRect(); e.dispatchEvent(new MouseEvent('contextmenu', { bubbles: true, cancelable: true, clientX: r.left + 8, clientY: r.top + 8, button: 2 })); return true; })()`);
    await rightClick(card('Harbour Map')); await sleep(600);
    const cardLines = await lines(); await shot('trash-card-list');
    ok('C3 a Card whose Project went with it says Restore and Restore All of The Salt Road', onBoard && cardLines.includes('Restore') && cardLines.includes('Restore All of The Salt Road'), { onBoard, cardLines });
    await pick('Restore', 1200);
    const one = await rows();
    ok('C4 Restore: that one comes back, and its Project with it, holding it alone', !one.salt.del && !one.saltboard.del && !one.boat.del && ['low', 'wall', 'paper', 'ownboard'].every((k) => !!one[k].del), one);
    // throw what came back and all of it again, then Restore All from a Card
    await open('machina', ids.ebb); await tab('projects');
    await js(`(() => { return null; })()`);
    await press(q(ROW(ids.salt)), 500); await pick('Trash', 900); await yes();
    await railOpen(); await tab('trash');
    await press(q('[data-onelist] [data-open-trash]'), 1500);
    await until(card('Harbour Map'), 15000);
    await rightClick(card('Harbour Map')); await sleep(600);
    await pick('Restore All of', 1500);
    const whole = await rows();
    ok('C5 Restore All: what went at that moment comes back, and the Project with it', !whole.salt.del && !whole.boat.del && !whole.saltboard.del, whole);

    // ---- D · two devices: a living Page is never out of reach ---------------------------------------------------------------------------------------------------
    // the other device wrote a Page into the Project while this one threw it: what arrives is a living Page naming a set that has gone
    await open('machina', ids.ebb); await tab('projects');
    await press(q(ROW(ids.salt)), 500); await pick('Trash', 900); await yes();
    await js(`(() => { window.wrizoCreateJournalPage({ id: 'fromthere', text: 'Written on the other device', origin: 'loose', source: 'page' }); window.wrizoPatchEntry('fromthere', { projectId: '${ids.boat}' }); window.wrizoFlushNow(); return null; })()`);
    await open('machina', ids.ebb); await tab('shelf');
    const shelf = await js("document.querySelector('[data-onelist]')?.textContent ?? ''");
    ok('D1 a Page written elsewhere into a thrown Project stands on the Shelf', /Written on the other device/.test(shelf), shelf.slice(0, 300));

    // ---- G · Emptying the Trash takes the name with the last of it ----------------------------------------------------------------------------------------------
    await tab('trash'); await press(q('[data-onelist] [data-open-trash]'), 1500);
    await until(card('Harbour Map'), 15000);
    await js(`(() => { const b = document.querySelector('[data-board-canvas], .wz-board-canvas, .board-canvas'); if (!b) return false; const r = b.getBoundingClientRect(); b.dispatchEvent(new MouseEvent('contextmenu', { bubbles: true, cancelable: true, clientX: r.right - 40, clientY: r.bottom - 40, button: 2 })); return true; })()`);
    await sleep(600);
    const emptied = await pick('Empty Trash', 900);
    const sure = await js("!!document.querySelector('.wz-delete-dialog')");
    if (sure) await yes();
    const after = await rows();
    ok('G1 Empty Trash takes the Project’s name away with the last of what was in it', emptied && (!after.salt || (after.salt.purged && !after.salt.name)) && (!after.boat || after.boat.purged), { emptied, sure, salt: after.salt, boat: after.boat });

    // ---- the frames ----------------------------------------------------------------------------------------------------------------------------------------------
    if (SHOTS) {
      for (const [w, h] of [[1366, 625], [2560, 1250]]) for (const theme of ['machina', 'plateau', 'flux', 'nomad']) {
        await open(theme, ids.ebb, w, h); await tab('projects');
        await press(q(ROW(ids.tide)), 700); await shot(`${theme}-${w}-row-list`); await app.key('Escape'); await sleep(300);
        await press(q(ROW(ids.tide)), 500); await pick('Rename', 700); await shot(`${theme}-${w}-field`); await app.key('Escape'); await sleep(300);
      }
    }
    // ---- A · signed out, on the desk -----------------------------------------------------------------------------------------------------------------------------
    process.env.WS_ANON = '1';
    await js("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); null");
    await js("history.replaceState(null, '', '/?reorg=1#/')"); await app.reload();
    await app.waitFor("typeof window.wrizoCreateDrawer === 'function' && typeof window.wrizoCreateJournalPage === 'function'", { label: 'seams signed out', timeout: 30000 });
    const desk = await js(`(() => { const W = window; const d = W.wrizoCreateDrawer('Night Ferry').id; const set = W.wrizoCreateBinder('Ferry', 'book', d).id; const p = W.wrizoParts.newPart(set); W.wrizoPatchEntry(p, { text: 'The ferry left without her.' }); W.wrizoFlushNow(); return { d, p }; })()`);
    await open('machina', desk.p); await tab('projects');
    const f5 = await rename(ROW(desk.d), 'Enter', 'Night Ferries');
    const names = await js("[...document.querySelectorAll('[data-onelist] .wz-reorg-row-name')].map((x) => x.textContent)");
    await press(q(ROW(desk.d)), 500); await pick('Trash', 900); await yes();
    const line = await js("!!document.querySelector('[data-page-put-back]')");
    await press(q('[data-page-put-back]'), 1500);
    const home = await js('location.hash');
    ok('A1 signed out: Rename from the row, Trash and Put It Back work the same', f5 && names.includes('Night Ferries') && line && home.includes(desk.p), { f5, names, line, home });
    delete process.env.WS_ANON;

  }, { room: 'day' });
} catch (e) { console.log('HARNESS ERROR ' + ((e && e.stack) || e)); ok('the walk finished', false, String((e && e.message) || e)); }

const EXPECTED = 21;
const bad = checks.filter((c) => !c).length;
console.log(!bad && checks.length === EXPECTED ? `\nPROJECT-LIST VERIFY: PASS (${checks.length} checks)` : `\nPROJECT-LIST VERIFY: FAIL - ${bad}/${checks.length} failed (of ${EXPECTED})`);
process.exit(!bad && checks.length === EXPECTED ? 0 : 1);

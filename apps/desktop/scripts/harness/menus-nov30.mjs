// ONE MENU PER ROW: a right-click opens the same menu as the row's three dots (POLISH; Nick, Dec 1, "defaults"; Fable's 10:47 am and 2:38 pm entries; claude/nov30-review-plan.md section 4).
// Read live in each theme on the redesign as it ships (?reorg=1), at 1366 x 768. Step 1: the rail's Pages (Recent) and Shelf rows, and the Page's own place.
//
//   M1  every Page row of Recent has one quiet "more" button (and the Shelf's rows too), with a name that says whose it is
//   M2  a right-click on the row opens the SAME list as the button (open, pin, move, copy to, add to this project when she is in one, trash: a Recent row's list since Dec 19; the Shelf's adds "Add to a project")
//   M3  the menu key and Shift+F10, on the row's open button, open that list too
//   M4  Esc closes it and the page never moved (PAGE IS PRIMARY: it is an overlay)
//   M5  a press on a list item acts: Pin pins the row (and says Unpin next time)
//   M6  not a word of any stored page changed
//
// Run (repo root; the Actions harness, or a box turn):  node apps/desktop/scripts/harness/menus-nov30.mjs
import { withHarness } from '../runtime-verify.mjs';

const checks = [];
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail: typeof detail === 'string' ? detail : JSON.stringify(detail) });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const THEMES = [['plateau', 'Arbor'], ['flux', 'Flux'], ['machina', 'Machina']];

const TEXTS = "(JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]')).map((e) => [e.id, e.text]).sort()";
const PAGE = "(() => { const e = document.querySelector('.mode-page'); if (!e) return null; const r = e.getBoundingClientRect(); return [r.left, r.top, r.width, r.height].map(Math.round); })()";
const ROW = (id) => `.wz-reorg-list-row[data-entry-id="${id}"]`;
const LIST = "[...document.querySelectorAll('.wz-ctx [role=\"menuitem\"]')].map((b) => (b.textContent || '').trim())";
const click = (app, sel) => app.evalJs(`(() => { const b = document.querySelector(${JSON.stringify(sel)}); if (!b) return false; b.click(); return true; })()`);
const esc = (app) => app.evalJs("window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })); null");
const rightClick = (app, sel) => app.evalJs(`(() => { const e = document.querySelector(${JSON.stringify(sel)}); if (!e) return false; const r = e.getBoundingClientRect(); e.dispatchEvent(new MouseEvent('contextmenu', { bubbles: true, cancelable: true, clientX: r.left + 20, clientY: r.top + 10, button: 2 })); return true; })()`);
// focus first and let the scroll that focus may cause settle: the menu closes on a scroll (as a pointer menu does), and the key press itself scrolls nothing
const menuKey = async (app, sel, how) => { await app.evalJs(`document.querySelector(${JSON.stringify(sel)})?.focus(); null`); await sleep(350); return app.evalJs(`(() => { const e = document.querySelector(${JSON.stringify(sel)}); if (!e) return false; e.dispatchEvent(new KeyboardEvent('keydown', ${how === 'f10' ? "{ key: 'F10', shiftKey: true, bubbles: true, cancelable: true }" : "{ key: 'ContextMenu', bubbles: true, cancelable: true }"})); return true; })()`); };

async function open(app, theme, door) {
  await app.evalJs(`window.wrizoTheme.set('${theme}'); history.replaceState(null, '', '/?reorg=1#/page/mn-a'); null`);
  await app.reload();
  await app.waitFor("!!document.querySelector('.reorg-top')", { label: 'the page', timeout: 20000 }).catch(() => {});
  await sleep(1200);
  await click(app, `[data-reorg-rail] [data-category="${door}"]`);
  await sleep(900);
}

await withHarness(async (app) => {
  await app.emulateDpr(1, 1366, 768);
  await app.goto('/');
  await app.evalJs("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); null");
  await app.reload();
  await app.waitFor("!!document.querySelector('.wz-arrival')", { label: 'Desk' });
  await app.evalJs(`(() => {
    const W = window;
    const d = W.wrizoCreateDrawer('Grants');
    const p = W.wrizoCreateProject('Budget'); W.wrizoSetProjectDrawer(p.id, d.id);
    W.wrizoCreateJournalPage({ id: 'mn-a', text: 'A project page.', createdAt: '2026-04-01T00:00:00.000Z', source: 'page', origin: 'project', projectId: p.id, orderIndex: 0 });
    //> W.wrizoCreateJournalPage({ id: 'mn-b', text: 'A second project page.', createdAt: '2026-04-02T00:00:00.000Z', source: 'page', origin: 'project', projectId: p.id, orderIndex: 1 });
    // (FIX, Dec 25: the list shows one row a Page, its Sections folded in it - so her two Pages are two Pages, not two Sections of one)
    const p2 = W.wrizoCreateProject('Budget Two'); W.wrizoSetProjectDrawer(p2.id, d.id);
    W.wrizoCreateJournalPage({ id: 'mn-b', text: 'A second project page.', createdAt: '2026-04-02T00:00:00.000Z', source: 'page', origin: 'project', projectId: p2.id, orderIndex: 0 });
    W.wrizoCreateJournalPage({ id: 'mn-s', text: 'A loose page.', createdAt: '2026-04-03T00:00:00.000Z', source: 'page', origin: null, shelved: true });
    W.wrizoFlushNow();
    return true;
  })()`);
  const before = await app.evalJs(TEXTS);

  for (const [theme, name] of THEMES) {
    // Pages: the Recent rows
    await open(app, theme, 'reorg-docs');
    // the row under test is the second project page when the theme lists it (the sort may differ), else any other row
    //> const ids = await app.evalJs("[...document.querySelectorAll('.wz-reorg-recent-rows > li')].map((li) => li.getAttribute('data-entry-id'))");
    // SUPERSEDED (FIX, Dec 25; the menu review's piece E: Recent is gone, the one list's Pages tab holds her Project's Pages, the Shelf tab the loose ones; one menu per row, the same three ways in)
    const ids = await app.evalJs("[...document.querySelectorAll('[data-onelist] [data-this-project] > li:not([data-deep])')].map((li) => li.getAttribute('data-entry-id'))");
    const rid = ids.includes('mn-b') ? 'mn-b' : ids[0];
    const rowSel = ROW(rid);
    const btn = `${rowSel} [data-row-more="${rid}"]`;
    //> const n = await app.evalJs(`document.querySelectorAll('.wz-reorg-recent-rows .wz-row-more').length`);
    const n = await app.evalJs(`document.querySelectorAll('[data-onelist] [data-this-project] > li:not([data-deep]) > .wz-row-more').length`);
    const named = await app.evalJs(`document.querySelector(${JSON.stringify(btn)})?.getAttribute('aria-label') || ''`);
    //> ok(`M1 [${name}]: every Recent row has one "more" button, named for its row`, n >= 2 && n === ids.length && /^More for .+/.test(named), { n, ids, named });
    ok(`M1-2 [${name}]: every Page row of the list has one "more" button, named for its row`, n >= 2 && n === ids.length && /^More for .+/.test(named), { n, ids, named });

    const page0 = await app.evalJs(PAGE);
    await click(app, btn); await sleep(400);
    const byButton = await app.evalJs(LIST);
    await esc(app); await sleep(300);
    await rightClick(app, `${rowSel} .wz-reorg-list-open`); await sleep(400);
    const byRight = await app.evalJs(LIST);
    await esc(app); await sleep(300);
    // PARKED (TRUST, Dec 19; Nick, 12:54 pm: a Recent Page's list also holds Move, Copy To and, in a Project, Add to This Project): the list is no longer three rows. Successor below, same claim (the right-click opens the SAME list as the button), the new list.
    // PARKED (was "M2 [${name}]: a right-click opens the same list as the button (open, pin, trash)"): ok(`M2 [${name}]: a right-click opens the same list as the button (open, pin, trash)`, byButton.length === 3 && same(byButton, byRight) && /^Open/.test(byButton[0]) && /^(Un)?[Pp]in/.test(byButton[1]) && /^Trash/.test(byButton[2]), { byButton, byRight });
    //> ok(`M2 [${name}]: a right-click opens the same list as the button (open, pin, move, copy to, [add to this project], trash)`, byButton.length >= 5 && byButton.length <= 6 && same(byButton, byRight) && /^Open/.test(byButton[0]) && /^(Un)?[Pp]in/.test(byButton[1]) && /^Move/.test(byButton[2]) && /^Copy/.test(byButton[3]) && /^Trash/.test(byButton[byButton.length - 1]), { byButton, byRight });
    //> ok(`M2-2 [${name}]: a right-click opens the same list as the button (open, pin, move, copy to ... trash)`, byButton.length >= 5 && same(byButton, byRight) && /^Open/.test(byButton[0]) && /^(Un)?[Pp]in/.test(byButton[1]) && /^Move/.test(byButton[2]) && /^Copy/.test(byButton[3]) && /^Trash/.test(byButton[byButton.length - 1]), { byButton, byRight });
    // (FIX, Dec 25: the list's menu has its own order - the same lines, read by name)
    ok(`M2-4 [${name}]: a right-click opens the same list as the button: Open first, Pin, Move, Copy To, Trash last`, same(byButton, byRight) && /^Open/.test(byButton[0]) && byButton.some((x) => /^(Un)?[Pp]in/.test(x)) && byButton.some((x) => /^Move/.test(x)) && byButton.some((x) => /^Copy/.test(x)) && /^Trash/.test(byButton[byButton.length - 1]), { byButton, byRight });

    await menuKey(app, `${rowSel} .wz-reorg-list-open`, 'key'); await sleep(400);
    const byKey = await app.evalJs(LIST);
    await esc(app); await sleep(300);
    await menuKey(app, `${rowSel} .wz-reorg-list-open`, 'f10'); await sleep(400);
    const byF10 = await app.evalJs(LIST);
    // PARKED (TRUST, Dec 19): as M2 above; successor, same claim, the new list.
    // PARKED (was "M3 [${name}]: the menu key and Shift+F10 open that list too"): ok(`M3 [${name}]: the menu key and Shift+F10 open that list too`, byButton.length === 3 && same(byKey, byButton) && same(byF10, byButton), { byKey, byF10 });
    //> ok(`M3 [${name}]: the menu key and Shift+F10 open that list too`, byButton.length >= 5 && byButton.length <= 6 && same(byKey, byButton) && same(byF10, byButton), { byKey, byF10 });
    ok(`M3-2 [${name}]: the menu key and Shift+F10 open that list too`, byButton.length >= 5 && same(byKey, byButton) && same(byF10, byButton), { byKey, byF10 });

    const shown = await app.evalJs("!!document.querySelector('.wz-ctx')");
    await esc(app); await sleep(300);
    const gone = await app.evalJs("!document.querySelector('.wz-ctx')");
    ok(`M4 [${name}]: Esc closes it, and the page never moved`, shown && gone && same(await app.evalJs(PAGE), page0), { shown, gone, page0 });

    // the first Page is pinned for her at the start (FIX's pin menu), so the row may say Unpin first: the press must flip it, and a second press flip it back
    const flip = async () => {
      await click(app, btn); await sleep(400);
      //> const was = (await app.evalJs(LIST))[1] || '';
      const was = (await app.evalJs(LIST)).find((x) => /^(Un)?[Pp]in/.test(x)) || '';
      //> await app.evalJs("document.querySelectorAll('.wz-ctx [role=\"menuitem\"]')[1]?.click(); null"); await sleep(600);
      await app.evalJs("[...document.querySelectorAll('.wz-ctx [role=\"menuitem\"]')].find((b) => /^(Un)?[Pp]in/.test((b.textContent || '').trim()))?.click(); null"); await sleep(600);
      await click(app, btn); await sleep(400);
      //> const now = (await app.evalJs(LIST))[1] || '';
      const now = (await app.evalJs(LIST)).find((x) => /^(Un)?[Pp]in/.test(x)) || '';
      await esc(app); await sleep(300);
      return { was, now };
    };
    const f1 = await flip();
    ok(`M5 [${name}]: the pin item flips the row's pin, and the list then says the opposite`, /^Pin/.test(f1.was) !== /^Pin/.test(f1.now) && /^(Un)?[Pp]in/.test(f1.now), f1);
    await flip();

    // the Shelf: loose pages
    await open(app, theme, 'reorg-unfiled');
    const sbtn = `${ROW('mn-s')} [data-row-more="mn-s"]`;
    await click(app, sbtn); await sleep(400);
    const shelf = await app.evalJs(LIST);
    await esc(app); await sleep(300);
    //> ok(`M2 [${name}]: the Shelf's row holds the same, with "Add to a project" between pin and trash`, shelf.length === 4 && /^Open/.test(shelf[0]) && /^(Un)?[Pp]in/.test(shelf[1]) && /project/i.test(shelf[2]) && /^Trash/.test(shelf[3]), shelf);
    //> ok(`M2-3 [${name}]: the Shelf tab's row holds its menu: open, pin, a way into a Project, trash at the foot`, shelf.length >= 4 && /^Open/.test(shelf[0]) && /^(Un)?[Pp]in/.test(shelf[1]) && shelf.some((x) => /project|move/i.test(x)) && /^Trash/.test(shelf[shelf.length - 1]), shelf);
    ok(`M2-5 [${name}]: the Shelf tab's row holds its menu: Open first, Pin, a way into a Project, Trash at the foot`, shelf.length >= 4 && /^Open/.test(shelf[0]) && shelf.some((x) => /^(Un)?[Pp]in/.test(x)) && shelf.some((x) => /project/i.test(x)) && /^Trash/.test(shelf[shelf.length - 1]), shelf);
  }
  ok('M6: not a word of any stored page changed', same(await app.evalJs(TEXTS), before));
});

let bad = 0;
for (const c of checks) { console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}${c.pass ? '' : `  -- ${c.detail.slice(0, 500)}`}`); if (!c.pass) bad += 1; }
console.log(bad ? `\nMENUS-NOV30 VERIFY: FAIL - ${bad}/${checks.length} failed` : `\nMENUS-NOV30 VERIFY: PASS (${checks.length} checks)`);
process.exit(bad || !checks.length ? 1 : 0);

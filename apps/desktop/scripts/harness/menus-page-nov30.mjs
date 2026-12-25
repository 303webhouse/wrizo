// THE PAGE'S OWN MENU (POLISH; Nick, Dec 1, "defaults"; Fable's 10:47 am and 10:19 pm entries; claude/nov30-review-plan.md section 4):
// a right-click on SELECTED words offers what the B I U bar offers, and nothing that hides the browser's own spelling suggestions.
// Read live in each theme on the redesign as it ships (?reorg=1), at 1366 x 768, on a Page of a Project in Draft.
//
// SUPERSEDED (POLISH, Dec 16; Fable's order of 6:20 pm: the new Text tab is on for everyone, and with it Copy All is last in this menu, TV16; P1 and P4 count four). The line as it stood, verbatim:
// //   P1  right-click on a selection of two words or more, with the pointer on it: a menu opens with Bold, Italic and Underline, and it is an overlay (the page never moved)
//   P1  right-click on a selection of two words or more, with the pointer on it: a menu opens with Bold, Italic, Underline and, last, Copy All, and it is an overlay (the page never moved)
//   P2  Bold, from the menu, does what the bar's B does: the same words are wrapped, and nothing else changed
//   P3  the browser keeps its own menu where ours would hide spelling suggestions: a single selected word, a caret, and a click off the selection open nothing of ours (the event is not cancelled)
//   P4  the menu key and Shift+F10 open it for the same selection
//   P5  Free Write has no format, so a selection there keeps the browser's menu
//
// Run (repo root; the Actions harness, or a box turn):  node apps/desktop/scripts/harness/menus-page-nov30.mjs
import { withHarness } from '../runtime-verify.mjs';

const checks = [];
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail: typeof detail === 'string' ? detail : JSON.stringify(detail) });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const THEMES = [['plateau', 'Arbor'], ['flux', 'Flux'], ['machina', 'Machina']];
const chosen = (list) => ['Cut', 'Copy', 'Paste', 'Bold', 'Italic', 'Underline'].every((w, i) => (list[i] ?? '').startsWith(w)) && list.includes('Comment') && !list.some((x) => /page text/.test(x));

const TEXT_OF = "(() => { if (window.wrizoFlushNow) window.wrizoFlushNow(); return (JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]')).find((e) => e.id === 'pg-1')?.text ?? null; })()";
const PAGE = "(() => { const e = document.querySelector('.mode-page'); if (!e) return null; const r = e.getBoundingClientRect(); return [r.left, r.top, r.width, r.height].map(Math.round); })()";
// SUPERSEDED (icons before words, Nick Dec 4; Fable, Dec 5: these menus draw marks and swatches, and each one's name is on it for a screen reader). As it stood, verbatim:
// const LIST = "[...document.querySelectorAll('.wz-ctx [role=\"menuitem\"]')].map((b) => (b.textContent || '').trim())";
const LIST = "[...document.querySelectorAll('.wz-ctx [role=\"menuitem\"]')].map((b) => b.getAttribute('aria-label') || (b.textContent || '').trim())";
const esc = (app) => app.evalJs("window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })); null");
// select the text node's characters [from, to) of the editor
const select = (app, from, to) => app.evalJs(`(() => {
  const ed = document.querySelector('.forward-only-editor'); if (!ed) return false;
  ed.focus();
  const w = document.createTreeWalker(ed, NodeFilter.SHOW_TEXT); const n = w.nextNode(); if (!n) return false;
  const r = document.createRange(); r.setStart(n, ${from}); r.setEnd(n, ${to});
  const s = window.getSelection(); s.removeAllRanges(); s.addRange(r); return true; })()`);
const caret = (app, at) => app.evalJs(`(() => {
  const ed = document.querySelector('.forward-only-editor'); const w = document.createTreeWalker(ed, NodeFilter.SHOW_TEXT); const n = w.nextNode();
  const r = document.createRange(); r.setStart(n, ${at}); r.collapse(true); const s = window.getSelection(); s.removeAllRanges(); s.addRange(r); return true; })()`);
// right-click at the middle of the selection (on = true) or well below it (on = false); resolves to whether the event was cancelled (the browser's menu suppressed)
const rightClick = (app, on) => app.evalJs(`(() => {
  const ed = document.querySelector('.forward-only-editor'); const s = window.getSelection();
  const r = s.rangeCount ? s.getRangeAt(0) : null; const b = r ? [...r.getClientRects()][0] : null;
  const er = ed.getBoundingClientRect();
  const x = b && ${on} ? b.left + b.width / 2 : er.right - 12, y = b ? b.top + b.height / 2 : er.top + 10;
  const ev = new MouseEvent('contextmenu', { bubbles: true, cancelable: true, clientX: x, clientY: y, button: 2 });
  return !ed.dispatchEvent(ev); })()`);
const key = (app, how) => app.evalJs(`(() => { const ed = document.querySelector('.forward-only-editor'); const ev = new KeyboardEvent('keydown', ${how === 'f10' ? "{ key: 'F10', shiftKey: true, bubbles: true, cancelable: true }" : "{ key: 'ContextMenu', bubbles: true, cancelable: true }"}); return !ed.dispatchEvent(ev); })()`);

async function open(app, theme, mode) {
  await app.evalJs(`window.wrizoTheme.set('${theme}'); localStorage.setItem('wrizo-mode-page-pg-1', '${mode}'); history.replaceState(null, '', '/?reorg=1#/page/pg-1'); null`);
  await app.reload();
  await app.waitFor("!!document.querySelector('.forward-only-editor')", { label: 'the page', timeout: 20000 }).catch(() => {});
  await sleep(1200);
}

// the plain words, put back from the Desk (a route with no flush handler: the harness seeding law), then the page in `mode`
async function fresh(app, theme, mode) {
  await app.evalJs("history.replaceState(null, '', '/#/'); null"); await app.reload();
  await app.waitFor("!!document.querySelector('.wz-arrival')", { label: 'Desk', timeout: 20000 }).catch(() => {});
  await app.evalJs("window.wrizoPatchEntry('pg-1', { text: 'Alpha beta gamma delta epsilon.' }); window.wrizoFlushNow(); null");
  await open(app, theme, mode);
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
    W.wrizoCreateJournalPage({ id: 'pg-1', text: 'Alpha beta gamma delta epsilon.', createdAt: '2026-04-01T00:00:00.000Z', source: 'page', origin: 'project', projectId: p.id, orderIndex: 0 });
    W.wrizoFlushNow();
    return true;
  })()`);

  for (const [theme, name] of THEMES) {
    await fresh(app, theme, 'drafting');
    const page0 = await app.evalJs(PAGE);

    await select(app, 0, 10); await sleep(300);             // "Alpha beta"
    const cancelled = await rightClick(app, true); await sleep(400);
    const list = await app.evalJs(LIST);
    // SUPERSEDED (as above). The lines as they stood, verbatim:
    // ok(`P1 [${name}]: a right-click on two selected words opens Bold, Italic, Underline, and the page never moved`,
    //   cancelled && list.length === 3 && /^Bold/.test(list[0]) && /^Italic/.test(list[1]) && /^Underline/.test(list[2]) && same(await app.evalJs(PAGE), page0), { cancelled, list });
    // PARKED (TRUST, Dec 25; the one right-click, piece G: chosen words get a bar of Cut, Copy, Paste, B, I, U, then the marks; Copy All stands on bare paper, one-right-click-live C9), the old lines verbatim:
    //>ok(`P1 [successor] [${name}]: a right-click on two selected words opens Bold, Italic, Underline and Copy All, and the page never moved`,
    //>cancelled && list.length === 4 && /^Bold/.test(list[0]) && /^Italic/.test(list[1]) && /^Underline/.test(list[2]) && /^(Copy|Clone) page text/.test(list[3]) && same(await app.evalJs(PAGE), page0), { cancelled, list });
    ok(`P1 [one right-click] [${name}]: two selected words open Cut, Copy, Paste, Bold, Italic, Underline and Comment, with no Copy All, and the page never moved`,
      cancelled && chosen(list) && same(await app.evalJs(PAGE), page0), { cancelled, list });
    // the same menu, Bold picked (the bar's B through the bar's door)
    // SUPERSEDED (icons before words, Nick Dec 4; Fable, Dec 5: these menus draw marks and swatches, and each one's name is on it for a screen reader). As it stood, verbatim:
    // await app.evalJs("[...document.querySelectorAll('.wz-ctx [role=\"menuitem\"]')].find((b) => /^Bold/.test(b.textContent || ''))?.click(); null");
    await app.evalJs("[...document.querySelectorAll('.wz-ctx [role=\"menuitem\"]')].find((b) => /^Bold/.test(b.getAttribute('aria-label') || b.textContent || ''))?.click(); null");
    // the editor saves a beat after the edit: wait for the words to be stored, then read them
    await app.waitFor(`String(${TEXT_OF}).includes('**')`, { label: 'Bold stored', timeout: 8000 }).catch(() => {});
    const text = await app.evalJs(TEXT_OF);
    const seen = await app.evalJs("({ html: (document.querySelector('.forward-only-editor')?.innerHTML || '').slice(0, 300), sel: String(window.getSelection()), active: document.activeElement?.className || '', mode: document.querySelector('.reorg-top .desk-mode-tab[aria-selected=\"true\"]')?.getAttribute('data-mode-key') })");
    ok(`P2 [${name}]: Bold from the menu wraps those words, as the bar's B does`, /\*\*Alpha beta\*\*/.test(text || '') && /gamma delta epsilon\.$/.test(text || ''), { text, list, seen });

    // Bold marked the words and split the editor's text: the plain-word cases start from fresh words
    await fresh(app, theme, 'drafting');
    await select(app, 0, 5); await sleep(300);              // one word
    const one = await rightClick(app, true); await sleep(300);
    const oneOpen = await app.evalJs("!!document.querySelector('.wz-ctx')");
    await caret(app, 3); await sleep(200);
    const car = await rightClick(app, true); await sleep(300);
    const carOpen = await app.evalJs("!!document.querySelector('.wz-ctx')");
    await select(app, 0, 10); await sleep(200);
    const off = await rightClick(app, false); await sleep(300);
    const offOpen = await app.evalJs("!!document.querySelector('.wz-ctx')");
    ok(`P3 [${name}]: a single word, a caret and a click off the selection keep the browser's own menu`, !one && !oneOpen && !car && !carOpen && !off && !offOpen, { one, oneOpen, car, carOpen, off, offOpen });

    await select(app, 0, 10); await sleep(300);
    const k1 = await key(app, 'key'); await sleep(300);
    const byKey = await app.evalJs(LIST);
    await esc(app); await sleep(300);
    await select(app, 0, 10); await sleep(300);
    const k2 = await key(app, 'f10'); await sleep(300);
    const byF10 = await app.evalJs(LIST);
    await esc(app); await sleep(300);
    // SUPERSEDED (as above). The line as it stood, verbatim:
    // ok(`P4 [${name}]: the menu key and Shift+F10 open it for the selection`, k1 && k2 && byKey.length === 3 && same(byKey, byF10), { k1, k2, byKey, byF10 });
    // PARKED (TRUST, Dec 25; as at P1), the old line verbatim:
    //>ok(`P4 [successor] [${name}]: the menu key and Shift+F10 open it for the selection, Copy All last`, k1 && k2 && byKey.length === 4 && /^(Copy|Clone) page text/.test(byKey[3]) && same(byKey, byF10), { k1, k2, byKey, byF10 });
    ok(`P4 [one right-click] [${name}]: the menu key and Shift+F10 open the same menu for the selection`, k1 && k2 && chosen(byKey) && same(byKey, byF10), { k1, k2, byKey, byF10 });

    await open(app, theme, 'journal');
    await app.evalJs("document.querySelector('.reorg-top .desk-mode-tab[data-mode-key=\"freewrite\"]')?.click(); null"); await sleep(1200);
    await select(app, 0, 10); await sleep(300);
    const fw = await rightClick(app, true); await sleep(300);
    const fwOpen = await app.evalJs("!!document.querySelector('.wz-ctx')");
    ok(`P5 [${name}]: in Free Write a selection keeps the browser's menu (there is no format there)`, !fw && !fwOpen, { fw, fwOpen });

  }
});

let bad = 0;
for (const c of checks) { console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}${c.pass ? '' : `  -- ${c.detail.slice(0, 500)}`}`); if (!c.pass) bad += 1; }
console.log(bad ? `\nMENUS-PAGE-NOV30 VERIFY: FAIL - ${bad}/${checks.length} failed` : `\nMENUS-PAGE-NOV30 VERIFY: PASS (${checks.length} checks)`);
process.exit(bad || !checks.length ? 1 : 0);

// FIX-BOARD-NOTES-DEC22 - a BOARD's Back menu reads "Notes, Feedback", as a Page's does (Fable, Dec 22: "Since Dec 9 that tab is Notes. On a Board it reads Notes, then Feedback, as on a Page"; it read
// "Feedback · Sources" in every theme: a Board keeps the two-tab row, which still used the theme's old links word).
//
//   B1  Board, each theme (Machina, Flux, Arbor, Nomad): the first two tabs read Notes, Feedback, in that order; no tab reads Sources; the "?" on the row speaks of Notes
//   B2  the Notes tab is still the links pane: pressing each tab chooses it
//   B3  two tabs and no third (Fable, Dec 22, 7:48 pm: Arbor's Board tab "Board" is what is left of an older drawing; what it lists joins Notes, as in the other three themes)
//   B4  the row is read aloud as "Notes and Feedback", and its "?" says what Notes holds (Fable, Dec 22: two of the odd lines go now); the same words beside a Page's Notes in Flux and Arbor
//   P1  a Page's Back is as it was: Plan, Notes, Feedback
// Run: node scripts/harness/fix-board-notes-dec22.mjs   (from apps/desktop; Actions, or a box turn: it drives a browser)
import { withHarness } from '../runtime-verify.mjs';
import { oldSign } from '../menu-at.mjs';

process.env.WS_MACHINA2 = 'default';
process.env.WS_ARBOR2 = 'default';
process.env.WS_FLUX3 = 'default';
process.env.WS_REORG = '1';
process.env.WS_PLACE = '1';

const checks = [];
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail: typeof detail === 'string' ? detail : JSON.stringify(detail) });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const READ = `(() => {
  const tabs = [...document.querySelectorAll('.wz-drawer-tab[id^="wz-tutor-tab-"]')].filter((t) => t.getBoundingClientRect().width > 0);
  const help = document.querySelector('.wz-tutor-panel .wz-drawer-tabnotes .wz-help');
  const inPane = document.querySelector('.wz-tutor-panel .wz-links-pane .wz-help');
  return { theme: document.documentElement.getAttribute('data-theme'), open: document.querySelector('.wz-tutor-panel')?.getAttribute('data-open'),
    rowName: document.getElementById('wz-tutor-tab-links')?.closest('[role="tablist"]')?.getAttribute('aria-label') ?? null,   // the row holding the tab: Arbor's cloth tabs stand outside the panel
    paneHelp: inPane ? inPane.getAttribute('aria-label') : null,
    boards: [...document.querySelectorAll('.wz-tutor-panel .wz-links-pane [data-graft-group="Boards"] .wz-links-label')].map((e) => (e.textContent || '').trim()),
    ids: tabs.map((t) => t.id.replace('wz-tutor-tab-', '')), words: tabs.map((t) => (t.textContent || '').trim()), chosen: tabs.find((t) => t.getAttribute('aria-selected') === 'true')?.id.replace('wz-tutor-tab-', '') ?? null,
    help: help ? (help.getAttribute('aria-label') || help.getAttribute('data-tip') || '') : null };
})()`;

await withHarness(async (app) => {
  const press = async (sel) => { { const by = await oldSign(app, sel); if (by !== null) return by; }   /* NOMAD, Dec 26: Nomad's one floating sign (scripts/menu-at.mjs) */
    const p = await app.evalJs(`(() => { const e = document.querySelector(${JSON.stringify(sel)}); if (!e) return null; const r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; })()`);
    if (!p) return false;
    await app.mouseMove(p.x, p.y); await app.mouseDown(p.x, p.y); await app.mouseUp(p.x, p.y); await sleep(700);
    return true;
  };
  const open = async (theme, id) => {
    await app.emulateDpr(1, 1366, 768);
    await app.goto('/');
    await app.evalJs(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','4'); localStorage.setItem('wrizo-theme', '${theme}'); ${theme === 'nomad' ? "localStorage.setItem('wrizo-nomad','1');" : ''} null`);
    await app.reload();
    await app.waitFor('!!window.wrizoCreateJournalPage', { label: 'the seams', timeout: 20000 });
    await app.evalJs(`(() => { const W = window;
      W.wrizoCreateJournalPage({ id: 'bn-b', text: 'Plot board', createdAt: '2026-04-01T00:00:00.000Z', source: 'page', origin: 'loose', pageType: 'board', boxes: [{ id: 'c1', kind: 'text', text: 'Alpha', x: 0.02, y: 0.05, w: 0.22, h: 0.12, z: 0 }] });
      W.wrizoCreateJournalPage({ id: 'bn-p', text: 'A page of words.', createdAt: '2026-04-02T00:00:00.000Z', source: 'page', origin: 'loose' });
      W.wrizoCreateJournalPage({ id: 'bn-b2', text: 'Second board', createdAt: '2026-04-03T00:00:00.000Z', source: 'page', origin: 'loose', pageType: 'board', boxes: [{ id: 'd1', kind: 'text', text: 'Beta', x: 0.02, y: 0.05, w: 0.22, h: 0.12, z: 0 }] });
      W.wrizoAddPageLink('bn-b', { bEntryId: 'bn-b2' });   // the first Board is joined to a second one: what the old Board tab listed (a link, the pane's own rows; a pin makes none)
      W.wrizoFlushNow(); return null; })()`);
    await app.evalJs(`history.replaceState(null, '', '/?reorg=1${theme === 'nomad' ? '&nomad=1' : ''}#/page/${id}'); null`);
    await app.reload();
    await app.waitFor("!!document.querySelector('.wz-tutor-grip, .wz-tutor-panel, .board-canvas') && !document.querySelector('.wz-splash')", { label: `${theme} ${id}`, timeout: 20000 });
    await sleep(1500);
    const shut = () => app.evalJs("document.querySelector('.wz-tutor-panel')?.getAttribute('data-open') !== 'true'");
    if (await shut()) { await press('.wz-tutor-grip'); await sleep(800); await app.mouseMove(2, 2); await sleep(300); }
    // Nomad's wide Board opens its Back from the land, not from a handle: Ctrl ] opens it (Fable, Dec 22)
    if (await shut()) { const p = { key: ']', code: 'BracketRight', windowsVirtualKeyCode: 221, nativeVirtualKeyCode: 221, modifiers: 2 }; await app.cdp('Input.dispatchKeyEvent', { type: 'rawKeyDown', ...p }); await app.cdp('Input.dispatchKeyEvent', { type: 'keyUp', ...p }); await sleep(900); }
  };

  const NOTES_SAYS = 'What you have gathered: notes, sources, and the Pages and Boards joined to this one.';
  // the "?" of the Notes tab, wherever the theme draws it (beside the tabs, or in the pane), pressed; its note read
  const readNote = async () => {
    const sel = await app.evalJs("['.wz-tutor-panel .wz-drawer-tabnotes .wz-help', '.wz-tutor-panel .wz-links-pane .wz-help'].find((s) => [...document.querySelectorAll(s)].some((e) => e.getBoundingClientRect().width > 0)) ?? null");
    if (!sel) return { label: null, text: '' };
    const label = await app.evalJs(`document.querySelector(${JSON.stringify(sel)}).getAttribute('aria-label')`);
    await press(sel);
    const text = await app.evalJs("(document.querySelector('.wz-help-pop')?.textContent || '').trim()");
    await press(sel);
    return { label, text };
  };

  for (const theme of ['machina', 'flux', 'plateau', 'nomad']) {
    try {
      await open(theme, 'bn-b');
      // PARKED, NOT DELETED (NOMAD, Dec 25; Nick's menu drawing, live with L120: a Board's Back has no tab row and no "?"; its two squares, Bring In and Feedback, are its tabs; board-frame-dec25 B3). As it stood:
      //> const r = await app.evalJs(READ);
      //> ok(`B1 ${theme}: a Board's Back is open on its tab row (the scenario is what it says)`, r.theme === theme && r.open === 'true' && r.ids.length >= 2, r);
      //> ok(`B1 ${theme}: it reads Notes, then Feedback`, r.words[0] === 'Notes' && r.words[1] === 'Feedback', r);
      //> ok(`B1 ${theme}: no tab reads Sources`, r.words.length >= 2 && !r.words.includes('Sources'), r);
      //> ok(`B1 ${theme}: the "?" on the row speaks of Notes`, r.help === null || (/Notes/.test(r.help) && !/Sources/.test(r.help)), r);
      //> // B2 - each of the two is still its own tab
      //> await press('#wz-tutor-tab-links'); const a = await app.evalJs(READ);
      //> await press('#wz-tutor-tab-tutor'); const b = await app.evalJs(READ);
      //> ok(`B2 ${theme}: pressing Notes chooses the links pane, pressing Feedback the Tutor's`, a.chosen === 'links' && b.chosen === 'tutor', { a: a.chosen, b: b.chosen });
      //> ok(`B3 ${theme}: two tabs and no third`, r.ids.join() === 'links,tutor', r);
      //> ok(`B3 ${theme}: a Board this one is on is listed in Notes`, a.boards.includes('Second board'), a);
      //> ok(`B4 ${theme}: the row is read aloud as "Notes and Feedback"`, r.rowName === 'Notes and Feedback', r);
      //> await press('#wz-tutor-tab-links');
      //> const note = await readNote();
      //> ok(`B4 ${theme}: its "?" says what Notes holds`, note.label === 'What is Notes?' && note.text.includes(NOTES_SAYS), note);
      // [successor] the two squares are the Back's tabs: their words, which one is lit, and what Bring In lists
      const SQ = "(() => { const s = [...document.querySelectorAll('.wz-edge-right [data-board-edge], [data-sign-of][data-side=\"right\"]')].filter((e) => e.getBoundingClientRect().width > 0); return { theme: document.documentElement.getAttribute('data-theme'), open: document.querySelector('.wz-tutor-panel')?.getAttribute('data-open'), ids: s.map((e) => e.dataset.boardEdge ?? e.dataset.signOf), words: s.map((e) => (e.getAttribute('aria-label') || e.textContent || '').trim()), lit: s.filter((e) => e.getAttribute('aria-pressed') === 'true').map((e) => e.dataset.boardEdge ?? e.dataset.signOf), rows: [...document.querySelectorAll('.wz-tutor-panel [role=tablist]')].filter((e) => e.getBoundingClientRect().width > 0).length, help: [...document.querySelectorAll('.wz-tutor-panel .wz-help')].filter((e) => e.getBoundingClientRect().width > 0 && /Sources/.test(e.getAttribute('aria-label') || '')).length, boards: [...document.querySelectorAll('.wz-tutor-panel .wz-links-pane [data-graft-group=Boards] .wz-links-label')].map((e) => (e.textContent || '').trim()) }; })()";
      if (!(await app.evalJs(SQ)).lit.includes('bring')) await press('[data-board-edge=bring]');
      const a = await app.evalJs(SQ); await press('[data-board-edge=feedback]'); const b = await app.evalJs(SQ);
      // SUCCESSOR (Fable, Dec 31; Nick, 5:41 pm: "The "Bring In" menu should just say "Import""; its panel is a list with four kinds at its head, components/board/ImportHere.tsx). The old line, verbatim:
      //> ok(`B1 [successor] ${theme}: a Board's two squares read Bring In, then Feedback, and nothing there says Sources`, a.theme === theme && a.open === 'true' && a.ids.join() === 'bring,feedback' && a.words.join() === 'Bring In,Feedback' && a.rows === 0 && a.help === 0, a);
      ok(`B1 [successor] ${theme}: a Board's two squares read Import, then Feedback, and nothing there says Sources`, a.theme === theme && a.open === 'true' && a.ids.join() === 'bring,feedback' && a.words.join() === 'Import,Feedback' && a.rows === 1 && a.help === 0, a);   // one row at its head: Page, Board, Note, World
      ok(`B2 [successor] ${theme}: each opens its own, and one is lit at a time`, a.lit.join() === 'bring' && b.lit.join() === 'feedback' && b.open === 'true', { a: a.lit, b: b.lit, open: b.open });
      // SUCCESSOR (Fable, Dec 31: the same list, under Board). The old line, verbatim:
      //> ok(`B3 [successor] ${theme}: a Board this one is on is listed in Bring In`, a.boards.includes('Second board'), a);
      await press('[data-board-edge=bring]'); await press('[data-import-kind=board]'); const listed = await app.evalJs("[...document.querySelectorAll('.wz-imp [data-import-row]')].map((e) => e.textContent.trim())");
      ok(`B3 [successor] ${theme}: a Board this one is on is listed in Import, under Board`, listed.some((w) => w.includes('Second board')), listed);
    } catch (e) { ok(`B1 ${theme}: the scenario ran`, false, String(e && e.message || e).slice(0, 300)); }
    try {
      await open(theme, 'bn-p');
      const r = await app.evalJs(READ);
      if (theme === 'nomad') r.words = await app.evalJs("[...document.querySelectorAll('[data-sign-of][data-side=\"right\"] > span')].map((e) => e.textContent.trim())");   // NOMAD, Dec 26: in Nomad they stand round the one floating sign
      ok(`P1 ${theme}: a Page's Back still reads Plan, Notes, Feedback`, r.words.slice(0, 3).join(',') === 'Plan,Notes,Feedback', r);
      // PARKED, NOT DELETED (NOMAD, Dec 25; Nick's menu drawing, live with L120: a Board's Back has no tab row and no "?"; its two squares, Bring In and Feedback, are its tabs; board-frame-dec25 B3. A menu's head has its word and the × alone). As it stood:
      //> if (theme === 'flux' || theme === 'plateau') {   // the two that draw a "?" in a Page's Notes
      //>   await press('#wz-tutor-tab-links');
      //>   const note = await readNote();
      //>   ok(`P2 ${theme}: the "?" in a Page's Notes says the same`, note.label === 'What is Notes?' && note.text.includes(NOTES_SAYS), note);
      //> }

    } catch (e) { ok(`P1 ${theme}: the scenario ran`, false, String(e && e.message || e).slice(0, 300)); }
  }
});

for (const c of checks) console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}  [${c.detail}]`);
const pass = checks.length > 0 && checks.every((c) => c.pass);
console.log(`BOARD-NOTES VERIFY: ${pass ? 'PASS' : 'FAIL'} (${checks.filter((c) => c.pass).length}/${checks.length})`);
process.exit(pass ? 0 : 1);

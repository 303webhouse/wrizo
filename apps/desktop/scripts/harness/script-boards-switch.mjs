// SCRIPT, the Boards switch on a screenplay (Fable, Dec 1, 11:30 am: "it opens the Page's Plan Board, as on prose"). Seeded through the app's own seams, pressed with a real mouse.
//   SWITCH  (each theme) a screenplay's mode strip ends in the Boards switch, in the same word as a prose page's
//   OPENS   pressing it makes the page's Plan Board once, pairs it with the page and opens it, with the words she typed a moment before saved
//   SAME    pressing it again from the page opens that same Board: no second one
//   HOME    the Board's door back returns to her screenplay
//   PRIM    (control) the switch leaves the sheet where a screenplay without it had it: same left, top and width
//
// Run (repo root; the Actions harness, or a box turn):  node apps/desktop/scripts/harness/script-boards-switch.mjs
import { withHarness } from '../runtime-verify.mjs';

process.env.WS_PLACE = '1';
process.env.WS_REORG = '1';
const checks = [];
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail: typeof detail === 'string' ? detail : JSON.stringify(detail) });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const q = (s) => JSON.stringify(s);

const DOOR = `(() => { const strip = document.querySelector('.reorg-top .desk-mode-strip'); const d = strip?.querySelector('[data-page-plan-door]'); const tabs = strip ? [...strip.querySelectorAll('[data-mode-key]')] : [];
  if (!d) return { has: false, tabs: tabs.length }; const r = d.getBoundingClientRect(), last = tabs[tabs.length - 1]?.getBoundingClientRect();
  return { has: true, word: d.textContent.trim(), after: !!last && r.left >= last.right - 1, seen: r.width > 0 && r.right <= innerWidth, tabs: tabs.length }; })()`;
const SHEET = "(() => { const s = document.querySelector('.script-sheet'); if (!s) return null; const r = s.getBoundingClientRect(); return [Math.round(r.left), Math.round(r.top), Math.round(r.width)]; })()";
const BOARDS = "(() => { const all = JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]'); const page = all.find((e) => e.id === 'sc-1'); return { found: !!page, boards: all.filter((e) => e.pageType === 'board' && !e.deletedAt && !/^(journal|shelf)/i.test(e.id) && !e.systemKind).map((e) => e.id), plan: page?.planBoardId ?? null, text: page?.text ?? '' }; })()";

await withHarness(async (app) => {
  const press = async (sel) => {
    const p = await app.evalJs(`(() => { const e = document.querySelector(${q(sel)}); if (!e || e.disabled) return null; const r = e.getBoundingClientRect(); return { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) }; })()`);
    if (!p) return false;
    // after typing the toolbar is receded: she moves onto it, it comes back, and then she presses
    for (const dx of [-60, -8, 0]) { await app.cdp('Input.dispatchMouseEvent', { type: 'mouseMoved', x: p.x + dx, y: p.y, buttons: 0, pointerType: 'mouse' }); await sleep(120); }
    await app.waitFor(`!!document.querySelector('.desk-frame-host[data-chrome-receded="false"]')`, { label: 'the toolbar', timeout: 4000 }).catch(() => {});
    await sleep(300);
    await app.cdp('Input.dispatchMouseEvent', { type: 'mousePressed', x: p.x, y: p.y, button: 'left', buttons: 1, clickCount: 1, pointerType: 'mouse' });
    await app.cdp('Input.dispatchMouseEvent', { type: 'mouseReleased', x: p.x, y: p.y, button: 'left', buttons: 0, clickCount: 1, pointerType: 'mouse' });
    await sleep(500);
    return true;
  };
  // her rows as stored: the app is asked to write first, once its seam is there
  const boards = async () => {
    await app.waitFor("typeof window.wrizoFlushNow === 'function'", { label: 'the flush seam', timeout: 20000 });
    await app.evalJs('window.wrizoFlushNow(); null');
    return app.evalJs(BOARDS);
  };
  const open = async (theme) => {
    await app.emulateDpr(1, 1366, 768);
    await app.goto('/');
    await app.evalJs(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','4'); localStorage.setItem('wrizo-theme',${q(theme)}); null`);
    await app.reload();
    await app.waitFor("!!document.querySelector('.wz-arrival')", { label: 'Desk', timeout: 20000 });
    await app.waitFor("!document.querySelector('.wz-splash')", { label: 'splash gone', timeout: 15000 }).catch(() => {});
    await app.waitFor("(JSON.parse(localStorage.getItem('writer-studio-drawers') || '[]')).some((d) => /^top-drawer-/.test(d.id))", { label: 'Top Drawer', timeout: 30000 });
    await app.evalJs(`(() => {
      const W = window;
      const work = W.wrizoCreateDrawer('Work');
      const doc = W.wrizoCreateProject('The Long Day'); W.wrizoSetProjectDrawer(doc.id, work.id);
      const heading = { id: 'h', t: 'scene', text: 'INT. KITCHEN - DAY' }, body = [{ id: 'a', t: 'action', text: 'She waits.' }];
      W.wrizoCreateJournalPage({ id: 'sc-1', text: 'INT. KITCHEN - DAY\\n\\nShe waits.', createdAt: '2026-04-01T00:00:01.000Z', source: 'page', origin: 'project', pageType: 'script', projectId: doc.id, orderIndex: 0 });
      W.wrizoPatchEntry('sc-1', { script: { v: 1, scenes: [{ id: 'h', heading, body }] } });
      W.wrizoCreateJournalPage({ id: 'pr-1', text: 'A prose page.', createdAt: '2026-04-01T00:00:02.000Z', source: 'page', origin: 'project', projectId: doc.id, orderIndex: 1 });
      W.wrizoFlushNow();
      return null;
    })()`);
    await app.evalJs("history.replaceState(null, '', '/?reorg=1#/page/pr-1'); null");
    await app.reload();
    await app.waitFor("!!document.querySelector('.reorg-top .desk-mode-strip')", { label: 'the prose page', timeout: 15000 }).catch(() => {});
    await sleep(900);
    const prose = await app.evalJs(DOOR);
    await app.evalJs("location.hash = '#/page/sc-1'; null");
    await app.waitFor("!!document.querySelector('.script-sheet .script-el') && !!document.querySelector('.reorg-top .desk-mode-strip')", { label: 'the screenplay', timeout: 15000 }).catch(() => {});
    await sleep(900);
    return prose;
  };

  for (const theme of ['machina', 'plateau', 'flux']) {
    const prose = await open(theme);
    const door = await app.evalJs(DOOR);
    ok(`SWITCH ${theme}: a screenplay's mode strip ends in the Boards switch, in a prose page's word`, !!prose?.has && !!door?.has && door.word === prose.word && door.after && door.seen, { prose, door });
  }

  await open('machina');
  const stood = await app.evalJs(SHEET);
  const had = await boards();
  await press('.script-sheet .script-el[data-doc-index="1"]');
  await app.evalJs("(() => { const a = document.querySelector('.script-sheet .script-el-active'); if (!a) return null; a.focus(); const r = document.createRange(); r.selectNodeContents(a); r.collapse(false); const s = getSelection(); s.removeAllRanges(); s.addRange(r); return null; })()");
  await app.cdp('Input.insertText', { text: ' Still.' });
  await sleep(150);
  const pressed = await press('.reorg-top [data-page-plan-door]');
  await app.waitFor("!!document.querySelector('.reorg-top[data-reorg-top=\"board\"]') || !!document.querySelector('.board-canvas-wrap')", { label: 'the Board', timeout: 6000 }).catch(() => {});
  await sleep(700);
  const hash = await app.evalJs('location.hash');
  const now = await boards();
  ok('OPENS: pressing it makes the Plan Board once, pairs it and opens it, her last words saved', pressed && had.found && had.plan === null && !!now.plan && hash === `#/page/${now.plan}` && now.boards.includes(now.plan) && now.boards.length === had.boards.length + 1 && /She waits\. Still\./.test(now.text),
    { had, now, hash });

  await app.evalJs("location.hash = '#/page/sc-1'; null");
  await app.waitFor("!!document.querySelector('.script-sheet .script-el') && !!document.querySelector('.reorg-top [data-page-plan-door]')", { label: 'back on the page', timeout: 8000 }).catch(() => {});
  await sleep(900);
  await press('.reorg-top [data-page-plan-door]');
  await sleep(900);
  const again = await boards();
  const hash2 = await app.evalJs('location.hash');
  ok('SAME: pressing it again opens that same Board, and makes no other', !!now.plan && again.plan === now.plan && hash2 === `#/page/${now.plan}` && again.boards.length === now.boards.length, { again, hash2 });

  // SUPERSEDED (Dec 25, piece H: the Board's Pages door stands under More), verbatim:
  //> const home = await app.evalJs("(() => { const b = document.querySelector('[data-board-door=\"page\"]'); if (!b) return null; const word = b.textContent.trim(); b.click(); return word; })()");
  await app.evalJs("document.querySelector('[data-board-more]')?.click(); null"); await new Promise((r) => setTimeout(r, 400));
  const home = await app.evalJs("(() => { const b = document.querySelector('[data-board-door=\"page\"]'); if (!b) return null; const word = b.textContent.trim(); b.click(); return word; })()");
  await app.waitFor("location.hash === '#/page/sc-1'", { label: 'home', timeout: 6000 }).catch(() => {});
  await sleep(700);
  ok("HOME: the Board's door back returns to her screenplay", !!now.plan && hash2 === `#/page/${now.plan}` && !!home && (await app.evalJs('location.hash')) === '#/page/sc-1' && !!(await app.evalJs("document.querySelector('.script-sheet .script-el') ? true : null")), { door: home, hash: await app.evalJs('location.hash') });

  const after = await app.evalJs(SHEET);
  ok('PRIM (control): the sheet stands where it did', !!stood && JSON.stringify(stood) === JSON.stringify(after), { stood, after });
  return checks;
});

for (const c of checks) console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}${c.pass ? '' : `  [${String(c.detail).slice(0, 700)}]`}`);
const passed = checks.filter((c) => c.pass).length;
const EXPECTED = 7;
const counted = checks.length === EXPECTED;
if (!counted) console.log(`COUNT: ${checks.length} checks ran, ${EXPECTED} expected`);
console.log(passed === checks.length && counted ? `\nSCRIPT-BOARDS-SWITCH VERIFY: PASS (${checks.length} checks)` : `\nSCRIPT-BOARDS-SWITCH VERIFY: FAIL - ${checks.length - passed}/${checks.length} failed`);
process.exit(passed === checks.length && counted ? 0 : 1);

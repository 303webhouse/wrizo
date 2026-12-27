// INK - THE NEW SECTION BUG (Fable's order, Dec 17, 8:32 pm, item 4; Nick: "creating a new section ... closes the current page and menu, seems to open a new page, and no new 'Untitled Section' shows up in the Front menu.
// Creating a new section should simply swap out the current Page surface with a blank page, put the User's cursor in a spot to type out a new Section name in the Front menu, and give the User the impression they never left their original page.")
// Read live on the redesign (?reorg=1) at 2560 x 1250, Nick's window (Fable, Dec 17, 8:32 pm: that is the baseline), in all four themes: the Front menu's Parts tab, a Project of three Sections, "+ New Section" pressed
// with a real pointer. Run on Actions (never on the box without a grant):  node apps/desktop/scripts/harness/new-section-dec17.mjs
//   S1  the Front menu is still open on its Parts tab after "+ New Section"
//   S2  the list holds the three Sections she had and a fourth row, "Untitled …", last
//   S3  the page surface is a blank page of the same Doc, in the same place (its rect is the one she had)
//   S4  the cursor is in a field in that fourth row, ready for the name (not in the page, not nowhere)
//   S5  a name typed there and Enter reads on the row, writes no row of its own yet, and puts the cursor on the page
//   S6  her first words on the page make the Section: the Doc's last, named as she typed it, and its row reads the name
//   S7  nothing was written by "+ New Section" itself (the stored pages are the same three until a word is typed)
//   S8  pressing "+ New Section" again on the new Section makes no second page: the cursor goes back to its name
// MEASURE lines say what the press did: the address, whether the menu is open, the rows, where the cursor is, what is stored.
import { withHarness } from '../runtime-verify.mjs';
import { oldSign } from '../menu-at.mjs';

const checks = [];
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail: typeof detail === 'string' ? detail : JSON.stringify(detail) });
const THEMES = [['plateau', 'Arbor'], ['machina', 'Machina'], ['flux', 'Flux'], ['nomad', 'Nomad']];
const EXPECTED = THEMES.length * 8;
const W = 2560, H = 1250;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const J = (v) => JSON.stringify(v);

const SNAP = `(() => {
  const p = document.querySelector('.wz-sliver-panel'); const pr = p && p.getBoundingClientRect();
  const nb = p && p.querySelector('[data-parts-new]'); const nr = nb && nb.getBoundingClientRect();
  const open = !!p && pr.width > 40 && pr.height > 40 && pr.right > 0 && pr.left < innerWidth && !!nr && nr.width > 1;
  const rows = p ? [...p.querySelectorAll('[data-part-row]')].filter((r) => r.getBoundingClientRect().width > 1).map((r) => { const n = r.querySelector('.reorg-parts-name'); const f = r.querySelector('input, [contenteditable="true"]'); return { name: n ? ((n.value ?? '') || n.placeholder || n.textContent || '').trim() : null, field: !!f, here: r.getAttribute('aria-current') || r.getAttribute('data-here') || null }; }) : [];
  const ae = document.activeElement; const ed = document.querySelector('.forward-only-editor'); const pg = document.querySelector('.mode-page'); const g = pg && pg.getBoundingClientRect();
  let stored = []; try { const raw = JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]'); stored = (Array.isArray(raw) ? raw : Object.values(raw)).map((e) => ({ id: e.id, project: e.projectId || null, order: e.orderIndex ?? null, name: (e.pageSettings && e.pageSettings.name) || null, text: String(e.text || '').slice(0, 60) })); } catch (e) { stored = [{ error: String(e) }]; }
  return { hash: location.hash, theme: document.documentElement.getAttribute('data-theme'), open, rows,
    focus: ae ? { tag: ae.tagName, cls: String(ae.className).slice(0, 50), inPanel: !!ae.closest('.wz-sliver-panel'), inRow: !!ae.closest('[data-part-row]'), editor: ae.classList.contains('forward-only-editor') } : null,
    editor: ed ? { text: (ed.innerText || '').trim().slice(0, 60) } : null, page: g ? { x: Math.round(g.left), y: Math.round(g.top), w: Math.round(g.width), h: Math.round(g.height) } : null, stored }; })()`;

const press = async (app, sel) => { { const by = await oldSign(app, sel); if (by !== null) return by; }   /* NOMAD, Dec 26: Nomad's one floating sign (scripts/menu-at.mjs) */
  const at = await app.evalJs(`(() => { const e = [...document.querySelectorAll(${J(sel)})].find((n) => n.getBoundingClientRect().width > 1); if (!e) return null; const r = e.getBoundingClientRect(); const x = Math.round(r.left + r.width / 2), y = Math.round(r.top + r.height / 2); const hit = document.elementFromPoint(x, y); return { x, y, reached: !!hit && (hit === e || e.contains(hit)) }; })()`);
  if (!at || !at.reached) return false;
  await app.cdp('Input.dispatchMouseEvent', { type: 'mouseMoved', x: at.x, y: at.y, button: 'none', pointerType: 'mouse' });
  for (const type of ['mousePressed', 'mouseReleased']) await app.cdp('Input.dispatchMouseEvent', { type, x: at.x, y: at.y, button: 'left', clickCount: 1, pointerType: 'mouse' });
  return true;
};

await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  await app.emulateDpr(1, W, H);
  for (const [id, name] of THEMES) {
    const tag = `[${name} ${W}]`;
    await app.goto('/');
    await ev(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-theme','${id}'); ${id === 'nomad' ? "localStorage.setItem('wrizo-nomad','1');" : ''} null`);
    await app.reload();
    await app.waitFor("typeof window.wrizoCreateJournalPage === 'function' && typeof window.wrizoCreateProject === 'function'", { label: 'seams', timeout: 20000 }).catch(() => {});
    const project = await ev(`(() => { const Wd = window; const p = Wd.wrizoCreateProject('The Mill');
      for (let i = 0; i < 3; i += 1) Wd.wrizoCreateJournalPage({ id: 'ns-' + i, text: 'The ferry crossed the wide grey water slowly while ' + 'every passenger waited '.repeat(i + 2), createdAt: new Date(Date.now() + i).toISOString(), source: 'page', origin: 'project', projectId: p.id, orderIndex: i });
      Wd.wrizoFlushNow(); return p.id; })()`);
    await ev(`localStorage.setItem('wrizo-mode-page-ns-2', 'drafting'); history.replaceState(null, '', '/?reorg=1${id === 'nomad' ? '&nomad=1' : ''}#/page/ns-2'); null`);
    await app.reload();
    await app.waitFor("!!document.querySelector('.forward-only-editor') && !document.querySelector('.wz-splash')", { label: 'the page', timeout: 25000 }).catch(() => {});
    await sleep(1800);
    // the Front menu: the handle where a theme has one, the key where it has none (Nomad's menus have no handle)
    let opened = await press(app, '.wz-sliver-grip'); await sleep(1100);
    if (!opened || !(await ev("!!document.querySelector('.wz-sliver-panel [data-parts-new], #wz-sliver-tab-parts')"))) { await app.keyCombo('['); await sleep(1100); }
    await press(app, '#wz-sliver-tab-parts'); await sleep(1400);
    const before = await ev(SNAP);
    await press(app, '[data-parts-new]'); await sleep(2200);
    const pressed = await ev(SNAP);
    console.log(`MEASURE ${tag} before: ${J(before)}`);
    console.log(`MEASURE ${tag} after the press: ${J(pressed)}`);
    const had = (before.rows || []).length;
    const bornBefore = (before.stored || []).filter((e) => e.project === project).length;
    ok(`S1 ${tag}: the Front menu is still open on its Parts tab after "+ New Section"`, before.open && pressed.open, { before: before.open, after: pressed.open, hash: pressed.hash });
    ok(`S2 ${tag}: the list holds the three Sections she had and a fourth row, "Untitled", last`, had === 3 && pressed.rows.length === 4 && /^(Untitled|Unnamed)/i.test(pressed.rows[3]?.name || ''), { had, rows: pressed.rows });
    ok(`S3 ${tag}: the page is a blank page, in the same place`, !!pressed.editor && pressed.editor.text === '' && !!pressed.page && !!before.page && pressed.page.x === before.page.x && pressed.page.y === before.page.y && pressed.page.w === before.page.w && pressed.page.h === before.page.h, { editor: pressed.editor, before: before.page, after: pressed.page });
    ok(`S4 ${tag}: the cursor is in a field of the fourth row, ready for the name`, !!pressed.focus && pressed.focus.inRow && (pressed.rows[3]?.field === true), { focus: pressed.focus, row: pressed.rows[3] });
    ok(`S7 ${tag}: "+ New Section" itself writes no page (the same ${bornBefore} are stored until a word is typed)`, bornBefore === 3 && (pressed.stored || []).filter((e) => e.project === project).length === 3, { before: bornBefore, after: (pressed.stored || []).filter((e) => e.project === project).length });
    // pressed again on the new Section: no second page, and the cursor goes back to the name
    await press(app, '[data-parts-new]'); await sleep(900);
    const again = await ev(SNAP);
    ok(`S8 ${tag}: "+ New Section" pressed again on the new Section makes no second page; the cursor goes back to its name`, again.hash === pressed.hash && again.rows.length === 4 && !!again.focus && again.focus.inRow, { hash: again.hash, was: pressed.hash, rows: again.rows.length, focus: again.focus });
    // a name, as she would type it where the cursor is (the page's own keys if the cursor is on the page: that is the fault, measured below)
    await app.typeKeys('Low Water'); await sleep(500); await app.key('Enter'); await sleep(900);
    const named = await ev(SNAP);
    console.log(`MEASURE ${tag} named: ${J(named)}`);
    ok(`S5 ${tag}: the name typed in the row reads on the row, writes no page yet, and the cursor goes to the page`, named.rows.length === 4 && named.rows[3]?.name === 'Low Water' && (named.stored || []).filter((e) => e.project === project).length === 3 && !!named.focus && named.focus.editor, { rows: named.rows, focus: named.focus, stored: (named.stored || []).filter((e) => e.project === project).length });
    await app.typeKeys('The tide went out.'); await sleep(900);
    await ev("document.activeElement && document.activeElement.blur(); null"); await sleep(1200);   // she looks away: the page saves what she wrote
    await ev('window.wrizoFlushNow && window.wrizoFlushNow(); null'); await sleep(600);
    const written = await ev(SNAP);
    console.log(`MEASURE ${tag} written: ${J(written)}`);
    const mine = (written.stored || []).filter((e) => e.project === project).sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
    const last = mine[mine.length - 1];
    ok(`S6 ${tag}: her first words make the Section: the Doc's last, named as she typed it, and its row reads the name, the menu still open`, mine.length === 4 && !!last && last.name === 'Low Water' && last.order === 3 && /tide went out/i.test(last.text + '') && written.open && written.rows.length === 4 && written.rows[3]?.name === 'Low Water' && /^#\/page\/(?!new)/.test(written.hash), { mine, rows: written.rows, hash: written.hash, open: written.open });
  }
});

let bad = 0;
for (const c of checks) { console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}${c.pass ? '' : `  -- ${c.detail.slice(0, 900)}`}`); if (!c.pass) bad += 1; }
if (checks.length !== EXPECTED) { bad += 1; console.log(`FAIL  ${checks.length} checks ran; ${EXPECTED} expected`); }
console.log(bad ? `\nNEW-SECTION-DEC17 VERIFY: FAIL - ${bad}/${checks.length} failed` : `\nNEW-SECTION-DEC17 VERIFY: PASS (${checks.length} checks)`);
process.exit(bad ? 1 : 0);

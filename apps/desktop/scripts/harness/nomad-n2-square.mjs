// nomad-n2-square.mjs - SQUARE CORNERS (Nick, Dec 19, 12:54 pm, his one change to round 2: "The Front/Back menus and other pop-ups and pop-outs should have square edges, not rounded"; Fable, 12:56 pm:
// "Glyph circles and capsule buttons stay"). A fresh device asks for Nomad (read back from <html>), takes a Page, and opens every surface by real input; on each, the surface itself and every pane in it
// (a box of 120 x 40 px or more that is not a control) has square corners. Controls keep their shape (buttons, switches, tabs, chips, fields: capsules as drawn), and are listed, not judged.
//   Q0  premise: Nomad, a Page, and each surface below really opened (a right-click, a key, real presses)
//   Q1  the Back menu (a right-click on the ground right of her page) and the panes in it are square
//   Q2  the Front menu ('[') and the panes in it are square
//   Q3  the rail's pop-outs: Settings, Themes, Projects, Pages, and the panes in them, are square
//   Q4  a Page row's own menu (a right-click on a row in Pages) is square
//   Q5  by night the same four as Q1-Q3 (the room changes colours, never corners)
//   Q6  (mutant) the Front menu given 8 px corners is caught: this check passed on main as well (Nomad's surfaces were already square when Nick asked), so it shows it can fail
//   INFO the name that comes out beside a glyph (.wz-rail-tip): its corners, for the record (a capsule, as the Wrizors drew it)
//   INFO every rounded element seen on the surfaces, control or not, with its radius: the record of what stays a capsule
// Run: node scripts/harness/nomad-n2-square.mjs   (from apps/desktop, dist-web built; the harness job on Actions)
import { withHarness } from '../runtime-verify.mjs';

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const checks = [];
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail });
const J = (x) => JSON.stringify(x);
const PAGE = 'nomad-square';
const EXPECTED = 7;
// a control keeps its own shape: Nick's capsules and Fable's "capsule buttons stay"
const CONTROL = "button, a, input, select, textarea, label, [role=button], [role=switch], [role=tab], [role=option], [role=menuitem], [role=menuitemradio], [role=menuitemcheckbox], [role=checkbox], [role=radio], [contenteditable], [class*='chip'], [class*='switch'], [class*='tag'], [class*='swatch'], [class*='pill'], [class*='capsule']";
// on every open surface matched by `sel`: the surface's own corners, every rounded pane (120 x 40 or more, not a control nor inside one), and every rounded control (for the record)
const CORNERS = (sel) => `(() => { const out = { surfaces: [], panes: [], controls: [] }; const CONTROL = ${J(CONTROL)};
  const rad = (s) => [s.borderTopLeftRadius, s.borderTopRightRadius, s.borderBottomRightRadius, s.borderBottomLeftRadius].map((v) => parseFloat(v) || 0);
  const name = (e) => e.tagName.toLowerCase() + (e.className && typeof e.className === 'string' ? '.' + e.className.trim().split(/\\s+/).slice(0, 3).join('.') : '');
  for (const root of document.querySelectorAll(${J(sel)})) {
    const rb = root.getBoundingClientRect(), rs = getComputedStyle(root);
    if (rb.width < 40 || rb.height < 40 || rs.visibility === 'hidden' || rs.display === 'none' || parseFloat(rs.opacity) < 0.2) continue;
    out.surfaces.push({ el: name(root), r: rad(rs), w: Math.round(rb.width), h: Math.round(rb.height) });
    for (const e of root.querySelectorAll('*')) {
      const s = getComputedStyle(e); const r = rad(s); if (Math.max(...r) <= 0.5) continue;
      const b = e.getBoundingClientRect(); if (b.width < 2 || b.height < 2 || s.visibility === 'hidden' || s.display === 'none') continue;
      const row = { el: name(e), r, w: Math.round(b.width), h: Math.round(b.height) };
      if (e.matches(CONTROL) || e.closest(CONTROL)) out.controls.push(row);
      else if (b.width >= 120 && b.height >= 40) out.panes.push(row);
      else out.controls.push({ ...row, small: true });
    }
  }
  return out; })()`;
const square = (c) => !!c && c.surfaces.length >= 1 && c.surfaces.every((s) => Math.max(...s.r) <= 0.5) && c.panes.length === 0;
const brief = (c) => c && { surfaces: c.surfaces, panes: c.panes.slice(0, 8) };

await withHarness(async (app) => {
  const soft = async (expr, timeout = 8000) => { try { await app.waitFor(expr, { label: expr.slice(0, 60), timeout }); return true; } catch { return false; } };
  const press = async (sel) => {
    const p = await app.evalJs(`(() => { const el = document.querySelector(${J(sel)}); if (!el) return null; const b = el.getBoundingClientRect(); if (!b.width) return null; const x = b.left + b.width / 2, y = b.top + b.height / 2; const hit = document.elementFromPoint(x, y); return hit && el.contains(hit) ? { x: Math.round(x), y: Math.round(y) } : null; })()`);
    if (!p) return false; await app.mouseMove(p.x, p.y); await app.mouseDown(p.x, p.y); await sleep(50); await app.mouseUp(p.x, p.y); await sleep(700); return true; };
  const rightClick = async (p) => {
    await app.mouseMove(p.x, p.y);
    await app.cdp('Input.dispatchMouseEvent', { type: 'mousePressed', x: p.x, y: p.y, button: 'right', buttons: 2, clickCount: 1 });
    await app.cdp('Input.dispatchMouseEvent', { type: 'mouseReleased', x: p.x, y: p.y, button: 'right', buttons: 0, clickCount: 1 });
    await sleep(700); };
  const away = async () => { await app.mouseMove(960, 300); await sleep(400); };
  const reset = async () => { await app.key('Escape'); await sleep(200); await app.key('Escape'); await app.evalJs('document.activeElement && document.activeElement.blur()'); await away(); await sleep(500); };
  const record = {};
  const opened = {};

  // every surface, in one room
  const sweep = async (tag) => {
    const page = await app.evalJs("(() => { const r = document.querySelector('.mode-page').getBoundingClientRect(); return { right: r.right, top: r.top }; })()");
    await rightClick({ x: Math.round(page.right + 140), y: 620 });
    opened[`${tag}.back`] = await soft("!!document.querySelector('.wz-tutor-panel[data-open=\"true\"]')", 4000);
    await sleep(500); await away();
    record[`${tag}.back`] = await app.evalJs(CORNERS(".wz-tutor-panel[data-open='true']"));
    await reset();

    await app.keyCombo('['); await sleep(1100); await away();
    opened[`${tag}.front`] = await soft("!!document.querySelector('.wz-sliver-panel') && document.querySelector('.wz-sliver-panel').getBoundingClientRect().width > 40", 4000);
    record[`${tag}.front`] = await app.evalJs(CORNERS('.wz-sliver-panel'));
    await reset();

    for (const [key, cat] of [['settings', 'settings'], ['themes', 'theme'], ['projects', 'reorg-projects'], ['pages', 'reorg-docs']]) {
      await press('.nomad-here'); await soft("!!document.querySelector('.wz-reorg-rail') && getComputedStyle(document.querySelector('.wz-reorg-rail')).visibility === 'visible'", 3000);
      const went = await press(`.wz-reorg-rail [data-category='${cat}']`);
      await away();
      opened[`${tag}.${key}`] = went && await soft("!!document.querySelector('.wz-cascade-panel') && document.querySelector('.wz-cascade-panel').getBoundingClientRect().width > 40", 3000);
      record[`${tag}.${key}`] = await app.evalJs(CORNERS('.wz-cascade-panel'));
      if (key === 'pages' && tag === 'day') {
        // Q4: a right-click on a row of Pages brings that row's own menu
        const row = await app.evalJs("(() => { const r = [...document.querySelectorAll('.wz-cascade-panel [data-doc-id], .wz-cascade-panel .wz-row, .wz-cascade-panel li button')].find((e) => e.getBoundingClientRect().width > 40); if (!r) return null; const b = r.getBoundingClientRect(); return { x: Math.round(b.left + b.width / 2), y: Math.round(b.top + b.height / 2), el: String(r.className).slice(0, 60) }; })()");
        if (row) await rightClick(row);
        opened['day.rowmenu'] = !!row && await soft("!![...document.querySelectorAll('[role=menu]')].find((m) => m.getBoundingClientRect().width > 40)", 3000);
        record['day.rowmenu'] = await app.evalJs(CORNERS('[role=menu]'));
        record['day.rowmenu.row'] = row;
      }
      await reset();
    }
  };

  await app.emulateDpr(1, 1920, 1080);
  await app.goto('/');
  await app.evalJs("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','5')");
  await app.reload();
  await app.waitFor("typeof window.wrizoCreateJournalPage === 'function' && !!document.querySelector('.wz-arrival')", { label: 'Desk', timeout: 20000 });
  await app.waitFor("!document.querySelector('.wz-splash')", { label: 'splash gone', timeout: 15000 });
  await app.evalJs(`window.wrizoCreateJournalPage(${J({ id: PAGE, text: 'The morning light came in low across the table.', createdAt: '2026-04-01T00:00:00.000Z', origin: 'loose', source: 'page' })})`);
  await sleep(600);
  await app.evalJs(`localStorage.setItem('wrizo-theme', 'nomad'); localStorage.setItem('wrizo-nomad', '1'); history.replaceState(null, '', '/?reorg=1&nomad=1#/')`);
  await app.reload();
  await app.waitFor("!!document.querySelector('.wz-arrival') && !document.querySelector('.wz-splash')", { label: 'Desk again', timeout: 20000 });
  await app.evalJs(`document.documentElement.setAttribute('data-room', 'light'); location.hash = '#/page/${PAGE}'`);
  await app.waitFor("!!document.querySelector('.forward-only-editor') && !!document.querySelector('.nomad-here')", { label: 'the page and the cairn', timeout: 20000 });
  await app.waitFor("!document.querySelector('.wz-splash')", { label: 'splash gone', timeout: 15000 });
  await sleep(1600);
  await app.evalJs('document.activeElement && document.activeElement.blur()');
  await away();
  const worn = await app.evalJs("[document.documentElement.getAttribute('data-theme'), document.documentElement.getAttribute('data-nomad-room')]");
  await sweep('day');

  await app.evalJs("document.documentElement.setAttribute('data-room', 'dark')");
  await sleep(1200);
  const wornNight = await app.evalJs("document.documentElement.getAttribute('data-nomad-room')");
  await sweep('night');

  // Q6: the mutant, on the Front menu, by night (the room the sweep ended in)
  await app.keyCombo('['); await sleep(1100); await away();
  // PARKED, NOT DELETED (N2a: the floating Front menu squares itself with !important under Nomad's whole prefix, so a bare sheet rule no longer reaches it; the mutant now rounds the panel's own style)
  //>  await app.evalJs("(() => { const s = document.createElement('style'); s.id = 'q6-mutant'; s.textContent = '.wz-sliver-panel{ border-radius:8px !important; }'; document.head.appendChild(s); })()");
  await app.evalJs("(() => { const p = [...document.querySelectorAll('.wz-sliver-panel')].find((e) => e.getBoundingClientRect().width > 40); if (p) p.style.setProperty('border-radius', '8px', 'important'); })()");
  const mutant = await app.evalJs(CORNERS('.wz-sliver-panel'));
  // PARKED, NOT DELETED (N2a, with the mutant above)
  //>  await app.evalJs("document.getElementById('q6-mutant')?.remove()");
  await app.evalJs("document.querySelectorAll('.wz-sliver-panel').forEach((p) => p.style.removeProperty('border-radius'))");
  await reset();
  // the name pop-up beside a glyph: the pointer on the mode she is in
  const sign = await app.evalJs("(() => { const e = document.querySelector(\".desk-mode-strip > .desk-mode-tab[aria-selected='true']\"); if (!e) return null; const b = e.getBoundingClientRect(); return [Math.round(b.left + b.width / 2), Math.round(b.top + b.height / 2)]; })()");
  if (sign) { await app.mouseMove(sign[0], sign[1]); await sleep(500); }
  const tip = await app.evalJs("(() => { const t = document.querySelector('.wz-rail-tip[data-nomad-tip]'); if (!t) return null; const s = getComputedStyle(t); return { text: t.textContent, r: s.borderTopLeftRadius }; })()");
  await away();
  ok('Q0 premise: Nomad, a Page, and every surface really opened, by day and by night', worn[0] === 'nomad' && worn[1] === 'light' && wornNight === 'dark' && Object.values(opened).every(Boolean) && Object.keys(opened).length === 13, J({ worn, wornNight, opened }));
  ok('Q1 the Back menu and the panes in it are square', square(record['day.back']), J(brief(record['day.back'])));
  ok('Q2 the Front menu and the panes in it are square', square(record['day.front']), J(brief(record['day.front'])));
  ok('Q3 the rail\'s pop-outs (Settings, Themes, Projects, Pages) and the panes in them are square', ['settings', 'themes', 'projects', 'pages'].every((k) => square(record[`day.${k}`])), J(Object.fromEntries(['settings', 'themes', 'projects', 'pages'].map((k) => [k, brief(record[`day.${k}`])]))));
  ok('Q4 a Page row\'s own menu is square', square(record['day.rowmenu']), J({ row: record['day.rowmenu.row'], menu: brief(record['day.rowmenu']) }));
  ok('Q5 by night the same surfaces are square', ['back', 'front', 'settings', 'themes', 'projects', 'pages'].every((k) => square(record[`night.${k}`])), J(Object.fromEntries(['back', 'front', 'settings', 'themes', 'projects', 'pages'].map((k) => [k, brief(record[`night.${k}`])]))));
  ok('Q6 (mutant) the Front menu given 8 px corners is caught', !!mutant && mutant.surfaces.length >= 1 && !square(mutant), J(brief(mutant)));
  console.log(`INFO  the name pop-up beside a glyph: ${J(tip)}`);
  // the record: every rounded control seen by day, one line per surface (not judged)
  for (const k of Object.keys(record)) if (k.startsWith('day.') && record[k] && record[k].controls) console.log(`INFO  ${k} rounded controls: ${J([...new Map(record[k].controls.map((c) => [c.el + ' ' + c.r.join('/'), c])).values()].slice(0, 20))}`);
});

for (const c of checks) console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}${c.pass ? '' : `  [${c.detail}]`}`);
const passed = checks.filter((c) => c.pass).length;
console.log(passed === checks.length && checks.length === EXPECTED ? `NOMAD-N2-SQUARE VERIFY: PASS (${checks.length} checks)` : `NOMAD-N2-SQUARE VERIFY: FAIL (${checks.length - passed} of ${checks.length}, expected ${EXPECTED})`);
process.exit(passed === checks.length && checks.length === EXPECTED ? 0 : 1);

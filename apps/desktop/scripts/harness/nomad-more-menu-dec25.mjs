// "MORE TO ADD" WAS SEE-THROUGH IN NOMAD (MAPS, the walk, Dec 25). The door on the Sections heading opens a list over the Sections it adds to. In the dunes that list's whole
// ground was the held tint (--drawn-fill, 7% of cream), so "Title Page" was printed over "Section 1" and "Abstract" over "Arrange". The list stays one step lighter than the menu
// it opens over (Fable, Dec 22), and it is opaque.
//   M1  night: the list lies over the Sections, on an opaque ground with the step lighter laid on it
//   M2  day: the same
//   Since Dec 30 (L131, the floating menu) the list stands in the Sections' place, so M1 and M2 read that instead.
// RED on l121-joined without the mend. Run (from apps/desktop; dist-web built; needs a box turn on the PC): node scripts/harness/nomad-more-menu-dec25.mjs
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1', WS_FLOURISH: '1' });
const { withHarness } = await import('../runtime-verify.mjs');
const J = (v) => JSON.stringify(v);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const AT = '2026-04-01T00:00:00.000Z';
const checks = [];
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail: J(detail) });

await withHarness(async (app) => {
  const q = (js) => app.evalJs(js);
  const until = (cond, label, timeout = 20000) => app.waitFor(cond, { label, timeout }).then(() => true, () => false);
  const go = async (hash) => {
    await q(`window.__was = 1; history.replaceState(null, '', '/?reorg=1${hash}'); null`);
    await app.reload();
    return until("!window.__was && document.readyState === 'complete' && !document.querySelector('.wz-splash')", hash, 45000);
  };
  await app.emulateDpr(1, 1366, 768);
  await app.goto('/');
  await q("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','5'); localStorage.setItem('wrizo-nomad','1'); localStorage.setItem('wrizo-theme','nomad'); null");
  await go('#/');
  await until("typeof window.wrizoCreateDrawer === 'function'", 'the seams');
  await q(`(() => { const d = window.wrizoCreateDrawer('The Salt Road'), set = window.wrizoCreateProject('Chapters', 'creative'); window.wrizoSetProjectDrawer(set.id, d.id);
    window.wrizoCreateJournalPage({ id: 'mm-page', text: 'They left Varn at dusk.', createdAt: ${J(AT)}, source: 'page', origin: 'project', projectId: set.id });
    window.wrizoFlushNow(); return 1; })()`);
  await sleep(400);
  await q("localStorage.setItem('wrizo-mode-page-mm-page', 'drafting'); null");
  await go('#/page/mm-page');
  await until("!!document.querySelector('.forward-only-editor')", 'the page');
  const press = async (sel) => { await q(`document.querySelector(${J(sel)})?.click(); null`); await sleep(900); };
  for (const [name, room, laid] of [['M1: night: the list lies over the Sections, opaque, one step lighter', 'dark', 'night'], ['M2: day: the same', 'light', 'day']]) {
    await q(`document.documentElement.setAttribute('data-room', '${room}'); null`);
    await until(`document.documentElement.getAttribute('data-nomad-laid') === '${laid}'`, `the land by ${laid}`, 15000);
    if (!(await q("document.querySelector('.wz-sliver')?.getAttribute('data-open') === 'true'"))) await press('.wz-sliver-grip');
    await press('#wz-sliver-tab-parts');
    if (!(await q("!!document.querySelector('[data-doc-menu]')"))) await press('.wz-sliver [data-doc-menu-item="special"]');
    await until("!!document.querySelector('[data-doc-menu]')", 'the list', 8000);
    await sleep(900);
    const look = await q(`(() => { const m = document.querySelector('[data-doc-menu]'), row = document.querySelector('.wz-sliver [data-part-row]'); if (!m || !row) return { menu: !!m, row: !!row };
      const c = getComputedStyle(m), n = (c.backgroundColor.match(/[\\d.]+/g) || []).map(Number), r = m.getBoundingClientRect(), s = row.getBoundingClientRect();
      return { ground: c.backgroundColor, alpha: n.length > 3 ? n[3] : n.length === 3 ? 1 : 0, step: c.backgroundImage.startsWith('linear-gradient'), over: r.top < s.bottom && r.bottom > s.top && r.left < s.right && r.right > s.left, laid: document.documentElement.getAttribute('data-nomad-laid') }; })()`);
    // PARKED 2026-12-30 (Nick's list of 6:49 that morning, L131: in Nomad the menu floats and is one pane, and a list asked for on its heading stands in the Sections' PLACE, nomad-one-sign.css; nothing lies under it, so it has no ground of its own). The line above as it stood, verbatim; live successor below:
    //> ok(name, !!look && look.alpha === 1 && look.step && look.over && look.laid === laid, look);
    const IN_PLACE = `(() => { const m = document.querySelector('[data-doc-menu]'), pane = m && m.closest('[data-edge]'); if (!pane) return null;
      const alpha = (e) => { const n = (getComputedStyle(e).backgroundColor.match(/[\\d.]+/g) || []).map(Number); return n.length > 3 ? n[3] : n.length === 3 ? 1 : 0; };
      let on = m; while (on && on !== pane.parentElement && alpha(on) < .8) on = on.parentElement;
      return { sections: [...pane.querySelectorAll('[data-part-row]')].filter((r) => r.getClientRects().length).length, ground: !!on && pane.contains(on), rows: [...m.querySelectorAll('button')].filter((b) => b.getClientRects().length).length, laid: document.documentElement.getAttribute('data-nomad-laid') }; })()`;
    const place = await q(IN_PLACE);
    await q("(() => { const s = document.createElement('style'); s.id = 'mm-mutant'; s.textContent = ':root:not(#_):not(#_):not(#_):not(#_)[data-nomad] [data-edge] .wz-pgedge-head ~ *{ display:block; }'; document.head.append(s); })(); null");
    const mutant = await q(IN_PLACE);
    await q("document.getElementById('mm-mutant').remove(); null");
    ok(`${name.slice(0, 2)} [successor] ${laid}: the list stands in the Sections' place on the menu's one ground (it lets 13% of the sky through), none of them showing; (mutant) with that rule gone they show`, !!place && place.sections === 0 && place.ground && place.rows > 5 && place.laid === laid && !!mutant && mutant.sections > 0, { place, mutant });
  }
});

let fails = 0;
for (const c of checks) { if (!c.pass) fails += 1; console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}${c.pass ? '' : `  [${c.detail.slice(0, 900)}]`}`); }
console.log(fails === 0 && checks.length === 2 ? `\nNOMAD-MORE-MENU-DEC25 VERIFY: PASS (${checks.length} checks)` : `\nNOMAD-MORE-MENU-DEC25 VERIFY: FAIL - ${fails}/${checks.length} failed`);
if (process.env.HARNESS_PARKED === '1') console.log('\nNOMAD-MORE-MENU-DEC25 PARKED: PASS (0 records) - a new file; it parks nothing');
process.exit(fails === 0 && checks.length === 2 ? 0 : 1);

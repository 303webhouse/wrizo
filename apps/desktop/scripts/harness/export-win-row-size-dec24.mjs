// EXPORT (NOMAD's line, Dec 24, 12:33 am): in the Export window "Sources" is written at the size of "Include Plan" above it and "Margins" below it, in Nomad as everywhere.
//   RS1  Nomad: the three row names are one size
//   RS2  (control) Machina: they were and stay one size
//   RS0  every page and control was reached
// Run: node scripts/harness/export-win-row-size-dec24.mjs (from apps/desktop, after pnpm build:web; or Actions). The words only, so case is the room's own.
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');

const J = (v) => JSON.stringify(v);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const NAMES = ['RS1', 'RS2', 'RS0'];
const checks = [];
const ok = (name, pass, detail = '') => { checks.push({ name, pass: !!pass }); console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass ? '' : `  ${J(detail).slice(0, 600)}`}`); };

await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  const until = (cond, label, timeout = 20000) => app.waitFor(cond, { label, timeout }).then(() => true, () => false);
  const unreached = [];
  const sizes = async (theme) => {
    await app.goto('/');
    await ev(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-theme','${theme}'); ${theme === 'nomad' ? "localStorage.setItem('wrizo-nomad','1');" : ''} null`);
    await app.reload();
    if (!(await until("typeof window.wrizoCreateProject === 'function' && !!localStorage.getItem('wz.owner')", 'the seams', 40000))) unreached.push(`${theme} seams`);
    await ev(`(() => { const W = window; const p = W.wrizoCreateProject('Draft One'); const pid = p.id ?? p; W.wrizoCreateJournalPage({ id: 'rs-1', text: 'The water was in the kitchen.', projectId: pid, origin: 'project', source: 'page', createdAt: '2026-04-01T00:00:00.000Z', orderIndex: 0 }); W.wrizoFlushNow(); return null; })()`);
    await app.reload();
    await ev("localStorage.setItem('wrizo-mode-page-rs-1', 'drafting'); location.hash = '#/page/rs-1'; null");
    if (!(await until("!!document.querySelector('.forward-only-editor') && !document.querySelector('.wz-splash')", 'the page', 40000))) unreached.push(`${theme} page`);
    await sleep(1200);
    await app.keyCombo('e', { shift: true }); await sleep(900);
    if (!(await until("!!document.querySelector('[data-export-window] [data-export-way=\"docx\"]')", 'the window', 10000))) unreached.push(`${theme} window`);
    await ev(`document.querySelector('[data-export-way="docx"] .wz-export-pick')?.click(); null`); await sleep(900);
    // Page Setup is a fold: opened if it is shut
    await ev(`(() => { const h = [...document.querySelectorAll('[data-export-window] h3.wz-export-fold button')].find((b) => /page setup/i.test(b.textContent)); if (h && h.getAttribute('aria-expanded') === 'false') h.click(); return null; })()`); await sleep(700);
    const got = await ev(`(() => { const w = document.querySelector('[data-export-window]'); const size = (e) => (e ? getComputedStyle(e).fontSize : null); const named = (re) => [...w.querySelectorAll('span')].find((s) => re.test(s.textContent.trim()) && !s.querySelector('span')); return { sources: size(named(/^sources$/i)), plan: size(named(/^include plan$/i)), margins: size(named(/^margins$/i)) }; })()`);
    if (!got || !got.sources || !got.plan || !got.margins) unreached.push(`${theme} ${J(got)}`);
    await ev(`document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })); null`); await sleep(400);
    return got;
  };
  await app.emulateDpr(1, 1366, 768);
  const nomad = await sizes('nomad');
  ok('RS1 Nomad: Sources, Include Plan and Margins are one size', !!nomad && !!nomad.sources && nomad.sources === nomad.plan && nomad.plan === nomad.margins, nomad);
  const machina = await sizes('machina');
  ok('RS2 (control) Machina: one size', !!machina && !!machina.sources && machina.sources === machina.plan && machina.plan === machina.margins, machina);
  ok('RS0 every page and control was reached', unreached.length === 0, unreached);
});

const failed = NAMES.filter((n) => !checks.some((c) => c.name.startsWith(n + ' ') && c.pass));
console.log(failed.length ? `\nEXPORT-WIN-ROW-SIZE-DEC24 VERIFY: FAIL - ${failed.length}/${NAMES.length} failed` : `\nEXPORT-WIN-ROW-SIZE-DEC24 VERIFY: PASS (${NAMES.length} checks)`);
process.exitCode = failed.length ? 1 : 0;

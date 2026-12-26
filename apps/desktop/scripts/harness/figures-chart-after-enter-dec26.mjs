// CHART AFTER SHE HAS TYPED ON (INK; walk 5, Dec 26: the press did nothing once she had pressed Enter below a table). A paper Page, the Figures tab, real presses.
// (Its first run pressed the instant the pointer arrived and hit the faded menu's frame: the script's fault, not the app's.)
//   CE1  Chart pressed on a Page as it opens: its boxes come up
//   CE2  she closes it, puts her caret at the end, presses Enter, and presses Chart: its boxes come up
//   CE3  she types a line, and presses Chart: its boxes come up
// Run: node scripts/harness/figures-chart-after-enter-dec26.mjs (from apps/desktop, after the web build)
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');
const { menuAt } = await import('../menu-at.mjs');
const J = JSON.stringify, sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const checks = [], EXPECTED = 3;
const ok = (name, pass, got) => { checks.push(pass); console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass ? '' : `  -- ${J(got).slice(0, 900)}`}`); };

await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  const until = (cond, label, timeout = 30000) => app.waitFor(cond, { label, timeout }).then(() => true, () => false);
  const press = async (sel, wait = 1200) => { const p = await ev(`(() => { const e = document.querySelector(${J(sel)}); if (!e) return null; const r = e.getBoundingClientRect(); return r.width ? { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) } : null; })()`); if (!p) return false; await app.mouseMove(p.x - 6, p.y - 6); await app.mouseMove(p.x, p.y); await sleep(700);   // (the menu is faded while she types: her pointer wakes it before she presses, as a hand does)
  await app.mouseDown(p.x, p.y); await app.mouseUp(p.x, p.y); await sleep(wait); return true; };
  await app.emulateDpr(1, 1366, 768);
  await app.goto('/');
  await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','4'); null");
  await app.reload();
  await until("typeof window.wrizoCreateProject === 'function'", 'the seams');
  await ev(`(() => { const W = window, p = W.wrizoCreateProject('Salt Road'); W.wrizoPatchProject(p.id, { docSettings: { menuType: 'paper' } });
    W.wrizoCreateJournalPage({ id: 'ce', text: ${J('What the boat carried is below.\n\n```figure:table Cargo\n| Port | Tons |\n| --- | --- |\n| Hull | 12 |\n```\n\n')}, projectId: p.id, origin: 'project', source: 'page', orderIndex: 0, createdAt: '2026-04-01T00:00:00.000Z' });
    localStorage.setItem('wrizo-mode-page-ce', 'drafting'); W.wrizoFlushNow(); return null; })()`);
  await ev("location.hash = '#/page/ce'; null");
  await until("!!document.querySelector('.forward-only-editor') && !document.querySelector('.wz-splash')", 'the page', 60000);
  await sleep(1200);
  const toEnd = () => ev("(() => { const ed = document.querySelector('.forward-only-editor'); ed.focus(); const r = document.createRange(); r.selectNodeContents(ed); r.collapse(false); const s = getSelection(); s.removeAllRanges(); s.addRange(r); return true; })()");
  const look = () => ev("(() => ({ names: document.querySelectorAll('[data-chart-name]').length, tools: document.querySelector('[data-figure-tools]')?.getAttribute('data-figure-tools') ?? null, open: document.querySelector('.wz-sliver-panel')?.getAttribute('data-open'), makes: !!document.querySelector('[data-figure-make=chart]') }))()");
  const chart = async () => { const menu = await menuAt(app, 'left', 'figures'); await until("!!document.querySelector('[data-figure-make=chart]')", 'the makes', 8000); await ev(`(() => { window.__log = []; const say = (w) => { if (window.__log.at(-1) !== w && window.__log.length < 40) window.__log.push(w); }; const now = () => (document.querySelector('[data-figure-tools]')?.getAttribute('data-figure-tools') ?? '-') + ' counts ' + (document.querySelector('[data-figures]')?.getAttribute('data-counts') ?? 'none') + ' at ' + String(document.activeElement?.className || document.activeElement?.tagName).slice(0, 24); window.__mo?.disconnect(); window.__mo = new MutationObserver(() => say(now())); window.__mo.observe(document.body, { subtree: true, childList: true, attributes: true }); for (const t of ['mousedown', 'click', 'focusin', 'focusout']) window.addEventListener(t, (e) => say(t + ' ' + String(e.target.dataset?.figureMake ?? e.target.className).slice(0, 30)), true); say(now()); return true; })()`);
    const pressed = await press('[data-figure-make="chart"]'); return { menu, pressed, ...(await look()), log: await ev('window.__log') }; };

  const one = await chart();
  console.log('LOG1', J(one.log));
  ok('CE1: Chart on the Page as it opens: its boxes come up', one.pressed && one.names > 0, one);
  await press('[data-figure-back]', 900);
  await toEnd(); await sleep(300); await app.key('Enter'); await sleep(900);
  const two = await chart();
  console.log('LOG2', J(two.log));
  ok('CE2: after Enter at the end of her words, Chart still opens', two.pressed && two.names > 0, two);
  await press('[data-figure-back]', 900);
  await toEnd(); await sleep(300); await app.typeKeys('More of her words.'); await sleep(2600);
  const three = await chart();
  ok('CE3: after a typed line, Chart still opens', three.pressed && three.names > 0, three);
});
const fails = checks.filter((c) => !c).length + (checks.length === EXPECTED ? 0 : 1);
console.log(fails ? `\nFIGURES-CHART-AFTER-ENTER VERIFY: FAIL - ${fails}/${EXPECTED} failed` : `\nFIGURES-CHART-AFTER-ENTER VERIFY: PASS (${checks.length} checks)`);
process.exit(fails ? 1 : 0);

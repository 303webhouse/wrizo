// ENTER IN A CHART'S BOXES (INK; walk 8, a first chart: "12Tuesday" went into a number). As in a spreadsheet and as her table's cells do: Enter goes down a row, at the column she began the run in.
//   CE1  name, Tab, number, Enter, the next name, and so on: every box whole, in its own row
//   CE2  from a number she pressed, Enter goes down the numbers
// Run: node scripts/harness/chart-enter-dec26.mjs (from apps/desktop, after the web build)
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');
const { menuAt } = await import('../menu-at.mjs');
const J = JSON.stringify, sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const checks = [], EXPECTED = 2;
const ok = (name, pass, got) => { checks.push(pass); console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass ? '' : `  -- ${J(got).slice(0, 900)}`}`); };

await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  const until = (cond, label, timeout = 20000) => app.waitFor(cond, { label, timeout }).then(() => true, () => false);
  const press = async (sel, wait = 900) => { const p = await ev(`(() => { const e = document.querySelector(${J(sel)}); if (!e) return null; e.scrollIntoView({ block: 'nearest' }); const r = e.getBoundingClientRect(); return r.width ? { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) } : null; })()`); if (!p) return false; await app.mouseMove(p.x - 5, p.y - 5); await app.mouseMove(p.x, p.y); await sleep(450); await app.mouseDown(p.x, p.y); await app.mouseUp(p.x, p.y); await sleep(wait); return true; };
  await app.emulateDpr(1, 1366, 768);
  await app.goto('/');
  await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','4'); null");
  await app.reload(); await until("typeof window.wrizoCreateProject === 'function'", 'the seams', 40000);
  await ev("(() => { const W = window, p = W.wrizoCreateProject('Salt Road'); W.wrizoPatchProject(p.id, { docSettings: { menuType: 'paper' } }); W.wrizoCreateJournalPage({ id: 'ch', text: 'Below.\\n\\n', projectId: p.id, origin: 'project', source: 'page', orderIndex: 0, createdAt: '2026-04-01T00:00:00.000Z' }); localStorage.setItem('wrizo-mode-page-ch', 'drafting'); W.wrizoFlushNow(); return null; })()");
  await ev("location.hash = '#/page/ch'; null");
  await until("!!document.querySelector('.forward-only-editor') && !document.querySelector('.wz-splash')", 'the page', 60000); await sleep(1500);
  await ev("(() => { const ed = document.querySelector('.forward-only-editor'); ed.focus(); const r = document.createRange(); r.selectNodeContents(ed); r.collapse(false); const s = getSelection(); s.removeAllRanges(); s.addRange(r); return true; })()");
  await menuAt(app, 'left', 'figures'); await until("!!document.querySelector('[data-figure-make=chart]')", 'the makes');
  await press('[data-figure-make="chart"]', 1500);
  await app.typeKeys('Monday'); await app.key('Tab'); await app.typeKeys('12'); await app.key('Enter');
  await app.typeKeys('Tuesday'); await app.key('Tab'); await app.typeKeys('30'); await app.key('Enter');
  await app.typeKeys('Friday'); await app.key('Tab'); await app.typeKeys('18');
  await sleep(2800);
  const block = await ev("(JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]').find((x) => x.id === 'ch')?.text.match(/```figure:chart[\\s\\S]*?```/) ?? [null])[0]");
  ok('CE1: name, Tab, number, Enter: every box whole, in its own row', block === '```figure:chart bars\nMonday | 12\nTuesday | 30\nFriday | 18\n```', block);
  await press('[data-chart-row="0"] [data-chart-number]', 400);
  await app.key('Enter'); await sleep(300);
  const at = await ev("(() => { const a = document.activeElement; return a ? (a.closest('[data-chart-row]')?.getAttribute('data-chart-row') ?? '') + (a.hasAttribute('data-chart-number') ? ' number' : a.hasAttribute('data-chart-name') ? ' name' : '') : null; })()");
  ok('CE2: from a number she pressed, Enter goes down the numbers', at === '1 number', at);
});
const fails = checks.filter((c) => !c).length + (checks.length === EXPECTED ? 0 : 1);
console.log(fails ? `\nCHART-ENTER VERIFY: FAIL - ${fails}/${EXPECTED} failed` : `\nCHART-ENTER VERIFY: PASS (${checks.length} checks)`);
process.exit(fails ? 1 : 0);

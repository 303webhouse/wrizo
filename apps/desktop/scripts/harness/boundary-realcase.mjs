// THE REAL CASE (Nick, Dec 3: "switched from Arbor to Machina and got a blank screen, and it stays blank after a refresh"). Lives on the side branch polish/boundary-realcase only: the code that blanked
// (train L37) with the error boundary on top. Never merged. A Page whose settings are only partly written makes Page Setup throw inside Machina's Front menu. No test switch is used.
//   R0  the Page holds the partial record
//   R1  the TEXT tab is pressed: the window stays drawn, the Front menu shows the line, her Page is the same element
//   R2  Change theme and Settings still open
//   R3  after a reload the window draws
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default' });
const { withHarness } = await import('../runtime-verify.mjs');

const checks = [];
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail: typeof detail === 'string' ? detail : JSON.stringify(detail) });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const press = async (app, sel) => {
  const at = await app.evalJs(`(() => { const e = [...document.querySelectorAll(${JSON.stringify(sel)})].find((n) => n.getBoundingClientRect().width > 1); if (!e) return null; const r = e.getBoundingClientRect(); const x = r.left + r.width / 2, y = r.top + r.height / 2; const h = document.elementFromPoint(x, y); return { x, y, reached: !!h && (h === e || e.contains(h)) }; })()`);
  if (!at || !at.reached) return false;
  await app.cdp('Input.dispatchMouseEvent', { type: 'mouseMoved', x: at.x, y: at.y, button: 'none', pointerType: 'mouse' });
  for (const type of ['mousePressed', 'mouseReleased']) await app.cdp('Input.dispatchMouseEvent', { type, x: at.x, y: at.y, button: 'left', clickCount: 1, pointerType: 'mouse' });
  return true;
};
const STATE = `(() => { const root = document.getElementById('root'); const line = document.querySelector('[data-part-failed="front"]'); const ed = document.querySelector('.forward-only-editor');
  return { worn: document.documentElement.getAttribute('data-theme'), kids: root ? root.children.length : 0, text: line ? line.querySelector('p').textContent.replace(/\\s+/g, ' ').trim() : null, drawn: !!ed, same: !!ed && ed.__mine === true }; })()`;

await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  const until = async (js, ms = 15000) => { for (let i = 0; i < ms / 150; i += 1) { if (await ev(`!!(${js})`).catch(() => false)) return true; await sleep(150); } return false; };
  await app.emulateDpr(1, 1920, 1000);
  await app.goto('/');
  await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-theme','machina'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','4'); null");
  await app.reload();
  await until("typeof window.wrizoCreateJournalPage === 'function' && typeof window.wrizoPatchEntry === 'function'");
  const held = await ev(`(() => { const W = window; const p = W.wrizoCreateProject('The Mill'); W.wrizoCreateJournalPage({ id: 'ps', text: 'The rain had not stopped for three days.', createdAt: '2026-04-01T00:00:00.000Z', source: 'page', origin: 'project', projectId: p.id, orderIndex: 0 });
    const row = W.wrizoPatchEntry('ps', { pageSettings: { kind: 'research' } }); return JSON.stringify(row && row.pageSettings); })()`);
  ok('R0: the Page holds the partial record: a kind and nothing else', held === JSON.stringify({ kind: 'research' }), { held });
  await ev("localStorage.setItem('wrizo-mode-page-ps', 'drafting'); history.replaceState(null, '', '/?reorg=1#/page/ps'); null");
  await app.reload();
  await until("!!document.querySelector('.forward-only-editor') && !document.querySelector('.wz-splash')", 20000);
  await sleep(1500);
  await ev("(() => { document.querySelector('.forward-only-editor').__mine = true; return true; })()");
  const grip = await press(app, '.wz-sliver-grip'); await sleep(1100);
  const tab = await press(app, '#wz-sliver-tab-text'); await sleep(1500);
  const s = await ev(STATE);
  ok('R1 [Machina]: the TEXT tab is pressed: the window stays drawn, the Front menu shows the line, her Page is the same element', grip && tab && s.worn === 'machina' && s.kids > 0 && s.same && s.text === 'This part could not be drawn. Your words are saved.', { grip, tab, ...s });
  const reached = {};
  for (const cat of ['theme', 'settings']) {
    const did = await press(app, `[data-reorg-rail] [data-category="${cat}"]`);
    await sleep(900);
    reached[cat] = did && await ev(`document.querySelector('[data-reorg-rail] [data-category="${cat}"]')?.getAttribute('aria-pressed') === 'true'`);
    await press(app, `[data-reorg-rail] [data-category="${cat}"]`);
    await sleep(700);
  }
  ok('R2 [Machina]: Change theme and Settings still open', reached.theme === true && reached.settings === true, reached);
  await app.reload();
  await sleep(2600);
  const cold = await ev(STATE);
  ok('R3 [Machina]: after a reload the window draws', cold.kids > 0 && cold.drawn, cold);
  console.log(`MEASURE real case: ${JSON.stringify({ s, cold })}`);
});

let bad = 0;
for (const c of checks) { console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}${c.pass ? '' : `  -- ${c.detail.slice(0, 600)}`}`); if (!c.pass) bad += 1; }
if (process.env.HARNESS_PARKED === '1') console.log('BOUNDARY-REALCASE PARKED: PASS (0 records) - a new file; it parks nothing of its own');
console.log(bad ? `\nBOUNDARY-REALCASE VERIFY: FAIL - ${bad}/${checks.length} failed` : `\nBOUNDARY-REALCASE VERIFY: PASS (${checks.length} checks)`);
process.exit(bad || !checks.length ? 1 : 0);

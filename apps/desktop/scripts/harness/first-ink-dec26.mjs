// THE FIRST MINUTE WITH INK (INK; walk 6, Dec 26): what stopped a new hand. Real mouse and keys on a Blank Page.
//   FI1  after the eraser, a press on a color puts the eraser down: her next drag draws
//   FI2  so does a press on a brush
//   FI3  while the pen is live the pointer over the Page is a crosshair; with the pen down it is not
//   FI4  she types with the Ink menu open, after she has drawn again: every letter and every space lands
// Run: node scripts/harness/first-ink-dec26.mjs (from apps/desktop, after the web build)
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');
const { menuAt } = await import('../menu-at.mjs');
const J = JSON.stringify, sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const checks = [], EXPECTED = 4;
const ok = (name, pass, got) => { checks.push(pass); console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass ? '' : `  -- ${J(got).slice(0, 900)}`}`); };

await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  const until = (cond, label, timeout = 30000) => app.waitFor(cond, { label, timeout }).then(() => true, () => false);
  const mouse = (type, x, y, held) => app.cdp('Input.dispatchMouseEvent', { type, x, y, button: held ? 'left' : 'none', buttons: held && type !== 'mouseReleased' ? 1 : 0, clickCount: 1, pointerType: 'mouse' });
  const press = async (sel, wait = 700) => { const p = await ev(`(() => { const e = document.querySelector(${J(sel)}); if (!e) return null; e.scrollIntoView({ block: 'nearest' }); const r = e.getBoundingClientRect(); return r.width ? { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) } : null; })()`); if (!p) return false; await mouse('mouseMoved', p.x - 5, p.y - 5); await mouse('mouseMoved', p.x, p.y); await sleep(350); await mouse('mousePressed', p.x, p.y, true); await mouse('mouseReleased', p.x, p.y, true); await sleep(wait); return true; };
  const drag = async (pts) => { await mouse('mouseMoved', pts[0][0], pts[0][1]); await mouse('mousePressed', pts[0][0], pts[0][1], true); for (const p of pts.slice(1)) { await mouse('mouseMoved', p[0], p[1], true); await sleep(20); } await mouse('mouseReleased', pts.at(-1)[0], pts.at(-1)[1], true); await sleep(500); };
  const page = async () => { await sleep(2600); return ev("(() => { window.wrizoFlushNow(); const e = JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]').find((x) => x.id === 'fi'); return { ink: (e?.strokes ?? []).filter((s) => !s.eraser).length, rubs: (e?.strokes ?? []).filter((s) => s.eraser).length, text: e?.text ?? '' }; })()"); };
  const spot = () => ev("(() => { const r = document.querySelector('.wz-ink-sheet').getBoundingClientRect(); const x = Math.round(r.left + r.width * 0.45), y = Math.round(Math.min(r.top + 240, innerHeight - 160)); const u = document.elementFromPoint(x, y); return { x, y, cursor: u ? getComputedStyle(u).cursor : null }; })()");
  const armed = () => ev("document.querySelector('.wz-sliver-panel .wz-ink-eraser')?.getAttribute('aria-pressed') ?? null");

  await app.emulateDpr(1, 1366, 625);
  await app.goto('/');
  await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-first-run-done','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','4'); null");
  await app.reload(); await until("typeof window.wrizoCreateJournalPage === 'function'", 'the seams');
  await ev("window.wrizoCreateJournalPage({ id: 'fi', text: '', source: 'page', origin: 'loose', createdAt: '2026-04-01T00:00:00.000Z' }); localStorage.setItem('wrizo-mode-page-fi', 'drafting'); window.wrizoFlushNow(); null");
  await ev("location.hash = '#/page/fi'; null");
  await until("!!document.querySelector('.forward-only-editor') && !document.querySelector('.wz-splash')", 'the page', 60000);
  await sleep(1800);
  const penDownCursor = (await spot()).cursor;
  await menuAt(app, 'left', 'ink'); await sleep(900);
  const live = (await spot()).cursor;

  let s = await spot();
  await drag([[s.x - 100, s.y], [s.x, s.y - 30], [s.x + 100, s.y]]);
  await press('.wz-sliver-panel .wz-ink-eraser');
  const before = await armed();
  await press('.wz-sliver-panel .wz-ink-swatch:nth-of-type(3)');
  const after = await armed(), was = await page();
  s = await spot();
  await drag([[s.x - 100, s.y + 60], [s.x, s.y + 30], [s.x + 100, s.y + 60]]);
  const now = await page();
  ok('FI1: after the eraser, a press on a color puts it down and her next drag draws', before === 'true' && after === 'false' && now.ink === was.ink + 1 && now.rubs === was.rubs, { before, after, was, now });

  await press('.wz-sliver-panel .wz-ink-eraser');
  const armedAgain = await armed();
  await press('.wz-sliver-panel .wz-ink-brush');
  const tipped = await press('.wz-sliver-panel .wz-ink-recent-item[aria-checked="false"]');   // (the brush's own list, at the face)
  const off = await armed();
  ok('FI2: so does a press on a brush', armedAgain === 'true' && tipped && off === 'false', { armedAgain, tipped, off });

  ok('FI3: a crosshair over the Page while the pen is live, and not with the pen down', live === 'crosshair' && penDownCursor !== 'crosshair', { penDownCursor, live });

  // her words, then the pen again, then words again with the menu still open
  s = await spot();
  await mouse('mouseMoved', s.x, s.y - 80);
  await app.typeKeys('one two'); await sleep(900);
  await menuAt(app, 'left', 'ink'); await sleep(700);
  await ev(`(() => { window.__log = []; const who = (e) => e ? e.tagName + '.' + String(e.className).slice(0, 30) : null; const a = document.activeElement; window.__log.push(['before', who(a), a?.matches(':focus-visible'), document.querySelector('.mode-page')?.dataset.instrument ?? null]);
    addEventListener('keydown', (e) => { if (window.__log.length < 14) window.__log.push(['keydown', e.key, e.defaultPrevented, who(e.target), who(document.activeElement)]); }, false);
    for (const t of ['keypress', 'beforeinput', 'click']) document.addEventListener(t, (e) => { if (window.__log.length < 14) window.__log.push([t, e.data ?? e.key ?? null, e.defaultPrevented, who(e.target)]); }, true); return true; })()`);
  await app.typeKeys(' three four'); const typed = await page();
  console.log('FI4LOG', J(await ev('window.__log')));
  ok('FI4: typing with the Ink menu open lands every letter and space', typed.text === 'one two three four', typed.text);
});
const fails = checks.filter((c) => !c).length + (checks.length === EXPECTED ? 0 : 1);
console.log(fails ? `\nFIRST-INK VERIFY: FAIL - ${fails}/${EXPECTED} failed` : `\nFIRST-INK VERIFY: PASS (${checks.length} checks)`);
process.exit(fails ? 1 : 0);

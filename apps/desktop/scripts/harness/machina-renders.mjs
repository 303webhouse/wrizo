// MACHINA RENDERS FOR A WRITER WITH A FULL ACCOUNT (Fable, Dec 3, 5:23 pm: "Nick switched from Arbor to Machina and got a blank screen, and it stays blank after a refresh").
// The account: a Drawer, a Project of three Sections, a screenplay, a loose Page, a Board with cards, a writing goal, saved preferences for every theme and a Flux sitting recorded on the device.
// On each surface, with Distraction Free off and on: Arbor (and by way of Flux), switch to Machina, read the screen; reload, read it again. Pass = the app draws and nothing is thrown.
// Run: node scripts/harness/machina-renders.mjs (from apps/desktop; Actions)
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_FLOURISH: '1', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const checks = [];
const ok = (name, pass, detail = '') => { checks.push({ name, pass: !!pass }); console.log(`${pass ? 'PASS' : 'FAIL'} ${name}${pass || !detail ? '' : '  ' + String(detail).slice(0, 1500)}`); };
const J = (v) => JSON.stringify(v);
const CATCH = `(() => { window.__errs = []; window.__logs = [];
  addEventListener('error', (e) => window.__errs.push(String((e.error && e.error.stack) || e.message).slice(0, 700)));
  addEventListener('unhandledrejection', (e) => window.__errs.push('rejection: ' + String((e.reason && e.reason.stack) || e.reason).slice(0, 700)));
  const ce = console.error; console.error = (...a) => { window.__logs.push(a.map((x) => String((x && x.stack) || x)).join(' ').slice(0, 400)); ce(...a); };
})();`;
const STATE = `(() => { const root = document.getElementById('root'); const hit = document.elementFromPoint(innerWidth / 2, innerHeight / 2);
  return { theme: document.documentElement.getAttribute('data-theme'), kids: root ? root.children.length : 0, chars: root ? root.innerText.trim().length : 0, inRoot: !!(hit && root && root.contains(hit) && hit !== root),
    errs: (window.__errs || []).slice(0, 3), logs: (window.__logs || []).slice(0, 3), hash: location.hash }; })()`;
const words = (n) => Array.from({ length: n }, (_, i) => `Paragraph ${i} keeps going along the river under the window of the quiet room.`).join(String.fromCharCode(10));

try { await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  const state = async () => { try { return await ev(STATE); } catch (e) { return { hung: String(e && e.message || e).slice(0, 200) }; } };
  const good = (s) => !!s && !s.hung && s.theme === 'machina' && s.kids > 0 && s.chars > 20 && s.inRoot && s.errs.length === 0;
  await app.cdp('Page.addScriptToEvaluateOnNewDocument', { source: CATCH });
  await app.emulateDpr(1, 2560, 1300);
  await app.goto('/');
  await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','4'); localStorage.setItem('wrizo-theme','plateau'); true");
  await app.reload();
  await app.waitFor("typeof window.wrizoCreateJournalPage === 'function' && typeof window.wrizoCreateBinder === 'function'", { label: 'the seams', timeout: 20000 });
  const ids = await ev(`(() => { const W = window, now = Date.now(), at = (i) => new Date(now - 86400000 * 20 + i * 1000).toISOString();
    const drawer = W.wrizoCreateDrawer('Top');
    const novel = W.wrizoCreateBinder('The River Book', 'book', drawer.id);
    const film = W.wrizoCreateBinder('A Short Film', 'screenplay', drawer.id);
    W.wrizoCreateJournalPage({ id: 'mr-first', text: ${J(words(3))}, createdAt: at(0), origin: 'loose', source: 'page' });
    ['one', 'two', 'three'].forEach((n, i) => W.wrizoCreateJournalPage({ id: 'mr-' + n, text: ${J(words(14))}, createdAt: at(i + 1), origin: 'project', source: 'page', projectId: novel.id, orderIndex: i }));
    W.wrizoCreateJournalPage({ id: 'mr-script', text: '', pageType: 'script', projectId: film.id, script: { v: 1, scenes: [{ id: 'mr-h', heading: { id: 'mr-h', t: 'scene', text: 'INT. ROOM - DAY' }, body: [] }] }, createdAt: at(8), source: null, origin: null });
    W.wrizoCreateJournalPage({ id: 'mr-board', text: 'Plan', pageType: 'board', projectId: novel.id, boxes: [{ id: 'mr-b1', kind: 'text', x: 0.05, y: 0.05, w: 0.3, h: 0.1, z: 1, text: 'hello' }], createdAt: at(9), source: null, origin: null });
    W.wrizoSetWritingGoal && W.wrizoSetWritingGoal({ n: 500, unit: 'words' });
    W.wrizoFlushNow();
    return { novel: novel.id, film: film.id }; })()`);
  await sleep(2500);

  const prefs = (df) => `(() => { const p = JSON.parse(localStorage.getItem('wrizo-reorg-prefs') || '{}'), at = new Date().toISOString();
    p.distractionFree = { at, on: ${df} };
    p.themeCustom = { at, plateau: { leaves: false, pergolaShadow: false }, flux: { grid: false }, machina: {}, fieldAt: { plateau: at, flux: at, machina: at } };
    p.flourishOff = { at, flux: true, plateau: false, fieldAt: { flux: at, plateau: at } };
    p.screenTears = { at, on: true }; p.deskTheme = { at, id: 'plateau' }; p.goal = { at, n: 500, unit: 'words' };
    localStorage.setItem('wrizo-reorg-prefs', JSON.stringify(p));
    const s = JSON.parse(localStorage.getItem('wrizo-writing-settings') || '{}'); Object.assign(s, { instrumentsOn: true, progress: 'words', themeTracker: true }); localStorage.setItem('wrizo-writing-settings', JSON.stringify(s));
    localStorage.setItem('wrizo-flux-sitting', JSON.stringify({ from: 'plateau' }));
    return true; })()`;

  const surfaces = [['the Desk', '#/'], ['a Section', '#/page/mr-two'], ['a loose Page', '#/page/mr-first'], ['a screenplay', '#/page/mr-script'], ['a Board', '#/page/mr-board'], ['the Journal', '#/journal'], ['the Drawers', '#/drawers']];
  for (const df of [false, true]) {
    for (const [label, hash] of surfaces) {
      await ev(`${prefs(df)}; localStorage.setItem('wrizo-theme', 'plateau'); history.replaceState(null, '', '/${hash}'); true`).catch(() => {});
      await app.reload();
      await sleep(2600);
      const before = await state();
      // by way of Flux, then Arbor, then Machina: all three themes' modules loaded in the one tab
      await ev("window.wrizoTheme.set('flux'); true").catch(() => {}); await sleep(900);
      await ev("window.wrizoTheme.set('plateau'); true").catch(() => {}); await sleep(900);
      await ev("window.wrizoTheme.set('machina'); true").catch(() => {}); await sleep(2200);
      const switched = await state();
      ok(`SW [Distraction Free ${df ? 'on' : 'off'}] ${label}: Arbor to Machina draws and throws nothing`, good(switched), J({ before: before.errs, switched }));
      await app.reload().catch(() => {});
      await sleep(3000);
      const cold = await state();
      ok(`CO [Distraction Free ${df ? 'on' : 'off'}] ${label}: a reload already in Machina draws and throws nothing`, good(cold), J(cold));
    }
  }
}); } catch (e) { console.log('HARNESS ERROR', e && e.stack || e); ok('HARNESS ' + String(e && e.message || e).slice(0, 300), false); }

const bad = checks.filter((c) => !c.pass).length;
if (process.env.HARNESS_PARKED === '1') console.log('\nMACHINA-RENDERS PARKED: PASS (0 records) - a new file; it parks nothing of its own');
console.log(bad ? `\nMACHINA-RENDERS VERIFY: FAIL - ${bad}/${checks.length} failed` : `\nMACHINA-RENDERS VERIFY: PASS (${checks.length} checks)`);
process.exit(bad ? 1 : 0);

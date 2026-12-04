// PROBE, NEVER MERGE (Fable, Dec 4, 11:41 am: "that the day room is why the Back's fade starts late at 2560 is not proven"). Arbor at 2560, DPR 1, as menu-cap-126 visits it:
// the page is loaded afresh, the Front menu opened and shut, then the Back's handle pressed. Press to opaque for that FIRST opening, six loads in each room, rooms taken in turn.
Object.assign(process.env, { WS_MACHINA2: 'default', WS_ARBOR2: 'default', WS_FLUX3: 'default', WS_REORG: '1', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const q = (s) => JSON.stringify(s);
const LINES = Array.from({ length: 24 }, (_, i) => `Paragraph ${i + 1}. The rain had not stopped for three days, and the river was up past the second step of the mill.`);
const OP = "(() => { let a = document.querySelector('.wz-tutor-panel'); if (!a) return -1; let o = 1; for (; a; a = a.parentElement) o *= parseFloat(getComputedStyle(a).opacity); return o; })()";
const ARM = `(() => { const m = window.__m = { done: null, first: null, frames: 0 }; addEventListener('pointerdown', () => { const t0 = performance.now(); const step = () => { const t = performance.now() - t0; m.frames += 1; if (m.first === null) m.first = t; if (document.querySelector('.wz-tutor-panel')?.getAttribute('data-open') === 'true' && ${OP} >= 0.99) { m.done = t; return; } if (t < 20000) requestAnimationFrame(step); }; requestAnimationFrame(step); }, { capture: true, once: true }); return true; })()`;
async function seed(app) {
  await app.emulateDpr(1, 1920, 1080);
  await app.goto('/');
  await app.evalJs("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','4'); null");
  await app.reload();
  await app.waitFor("!!document.querySelector('.wz-arrival')", { label: 'Desk', timeout: 20000 }).catch(() => {});
  try { await app.waitFor("!document.querySelector('.wz-splash')", { label: 'splash gone', timeout: 15000 }); } catch { /* the premises record what follows */ }
  await app.waitFor('!!window.wrizoCreateJournalPage && !!window.wrizoCreateProject', { label: 'the seams', timeout: 20000 });
  await app.evalJs(`(() => { const W = window;
    const page = (id, text, extra) => W.wrizoCreateJournalPage({ id, text, createdAt: '2026-04-01T00:00:00.000Z', source: 'page', ...extra });
    const drawer = W.wrizoCreateDrawer('Fiction'); const mill = W.wrizoCreateProject('The Mill'); W.wrizoSetProjectDrawer(mill.id, drawer.id);
    page('mc-1', ${q(['Chapter One', ...LINES].join('\n'))}, { origin: 'project', projectId: mill.id, orderIndex: 0 });
    page('mc-2', 'Chapter Two\\nThe second morning.', { origin: 'project', projectId: mill.id, orderIndex: 1 });
    page('mc-3', 'Chapter Three\\nThe flood.', { origin: 'project', projectId: mill.id, orderIndex: 2 });
    page('mc-n', 'Research notes\\nMill wheels turn at about twelve turns a minute.', { origin: 'loose' });
    W.wrizoFlushNow(); return true; })()`);
  await app.waitFor('!!window.wrizoTheme && !!window.wrizoThemePrefs', { label: 'the theme seams', timeout: 20000 });
}

const got = { day: [], night: [] };
let good = true;
await withHarness(async (app) => {
  await seed(app);
  const ev = (js) => app.evalJs(js);
  await ev("window.wrizoTheme.set('plateau'); window.wrizoThemePrefs.set({ page: 'dark' }); null");
  const press = async (sel) => { const g = await ev(`(() => { const r = document.querySelector('${sel}').getBoundingClientRect(); return { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) }; })()`); await app.mouseMove(g.x, g.y); await app.mouseDown(g.x, g.y); await app.mouseUp(g.x, g.y); };
  for (let i = 0; i < 12; i += 1) {
    const [room, attr] = i % 2 ? ['night', 'dark'] : ['day', 'light'];
    await app.emulateDpr(1, 2560, 1440);
    await ev("history.replaceState(null, '', '/#/page/mc-1'); null");
    await app.reload();
    await app.waitFor("!!document.querySelector('.forward-only-editor') && !document.querySelector('.wz-splash')", { label: 'the page', timeout: 30000 });
    await ev(`document.documentElement.setAttribute('data-room', '${attr}'); null`);
    await sleep(900);
    await ev("document.querySelector('.reorg-top .desk-mode-tab[data-mode-key=\"draft\"]')?.click(); null");
    await ev('document.fonts && document.fonts.ready.then(() => true)');
    await sleep(1200);
    const stood = await ev("document.documentElement.getAttribute('data-arbor2-room')");
    if (stood !== room) { good = false; console.log(`BACK-FIRST load ${i + 1}: room ${stood}, asked ${room}`); continue; }
    await press('.wz-sliver-grip'); await sleep(2500); await press('.wz-sliver-grip'); await sleep(2500);
    await app.mouseMove(1200, 40); await sleep(300);
    await ev(ARM);
    await press('.wz-tutor-grip');
    await app.waitFor('window.__m.done !== null', { label: 'opaque', timeout: 21000 }).catch(() => {});
    const m = await ev('window.__m');
    if (m.done === null) good = false;
    got[room].push(m);
    console.log(`BACK-FIRST load ${i + 1}, ${room}: press to opaque ${m.done === null ? 'never' : Math.round(m.done) + ' ms'}, first frame ${m.first === null ? 'none' : Math.round(m.first) + ' ms'}, frames ${m.frames}`);
  }
  return [];
});
for (const room of ['day', 'night']) { const d = got[room].map((m) => m.done).filter((x) => x !== null).sort((a, b) => a - b); console.log(`BACK-FIRST ${room}: ${d.map((x) => Math.round(x)).join(' ')} | median ${d.length ? Math.round(d[Math.floor(d.length / 2)]) : 'n/a'}`); }
console.log(good ? '\nBACK-FIRST VERIFY: PASS (the measure was taken; the numbers are the answer)' : '\nBACK-FIRST VERIFY: FAIL - the measure was not taken');
process.exit(good ? 0 : 1);

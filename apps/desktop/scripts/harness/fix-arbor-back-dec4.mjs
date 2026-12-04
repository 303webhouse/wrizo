// PROBE, NEVER MERGE (Fable, Dec 4, 9:10 am: "in Arbor at 2560, how long from the press on the Back's handle until its words are opaque? Ten presses, day and night").
// A Page in Draft, Arbor as it is live, 2560x1440 at 150% (his 4K screen), a real mouse press on the Back's handle. The clock starts at the pointer going down and stops at the first
// frame where the open panel is opaque. Needs this branch's runtime-verify.mjs, which lets the graphics card be used. A box turn through Chat 1, from the repo root:
//   $env:WS_PROBE_GPU='1'; node apps/desktop/scripts/harness/fix-arbor-back-dec4.mjs      (his machine as he sees it)
//   $env:WS_PROBE_GPU='';  node apps/desktop/scripts/harness/fix-arbor-back-dec4.mjs      (as the harness sees it, no graphics card)
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const q = (s) => JSON.stringify(s);
const PRESSES = 10;
const LINES = Array.from({ length: 24 }, (_, i) => `Paragraph ${i + 1}. The rain had not stopped for three days, and the river was up past the second step of the mill.`);
const OPACITY = "(() => { let a = document.querySelector('.wz-tutor-panel'); if (!a) return -1; if (getComputedStyle(a).visibility === 'hidden') return 0; let o = 1; for (; a; a = a.parentElement) o *= parseFloat(getComputedStyle(a).opacity); return o; })()";
const ARM = `(() => { const m = window.__m = { t0: null, first: null, done: null, frames: 0 };
  const seen = () => ${OPACITY};
  const open = () => document.querySelector('.wz-tutor-panel')?.getAttribute('data-open') === 'true';
  addEventListener('pointerdown', () => { m.t0 = performance.now(); const step = () => { const t = performance.now() - m.t0; m.frames += 1; if (m.first === null) m.first = t;
    if (open() && seen() >= 0.99) { m.done = t; return; } if (t < 15000) requestAnimationFrame(step); }; requestAnimationFrame(step); }, { capture: true, once: true });
  return true; })()`;
const med = (xs) => { const s = [...xs].sort((a, b) => a - b); return s.length ? (s[Math.floor((s.length - 1) / 2)] + s[Math.ceil((s.length - 1) / 2)]) / 2 : NaN; };
let good = true;
const out = [];

await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  await app.emulateDpr(1.5, 2560, 1440);
  await app.goto('/');
  await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','5'); localStorage.setItem('wrizo-theme','plateau'); null");
  await app.reload();
  await app.waitFor('!!window.wrizoCreateJournalPage && !!window.wrizoCreateProject', { label: 'the seams', timeout: 30000 });
  await ev(`(() => { const W = window;
    const page = (id, text, extra) => W.wrizoCreateJournalPage({ id, text, createdAt: '2026-04-01T00:00:00.000Z', source: 'page', ...extra });
    const drawer = W.wrizoCreateDrawer('Fiction'); const mill = W.wrizoCreateProject('The Mill'); W.wrizoSetProjectDrawer(mill.id, drawer.id);
    page('ab-1', ${q(['Chapter One', ...LINES].join('\n'))}, { origin: 'project', projectId: mill.id, orderIndex: 0 });
    page('ab-2', 'Chapter Two\\nThe second morning.', { origin: 'project', projectId: mill.id, orderIndex: 1 });
    W.wrizoFlushNow(); return true; })()`);
  await ev("window.wrizoThemePrefs.set({ page: 'dark' }); history.replaceState(null, '', '/#/page/ab-1'); null");
  await app.reload();
  await app.waitFor("!!document.querySelector('.forward-only-editor') && !document.querySelector('.wz-splash')", { label: 'the page', timeout: 30000 });
  await sleep(900);
  await ev("document.querySelector('.reorg-top .desk-mode-tab[data-mode-key=\"draft\"]')?.click(); null");
  await ev('document.fonts && document.fonts.ready.then(() => true)');
  await sleep(2000);
  const card = await ev("(() => { const g = document.createElement('canvas').getContext('webgl'); if (!g) return 'no webgl'; const x = g.getExtension('WEBGL_debug_renderer_info'); return x ? g.getParameter(x.UNMASKED_RENDERER_WEBGL) : g.getParameter(g.RENDERER); })()");
  const css = await ev("(() => { const s = getComputedStyle(document.querySelector('.wz-tutor-panel')); return { property: s.transitionProperty, duration: s.transitionDuration, delay: s.transitionDelay }; })()");
  console.log(`ARBOR-BACK asked for the graphics card: ${process.env.WS_PROBE_GPU === '1'}; renderer: ${card}; ${await ev("innerWidth + 'x' + innerHeight + ' at ' + devicePixelRatio")}`);
  console.log(`ARBOR-BACK the panel's own fade as written: ${JSON.stringify(css)}`);

  for (const [room, attr] of [['day', 'light'], ['night', 'dark']]) {
    await ev(`document.documentElement.setAttribute('data-room', '${attr}'); null`);
    await sleep(2500);
    const stood = await ev("({ theme: document.documentElement.getAttribute('data-theme'), room: document.documentElement.getAttribute('data-arbor2-room') })");
    if (stood.theme !== 'plateau' || stood.room !== room) { good = false; console.log(`ARBOR-BACK ${room}: the page does not stand in it ${JSON.stringify(stood)}`); continue; }
    const done = [], first = [], frames = [];
    for (let i = 0; i < PRESSES; i += 1) {
      const g = await ev("(() => { const r = document.querySelector('.wz-tutor-grip').getBoundingClientRect(); return { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) }; })()");
      await app.mouseMove(g.x, g.y); await sleep(500);
      await ev(ARM);
      await app.mouseDown(g.x, g.y); await app.mouseUp(g.x, g.y);
      await app.waitFor('window.__m.done !== null', { label: 'opaque', timeout: 16000 }).catch(() => {});
      const m = await ev('window.__m');
      if (m.done === null) { good = false; console.log(`ARBOR-BACK ${room} press ${i + 1}: never opaque ${JSON.stringify(m)}`); } else { done.push(m.done); first.push(m.first); frames.push(m.frames); }
      await sleep(700);
      const g2 = await ev("(() => { const r = document.querySelector('.wz-tutor-grip').getBoundingClientRect(); return { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) }; })()");
      await app.mouseMove(g2.x, g2.y); await app.mouseDown(g2.x, g2.y); await app.mouseUp(g2.x, g2.y);
      await app.waitFor("document.querySelector('.wz-tutor-panel')?.getAttribute('data-open') !== 'true'", { label: 'closed', timeout: 8000 }).catch(() => {});
      await app.mouseMove(1200, 40); await sleep(1500);
    }
    out.push(`ARBOR-BACK ${room}: press to opaque, ms: ${done.map((x) => Math.round(x)).join(' ')} | median ${Math.round(med(done))}, longest ${Math.round(Math.max(...done))} | first frame after the press, median ${Math.round(med(first))} | frames until opaque, median ${med(frames)}`);
  }
  return [];
});
for (const l of out) console.log(l);
console.log(good && out.length === 2 ? '\nARBOR-BACK VERIFY: PASS (the measure was taken; the numbers are the answer)' : '\nARBOR-BACK VERIFY: FAIL - the measure was not taken');
process.exit(good && out.length === 2 ? 0 : 1);

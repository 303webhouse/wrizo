// PROBE, never merges: frames of the menus from the real build at 1366, light and dark, and how Machina and Flux frame theirs today.
process.env.WS_ARBOR2 = process.env.WS_ARBOR2 || 'default';
process.env.WS_PLACE = '1';
const { withHarness } = await import('../runtime-verify.mjs');
const { presser } = await import('./visual-ink/press.mjs');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const READ = (slide, row) => `(() => {
  const e = document.querySelector(${JSON.stringify(slide)}); if (!e) return 'no menu';
  const s = getComputedStyle(e), r = e.getBoundingClientRect(), n = (x) => Math.round(x);
  const tabs = [...document.querySelectorAll('.wz-drawer-tab')].filter((t) => t.closest(${JSON.stringify(row)}) && t.getBoundingClientRect().width).map((t) => { const q = t.getBoundingClientRect(), c = getComputedStyle(t); return (t.textContent || '').trim() + (t.getAttribute('data-on') === 'true' ? '*' : '') + ' @' + n(q.left) + ',' + n(q.top) + ' ' + n(q.width) + 'x' + n(q.height) + ' ' + c.backgroundColor; });
  return { box: n(r.left) + ',' + n(r.top) + ' ' + n(r.width) + 'x' + n(r.height), ground: s.backgroundColor, border: [s.borderTopWidth, s.borderRightWidth, s.borderBottomWidth, s.borderLeftWidth].join(' ') + ' ' + s.borderTopColor, inside: s.boxShadow.slice(0, 260), tabs };
})()`;
const FRONT = ['.wz-sliver-grip', READ('.wz-drawer-slide--left', '.desk-frame-sliver-anchor')];
const BACK = ['.wz-tutor-grip', READ('.wz-tutor-panel .wz-drawer-slide--right', '.desk-frame-tutor-anchor')];
const T = (grip, tab) => [grip[0], grip[1], tab];
const shots = [
  ["day-front-text", "plateau", "day", "light", T(FRONT, "#wz-sliver-tab-text")],
  ["day-front-ink", "plateau", "day", "light", T(FRONT, "#wz-sliver-tab-ink")],
  ["day-front-sections", "plateau", "day", "light", T(FRONT, "#wz-sliver-tab-parts")],
  ["day-back-plan", "plateau", "day", "light", T(BACK, "#wz-tutor-tab-plan")],
  ["day-back-grafts", "plateau", "day", "light", T(BACK, "#wz-tutor-tab-links")],
  ["day-back-tutor", "plateau", "day", "light", T(BACK, "#wz-tutor-tab-tutor")],
  ["night-front-text", "plateau", "night", "dark", T(FRONT, "#wz-sliver-tab-text")],
  ["night-front-ink", "plateau", "night", "dark", T(FRONT, "#wz-sliver-tab-ink")],
  ["night-front-sections", "plateau", "night", "dark", T(FRONT, "#wz-sliver-tab-parts")],
  ["night-back-plan", "plateau", "night", "dark", T(BACK, "#wz-tutor-tab-plan")],
  ["night-back-grafts", "plateau", "night", "dark", T(BACK, "#wz-tutor-tab-links")],
  ["night-back-tutor", "plateau", "night", "dark", T(BACK, "#wz-tutor-tab-tutor")],
  ["day-closed", "plateau", "day", "light", null],
  ["night-closed", "plateau", "night", "dark", null],
];
await withHarness(async (app) => {
  const { press } = presser(app, sleep);
  await app.emulateDpr(1, 1366, 768);
  await app.goto('/');
  await app.evalJs("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-splash-hold','50'); null");
  await app.reload();
  await app.waitFor("!!document.querySelector('.wz-arrival')", { label: 'Desk' });
  await app.evalJs(`(() => { const W = window; const d = W.wrizoCreateDrawer('Fiction'); const p = W.wrizoCreateProject('The Mill'); W.wrizoSetProjectDrawer(p.id, d.id);
    W.wrizoCreateJournalPage({ id: 'mf-a', text: 'The rain had not stopped for three days.', createdAt: '2026-04-01T00:00:00.000Z', source: 'page', origin: 'project', projectId: p.id, orderIndex: 0 });
    W.wrizoFlushNow(); localStorage.setItem('wrizo-mode-page-mf-a', 'drafting'); return true; })()`);
  for (const [name, theme, room, tone, what] of shots) {
    try {
      await app.evalJs(`localStorage.setItem('wrizo-theme', '${theme}'); localStorage.setItem('wrizo-theme-prefs', JSON.stringify({ page: '${tone}' })); history.replaceState(null, '', '/?reorg=1&arbor2room=${room}#/page/mf-a'); null`);
      await app.reload();
      await app.waitFor(`!!document.querySelector('.desk-frame-stage .mode-page')`, { label: name, timeout: 20000 }).catch(() => {});
      await sleep(2200);
      if (!what) {
        await app.mouseMove(700, 740); await sleep(700);
      } else if (typeof what === 'string') {
        await press(`[data-reorg-rail] [data-category="${what}"]`, 1500);
        await app.mouseMove(1000, 720); await sleep(700);
        console.log('READ ' + name + ' ' + JSON.stringify(await app.evalJs(READ('.wz-cascade-panel', '.none'))));
      } else {
        await press(what[0], 1600);
        await press(what[2], 1100);
        await app.mouseMove(700, 740); await sleep(700);
        console.log('READ ' + name + ' ' + JSON.stringify(await app.evalJs(what[1])));
      }
      const r = await app.cdp('Page.captureScreenshot', { format: 'jpeg', quality: 62 });
      console.log('FRAME ' + name + ' ' + r.data);
    } catch (e) { console.log('READ ' + name + ' failed: ' + String(e && e.message || e).slice(0, 300)); }
  }
});
console.log('\nMENUS-FRAMES VERIFY: FAIL (a probe: it always fails, so its lines are printed)');
process.exit(1);

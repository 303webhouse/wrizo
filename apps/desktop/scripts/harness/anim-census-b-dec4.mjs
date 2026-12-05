// PROBE, NEVER MERGE, part b (Nomad, Flux's front door, every splash - the first file ran out of its 15 minutes) (Fable, Dec 4, 5:41 pm: "In each theme, what animates forever?"). A census of a STILL screen, theme by theme and room by room, Minimal off:
//   ANIM     every animation counted as running 12 s after the surface stood (grouped), whether its target is seen, and how much of its cycle changes anything
//   FRAMES   frames the browser drew in 6 s with nothing touched, then in 6 s with every animation paused
//   JS       what ran by itself in those 6 s: timers and animation frames, and what the page's elements were changed by them
// Each surface reads back the theme and room it wears.
process.env.WS_ARBOR2 = 'default';
Object.assign(process.env, { WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_REORG: '1', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const q = (s) => JSON.stringify(s);
const LINES = Array.from({ length: 24 }, (_, i) => `Paragraph ${i + 1}. The rain had not stopped for three days, and the river was up past the second step of the mill.`);

// count what runs by itself (installed before the app's own scripts)
const COUNT = `(() => {
  const c = window.__c = { on: false, hits: {} };
  const label = (kind, fn, ms) => kind + (ms === undefined ? '' : ':' + ms) + ' ' + String(fn).replace(/\\s+/g, ' ').slice(0, 110);
  const wrap = (kind, fn, ms) => typeof fn !== 'function' ? fn : function (...a) { if (c.on) { const k = label(kind, fn, ms); c.hits[k] = (c.hits[k] || 0) + 1; } return fn.apply(this, a); };
  const si = window.setInterval, st = window.setTimeout, raf = window.requestAnimationFrame;
  window.setInterval = function (fn, ms, ...r) { return si.call(window, wrap('every', fn, ms), ms, ...r); };
  window.setTimeout = function (fn, ms, ...r) { return st.call(window, wrap('after', fn, ms), ms, ...r); };
  window.requestAnimationFrame = function (fn) { return raf.call(window, wrap('frame', fn)); };
})();`;

const CENSUS = `(() => {
  const name = (el) => { if (!el) return '?'; const c = typeof el.className === 'string' ? el.className : (el.className && el.className.baseVal) || ''; let n = el.tagName.toLowerCase() + (el.id ? '#' + el.id : '') + c.trim().split(/\\s+/).filter(Boolean).slice(0, 2).map((x) => '.' + x).join('');
    if (!el.id && !c.trim()) { const d = [...el.attributes].map((a) => a.name).filter((a) => a.startsWith('data-'))[0]; if (d) n += '[' + d + ']'; const p = el.parentElement; if (p) { const pc = typeof p.className === 'string' ? p.className : (p.className && p.className.baseVal) || ''; n = (pc.trim().split(/\\s+/)[0] || p.tagName.toLowerCase()) + ' > ' + n; } } return n; };
  const seen = (el, pseudo) => { if (!el) return 'no target';
    if (pseudo) { const s = getComputedStyle(el, pseudo); if (s.display === 'none') return 'hidden (display)'; if (s.visibility === 'hidden') return 'hidden (visibility)'; }
    for (let n = el; n; n = n.parentElement) { const s = getComputedStyle(n); if (s.display === 'none') return 'hidden (display)'; if (s.visibility === 'hidden') return 'hidden (visibility)'; if (s.contentVisibility === 'hidden') return 'hidden (content-visibility)'; if (parseFloat(s.opacity) === 0 && !(n === el)) return 'hidden (opacity 0 above)'; }
    const r = el.getBoundingClientRect(); if (!pseudo && (r.width < 0.5 || r.height < 0.5)) return 'no box'; if (!pseudo && (r.right <= 0 || r.bottom <= 0 || r.left >= innerWidth || r.top >= innerHeight)) return 'off screen'; return 'seen'; };
  const moving = (kf) => { let m = 0; for (let i = 0; i + 1 < kf.length; i++) { const a = kf[i], b = kf[i + 1]; const keys = Object.keys({ ...a, ...b }).filter((k) => !['offset', 'computedOffset', 'easing', 'composite'].includes(k)); if (!keys.some((k) => a[k] !== b[k])) continue; if (/steps|step-/.test(a.easing || '')) continue; m += b.computedOffset - a.computedOffset; } return m; };
  const groups = {};
  for (const a of document.getAnimations()) {
    if (a.playState !== 'running') continue;
    const e = a.effect, el = e && e.target, t = e ? e.getTiming() : {}, kf = e ? e.getKeyframes() : [];
    const what = a.animationName || (a.transitionProperty ? 'transition ' + a.transitionProperty : 'script ' + Object.keys(kf[0] || {}).filter((k) => !['offset', 'computedOffset', 'easing', 'composite'].includes(k)).join('+'));
    const steps = kf.some((k) => /steps|step-/.test(k.easing || '')) || /steps|step-/.test(t.easing || '');
    const k = [what, name(el) + (e.pseudoElement || ''), Math.round(Number(t.duration)) + 'ms', t.iterations === Infinity ? 'forever' : 'x' + t.iterations, seen(el, e.pseudoElement), steps ? 'steps' : 'changes ' + Math.round(moving(kf) * 100) + '% of its cycle', Object.keys(kf[0] || {}).concat(Object.keys(kf[1] || {})).filter((v, i, all) => !['offset', 'computedOffset', 'easing', 'composite'].includes(v) && all.indexOf(v) === i).join('+')].join(' | ');
    groups[k] = (groups[k] || 0) + 1;
  }
  const r = document.documentElement;
  return { theme: r.getAttribute('data-theme'), arbor: r.getAttribute('data-arbor2-room'), machina: r.getAttribute('data-machina2-room'), nomad: r.getAttribute('data-nomad-room'), jacked: r.hasAttribute('data-flux3-jacked'), minimal: r.hasAttribute('data-distraction-free'), path: location.hash, door: !!document.querySelector('.wz-arrival'), splash: !!document.querySelector('.wz-splash'), groups };
})()`;

let good = true;
await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  let frames = 0;
  app.tap((method, params) => { if (method === 'Page.screencastFrame') { frames += 1; app.cdp('Page.screencastFrameAck', { sessionId: params.sessionId }).catch(() => {}); } });
  await app.cdp('Page.addScriptToEvaluateOnNewDocument', { source: COUNT });
  await app.cdp('Performance.enable');
  await app.emulateDpr(1, 1920, 1080);
  await app.goto('/');
  await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','5'); true");
  await app.reload();
  await app.waitFor('!!window.wrizoCreateJournalPage && !!window.wrizoCreateProject', { label: 'the seams', timeout: 20000 });
  await ev(`(() => { const W = window; const page = (id, text, extra) => W.wrizoCreateJournalPage({ id, text, createdAt: '2026-04-01T00:00:00.000Z', source: 'page', ...extra });
    const drawer = W.wrizoCreateDrawer('Fiction'); const mill = W.wrizoCreateProject('The Mill'); W.wrizoSetProjectDrawer(mill.id, drawer.id);
    page('mc-1', ${q(['Chapter One', ...LINES].join('\n'))}, { origin: 'project', projectId: mill.id, orderIndex: 0 });
    page('mc-2', 'Chapter Two\\nThe second morning.', { origin: 'project', projectId: mill.id, orderIndex: 1 });
    page('lp-1', ${q(LINES.slice(0, 4).join('\n'))}, { origin: 'loose' });
    W.wrizoFlushNow(); return true; })()`);

  const metrics = async () => Object.fromEntries((await app.cdp('Performance.getMetrics')).metrics.map((m) => [m.name, m.value]));
  const watch = async (ms) => {
    frames = 0;
    await ev('window.__c.hits = {}; window.__c.on = true; window.__mu = {}; window.__mo = new MutationObserver((l) => { for (const m of l) { const t = m.target.nodeType === 1 ? m.target : m.target.parentElement; const c = t && (typeof t.className === "string" ? t.className : t.className && t.className.baseVal) || ""; const k = (t ? t.tagName.toLowerCase() : "?") + "." + c.split(" ")[0] + " " + (m.attributeName || m.type); window.__mu[k] = (window.__mu[k] || 0) + 1; } }); window.__mo.observe(document.documentElement, { subtree: true, attributes: true, childList: true, characterData: true }); true');
    const a = await metrics();
    await app.cdp('Page.startScreencast', { format: 'jpeg', quality: 10, maxWidth: 320, maxHeight: 180, everyNthFrame: 1 });
    await sleep(ms);
    await app.cdp('Page.stopScreencast');
    const b = await metrics();
    const js = await ev('window.__c.on = false; window.__mo.disconnect(); ({ hits: window.__c.hits, mu: window.__mu })');
    const d = (n) => b[n] - a[n];
    return { frames, restyles: d('RecalcStyleCount'), layouts: d('LayoutCount'), taskMs: Math.round(d('TaskDuration') * 1000), ...js };
  };

  const census = async (label, check) => {
    await app.mouseMove(1912, 1072);
    await sleep(12000);
    const c = await ev(CENSUS);
    if (check && !check(c)) { good = false; console.log(`CENSUS ${label}: NOT AS ASKED ${q({ ...c, groups: undefined })}`); }
    const on = await watch(6000);
    const paused = await ev("(() => { let n = 0; for (const a of document.getAnimations()) if (a.playState === 'running') { a.pause(); n += 1; } return n; })()");
    await sleep(500);
    const off = await watch(6000);
    console.log(`\nCENSUS ${label} :: theme ${c.theme}, room ${c.arbor || c.machina || c.nomad || '-'}${c.jacked ? ', Wire In' : ''}${c.minimal ? ', MINIMAL ON' : ''}, at ${c.path}${c.door ? ', front door' : ''}${c.splash ? ', splash up' : ''}`);
    const rows = Object.entries(c.groups);
    console.log(`  ANIM running: ${rows.reduce((s, r) => s + r[1], 0)}`);
    for (const [k, n] of rows) console.log(`  ANIM ${n} x ${k}`);
    console.log(`  FRAMES in 6 s: ${on.frames} (restyles ${on.restyles}, layouts ${on.layouts}, task ${on.taskMs} ms); with ${paused} paused: ${off.frames} (restyles ${off.restyles}, layouts ${off.layouts}, task ${off.taskMs} ms)`);
    for (const [k, n] of Object.entries(on.hits).sort((x, y) => y[1] - x[1]).slice(0, 14)) console.log(`  JS ${n} x ${k}`);
    for (const [k, n] of Object.entries(on.mu).sort((x, y) => y[1] - x[1]).slice(0, 10)) console.log(`  CHANGED ${n} x ${k}`);
  };

  const SPECS = [
    { theme: 'plateau', room: 'dark', key: 'arbor', want: 'night' },
    { theme: 'plateau', room: 'light', key: 'arbor', want: 'day' },
    { theme: 'machina', room: 'dark', key: 'machina', want: 'dark' },
    { theme: 'machina', room: 'light', key: 'machina', want: 'light' },
    { theme: 'flux', room: null, key: null, want: null },
    { theme: 'nomad', room: 'dark', key: 'nomad', want: 'dark', query: '?nomad=1' },
    { theme: 'nomad', room: 'light', key: 'nomad', want: 'light', query: '?nomad=1' },
  ];
  for (const s of SPECS.filter((x) => x.theme === 'nomad' || x.theme === 'flux')) {
    const tag = `${s.theme}${s.want ? '-' + s.want : ''}`;
    const base = `/${s.query || ''}`;
    const right = (c) => c.theme === s.theme && (!s.key || c[s.key] === s.want) && !c.minimal;
    const stand = async (hash, mode, ready) => {
      await ev(`localStorage.setItem('wrizo-theme', '${s.theme}'); ${s.theme === 'nomad' ? "localStorage.setItem('wrizo-nomad','1');" : ''} ${mode ? `localStorage.setItem('wrizo-mode-page-mc-1', '${mode}');` : ''} history.replaceState(null, '', '${base}#${hash}'); null`);
      await app.reload();
      await app.waitFor(`${ready} && !document.querySelector('.wz-splash')`, { label: `${tag} ${hash}`, timeout: 60000 });
      if (s.room) await ev(`document.documentElement.setAttribute('data-room', '${s.room}'); null`);
      await sleep(600);
    };
    const PAGE = "!!document.querySelector('.forward-only-editor')";
    const press = async (sel) => { const g = await ev(`(() => { const e = document.querySelector('${sel}'); if (!e) return null; const r = e.getBoundingClientRect(); if (r.width < 1) return null; const x = Math.round(r.left + r.width / 2), y = Math.round(r.top + r.height / 2); return { x, y, hit: e.contains(document.elementFromPoint(x, y)) }; })()`); if (!g || !g.hit) return false; await app.mouseMove(g.x, g.y); await app.mouseDown(g.x, g.y); await app.mouseUp(g.x, g.y); return true; };
    const run = async (label, fn) => { try { await fn(); } catch (e) { good = false; console.log(`CENSUS ${label}: FAILED ${String(e.message || e).slice(0, 300)}`); } };

    if (s.theme === 'nomad') await run(`${tag} draft`, async () => {
      await stand('/page/mc-1', 'drafting', PAGE);
      await ev("document.querySelector('.reorg-top .desk-mode-tab[data-mode-key=\"draft\"]')?.click(); document.querySelector('.forward-only-editor').focus(); null");
      await census(`${tag} draft page`, right);
    });
    if (s.theme === 'nomad') await run(`${tag} back`, async () => {
      await stand('/page/mc-1', 'drafting', PAGE);
      if (!await press('.wz-tutor-grip')) console.log(`CENSUS ${tag}: the Back's tab could not be pressed`);
      await census(`${tag} draft, Back open`, right);
    });
    if (s.theme === 'nomad') await run(`${tag} front`, async () => {
      await stand('/page/mc-1', 'drafting', PAGE);
      if (!await press('.wz-sliver-grip')) console.log(`CENSUS ${tag}: the Front's tab could not be pressed`);
      await census(`${tag} draft, Front open`, right);
    });
    if (s.theme === 'nomad') await run(`${tag} freewrite`, async () => {
      await stand('/page/mc-1', 'journal', PAGE);
      await ev("document.querySelector('.forward-only-editor').focus(); null");
      await census(`${tag} Free Write`, right);
    });
    if (s.theme === 'nomad') await run(`${tag} home`, async () => {
      await stand('/', null, "!!document.querySelector('#root > *')");
      await census(`${tag} home`, right);
    });
    if (s.theme === 'nomad') await run(`${tag} board`, async () => {
      await stand('/journal', null, "!!document.querySelector('#root > *')");
      await census(`${tag} board (Journal)`, right);
    });
    await run(`${tag} door`, async () => {
      process.env.WS_ANON = '1';
      try {
        await stand('/', null, "!!document.querySelector('.wz-arrival')");
        await census(`${tag} front door (signed out)`, right);
      } finally { delete process.env.WS_ANON; }
    });
  }
  // the splash of each theme and room, held up (its own test seam), 8 s after it stood
  for (const s of SPECS) {
    const tag = `${s.theme}${s.want ? '-' + s.want : ''}`;
    try {
      await ev(`localStorage.setItem('wrizo-theme', '${s.theme}'); ${s.theme === 'nomad' ? "localStorage.setItem('wrizo-nomad','1');" : ''} ${s.room ? `localStorage.setItem('wrizo-splash-room', '${s.room}');` : ''} localStorage.removeItem('wrizo-splash-hold'); localStorage.setItem('wrizo-splash-force-not-ready','1'); history.replaceState(null, '', '/${s.query || ''}#/'); null`);
      await app.reload();
      await app.waitFor("!!document.querySelector('.wz-splash')", { label: `${tag} splash`, timeout: 20000 });
      if (s.room) await ev(`document.documentElement.setAttribute('data-room', '${s.room}'); null`);
      await app.mouseMove(1912, 1072);
      await sleep(7000);
      const c = await ev(CENSUS);
      await ev('window.__c.hits = {}; window.__c.on = true; null');
      frames = 0;
      await app.cdp('Page.startScreencast', { format: 'jpeg', quality: 10, maxWidth: 320, maxHeight: 180, everyNthFrame: 1 });
      await sleep(4000);
      await app.cdp('Page.stopScreencast');
      const up = await ev("!!document.querySelector('.wz-splash')");
      console.log(`
CENSUS ${tag} splash :: theme ${c.theme}, room ${c.arbor || c.machina || c.nomad || '-'}, splash ${c.splash ? 'up' : 'GONE'} at the count, ${up ? 'still up' : 'gone'} 4 s on; frames in those 4 s: ${frames}`);
      for (const [k, n] of Object.entries(c.groups)) console.log(`  ANIM ${n} x ${k}`);
    } catch (e) { good = false; console.log(`CENSUS ${tag} splash: FAILED ${String(e.message || e).slice(0, 300)}`); }
  }
  return [];
});
console.log(good ? '\nANIM-CENSUS-B VERIFY: PASS (the census was taken; the list is the answer)' : '\nANIM-CENSUS-B VERIFY: FAIL - a surface was not read as asked');
process.exit(good ? 0 : 1);

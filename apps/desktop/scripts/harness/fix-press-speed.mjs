// EVERY PRESS ANSWERS AT ONCE (FIX; Fable, Dec 26, 11:25 am): a novel of 30 chapters and 100,000 words, a Project of ten Boards. From the press to her words
// (or the list) standing, two frames painted after, plain and at a quarter speed; the layouts and restyles each press costs are counted beside the time.
// The table is printed slowest first. It passes when every press arrives; it holds no time (a time is the runner's).
process.env.WS_REORG = '1';
Object.assign(process.env, { WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const J = JSON.stringify;
const checks = [];
const ok = (name, pass, detail = '') => { checks.push(!!pass); console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || !detail ? '' : '  ' + String(detail).slice(0, 500)}`); };
const median = (a) => { const s = [...a].sort((x, y) => x - y); return s[Math.floor(s.length / 2)]; };
const ONLY = (process.env.PRESS_ONLY || '').split(',').filter(Boolean);
const RATES = (process.env.PRESS_RATES || '1,4').split(',').map(Number);
const TURNS = Number(process.env.PRESS_TURNS || 3);
// PRESS_PROFILE=1 (with an unminified build) names what each press spends its time in: by function, with all it calls, and alone
const PROFILE = !!process.env.PRESS_PROFILE;
function spent(profile) {
  const byId = new Map(profile.nodes.map((n) => [n.id, n])), up = new Map();
  for (const n of profile.nodes) for (const c of n.children || []) up.set(c, n.id);
  const name = (n) => `${n.callFrame.functionName || '(anon)'} ${(n.callFrame.url || '').split('/').pop().slice(0, 14)}:${n.callFrame.lineNumber + 1}`;
  const all = new Map(), own = new Map();
  profile.samples.forEach((id, i) => {
    const d = (profile.timeDeltas[i] || 0) / 1000, seen = new Set();
    let n = byId.get(id);
    if (n && !['(idle)', '(program)', '(root)'].includes(n.callFrame.functionName)) own.set(name(n), (own.get(name(n)) || 0) + d);
    for (let x = id; x; x = up.get(x)) { const m = byId.get(x); if (!m || ['(idle)', '(program)', '(root)'].includes(m.callFrame.functionName)) continue; const k = name(m); if (!seen.has(k)) { seen.add(k); all.set(k, (all.get(k) || 0) + d); } }
  });
  const top = (m, n) => [...m].sort((a, b) => b[1] - a[1]).slice(0, n).map(([k, v]) => `${Math.round(v)} ${k}`);
  return { with: top(all, 45), alone: top(own, 14) };
}

// the fixture, made in the page through the app's own seams
const SEED = `(() => {
  const at = (n) => new Date(Date.UTC(2026, 9, 1, 0, 0, n)).toISOString();
  const word = ['harbor','lamp','water','rail','table','night','flour','chairs','morning','careful','number','painted','bell','fog','hope','quay','tide','oars','kitchen','street'];
  const para = (c, p) => Array.from({ length: 111 }, (_, w) => word[(c * 7 + p * 3 + w * 5) % word.length]).join(' ') + '.';
  const drawer = window.wrizoCreateDrawer('The Long Novel');
  const novel = window.wrizoCreateProject('The Salt Road', 'creative'); window.wrizoSetProjectDrawer(novel.id, drawer.id);
  for (let c = 1; c <= 30; c += 1) {
    const id = 'ch' + String(c).padStart(2, '0');
    window.wrizoCreateJournalPage({ id, origin: 'project', createdAt: at(c), text: '# Chapter ' + c + '\\n\\n' + Array.from({ length: 30 }, (_, p) => para(c, p)).join('\\n\\n') });
    window.wrizoPatchEntry(id, { projectId: novel.id, pageSettings: { name: 'Chapter ' + c } });
  }
  const walls = window.wrizoCreateProject('The Walls', 'creative'); window.wrizoSetProjectDrawer(walls.id, drawer.id);
  for (let b = 1; b <= 10; b += 1) {
    const id = 'wall' + b;
    window.wrizoCreateJournalPage({ id, origin: 'project', createdAt: at(100 + b), text: 'Wall ' + b });
    const cards = Array.from({ length: 24 }, (_, i) => ({ id: id + '-c' + i, kind: 'text', x: 0.02 + (i % 6) * 0.16, y: 0.03 + Math.floor(i / 6) * 0.22, w: 0.14, h: 0.16, z: i + 1, text: 'Card ' + (i + 1) + ' of wall ' + b + '\\nwhat happens here', createdAt: at(i), updatedAt: at(i) }));
    const ties = Array.from({ length: 6 }, (_, i) => ({ id: id + '-t' + i, kind: 'connection', connA: id + '-c' + i, connB: id + '-c' + (i + 6), x: 0, y: 0, w: 0, h: 0, z: 0, createdAt: at(i), updatedAt: at(i) }));
    window.wrizoPatchEntry(id, { projectId: walls.id, pageType: 'board', boxes: [...cards, ...ties], pageSettings: { name: 'Wall ' + b } });
  }
  const notes = window.wrizoCreateProject('Harbour notes', 'creative'); window.wrizoSetProjectDrawer(notes.id, drawer.id);
  window.wrizoCreateJournalPage({ id: 'hn1', origin: 'project', createdAt: at(200), text: 'Harbour notes\\n\\nThe pilot book says the bell is cracked.' }); window.wrizoPatchEntry('hn1', { projectId: notes.id, pageSettings: { name: 'Harbour notes' } });
  return true;
})()`;

// in the page: the press, then the wait for what she asked for, then two painted frames
const PRESS = `window.__press = (go, done) => new Promise((res) => {
  const t0 = performance.now();
  const tick = () => { let there = false; try { there = !!done(); } catch { there = false; } if (there) requestAnimationFrame(() => requestAnimationFrame(() => res(performance.now() - t0))); else if (performance.now() - t0 > 30000) res(-1); else requestAnimationFrame(tick); };
  go(); requestAnimationFrame(tick);
});
window.__words = () => document.querySelector('.desk-frame-stage .forward-only-editor')?.textContent || '';
window.__click = window.__click || undefined;
window.__tap = (sel) => { const e = document.querySelector(sel); if (!e) throw new Error('nothing to press: ' + sel); e.click(); };
window.__row = (name) => [...document.querySelectorAll('.wz-onelist button, .wz-cascade-panel button')].find((e) => (e.textContent || '').includes(name) && e.getBoundingClientRect().height > 0);
window.__key = (key, code, mods) => window.dispatchEvent(new KeyboardEvent('keydown', { key, code, bubbles: true, cancelable: true, ...mods }));
true`;

const table = {};
try { await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  await app.cdp('Page.addScriptToEvaluateOnNewDocument', { source: PRESS.replace('window.__click = window.__click || undefined;\n', '') });
  await app.emulateDpr(1, 1920, 970);
  await app.goto('/');
  await ev("localStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','0'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-theme','machina'); true");
  await app.reload();
  await app.waitFor('!!window.wrizoCreateDrawer && !!window.__press', { timeout: 30000, label: 'up' });
  await sleep(600);
  await ev(SEED);
  await ev('window.wrizoFlushNow(); true');
  await sleep(1500);
  await app.cdp('Performance.enable');
  const counts = async () => Object.fromEntries((await app.cdp('Performance.getMetrics')).metrics.map((m) => [m.name, m.value]));
  const stand = (js, ms = 30000) => app.waitFor(js, { timeout: ms, label: js.slice(0, 80) });
  const settle = () => sleep(900);

  // where she starts: chapter 1 in Draft, her menus shut
  const home = async (id = 'ch01') => {
    await ev(`localStorage.setItem('wrizo-mode-page-${id}', 'drafting'); location.hash = '#/'; true`); await sleep(150);
    await ev(`location.hash = '#/page/${id}'; true`);
    await stand(`window.__words().startsWith('# Chapter ${Number(id.slice(2))}')`);
    await ev("(() => { for (const s of ['.wz-sliver-grip[aria-expanded=\"true\"]', '.wz-tutor-grip[aria-expanded=\"true\"]']) document.querySelector(s)?.click(); document.querySelector('[data-reorg-rail] [data-category][aria-pressed=\"true\"]')?.click(); })(); true");
    await settle();
  };
  const pages = async () => { await ev("if (!document.querySelector('.wz-cascade-panel:not([data-visible=\"false\"]) .wz-one-open')) window.__tap('[data-reorg-rail] [data-category=\"reorg-docs\"]'); true"); await stand("!!document.querySelector('.wz-cascade-panel .wz-one-open')"); await settle(); };

  // her Boards stand in the list under their set, which opens at a press
  const boardsTab = async () => { await pages(); await ev("window.__tap('.wz-onelist [data-tab=boards]'); true"); await stand("!!window.__row('The Walls')"); await settle(); };
  const boards = async () => { await boardsTab(); await ev("if (!window.__row('Wall 3')) window.__row('The Walls').click(); true"); await stand("!!window.__row('Wall 3')"); await settle(); };

  // [name, how she stands before, the press, what she waits for]
  const PRESSES = [
    ['next Section (the foot link)', () => home(), "() => window.__tap('[data-part-foot] [data-part-go=\"ch02\"]')", "() => window.__words().startsWith('# Chapter 2')"],
    ['open Sections (30 rows)', () => home(), "() => window.wrizoOpenMenuAt('sections')", "() => document.querySelectorAll('.wz-sliver-panel [data-part-row]').length >= 30 && document.querySelector('.wz-sliver-panel[data-open=\"true\"]')"],
    ['another Section from Sections', async () => { await home(); await ev("window.wrizoOpenMenuAt('sections'); true"); await stand("document.querySelectorAll('.wz-sliver-panel [data-part-row]').length >= 30"); await settle(); }, "() => window.__tap('.wz-sliver-panel [data-part-row=\"ch17\"]')", "() => window.__words().startsWith('# Chapter 17')"],
    ['open Text', () => home(), "() => window.wrizoOpenMenuAt('text')", "() => document.querySelector('.wz-sliver-panel[data-open=\"true\"] [data-text-menu]')"],
    ['open Feedback', () => home(), "() => window.wrizoOpenMenuAt('feedback')", "() => document.querySelector('.wz-tutor-panel[data-open=\"true\"] .wz-tutor-body')"],
    ['open Pages (the list)', () => home(), "() => window.__tap('[data-reorg-rail] [data-category=\"reorg-docs\"]')", "() => document.querySelector('.wz-cascade-panel:not([data-visible=\"false\"]) .wz-one-open')"],
    ['another Page from Pages', async () => { await home(); await pages(); }, "() => window.__row('Harbour notes').click()", "() => window.__words().startsWith('Harbour notes')"],
    ['the list' + '' + ': to its Boards tab', async () => { await home(); await pages(); }, "() => window.__tap('.wz-onelist [data-tab=\"boards\"]')", "() => window.__row('The Walls')"],
    ['a Board from the list (24 Cards)', async () => { await home(); await boards(); }, "() => window.__row('Wall 3').click()", "() => document.querySelectorAll('.desk-frame-stage .board-box').length >= 24"],
    ['back from the Board', async () => { await home(); await ev("location.hash = '#/page/wall3'; true"); await stand("document.querySelectorAll('.board-box').length >= 24"); await settle(); }, "() => history.back()", "() => window.__words().startsWith('# Chapter 1') && !document.querySelector('.board-box')"],
    ['Draft to Revise', () => home(), "() => window.__tap('[data-mode-key=\"revise\"]')", "() => document.querySelector('[data-mode-key=\"revise\"][aria-selected=\"true\"]') && window.__words().startsWith('# Chapter 1')"],
    ['Revise to Publish', async () => { await home(); await ev("window.__tap('[data-mode-key=\"revise\"]'); true"); await settle(); }, "() => window.__tap('[data-mode-key=\"publish\"]')", "() => document.querySelector('[data-mode-key=\"publish\"][aria-selected=\"true\"]')"],
    ['Publish to Draft', async () => { await home(); await ev("window.__tap('[data-mode-key=\"publish\"]'); true"); await settle(); }, "() => window.__tap('[data-mode-key=\"draft\"]')", "() => document.querySelector('[data-mode-key=\"draft\"][aria-selected=\"true\"]') && window.__words().startsWith('# Chapter 1')"],
    ['Ctrl + K', () => home(), "() => window.__key('k', 'KeyK', { ctrlKey: true })", "() => document.querySelector('[data-find-q]')"],
    ['Ctrl + K: the first answers', async () => { await home(); await ev("window.__key('k', 'KeyK', { ctrlKey: true }); true"); await stand("!!document.querySelector('[data-find-q]')"); await settle(); }, "() => window.__setText('lamp', '[data-find-q]')", "() => document.querySelector('[data-find-row]')"],
    ['the Export window', () => home(), "() => window.__key('E', 'KeyE', { ctrlKey: true, shiftKey: true })", "() => document.querySelector('[data-export-window] button')"],
  ];

  for (const rate of RATES) {
    for (const [name, before, go, done] of PRESSES) {
      if (ONLY.length && !ONLY.some((o) => name.includes(o))) continue;
      const times = []; let cost = null;
      for (let turn = 0; turn < TURNS; turn += 1) {
        await app.cdp('Emulation.setCPUThrottlingRate', { rate: 1 });
        await ev("window.__key('Escape', 'Escape', {}); true"); await sleep(250);
        await before();
        await app.injectHelpers();
        await app.cdp('Emulation.setCPUThrottlingRate', { rate });
        if (PROFILE && turn === TURNS - 1) { await app.cdp('Profiler.enable'); await app.cdp('Profiler.setSamplingInterval', { interval: 100 }); await app.cdp('Profiler.start'); }
        const a = await counts();
        const ms = await ev(`window.__press(${go}, ${done})`);
        if (PROFILE && turn === TURNS - 1) { const { profile } = await app.cdp('Profiler.stop'); const w = spent(profile); console.log(`  PROFILE ${name}\n    with what it calls:\n      ${w.with.join('\n      ')}\n    alone:\n      ${w.alone.join('\n      ')}`); }
        const b = await counts();
        times.push(ms);
        const d = (k) => (b[k] ?? 0) - (a[k] ?? 0);
        cost = { layouts: d('LayoutCount'), styles: d('RecalcStyleCount'), layoutMs: Math.round(d('LayoutDuration') * 1000), styleMs: Math.round(d('RecalcStyleDuration') * 1000), scriptMs: Math.round(d('ScriptDuration') * 1000) };
      }
      await app.cdp('Emulation.setCPUThrottlingRate', { rate: 1 });
      const ms = Math.round(median(times));
      (table[name] ||= {})[rate] = { ms, ...cost };
      ok(`x${rate} ${name}: it arrives`, times.every((t) => t >= 0), J(times));
      console.log(`  x${rate}  ${String(ms).padStart(6)} ms  ${name}  ${J(cost)}`);
    }
  }
}, {}); } catch (e) { ok('the run finished', false, e && e.stack); }

const slow = Object.entries(table).sort((a, b) => (b[1][1]?.ms ?? 0) - (a[1][1]?.ms ?? 0));
console.log('\n| Press | plain ms | quarter speed ms | layouts | restyles | layout ms | style ms | script ms |\n|---|---|---|---|---|---|---|---|');
for (const [name, r] of slow) console.log(`| ${name} | ${r[1]?.ms ?? ''} | ${r[4]?.ms ?? ''} | ${r[1]?.layouts ?? ''} | ${r[1]?.styles ?? ''} | ${r[1]?.layoutMs ?? ''} | ${r[1]?.styleMs ?? ''} | ${r[1]?.scriptMs ?? ''} |`);
const fails = checks.filter((x) => !x).length;
console.log(`\nFIX-PRESS-SPEED VERIFY: ${fails ? 'FAIL' : 'PASS'} (${checks.length - fails}/${checks.length})`);
process.exit(fails ? 1 : 0);

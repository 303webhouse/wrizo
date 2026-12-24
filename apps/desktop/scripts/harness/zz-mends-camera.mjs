// POLISH: A CAMERA, never committed. After the walk's mends: a new Map's doors (Flux by day) and the headings of Where Did I Say That? (Nomad, Machina).
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const J = (v) => JSON.stringify(v);
const OUT = path.join(process.env.RUNNER_TEMP ? path.join(process.env.RUNNER_TEMP, 'suite') : os.tmpdir(), 'mends-dec24');
const T = '2026-04-01T00:00:00.000Z';
const def = (id, name) => ({ id: `kind-${id}`, kind: 'connection', x: 0, y: 0, w: 0, h: 0, z: 0, updatedAt: T, cardKindDef: { id, name, fields: [] } });
const card = (id, text) => ({ id, kind: 'text', x: 0.05, y: 0.05, w: 0.2, h: 0.1, z: 1, text, cardKind: 'person', updatedAt: T });
const meta = { id: 'meta-map', kind: 'board-meta', x: 0, y: 0, w: 0, h: 0, z: 0, boardKind: 'map', updatedAt: T };
let shots = 0;
try { await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  fs.mkdirSync(OUT, { recursive: true });
  const soft = async (expr, timeout = 15000) => { try { await app.waitFor(expr, { label: expr.slice(0, 60), timeout }); return true; } catch { return false; } };
  const shot = async (name) => { const s = await app.cdp('Page.captureScreenshot', { format: 'png' }); fs.writeFileSync(path.join(OUT, `${name}.png`), Buffer.from(s.data, 'base64')); shots += 1; };
  const press = async (sel, wait = 900) => {
    const pt = await ev(`(() => { const b = [...document.querySelectorAll(${J(sel)})].find((e) => e.getBoundingClientRect().width > 0); if (!b) return null; b.scrollIntoView({ block: 'nearest' }); const r = b.getBoundingClientRect(); return { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) }; })()`);
    if (!pt) return false;
    await app.mouseDown(pt.x, pt.y); await sleep(50); await app.mouseUp(pt.x, pt.y); await sleep(wait); return true;
  };
  for (const theme of ['flux', 'nomad', 'machina']) {
    await app.emulateDpr(1, 1366, 768);
    await app.goto('/');
    await ev(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','5'); localStorage.setItem('wrizo-theme', ${J(theme)}); localStorage.setItem('wrizo-theme-prefs', ${J(J({ voice: 'serif', page: 'light', fade: 'on' }))}); ${theme === 'nomad' ? "localStorage.setItem('wrizo-nomad', '1');" : ''} true`);
    await app.reload();
    await soft("typeof window.wrizoCreateJournalPage === 'function' && !document.querySelector('.wz-splash')", 30000);
    await ev(`(() => { const W = window; const drawer = W.wrizoCreateDrawer('The Salt Road'), set = W.wrizoCreateProject('Chapters', 'creative'); W.wrizoSetProjectDrawer(set.id, drawer.id);
      const make = (e, i) => W.wrizoCreateJournalPage({ ...e, projectId: set.id, createdAt: '${T}', origin: 'project', source: 'page', orderIndex: i });
      make({ id: 'page-road', text: 'Maren Oake counted the hulls at dawn.' }, 0); W.wrizoPatchEntry('page-road', { pageSettings: { name: 'The Harbour' } });
      make({ id: 'page-two', text: 'Maren Oake shut the sluice at dusk.' }, 1); W.wrizoPatchEntry('page-two', { pageSettings: { name: 'The Sluice' } });
      make({ id: 'board-cast', pageType: 'board', text: 'People', boxes: ${J([def('person', 'Person'), card('maren', 'Maren Oake\nHarbourmaster.')])} }, 2);
      make({ id: 'md-map', pageType: 'board', text: 'Land', boxes: ${J([meta])} }, 3);
      localStorage.setItem('wrizo-mode-page-page-road', 'revise'); W.wrizoFlushNow(); return true; })()`);
    await ev(`history.replaceState(null, '', '/?reorg=1&plans=1&notes=1${theme === 'nomad' ? '&nomad=1' : ''}#/'); true`);
    await app.reload();
    await soft("!!document.querySelector('.wz-arrival') && !document.querySelector('.wz-splash')", 30000);
    if (theme === 'flux') { await ev("location.hash = '#/page/md-map'; true"); await soft("document.querySelectorAll('.wz-beginning').length >= 4"); await app.mouseMove(4, 4); await sleep(1600); await shot('doors-flux-day'); continue; }
    await ev("location.hash = '#/page/page-road'; true"); await soft("!!document.querySelector('.forward-only-editor')"); await sleep(1600);
    if (await ev("document.querySelector('.wz-tutor-panel')?.getAttribute('data-open') !== 'true'")) {
      if (theme === 'nomad') { for (const type of ['rawKeyDown', 'keyUp']) await app.cdp('Input.dispatchKeyEvent', { type, key: ']', code: 'BracketRight', windowsVirtualKeyCode: 221, modifiers: 2 }); await sleep(1100); }
      else await press('.wz-tutor-grip', 1100);
    }
    await press('#wz-tutor-tab-tutor', 900); await press('[data-said-door]', 1600); await press('[data-said="list"] [data-said-row]', 1600);
    await app.mouseMove(4, 4); await sleep(300); await shot(`said-${theme}`);
  }
  // the World at 2560 in Arbor at night, and the brush pictures in Flux by day
  for (const [theme, tone, W, H, what] of [['plateau', 'dark', 2560, 1250, 'world'], ['flux', 'light', 1366, 768, 'brushes']]) {
    await app.emulateDpr(1, W, H);
    await app.goto('/');
    await ev(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','5'); localStorage.setItem('wrizo-theme', ${J(theme)}); localStorage.setItem('wrizo-theme-prefs', JSON.stringify({ voice: 'serif', page: ${J(tone)}, fade: 'on' })); true`);
    await app.reload();
    await soft("typeof window.wrizoCreateJournalPage === 'function' && !document.querySelector('.wz-splash')", 30000);
    await ev(`(() => { const W = window; const drawer = W.wrizoCreateDrawer('The Salt Road'), set = W.wrizoCreateProject('Chapters', 'creative'); W.wrizoSetProjectDrawer(set.id, drawer.id);
      const make = (e, i) => W.wrizoCreateJournalPage({ ...e, projectId: set.id, createdAt: '${T}', origin: 'project', source: 'page', orderIndex: i });
      make({ id: 'page-road', text: 'Maren counted the hulls.' }, 0); make({ id: 'board-map', pageType: 'board', text: 'Map', boxes: ${J([meta, { id: 'varn', kind: 'text', x: 0.42, y: 0.22, w: 0.14, h: 0.09, z: 1, text: 'Varn', updatedAt: T }])} }, 1); make({ id: 'md-map', pageType: 'board', text: 'Land', boxes: ${J([meta])} }, 2); W.wrizoFlushNow(); return true; })()`);
    await ev("history.replaceState(null, '', '/?reorg=1&plans=1&notes=1#/'); true");
    await app.reload();
    await soft("!!document.querySelector('.wz-arrival') && !document.querySelector('.wz-splash')", 30000);
    if (what === 'world') { await ev("location.hash = '#/page/page-road'; true"); await soft("!!document.querySelector('.forward-only-editor')"); await sleep(1500); await press('[data-world-door]', 2600); await app.mouseMove(4, 4); await sleep(600); await shot('world-arbor-night'); }
    else { await ev("location.hash = '#/page/md-map'; true"); await soft("!!document.querySelector('.wz-beginning[data-beginning=draw]')"); await sleep(900); await press('[data-beginning="draw"]', 6000); await app.mouseMove(4, 4); await sleep(600); await shot('brushes-flux-day'); }
  }
}); } catch (e) { console.log('HARNESS ERROR', (e && e.stack) || e); }
console.log(shots > 0 ? `\nZZ-MENDS-CAMERA: PASS (1 checks) - ${shots} pictures in ${OUT}` : '\nZZ-MENDS-CAMERA: FAIL - 1/1');
process.exit(shots > 0 ? 0 : 1);

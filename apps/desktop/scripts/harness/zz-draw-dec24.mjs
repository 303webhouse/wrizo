// POLISH: A CAMERA, never merged. The walk's missing door: Draw Terrain's tray, with one stroke of land drawn, in four themes, day and night, at both widths.
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const J = (v) => JSON.stringify(v);
const OUT = path.join(process.env.RUNNER_TEMP ? path.join(process.env.RUNNER_TEMP, 'suite') : os.tmpdir(), 'draw-dec24');
const T = '2026-04-01T00:00:00.000Z';
const meta = { id: 'meta-map', kind: 'board-meta', x: 0, y: 0, w: 0, h: 0, z: 0, boardKind: 'map', updatedAt: T };
const missed = [];
let shots = 0;
try {
  await withHarness(async (app) => {
    const ev = (js) => app.evalJs(js);
    fs.mkdirSync(OUT, { recursive: true });
    const until = async (js, ms = 12000) => { try { await app.waitFor(js, { label: js.slice(0, 40), timeout: ms }); return true; } catch { return false; } };
    for (const [W, H] of [[1366, 768], [2560, 1250]]) for (const theme of ['machina', 'plateau', 'flux', 'nomad']) for (const tone of ['light', 'dark']) {
      const tag = `${theme}-${tone}`;
      const shot = async (name) => { const s = await app.cdp('Page.captureScreenshot', { format: 'png' }); fs.writeFileSync(path.join(OUT, `${W}-${name}__${tag}.png`), Buffer.from(s.data, 'base64')); shots += 1; };
      try {
        await app.emulateDpr(1, W, H);
        await app.goto('/');
        await ev(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','5');
          localStorage.setItem('wrizo-theme-prefs', ${J(J({ voice: 'serif', page: tone, fade: 'on' }))}); localStorage.setItem('wrizo-theme', ${J(theme)}); ${theme === 'nomad' ? "localStorage.setItem('wrizo-nomad', '1');" : ''} null`);
        await app.reload();
        await until("typeof window.wrizoCreateJournalPage === 'function' && !document.querySelector('.wz-splash')", 30000);
        await ev(`(() => { const W = window; const drawer = W.wrizoCreateDrawer('The Salt Road'), set = W.wrizoCreateProject('Chapters', 'creative'); W.wrizoSetProjectDrawer(set.id, drawer.id);
          W.wrizoCreateJournalPage({ id: 'board-bare', pageType: 'board', text: 'New Land', boxes: ${J([meta])}, projectId: set.id, createdAt: '${T}', origin: 'project', source: 'page', orderIndex: 0 }); W.wrizoFlushNow(); return true; })()`);
        await ev(`history.replaceState(null, '', '/?reorg=1&plans=1&notes=1${theme === 'nomad' ? '&nomad=1' : ''}#/'); null`);
        await app.reload();
        await until("!!document.querySelector('.wz-arrival') && !document.querySelector('.wz-splash')", 30000);
        await ev("location.hash = '#/page/board-bare'; null");
        if (!(await until("!!document.querySelector('[data-beginning=\"draw\"]')"))) { missed.push(`${W} ${tag}: no door`); continue; }
        await sleep(1500);
        const pt = await ev("(() => { const b = document.querySelector('[data-beginning=\"draw\"]'); const r = b.getBoundingClientRect(); return { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) }; })()");
        await app.mouseDown(pt.x, pt.y); await sleep(50); await app.mouseUp(pt.x, pt.y); await sleep(2500);
        await app.mouseMove(3, 3); await sleep(300);
        await shot('draw-open');
        // one round stroke of land in the middle of the sheet
        const c = await ev("(() => { const e = document.querySelector('.board-canvas'); const r = e.getBoundingClientRect(); return { x: Math.round(r.left + r.width * 0.56), y: Math.round(r.top + Math.min(r.height, window.innerHeight - r.top) * 0.45), r: Math.round(r.width * 0.12) }; })()");
        await app.mouseDown(c.x + c.r, c.y);
        for (let a = 1; a <= 24; a += 1) { await app.cdp('Input.dispatchMouseEvent', { type: 'mouseMoved', x: Math.round(c.x + c.r * Math.cos((a / 24) * Math.PI * 2)), y: Math.round(c.y + c.r * 0.6 * Math.sin((a / 24) * Math.PI * 2)), button: 'left', buttons: 1, pointerType: 'mouse' }); await sleep(30); }
        await app.mouseUp(c.x + c.r, c.y); await sleep(2500);
        await app.mouseMove(3, 3); await sleep(300);
        await shot('draw-drawn');
      } catch (e) { missed.push(`${W} ${tag}: ${String((e && e.message) || e).slice(0, 200)}`); }
    }
  });
} catch (e) { console.log('HARNESS ERROR', (e && e.stack) || e); missed.push('harness'); }
missed.forEach((m) => console.log('MISSED ' + m));
console.log(shots > 0 ? `\nZZ-DRAW: PASS (1 checks) - ${shots} pictures, ${missed.length} missed` : '\nZZ-DRAW: FAIL - 1/1');
process.exit(shots > 0 ? 0 : 1);

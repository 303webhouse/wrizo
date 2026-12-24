// POLISH: A PROBE, never merged. Two doubts from the walk at 2560: does a look's picture of a new land arrive late (or never), and does the World's map stop short of its frame at night in Arbor.
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const J = (v) => JSON.stringify(v);
const OUT = path.join(process.env.RUNNER_TEMP ? path.join(process.env.RUNNER_TEMP, 'suite') : os.tmpdir(), 'probe-dec24');
const T = '2026-04-01T00:00:00.000Z';
const card = (id, words, extra = {}) => ({ id, kind: 'text', x: 0.05, y: 0.05, w: 0.2, h: 0.1, z: 1, text: words, updatedAt: T, ...extra });
const meta = (k) => ({ id: 'meta-' + k, kind: 'board-meta', x: 0, y: 0, w: 0, h: 0, z: 0, boardKind: k, updatedAt: T });
const MAP = [meta('map'), card('varn', 'Varn\nA harbour town.', { x: 0.42, y: 0.22, w: 0.14, h: 0.09 }), card('hallow', 'Low Hallow\nUnder water since 398.', { x: 0.16, y: 0.55, w: 0.16, h: 0.09 })];
let shots = 0;
try {
  await withHarness(async (app) => {
    const ev = (js) => app.evalJs(js);
    fs.mkdirSync(OUT, { recursive: true });
    const until = async (js, ms = 12000) => { try { await app.waitFor(js, { label: js.slice(0, 40), timeout: ms }); return true; } catch { return false; } };
    const shot = async (name) => { const s = await app.cdp('Page.captureScreenshot', { format: 'png' }); fs.writeFileSync(path.join(OUT, `${name}.png`), Buffer.from(s.data, 'base64')); shots += 1; };
    const press = async (sel) => {
      const pt = await ev(`(() => { const b = [...document.querySelectorAll(${J(sel)})].find((e) => e.getBoundingClientRect().width > 0); if (!b) return null; const r = b.getBoundingClientRect(); return { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) }; })()`);
      if (!pt) return false;
      await app.mouseDown(pt.x, pt.y); await sleep(50); await app.mouseUp(pt.x, pt.y); return true;
    };
    for (const [theme, tone] of [['plateau', 'light'], ['plateau', 'dark'], ['flux', 'light']]) {
      const tag = `${theme}-${tone}`;
      await app.emulateDpr(1, 2560, 1250);
      await app.goto('/');
      await ev(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','5');
        localStorage.setItem('wrizo-theme-prefs', ${J(J({ voice: 'serif', page: tone, fade: 'on' }))}); localStorage.setItem('wrizo-theme', ${J(theme)}); null`);
      await app.reload();
      await until("typeof window.wrizoCreateJournalPage === 'function' && !!window.wrizoTheme && !document.querySelector('.wz-splash')", 30000);
      await ev(`(() => { const W = window; const drawer = W.wrizoCreateDrawer('The Salt Road'), set = W.wrizoCreateProject('Chapters', 'creative'); W.wrizoSetProjectDrawer(set.id, drawer.id);
        const make = (e, i) => W.wrizoCreateJournalPage({ ...e, projectId: set.id, createdAt: '${T}', origin: 'project', source: 'page', orderIndex: i });
        make({ id: 'page-road', text: 'Maren Oake counted the hulls at dawn.' }, 0);
        make({ id: 'board-map', pageType: 'board', text: 'Map', boxes: ${J(MAP)} }, 1);
        make({ id: 'board-bare', pageType: 'board', text: 'New Land', boxes: ${J([meta('map')])} }, 2);
        W.wrizoFlushNow(); return true; })()`);
      await ev("history.replaceState(null, '', '/?reorg=1&plans=1&notes=1#/'); null");
      await app.reload();
      await until("!!document.querySelector('.wz-arrival') && !document.querySelector('.wz-splash')", 30000);
      // the World room: its map's frame and what is painted near the frame's foot, early and late
      await ev("location.hash = '#/page/page-road'; null"); await until("!!document.querySelector('.forward-only-editor')"); await sleep(1500);
      if (await press('[data-world-door]')) {
        const READ = `(() => { const c = document.querySelector('.board-canvas'); if (!c) return { none: true }; const r = c.getBoundingClientRect(); const x = Math.round(r.left + r.width / 2); const at = (y) => { const e = document.elementFromPoint(x, y); if (!e) return null; let n = e, bg = 'none'; for (; n; n = n.parentElement) { const b = getComputedStyle(n).backgroundColor; if (b !== 'rgba(0, 0, 0, 0)') { bg = b; break; } } return { el: String(e.className || e.tagName).slice(0, 60), painted: String((n && n.className) || '').slice(0, 60), bg }; };
          const chain = []; for (let e = c; e && chain.length < 5; e = e.parentElement) { const q = e.getBoundingClientRect(); chain.push([String(e.className).slice(0, 40), Math.round(q.top), Math.round(q.height)]); }
          return { chain, mid: at(Math.round(r.top + r.height / 2)), foot: at(Math.round(r.bottom - 60)), sheet: getComputedStyle(c).backgroundColor + ' ' + getComputedStyle(c).height }; })()`;
        await sleep(2600); console.log('WORLD early', tag, J(await ev(READ))); await shot(`world-early-${tag}`);
        await sleep(6000); console.log('WORLD late', tag, J(await ev(READ))); await shot(`world-late-${tag}`);
      } else console.log('WORLD', tag, 'no door');
      // a new land: how long until the look's picture is laid
      await ev("location.hash = '#/'; null"); await sleep(300); await ev("location.hash = '#/page/board-bare'; null"); await until("!!document.querySelector('[data-beginning=\"terrain\"]')"); await sleep(1500);
      if (await press('[data-beginning="terrain"]')) {
        const t0 = Date.now(); let last = '';
        const SEEN = `[...document.querySelectorAll('canvas[data-map-look]')].map((c) => [c.dataset.mapLook, c.dataset.view, c.dataset.ms, c.dataset.shown || '', c.hasAttribute('data-plain') ? 'plain' : '', c.width + 'x' + c.height].join(' ')).join(' | ')`;
        let pictured = false;
        while (Date.now() - t0 < 30000) {
          const s = await ev(SEEN);
          if (s !== last) { console.log('LAND', tag, `${Date.now() - t0}ms`, s || '(no picture canvas)'); last = s; }
          if (!pictured && Date.now() - t0 >= 2200) { pictured = true; await shot(`land-2s-${tag}`); }
          if (s && /true/.test(s) && Date.now() - t0 > 4000) break;
          await sleep(300);
        }
        await sleep(800); await shot(`land-late-${tag}`);
        console.log('LAND end', tag, `${Date.now() - t0}ms`, J(await ev("({ look: document.querySelector('.board-canvas')?.getAttribute('data-map-look') || null, canvases: document.querySelectorAll('.board-canvas canvas').length })")));
      } else console.log('LAND', tag, 'no door');
    }
  });
} catch (e) { console.log('HARNESS ERROR', (e && e.stack) || e); }
console.log(shots > 0 ? `\nZZ-PROBE: PASS (1 checks) - ${shots} pictures` : '\nZZ-PROBE: FAIL - 1/1');
process.exit(shots > 0 ? 0 : 1);

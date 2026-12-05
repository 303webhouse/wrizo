// FRAMES ONLY, never merged (Fable, Dec 5, 2:31 am): Machina and Arbor at 2560 with both menus open on a Board, before and after;
// and what lies under an open menu. Prints COVERED lines: each control or card of the Board whose middle a pointer finds a menu over.
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const J = (v) => JSON.stringify(v);
const FRAMES = path.join(process.env.RUNNER_TEMP ? path.join(process.env.RUNNER_TEMP, 'suite') : os.tmpdir(), 'board-room-frames');
fs.mkdirSync(FRAMES, { recursive: true });

await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  const shot = async (name) => fs.writeFileSync(path.join(FRAMES, `${name}.png`), Buffer.from(await app.screenshot(), 'base64'));
  const press = async (sel) => {
    const p = await ev(`(() => { const b = document.querySelector(${J(sel)}); if (!b) return null; const r = b.getBoundingClientRect(); const x = r.left + r.width / 2, y = r.top + r.height / 2; const h = document.elementFromPoint(x, y); return h && (h === b || b.contains(h)) ? { x, y } : null; })()`);
    if (!p) return false;
    await app.mouseMove(p.x, p.y); await app.mouseDown(p.x, p.y); await app.mouseUp(p.x, p.y); await sleep(1500);
    return true;
  };
  await app.emulateDpr(1, 2560, 1440);
  await app.goto('/');
  await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-version','5'); null");
  await app.reload();
  await app.waitFor("typeof window.wrizoCreateJournalPage === 'function'", { label: 'the seams', timeout: 20000 });
  await ev(`(() => { const words = ['The mill', 'The flood', 'Ada arrives', 'A letter', 'The ledger', 'Night shift', 'The sluice', 'Morning'];
    const boxes = words.map((w, i) => ({ id: 'c' + i, kind: 'text', text: w, x: [0.01, 0.25, 0.5, 0.82][i % 4], y: i < 4 ? 0.03 : 0.22, w: 0.16, h: 0.09, z: i }));
    window.wrizoCreateJournalPage({ id: 'brf', text: 'Plot board', pageType: 'board', boxes, createdAt: '2026-04-01T00:00:00.000Z', origin: 'loose', source: 'page' }); window.wrizoFlushNow(); return null; })()`);

  for (const theme of ['machina', 'plateau']) {
    await ev("location.hash = '#/'");
    await ev(`localStorage.setItem('wrizo-theme', '${theme}'); null`);
    await app.reload();
    await app.waitFor("!document.querySelector('.wz-splash')", { label: 'splash gone', timeout: 15000 }).catch(() => {});
    await ev("location.hash = '#/page/brf'");
    await app.waitFor("!!document.querySelector('.board-canvas') && !!document.querySelector('.wz-sliver-grip')", { label: 'the Board', timeout: 12000 }).catch(() => {});
    if (theme === 'plateau') await ev("document.documentElement.setAttribute('data-room','light'); null");
    await sleep(2200);
    await shot(`${theme}-2560-shut`);
    const front = (await ev("document.querySelector('.wz-sliver')?.getAttribute('data-open') === 'true'")) || await press('.wz-sliver-grip');
    const back = (await ev("document.querySelector('.wz-tutor-grip')?.getAttribute('aria-expanded') === 'true'")) || await press('.wz-tutor-grip');
    await sleep(800);
    await shot(`${theme}-2560-both`);
    const state = await ev(`(() => { const q = (s) => document.querySelector(s);
      const r = (e) => { if (!e) return null; const b = e.getBoundingClientRect(); return [Math.round(b.left), Math.round(b.top), Math.round(b.right), Math.round(b.bottom)]; };
      const menus = [q('.wz-sliver-panel'), q('.wz-tutor-panel')].filter(Boolean);
      const covered = [];
      const things = [...document.querySelectorAll('.desk-frame-stage--board button, .desk-frame-stage--board [role=button], .desk-frame-stage--board .board-box, .desk-frame-stage--board .board-canvas-resize-handle')];
      for (const e of things) {
        if (e.closest('.wz-sliver, .wz-tutor-panel, .desk-frame-sliver-anchor, .desk-frame-tutor-panel-anchor, .desk-frame-tutor-anchor')) continue;
        const b = e.getBoundingClientRect(); if (b.width < 2 || b.height < 2) continue;
        const h = document.elementFromPoint(b.left + b.width / 2, b.top + b.height / 2);
        if (h && menus.some((m) => m.contains(h))) covered.push((e.getAttribute('aria-label') || e.getAttribute('data-box-id') || e.textContent.trim() || e.className).slice(0, 40));
      }
      return { theme: document.documentElement.getAttribute('data-theme'), room: document.documentElement.getAttribute('data-arbor2-room'), board: r(q('.board-canvas-wrap')), front: r(menus[0]), back: r(menus[1]), covered, checked: things.length };
    })()`);
    console.log(`COVERED [${theme}] front=${front} back=${back} ${J(state)}`);
  }
});
console.log(`FRAMES in ${FRAMES}`);
console.log('BOARD-ROOM-FRAMES-DEC5 VERIFY: PASS (frames only)');

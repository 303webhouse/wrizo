// POLISH: THE S2a PICTURES (Fable, Dec 19, 3:01 pm: "frames at 1680 and 1920 as well as 2560 and 1366"). A CAMERA, never a train, never merged: it changes nothing in the app. Per theme (Arbor, Machina, Flux), per room (day, night) and per
// size (2560 x 1250 first, then 1366 x 768, 1680 x 945, 1920 x 1080): the writing page with the Front menu open on its Text tab AND the Back menu open (both menus, the widest state), a picture of the whole window, and the rects measured.
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const q = (s) => JSON.stringify(s);
const THEMES = [{ id: 'plateau', name: 'arbor' }, { id: 'machina', name: 'machina' }, { id: 'flux', name: 'flux' }];
const SIZES = [[2560, 1250], [1366, 768], [1680, 945], [1920, 1080]];
const ROOMS = [['day', 'light'], ['night', 'dark']];
const WORDS = 'The morning light came in low across the table, and she began to write. Chapter one begins with a harbour, and the harbour is full of boats that have not gone out in a week. '.repeat(10);
const OUT = path.join(process.env.RUNNER_TEMP ? path.join(process.env.RUNNER_TEMP, 'suite') : os.tmpdir(), 'size-frames-s2a-dec19');
let count = 0, fails = 0;
const ok = (name, pass, got) => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || got === undefined ? '' : `  ${JSON.stringify(got)}`}`); };

const PROBE = `(() => {
  const r = (e) => { if (!e) return null; const b = e.getBoundingClientRect(); return [Math.round(b.left), Math.round(b.top), Math.round(b.width), Math.round(b.height)]; };
  const seen = (e) => { if (!e) return null; const cs = getComputedStyle(e); if (cs.visibility === 'hidden' || cs.display === 'none' || Number(cs.opacity) === 0) return null; const b = e.getBoundingClientRect(); return b.width > 1 && b.height > 1 ? r(e) : null; };
  const page = document.querySelector('.desk-frame-stage .mode-page');
  const ed = document.querySelector('.forward-only-editor');
  const pb = page.getBoundingClientRect();
  const scale = page.offsetWidth ? pb.width / page.offsetWidth : 1;
  const cs = getComputedStyle(page); const es = ed ? getComputedStyle(ed) : null;
  const frontOpen = document.querySelector('.wz-sliver')?.getAttribute('data-open') === 'true';
  const backOpen = document.querySelector('.wz-tutor-grip')?.getAttribute('aria-expanded') === 'true';
  return { win: [innerWidth, innerHeight], page: r(page), scale: Math.round(scale * 1000) / 1000,
    wordsCss: es ? parseFloat(es.fontSize) : null, wordsPainted: es ? Math.round(parseFloat(es.fontSize) * scale * 100) / 100 : null,
    marginsPainted: [Math.round(parseFloat(cs.paddingLeft) * scale), Math.round(parseFloat(cs.paddingRight) * scale)],
    front: frontOpen ? seen(document.querySelector('.wz-sliver-panel')) : null, back: backOpen ? seen(document.querySelector('.wz-tutor-panel')) : null,
    stage: r(document.querySelector('.desk-frame-stage')) };
})()`;


try {
  await withHarness(async (app) => {
    const ev = (js) => app.evalJs(js);
    const click = async (sel, wait = 600) => { const hit = await ev(`(() => { const b = document.querySelector(${q(sel)}); if (!b) return false; b.click(); return true; })()`); await sleep(wait); return hit; };
    fs.mkdirSync(OUT, { recursive: true });
    const up = async (theme, size) => {
      await app.emulateDpr(1, size[0], size[1]);
      await app.goto('/');
      await ev(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); null`);
      await app.reload();
      await app.waitFor("typeof window.wrizoCreateJournalPage === 'function' && !!window.wrizoTheme", { label: 'the seams', timeout: 30000 }).catch(() => {});
      await ev(`(() => { const W = window; W.wrizoTheme.set(${q(theme.id)});
        const drawer = W.wrizoCreateDrawer('Fiction'); const mill = W.wrizoCreateProject('The Mill'); W.wrizoSetProjectDrawer(mill.id, drawer.id);
        for (const [i, id] of ['ps-1', 'ps-2', 'ps-3'].entries()) W.wrizoCreateJournalPage({ id, text: 'Chapter ' + (i + 1) + '\\n${WORDS}', createdAt: '2026-04-0' + (i + 1) + 'T00:00:00.000Z', source: 'page', origin: 'project', projectId: mill.id });
        for (const id of ['ps-1', 'ps-2', 'ps-3']) localStorage.setItem('wrizo-mode-page-' + id, 'drafting');
        W.wrizoFlushNow(); return true; })()`);
      await ev(`history.replaceState(null, '', '/?reorg=1&plans=1&notes=1#/page/ps-1'); null`);
      await app.reload();
      await app.waitFor("!document.querySelector('.wz-splash') && !!document.querySelector('.forward-only-editor')", { label: 'the page', timeout: 25000 }).catch(() => {});
      await sleep(2200);
    };
    for (const size of SIZES) {
      for (const theme of THEMES) {
        for (const [roomName, room] of ROOMS) {
          const at = `${theme.name} ${roomName} ${size[0]}x${size[1]}`;
          try {
            await up(theme, size);
            await ev(theme.id === 'flux' ? `window.wrizoThemePrefs.set({ page: ${q(room)} }); null` : `document.documentElement.setAttribute('data-room', ${q(room)}); null`);
            await sleep(600);
            await click('.wz-sliver-grip', 1300); await click('#wz-sliver-tab-text', 500);
            await click('.wz-tutor-grip', 1300);
            const m = await ev(PROBE);
            const s = await app.cdp('Page.captureScreenshot', { format: 'png' });
            fs.writeFileSync(path.join(OUT, `both-${theme.name}-${roomName}-${size[0]}.png`), Buffer.from(s.data, 'base64'));
            console.log(`FRAME ${at} page=${JSON.stringify(m.page)} front=${JSON.stringify(m.front)} back=${JSON.stringify(m.back)}`);
            ok(`[${at}] framed`, !!m.page && !!m.front && !!m.back, m);
          } catch (e) { ok(`[${at}] framed`, false, String(e && e.message).slice(0, 200)); }
        }
      }
    }
  });
} catch (e) {
  fails += 1;
  console.log(`HARNESS ERROR ${e && e.stack ? e.stack : e}`);
}
const EXPECTED = 24;
const pass = count === EXPECTED && fails === 0;
console.log(pass ? `\nSIZE-FRAMES-S2A-DEC19 VERIFY: PASS (${count} frames)` : `\nSIZE-FRAMES-S2A-DEC19 VERIFY: FAIL - ${fails}/${count} failed${count === EXPECTED ? '' : ` (expected ${EXPECTED})`}`);
process.exit(pass ? 0 : 1);

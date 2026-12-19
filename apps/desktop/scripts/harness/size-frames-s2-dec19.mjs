// POLISH: THE PICTURES NICK SAYS YES TO S2 WITH (Fable, Dec 19, 9:46 am: "the Flux rail-word frame (the longest word per rail group at 10 and 11, day and night), and the frames of the Front menu at the
// table's 540 at 2560 in Machina, Arbor and Flux, built on a camera branch only"). A CAMERA, never a train, never merged: it changes nothing in the app. S2 is not built, so each picture is the
// app as it stands plus a style the camera adds on the page, and says so:
//   A  Flux, Rail names on: every rail word (.wz-strip-label, .wz-reorg-where-name, .wz-reorg-pin-name) forced to 10 px and to 11 px, at 1366 and at 2560, day and night; the longest word of each rail group is measured
//      (its box against its text: does it clip). The rail's own width is NOT changed here (84 at 1366 / 104 at 2560 is the table's; today's is measured and written beside).
//   B  the Front menu at 2560 x 1250 in Machina, Arbor and Flux, day and night: its panel 540 wide (the table's 'menu-w' at 2560) and everything inside it scaled by 15 / today's row words (measured) so its type stands for the table's 15;
//      the page's rect measured before and after (it must not move: the menu has the room at 2560).
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const q = (s) => JSON.stringify(s);
const THEMES = [{ id: 'plateau', name: 'arbor' }, { id: 'machina', name: 'machina' }, { id: 'flux', name: 'flux' }];
const ROOMS = [['day', 'light'], ['night', 'dark']];
const WORDS = 'The morning light came in low across the table, and she began to write. Chapter one begins with a harbour, and the harbour is full of boats that have not gone out in a week. '.repeat(10);
const OUT = path.join(process.env.RUNNER_TEMP ? path.join(process.env.RUNNER_TEMP, 'suite') : os.tmpdir(), 'size-frames-s2-dec19');
let count = 0, fails = 0;
const ok = (name, pass, got) => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || got === undefined ? '' : `  ${JSON.stringify(got)}`}`); };

const PAGE = `(() => { const p = document.querySelector('.desk-frame-stage .mode-page'); const b = p.getBoundingClientRect(); return [Math.round(b.left), Math.round(b.top), Math.round(b.width), Math.round(b.height)]; })()`;
// every rail word: its group, text, css size, the box it sits in against the text it holds (a clip shows as the text wider than its box, or a clamp cut)
const RAIL = `(() => {
  const rail = document.querySelector('[data-reorg-rail]'); if (!rail) return null;
  const rb = rail.getBoundingClientRect();
  const out = [];
  for (const el of rail.querySelectorAll('.wz-strip-label, .wz-reorg-where-name, .wz-reorg-pin-name')) {
    const cs = getComputedStyle(el); if (cs.display === 'none' || cs.visibility === 'hidden') continue;
    const b = el.getBoundingClientRect(); if (b.width < 2 || b.height < 2) continue;
    const group = el.closest('[data-reorg-pin]') ? 'pins' : el.closest('.wz-reorg-where-item') ? 'where' : el.closest('.wz-strip-foot') ? 'foot' : 'rail';
    const t = (el.textContent || '').trim();
    out.push({ group, text: t, px: Math.round(parseFloat(cs.fontSize) * 100) / 100, box: Math.round(b.width), textW: el.scrollWidth, clipped: el.scrollWidth > el.clientWidth + 1 || el.scrollHeight > el.clientHeight + 1 });
  }
  return { railW: Math.round(rb.width), railH: Math.round(rb.height), words: out };
})()`;

try {
  await withHarness(async (app) => {
    const ev = (js) => app.evalJs(js);
    const click = async (sel, wait = 600) => { const hit = await ev(`(() => { const b = document.querySelector(${q(sel)}); if (!b) return false; b.click(); return true; })()`); await sleep(wait); return hit; };
    fs.mkdirSync(OUT, { recursive: true });
    const log = { rail: [], menu: [] };
    const shot = async (name, clip) => { const s = await app.cdp('Page.captureScreenshot', clip ? { format: 'png', clip: { ...clip, scale: 1 } } : { format: 'png' }); fs.writeFileSync(path.join(OUT, `${name}.png`), Buffer.from(s.data, 'base64')); };
    const up = async (theme, size, long) => {
      await app.emulateDpr(1, size[0], size[1]);
      await app.goto('/');
      await ev(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); null`);
      await app.reload();
      await app.waitFor("typeof window.wrizoCreateJournalPage === 'function' && !!window.wrizoTheme", { label: 'the seams', timeout: 30000 }).catch(() => {});
      const names = long ? ['Quarterly Grant Narrative', 'Interdepartmental Memoranda', 'Correspondence Archive'] : ['Chapter 1', 'Chapter 2', 'Chapter 3'];
      await ev(`(() => { const W = window; W.wrizoTheme.set(${q(theme.id)});
        const drawer = W.wrizoCreateDrawer('Fiction'); const mill = W.wrizoCreateProject(${q(long ? 'Interdepartmental Correspondence' : 'The Mill')}); W.wrizoSetProjectDrawer(mill.id, drawer.id);
        for (const [i, id] of ['ps-1', 'ps-2', 'ps-3'].entries()) W.wrizoCreateJournalPage({ id, text: ${q('')} + ${JSON.stringify(names)}[i] + '\\n${WORDS}', createdAt: '2026-04-0' + (i + 1) + 'T00:00:00.000Z', source: 'page', origin: 'project', projectId: mill.id, orderIndex: i });
        for (const id of ['ps-1', 'ps-2', 'ps-3']) localStorage.setItem('wrizo-mode-page-' + id, 'drafting');
        W.wrizoFlushNow(); return true; })()`);
      await ev(`history.replaceState(null, '', '/?reorg=1&plans=1&notes=1#/page/ps-1'); null`);
      await app.reload();
      await app.waitFor("!document.querySelector('.wz-splash') && !!document.querySelector('.forward-only-editor')", { label: 'the page', timeout: 25000 }).catch(() => {});
      await sleep(2200);
    };
    const room = async (theme, tone) => { await ev(theme.id === 'flux' ? `window.wrizoThemePrefs.set({ page: ${q(tone)} }); null` : `document.documentElement.setAttribute('data-room', ${q(tone)}); null`); await sleep(900); };
    const park = async (size) => { await app.cdp('Input.dispatchMouseEvent', { type: 'mouseMoved', x: size[0] - 40, y: size[1] - 40 }); await sleep(500); };

    // ---- A: Flux's rail words at 10 and 11
    const flux = THEMES[2];
    for (const size of [[1366, 768], [2560, 1250]]) {
      for (const [rm, tone] of ROOMS) {
        const at = `rail ${size[0]} ${rm}`;
        try {
          await up(flux, size, true);
          await room(flux, tone);
          await ev("window.wrizoPrefs.set('railNames', { on: true }); null"); await sleep(700);
          for (let i = 0; i < 3; i += 1) {
            if ((await ev("document.querySelectorAll('[data-reorg-rail] [data-reorg-pin]').length")) >= 3) break;
            await ev("document.querySelector('[data-reorg-rail] [data-category=\"reorg-docs\"]')?.click(); null"); await sleep(700);
            await ev("document.querySelector('[data-reorg-pin-toggle][aria-pressed=\"false\"]')?.click(); null"); await sleep(500);
            await ev("document.querySelector('[data-reorg-rail] [data-category=\"reorg-docs\"]')?.click(); null"); await sleep(500);
          }
          await park(size);
          const today = await ev(RAIL);
          await shot(`rail-flux-${rm}-${size[0]}-today`, { x: 0, y: 0, width: 220, height: size[1] });
          log.rail.push({ at, px: 'today', ...today });
          console.log(`PINS ${at} standing=${await ev("document.querySelectorAll('[data-reorg-rail] [data-reorg-pin]').length")}`);
          for (const px of [10, 11]) {
            await ev(`(() => { let s = document.getElementById('cam-rail'); if (!s) { s = document.createElement('style'); s.id = 'cam-rail'; document.head.appendChild(s); } s.textContent = ":root[data-flux3][data-theme='flux'] [data-reorg-rail] :is(.wz-strip-label,.wz-reorg-where-name,.wz-reorg-pin-name){font-size:${px}px !important}"; })(); null`);
            await sleep(500); await park(size);
            const r = await ev(RAIL);
            await shot(`rail-flux-${rm}-${size[0]}-${px}`, { x: 0, y: 0, width: 220, height: size[1] });
            log.rail.push({ at, px, ...r });
            const longest = {}; for (const w of r.words) if (!longest[w.group] || w.textW > longest[w.group].textW) longest[w.group] = w;
            console.log(`RAIL ${at} ${px}px  railW=${r.railW} longest=${JSON.stringify(Object.fromEntries(Object.entries(longest).map(([g, w]) => [g, `${w.text} ${w.textW}/${w.box}${w.clipped ? ' CLIP' : ''}`])))}`);
          }
          console.log(`RAIL ${at} today  railW=${today.railW} sizes=${JSON.stringify([...new Set(today.words.map((w) => w.px))])}`);
          ok(`[${at}] frames`, !!today && today.words.length > 0, { words: today && today.words.length });
        } catch (e) { ok(`[${at}] frames`, false, String(e && e.message).slice(0, 200)); }
      }
    }

    // ---- B: the Front menu at 540, 2560 x 1250
    const size = [2560, 1250];
    for (const theme of THEMES) {
      for (const [rm, tone] of ROOMS) {
        const at = `menu ${theme.name} ${rm}`;
        try {
          await up(theme, size, false);
          await room(theme, tone);
          await park(size);
          await click('.wz-sliver-grip', 1300); await click('#wz-sliver-tab-text', 500); await park(size);
          const before = await ev(PAGE);
          const w0 = await ev(`Math.round(document.querySelector('.wz-sliver-panel').getBoundingClientRect().width)`);
          await shot(`menu-${theme.name}-${rm}-today`);
          // the table's row words at 2560 are 15; today's are measured on the Presets rows ('Screenplay'), and the menu's insides are scaled by 15 / today's, so the type stands for the table's
          const rowPx = await ev(`(() => { const w = document.createTreeWalker(document.querySelector('.wz-sliver-panel'), NodeFilter.SHOW_TEXT); let n; while ((n = w.nextNode())) if ((n.nodeValue || '').trim() === 'Screenplay') return parseFloat(getComputedStyle(n.parentElement).fontSize); return 0; })()`);
          const zoom = rowPx > 0 ? 15 / rowPx : 1.25;
          await ev(`(() => { let s = document.getElementById('cam-menu'); if (!s) { s = document.createElement('style'); s.id = 'cam-menu'; document.head.appendChild(s); }
            s.textContent = ".desk-frame-stage .wz-sliver .wz-sliver-panel{width:540px !important;max-width:none !important} .desk-frame-stage .wz-sliver .wz-sliver-panel > *{zoom:${'$'}{ZOOM}}"; })(); null`.replace('${ZOOM}', zoom.toFixed(4)));
          await sleep(700); await park(size);
          const after = await ev(PAGE);
          const w1 = await ev(`Math.round(document.querySelector('.wz-sliver-panel').getBoundingClientRect().width)`);
          await shot(`menu-${theme.name}-${rm}-540`);
          log.menu.push({ at, rowPx, zoom, panelToday: w0, panel540: w1, pageBefore: before, pageAfter: after });
          console.log(`MENU ${at} row words ${rowPx} x${zoom.toFixed(3)}  panel ${w0} -> ${w1}  page ${JSON.stringify(before)} -> ${JSON.stringify(after)}`);
          ok(`[${at}] frames`, w1 >= 530 && w1 <= 541 && JSON.stringify(before) === JSON.stringify(after), { w0, w1, before, after });
        } catch (e) { ok(`[${at}] frames`, false, String(e && e.message).slice(0, 200)); }
      }
    }
    fs.writeFileSync(path.join(OUT, 'log.json'), JSON.stringify(log, null, 1));
  });
} catch (e) {
  fails += 1;
  console.log(`HARNESS ERROR ${e && e.stack ? e.stack : e}`);
}
const EXPECTED = 10;
const pass = count === EXPECTED && fails === 0;
console.log(pass ? `\nSIZE-FRAMES-S2-DEC19 VERIFY: PASS (${count} sets shot)` : `\nSIZE-FRAMES-S2-DEC19 VERIFY: FAIL - ${fails}/${count} failed${count === EXPECTED ? '' : ` (expected ${EXPECTED})`}`);
process.exit(pass ? 0 : 1);

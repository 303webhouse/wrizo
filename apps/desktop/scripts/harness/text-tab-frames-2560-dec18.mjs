// POLISH: THE TEXT TAB AT 2560 x 1250 (Fable's order, Dec 17, 11:35 pm, item 3; Nick's baseline, 8:32 pm). FRAMES ONLY, never a train: a camera. It changes nothing in the app (it only opens things, as a writer would).
// Per theme and room: the Front menu with More and Tags open, with Page Setup open (the foot icon), and the right-click menu over her words. Each frame has a JSON beside it: the menu's, the page's and the window's rectangles, and the
// smallest text drawn in the menu, so "lost, tiny, stranded" is measured, not guessed. Shot on Actions from the tip named in the report.
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const q = (s) => JSON.stringify(s);
let count = 0, fails = 0;
const ok = (name, pass, got) => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || got === undefined ? '' : `  ${JSON.stringify(got)}`}`); };

const THEMES = [
  { id: 'plateau', name: 'arbor', attr: 'data-arbor2-room', read: { day: 'day', night: 'night' } },
  { id: 'machina', name: 'machina', attr: 'data-machina2-room', read: { day: 'light', night: 'dark' } },
  { id: 'flux', name: 'flux', attr: 'data-page', read: { day: 'light', night: 'dark' } },
  { id: 'nomad', name: 'nomad', attr: 'data-nomad-room', read: { day: 'light', night: 'dark' } },
];
const ROOMS = [['day', 'light'], ['night', 'dark']];
const WORDS = 'The morning light came in low across the table, and she began to write. Chapter one begins with a harbour, and the harbour is full of boats that have not gone out in a week.';
const FRAMES = path.join(process.env.RUNNER_TEMP ? path.join(process.env.RUNNER_TEMP, 'suite') : os.tmpdir(), 'text-tab-frames-2560-dec18-frames');

const POS = `(() => { const r = (e) => { if (!e) return null; const b = e.getBoundingClientRect(); return [Math.round(b.left), Math.round(b.top), Math.round(b.width), Math.round(b.height)]; };
  const panel = document.querySelector('.wz-sliver-panel'); const body = document.querySelector('.wz-sliver-panel .wz-sliver-body');
  let small = null; if (panel) { const w = document.createTreeWalker(panel, NodeFilter.SHOW_TEXT); let n; while ((n = w.nextNode())) { const t = (n.nodeValue || '').trim(); const el = n.parentElement; if (!t || !el) continue; const b = el.getBoundingClientRect(); if (b.width < 2 || b.height < 2) continue; const px = parseFloat(getComputedStyle(el).fontSize); if (small === null || px < small.px) small = { px, text: t.slice(0, 30) }; } }
  const clipped = []; if (panel) for (const e of panel.querySelectorAll('button, [data-action], [role=tab]')) { const b = e.getBoundingClientRect(); if (b.width < 2) continue; if (b.right > innerWidth || b.bottom > innerHeight || b.left < 0 || b.top < 0) clipped.push((e.getAttribute('aria-label') || e.getAttribute('title') || e.textContent || '').trim().slice(0, 24)); }
  return { win: [innerWidth, innerHeight], theme: document.documentElement.getAttribute('data-theme'), panel: r(panel), body: r(body), mode: body && body.getAttribute('data-v2'), page: r(document.querySelector('.mode-page')), foot: r(document.querySelector('.wz-sliver-instruments')), smallest: small, clipped, menu: r(document.querySelector('[role=menu]')) }; })()`;

try {
  await withHarness(async (app) => {
    const ev = (js) => app.evalJs(js);
    const click = async (sel, wait = 700) => { const hit = await ev(`(() => { const b = document.querySelector(${q(sel)}); if (!b) return false; b.click(); return true; })()`); await sleep(wait); return hit; };
    fs.mkdirSync(FRAMES, { recursive: true });
    await app.emulateDpr(1, 2560, 1250);
    const snap = async (theme, label, name) => {
      const j = await ev(POS);
      const s = await app.cdp('Page.captureScreenshot', { format: 'png' });
      fs.writeFileSync(path.join(FRAMES, `${name}-${theme.name}-${label}.png`), Buffer.from(s.data, 'base64'));
      fs.writeFileSync(path.join(FRAMES, `${name}-${theme.name}-${label}.json`), JSON.stringify({ theme: theme.name, room: label, name, ...j }));
      console.log(`FRAME ${name} ${theme.name} ${label} ${JSON.stringify(j)}`);
      return j;
    };
    // the Front menu's page, in the room, with the menu open (as frames-dec16 did, seeded through the seams)
    const up = async (theme, label, attr, menu) => {
      await app.goto('/');
      await ev(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','4'); localStorage.setItem('wrizo-theme', ${q(theme.id)}); ${theme.id === 'nomad' ? "localStorage.setItem('wrizo-nomad', '1');" : ''} null`);
      await app.reload();
      await app.waitFor("typeof window.wrizoCreateJournalPage === 'function' && !!window.wrizoTheme", { label: 'the seams', timeout: 30000 }).catch(() => {});
      await ev(`(() => { const W = window; if (${q(theme.id)} !== 'nomad') W.wrizoTheme.set(${q(theme.id)});
        const drawer = W.wrizoCreateDrawer('Fiction'); const mill = W.wrizoCreateProject('The Mill'); W.wrizoSetProjectDrawer(mill.id, drawer.id);
        W.wrizoCreateJournalPage({ id: 'ta-1', text: 'Chapter One\\n${WORDS}', createdAt: '2026-04-01T00:00:00.000Z', source: 'page', origin: 'project', projectId: mill.id, orderIndex: 0 });
        W.wrizoCreateJournalPage({ id: 'ta-2', text: 'Chapter Two\\nThe rain had not stopped for three days.', createdAt: '2026-04-02T00:00:00.000Z', source: 'page', origin: 'project', projectId: mill.id, orderIndex: 1 });
        localStorage.setItem('wrizo-mode-page-ta-1', 'drafting'); W.wrizoFlushNow(); return true; })()`);
      await ev(`history.replaceState(null, '', '/?reorg=1&plans=1&notes=1${theme.id === 'nomad' ? '&nomad=1' : ''}#/page/ta-1'); null`);
      await app.reload();
      await app.waitFor("!document.querySelector('.wz-splash') && !!document.querySelector('.forward-only-editor')", { label: 'the page', timeout: 25000 }).catch(() => {});
      await sleep(2200);
      await ev(theme.id === 'flux' ? `window.wrizoThemePrefs.set({ page: ${q(attr)} }); null` : `document.documentElement.setAttribute('data-room', ${q(attr)}); null`);
      await sleep(900);
      if (menu && await ev(`document.querySelector('.wz-sliver-grip')?.parentElement?.getAttribute('data-open') !== 'true'`)) await click('.wz-sliver-grip', 1300);
    };
    for (const theme of THEMES) {
      for (const [label, attr] of ROOMS) {
        // 1. More and Tags open
        await up(theme, label, attr, true);
        for (const k of ['more', 'tags']) await click(`[data-text-fold="${k}"]`, 500);
        await app.cdp('Input.dispatchMouseEvent', { type: 'mouseMoved', x: 2500, y: 1200 });
        await sleep(700);
        const a = await snap(theme, label, 'on-open');
        ok(`[${theme.name}, ${label}] the Front menu is open on the Text tab at 2560 x 1250, the window is the baseline`, !!a.panel && a.win[0] === 2560 && a.win[1] === 1250, a);
        // 2. Page Setup open from the foot icon
        await up(theme, label, attr, true);
        const had = await click('[data-v2-setup]', 1000);
        await app.cdp('Input.dispatchMouseEvent', { type: 'mouseMoved', x: 2500, y: 1200 });
        await sleep(600);
        const b = await snap(theme, label, 'on-setup');
        ok(`[${theme.name}, ${label}] Page Setup opens from the foot icon at 2560 x 1250`, had && !!b.panel, b);
        // 3. the right-click menu over her words
        await up(theme, label, attr, false);
        const asked = await ev(`(() => { const ed = document.querySelector('.forward-only-editor'); if (!ed) return 'no-editor'; ed.focus();
          const w = document.createTreeWalker(ed, NodeFilter.SHOW_TEXT); let n;
          while ((n = w.nextNode())) { const m = n.data.match(/^\\s*\\S+\\s+\\S+\\s+\\S+/); if (!m) continue; const r = document.createRange(); r.setStart(n, 0); r.setEnd(n, m[0].length); const b = r.getClientRects()[0]; if (!b || b.top < 0 || b.top > innerHeight - 160) continue; const s = getSelection(); s.removeAllRanges(); s.addRange(r);
            ed.dispatchEvent(new MouseEvent('contextmenu', { bubbles: true, cancelable: true, clientX: b.left + 30, clientY: b.top + b.height / 2, button: 2 })); return 'asked'; }
          return 'no-words'; })()`);
        await sleep(900);
        const c = await snap(theme, label, 'on-right');
        ok(`[${theme.name}, ${label}] the right-click menu opens over her words at 2560 x 1250`, asked === 'asked' && !!c.menu, { asked, c });
      }
    }
  });
} catch (e) {
  fails += 1;
  console.log(`HARNESS ERROR ${e && e.stack ? e.stack : e}`);
}
const EXPECTED = 24;
const pass = count === EXPECTED && fails === 0;
console.log(pass ? `\nTEXT-TAB-FRAMES-2560-DEC18 VERIFY: PASS (${count} checks)` : `\nTEXT-TAB-FRAMES-2560-DEC18 VERIFY: FAIL - ${fails}/${count} failed${count === EXPECTED ? '' : ` (expected ${EXPECTED} checks)`}`);
process.exit(pass ? 0 : 1);

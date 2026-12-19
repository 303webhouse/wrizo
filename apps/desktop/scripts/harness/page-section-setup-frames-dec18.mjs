// POLISH: PAGE SETUP AND SECTION SETUP, FRAMES ONLY (Fable's order, Dec 18, 12:10 pm, item 3: "frames at 2560 x 1250 first, then 1366, all four themes, each fold open"). A camera, never a train: it changes nothing in the app, it only opens things as a writer would.
// Per theme, room and width: the Front menu on the Text tab with BOTH folds open, once with every row the Page's own ("Same as the Page") and once with Section 2's margins set apart so the back icon shows. Each frame has a JSON beside it:
// the menu's, the page's and the folds' rectangles, so "the page did not move, the folds do not run past the menu" is measured and not looked at. Shot on Actions from the tip named in the report.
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
  { id: 'plateau', name: 'arbor' },
  { id: 'machina', name: 'machina' },
  { id: 'flux', name: 'flux' },
  { id: 'nomad', name: 'nomad' },
];
const ROOMS = [['day', 'light', { plateau: 'light', machina: 'light', flux: 'light', nomad: 'light' }], ['night', 'dark', { plateau: 'dark', machina: 'dark', flux: 'dark', nomad: 'dark' }]];
const ATTR = { plateau: 'data-arbor2-room', machina: 'data-machina2-room', flux: 'data-page', nomad: 'data-nomad-room' };
const SIZES = [[2560, 1250], [1366, 768]];
const WORDS = 'The morning light came in low across the table, and she began to write. Chapter one begins with a harbour, and the harbour is full of boats that have not gone out in a week.';
const FRAMES = path.join(process.env.RUNNER_TEMP ? path.join(process.env.RUNNER_TEMP, 'suite') : os.tmpdir(), 'page-section-setup-frames-dec18-frames');

const POS = `(() => { const r = (e) => { if (!e) return null; const b = e.getBoundingClientRect(); return [Math.round(b.left), Math.round(b.top), Math.round(b.width), Math.round(b.height)]; };
  const panel = document.querySelector('.wz-sliver-panel');
  const zones = [...document.querySelectorAll('.wz-sliver-panel .wz-page-setup')].filter((e) => e.getClientRects().length).map(r);
  const pr = panel && panel.getBoundingClientRect();
  const spill = []; if (pr) for (const e of panel.querySelectorAll('.wz-page-setup button, .wz-page-setup input, .wz-page-setup [role=switch]')) { const b = e.getBoundingClientRect(); if (b.width < 2) continue; if (b.right > pr.right + 1 || b.left < pr.left - 1) spill.push((e.getAttribute('data-switch') || e.className || e.tagName).toString().slice(0, 40)); }
  let small = null; if (panel) { const w = document.createTreeWalker(panel, NodeFilter.SHOW_TEXT); let n; while ((n = w.nextNode())) { const t = (n.nodeValue || '').trim(); const el = n.parentElement; if (!t || !el || !el.closest('.wz-page-setup')) continue; const b = el.getBoundingClientRect(); if (b.width < 2) continue; const fs = parseFloat(getComputedStyle(el).fontSize); if (small === null || fs < small) small = fs; } }
  return { win: [innerWidth, innerHeight], theme: document.documentElement.getAttribute('data-theme'), panel: r(panel), page: r(document.querySelector('.mode-page')), zones, folds: [...document.querySelectorAll('.wz-sliver-panel [data-text-fold-wrap]')].map((e) => e.getAttribute('data-text-fold-wrap')), back: document.querySelectorAll('.wz-sliver-panel [data-setup-back]').length, same: document.querySelectorAll('.wz-sliver-panel [data-setup-same]').length, spill, smallest: small }; })()`;

try {
  await withHarness(async (app) => {
    const ev = (js) => app.evalJs(js);
    const click = async (sel, wait = 600) => { const hit = await ev(`(() => { const b = document.querySelector(${q(sel)}); if (!b) return false; b.click(); return true; })()`); await sleep(wait); return hit; };
    fs.mkdirSync(FRAMES, { recursive: true });
    const snap = async (theme, label, size, name) => {
      const j = await ev(POS);
      const s = await app.cdp('Page.captureScreenshot', { format: 'png' });
      const stem = `${name}-${theme.name}-${label}-${size[0]}`;
      fs.writeFileSync(path.join(FRAMES, `${stem}.png`), Buffer.from(s.data, 'base64'));
      fs.writeFileSync(path.join(FRAMES, `${stem}.json`), JSON.stringify({ theme: theme.name, room: label, size, name, ...j }));
      console.log(`FRAME ${stem} ${JSON.stringify(j)}`);
      return j;
    };
    const up = async (theme, size, label, tone) => {
      await app.emulateDpr(1, size[0], size[1]);
      await app.goto('/');
      await ev(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); null`);
      await app.reload();
      await app.waitFor("typeof window.wrizoCreateJournalPage === 'function' && !!window.wrizoTheme", { label: 'the seams', timeout: 30000 }).catch(() => {});
      await ev(`(() => { const W = window; if (${q(theme.id)} !== 'nomad') W.wrizoTheme.set(${q(theme.id)});
        const drawer = W.wrizoCreateDrawer('Fiction'); const mill = W.wrizoCreateProject('The Mill'); W.wrizoSetProjectDrawer(mill.id, drawer.id);
        for (const [i, id] of ['ps-1', 'ps-2', 'ps-3'].entries()) W.wrizoCreateJournalPage({ id, text: 'Chapter ' + (i + 1) + '\\n${WORDS}', createdAt: '2026-04-0' + (i + 1) + 'T00:00:00.000Z', source: 'page', origin: 'project', projectId: mill.id, orderIndex: i });
        for (const id of ['ps-1', 'ps-2', 'ps-3']) localStorage.setItem('wrizo-mode-page-' + id, 'drafting');
        W.wrizoFlushNow(); return true; })()`);
      await ev(`${theme.id === 'nomad' ? "localStorage.setItem('wrizo-theme', 'nomad'); localStorage.setItem('wrizo-nomad', '1');" : ''} history.replaceState(null, '', '/?reorg=1&plans=1&notes=1${theme.id === 'nomad' ? '&nomad=1' : ''}#/page/ps-2'); null`);
      await app.reload();
      await app.waitFor("!document.querySelector('.wz-splash') && !!document.querySelector('.forward-only-editor')", { label: 'the page', timeout: 25000 }).catch(() => {});
      await sleep(2200);
      const attr = tone[theme.id];
      await ev(theme.id === 'flux' ? `window.wrizoThemePrefs.set({ page: ${q(attr)} }); null` : `document.documentElement.setAttribute('data-room', ${q(attr)}); null`);
      await sleep(800);
      if (await ev("document.querySelector('.wz-sliver-grip')?.parentElement?.getAttribute('data-open') !== 'true'")) await click('.wz-sliver-grip', 1300);
      await click('#wz-sliver-tab-text', 400);
    };
    const reveal = () => ev(`(() => { const z = [...document.querySelectorAll('.wz-sliver-panel [data-text-fold-body="sectionsetup"] .wz-page-setup')].pop(); if (z) z.scrollIntoView({ block: 'end' }); return !!z; })()`);
    for (const size of SIZES) {
      for (const theme of THEMES) {
        for (const [label, , tone] of ROOMS) {
          await up(theme, size, label, tone);
          for (const k of ['pagesetup', 'sectionsetup']) await click(`[data-text-fold="${k}"]`, 500);
          await reveal();
          await app.cdp('Input.dispatchMouseEvent', { type: 'mouseMoved', x: size[0] - 40, y: size[1] - 40 });
          await sleep(700);
          const a = await snap(theme, label, size, 'folds-same');
          ok(`[${theme.name}, ${label}, ${size[0]}] both folds are open on the Text tab and every Section row reads "Same as the Page"`, a.folds.includes('pagesetup') && a.folds.includes('sectionsetup') && a.zones.length === 2 && a.same === 1 && a.back === 0 && a.spill.length === 0, a);
          // Section 2's margins set apart: the back icon shows
          await click('[data-text-fold-body="sectionsetup"] .wz-page-setup-seg [role=radio]:nth-child(3)', 700);
          await reveal(); await sleep(400);
          const b = await snap(theme, label, size, 'folds-apart');
          ok(`[${theme.name}, ${label}, ${size[0]}] with Section 2's margins set apart, its row offers the back icon and the folds do not run past the menu`, b.back === 1 && b.same === 0 && b.spill.length === 0, b);
        }
      }
    }
  });
} catch (e) {
  fails += 1;
  console.log(`HARNESS ERROR ${e && e.stack ? e.stack : e}`);
}
const EXPECTED = 32;
const pass = count === EXPECTED && fails === 0;
console.log(pass ? `\nPAGE-SECTION-SETUP-FRAMES-DEC18 VERIFY: PASS (${count} checks)` : `\nPAGE-SECTION-SETUP-FRAMES-DEC18 VERIFY: FAIL - ${fails}/${count} failed${count === EXPECTED ? '' : ` (expected ${EXPECTED} checks)`}`);
process.exit(pass ? 0 : 1);

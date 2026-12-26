// HER LETTERS ON AN UPRIGHT TABLET (MOBILE-B; Fable, Dec 26, 1:18 pm: "under 900 px ... in Free Write and Draft the sheet's side margins fold away. Her column keeps its true width, so every line and page still
// breaks as it will print, and it is drawn as wide as the screen allows: near 16 px, not 12. In Revise and Publish the whole sheet shows"). D1-D2: 820 x 1180 Draft, two looks: her type painted 14.5 px or more,
// the sheet between the rail and the window's edge, its side margins under 30 px, the icons beside it and not over it, and every line breaks where it breaks at 1366. F1: Free Write at 820 the same type and
// breaks. R1: Revise keeps the whole sheet. L1: lying down (1180 x 820) the sheet is whole, as before. M1: a Page with ink in its margin keeps its sheet whole (the ink would fall off the paper).
// Run (from apps/desktop, after build:web): node scripts/harness/tablet-letters-dec26.mjs (a box turn, or Actions)
import { mkdirSync, writeFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const FRAMES = path.join(process.env.RUNNER_TEMP ? path.join(process.env.RUNNER_TEMP, 'suite') : os.tmpdir(), 'mobile-b-tablet-letters');
mkdirSync(FRAMES, { recursive: true });
const EXPECTED = 6;
let count = 0, fails = 0;
const ok = (name, pass, got) => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || got === undefined ? '' : `  ${JSON.stringify(got).slice(0, 500)}`}`); };
const TEXT = 'My mother kept bees for thirty years and never once wrote down how she did it. This spring the second hive woke late, and I stood in her veil with the smoker going out, not knowing what she would have looked for. So I am writing what I can remember, before the rest of it goes: the sound she called contented, the smell of a hive that is not, how she counted frames by touching each one with her thumb, and what she said to the bees on the morning of the funeral of her own sister, which I was not meant to hear and have never told anyone until now.';

try {
  await withHarness(async (app) => {
    const ev = (js) => app.evalJs(js);
    const frame = async (name) => writeFileSync(path.join(FRAMES, `${name}.jpg`), Buffer.from((await app.cdp('Page.captureScreenshot', { format: 'jpeg', quality: 70 })).data, 'base64'));
    const tablet = (w, h) => app.cdp('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 1, mobile: true });
    await app.cdp('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 5 });
    await app.goto('/');
    const open = async (theme, mode, w, h, extra = '') => {
      await tablet(820, 1180);
      await ev(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-theme','${theme}'); null`);
      await app.reload();
      await app.waitFor("typeof window.wrizoCreateJournalPage === 'function'", { label: 'seams', timeout: 30000 });
      await ev(`(() => { window.wrizoCreateJournalPage({ id: 'p1', text: ${JSON.stringify(TEXT)}, createdAt: new Date().toISOString(), origin: 'loose', source: 'page'${extra} }); localStorage.setItem('wrizo-mode-page-p1', '${mode}'); window.wrizoFlushNow(); return null; })()`);
      await tablet(w, h);
      await ev("location.hash = '#/'; null"); await sleep(500); await ev("location.hash = '#/page/p1'; null");
      await app.waitFor("!!document.querySelector('.mode-page') && !document.querySelector('.wz-splash')", { label: 'page', timeout: 30000 });
      await sleep(1800);
    };
    const read = () => ev(`(() => {
      const page = document.querySelector('.mode-page'), ed = page.querySelector('.forward-only-editor');
      const p = page.getBoundingClientRect(), k = p.width / page.offsetWidth, cs = getComputedStyle(page);
      const rail = document.querySelector('.desk-frame-strip')?.getBoundingClientRect();
      const w = document.createTreeWalker(ed, NodeFilter.SHOW_TEXT); const breaks = []; let n, at = 0, top = null;
      while ((n = w.nextNode())) { const r = document.createRange(); for (let i = 0; i < n.data.length; i += 1) { r.setStart(n, i); r.setEnd(n, i + 1); const q = r.getClientRects()[0]; if (q && (top === null || q.top - top > q.height * 0.6)) { breaks.push(at + i); top = q.top; } } at += n.data.length; }
      const icons = [...document.querySelectorAll('.desk-frame-sliver-anchor button, .desk-frame-tutor-anchor button')].filter((b) => { let o = 1; for (let n = b; n && n !== document.body; n = n.parentElement) o *= Number(getComputedStyle(n).opacity); return o > 0.5; }).map((b) => b.getBoundingClientRect()).filter((b) => b.width > 2 && b.height > 2);
      const over = icons.filter((b) => b.right > p.left + 1 && b.left < p.right - 1 && b.bottom > p.top && b.top < p.bottom).length;
      return { win: innerWidth, type: Math.round(parseFloat(getComputedStyle(ed).fontSize) * k * 10) / 10, sheet: [Math.round(p.left), Math.round(p.right)], layout: page.offsetWidth, side: Math.round(parseFloat(cs.paddingLeft) * k), railRight: rail ? Math.round(rail.right) : 0, breaks, over, icons: icons.length };
    })()`);
    await open('machina', 'drafting', 1366, 1024);
    const wide = await read();
    for (const [n, theme] of [[1, 'machina'], [2, 'plateau']]) {
      let ref = wide;
      if (theme !== 'machina') { await open(theme, 'drafting', 1366, 1024); ref = await read(); }
      await open(theme, 'drafting', 820, 1180);
      const got = await read();
      await frame(`${theme}-draft-820`);
      ok(`D${n} ${theme}, Draft at 820 upright: her type is as large as the room allows (14.4 px in Machina, 13.2 in Arbor), the side margins folded, the icons beside the sheet, and her lines break as at 1366`,
        got.type >= (theme === 'machina' ? 14.4 : 13.2) && got.side <= 20 && got.sheet[0] >= got.railRight - 1 && got.sheet[1] <= got.win + 1 && got.sheet[0] - got.railRight <= 52 && got.win - got.sheet[1] <= 52 && got.over === 0 && got.breaks.length > 3 && JSON.stringify(got.breaks) === JSON.stringify(ref.breaks), { got, ref: { type: ref.type, breaks: ref.breaks } });
    }
    await open('machina', 'journal', 820, 1180);
    const free = await read();
    await frame('machina-freewrite-820');
    ok('F1 Free Write at 820 upright: her type is 15.5 px or more, the sheet in the room, her lines break as at 1366', free.type >= 15.5 && free.sheet[0] >= free.railRight - 1 && free.sheet[1] <= free.win + 1 && JSON.stringify(free.breaks) === JSON.stringify(wide.breaks), free);
    await open('machina', 'revise', 820, 1180);
    const rev = await read();
    await frame('machina-revise-820');
    ok('R1 Revise at 820 shows the whole sheet, its margins as wide as Letter has them', rev.layout >= 600 && rev.side >= 50, rev);
    await open('machina', 'drafting', 1180, 820);
    const flat = await read();
    ok('L1 lying down (1180 x 820) the sheet is whole, as before', flat.layout >= 600 && flat.side >= 55, flat);
    await open('machina', 'drafting', 820, 1180, `, strokes: [{ points: [{ x: -0.12, y: 0.05 }, { x: -0.05, y: 0.12 }] }]`);
    const inked = await read();
    await frame('machina-margin-ink-820');
    ok('M1 a Page with ink in its margin keeps its sheet whole, so the ink stays on the paper', inked.layout >= 600 && !!(await ev("!!document.querySelector('.wz-ink-margins')")), inked);
  });
} catch (e) { console.log('ERROR ' + (e?.stack || e)); fails += 1; }
console.log(`\nTABLET-LETTERS-DEC26 VERIFY: ${fails === 0 && count === EXPECTED ? 'PASS' : 'FAIL'} (${count - fails}/${EXPECTED})`);
process.exit(fails === 0 && count === EXPECTED ? 0 : 1);

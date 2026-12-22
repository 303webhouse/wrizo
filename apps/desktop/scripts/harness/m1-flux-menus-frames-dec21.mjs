// CAMERA (never merged) FOR POLISH M1 (Fable, Dec 21, 3:35 / 3:39 / 3:42 pm): Flux at 2560 x 1250, the Page with the Front menu open, the Back menu open, both open and both shut; and the same with the Text tab's fonts. Run on a tree before M1 and on the M1 tip; the pictures are the before and after.
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const q = (s) => JSON.stringify(s);
let count = 0, fails = 0;
const ok = (name, pass, got) => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || got === undefined ? '' : `  ${JSON.stringify(got)}`}`); };
const WORDS = 'The morning light came in low across the table, and she began to write. The harbour was full of boats.';
const ago = (h) => new Date(Date.now() - h * 3600 * 1000).toISOString();
const note = (id, y, text, at) => ({ id, kind: 'text', text, x: 0.05, y, w: 0.3, h: 0.08, z: 1, madeAt: at, updatedAt: at, fromPage: 'w-ch1' });
const NOTES = [note('w-a', 0, "Odren's coat: salt dried white on the shoulders. #ch3", ago(1)), note('w-b', 0.1, 'What if the Warden was a diver from Corrow, once? #idea', ago(3)), note('w-c', 0.2, 'Bell tower scene needs the night tide. #ch3', ago(27))];
try {
  await withHarness(async (app) => {
    const ev = (js) => app.evalJs(js);
    const click = async (sel, wait = 500) => { await ev(`(() => { const b = document.querySelector(${q(sel)}); if (b) b.click(); return !!b; })()`); await sleep(wait); };
    const OUT = path.join(process.env.RUNNER_TEMP ? path.join(process.env.RUNNER_TEMP, 'suite') : os.tmpdir(), 'm1-flux-menus-frames-dec21');
    fs.mkdirSync(OUT, { recursive: true });
    const shot = async (name) => { const s = await app.cdp('Page.captureScreenshot', { format: 'png' }); fs.writeFileSync(path.join(OUT, name + '.png'), Buffer.from(s.data, 'base64')); };
    for (const [W, H] of [[2560, 1250]]) {
      for (const theme of [{ id: 'flux' }]) {
        const name = theme.name || theme.id;
        await app.emulateDpr(1, W, H);
        await app.goto('/');
        await ev(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-version','5'); localStorage.setItem('wrizo-notes-journal-told','1'); null`);
        await app.reload();
        await app.waitFor("typeof window.wrizoCreateJournalPage === 'function' && !!window.wrizoTheme", { label: 'seams', timeout: 30000 }).catch(() => {});
        await ev(`(() => { const Wn = window; Wn.wrizoTheme.set(${q(theme.id)}); const d = Wn.wrizoCreateDrawer('Fiction'); const m = Wn.wrizoCreateProject('The Mill'); Wn.wrizoSetProjectDrawer(m.id, d.id);
          Wn.wrizoCreateJournalPage({ id: 'w-ch1', text: 'Chapter 1\\n${WORDS}', createdAt: '2026-04-01T00:00:00.000Z', source: 'page', origin: 'project', projectId: m.id, orderIndex: 0 });
          Wn.wrizoCreateJournalPage({ id: 'w-notes', text: 'Notes', source: 'page', origin: 'system', pageType: 'board', boxes: [{ id: 'w-meta', kind: 'board-meta', x: 0, y: 0, w: 0, h: 0, z: 0, systemKind: 'notes', journalMoved: '2026-01-01T00:00:00.000Z' }, ...${JSON.stringify(NOTES)}] });
          localStorage.setItem('wrizo-mode-page-w-ch1', 'drafting'); Wn.wrizoFlushNow(); return true; })()`);
        await ev(`history.replaceState(null, '', '/?reorg=1&plans=1&notes=1#/page/w-ch1'); null`);
        await app.reload();
        await app.waitFor("!document.querySelector('.wz-splash') && !!document.querySelector('.forward-only-editor')", { label: 'page', timeout: 25000 }).catch(() => {});
        await sleep(2000);
        if (await ev("document.querySelector('.wz-sliver-grip')?.parentElement?.getAttribute('data-open') !== 'true'")) await click('.wz-sliver-grip', 1200);
        const state = async (front, back) => {
          for (const [grip, want] of [['.wz-sliver-grip', front], ['.wz-tutor-grip', back]]) {
            const open = await ev(`(() => { const g = document.querySelector(${q(grip)}); return g ? (g.getAttribute('aria-expanded') === 'true' || g.parentElement?.getAttribute('data-open') === 'true') : null; })()`);
            if (open !== want) await click(grip, 900);
          }
          await sleep(900);
        };
        const geo = async () => ev(`(() => { const r = (s) => { const e = document.querySelector(s); if (!e) return null; const b = e.getBoundingClientRect(); return [Math.round(b.left), Math.round(b.top), Math.round(b.width), Math.round(b.height)]; }; return { page: r('.forward-only-editor'), brackets: [...document.querySelectorAll('.flux3-bracket, .flux-brackets')].filter((e) => getComputedStyle(e).display !== 'none').map((e) => e.className + ':' + JSON.stringify(r('.' + e.className.split(' ')[0]))) }; })()`);
        for (const [label, f, bk] of [['shut', false, false], ['front', true, false], ['back', false, true], ['both', true, true]]) {
          await state(f, bk);
          if (f) await click('#wz-sliver-tab-text', 600);
          const g = await geo();
          await shot(`m1-flux-${label}-${W}`);
          console.log(`INFO [flux, ${W}, ${label}] ` + JSON.stringify(g));
          ok(`[flux, ${W}, ${label}] the frame is taken`, !!g.page, g);
          if (label === 'both') {
            const probe = await ev(`(() => { const out = {}; for (const [k, x, y] of [['frontEdge', 707, 600], ['frontEdgeL', 706, 600], ['pageEdgeL', 724, 600], ['backEdge', 1852, 600], ['pageEdgeR', 1836, 600], ['frontFoot', 600, 1204], ['backFoot', 2100, 1204]]) { out[k] = document.elementsFromPoint(x, y).slice(0, 4).map((e) => { const c = getComputedStyle(e); const r = e.getBoundingClientRect(); return { sel: e.tagName.toLowerCase() + '.' + String(e.className).split(' ').slice(0, 3).join('.'), box: [Math.round(r.left), Math.round(r.top), Math.round(r.right), Math.round(r.bottom)], bw: [c.borderTopWidth, c.borderRightWidth, c.borderBottomWidth, c.borderLeftWidth].join(' '), bc: c.borderRightColor, sh: c.boxShadow.slice(0, 80), bg: c.backgroundImage.slice(0, 60), ol: c.outlineStyle }; }); } return out; })()`);
            console.log('PROBE ' + JSON.stringify(probe));
          }
        }
      }
    }
  });
} catch (e) { console.log('HARNESS ERROR', e && e.stack || e); fails += 1; }
console.log(fails === 0 ? `\nM1-FLUX-MENUS-FRAMES-DEC21 CAMERA: PASS (${count} checks)` : `\nM1-FLUX-MENUS-FRAMES-DEC21 CAMERA: FAIL - ${fails}/${count}`);
process.exit(fails === 0 ? 0 : 1);

// CAMERA (never merged) FOR POLISH S4's FONT BOX (Fable, Dec 21, 3:48 pm): the Front menu's Text tab with the Font part, the size stepper under it, and then the face list open with 'Add a font...' pressed, in Machina, Arbor and Flux at 2560 then 1366, on `1c1b1d0ab`.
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
    const OUT = path.join(process.env.RUNNER_TEMP ? path.join(process.env.RUNNER_TEMP, 'suite') : os.tmpdir(), 'size-s4-fontbox-frames-dec21');
    fs.mkdirSync(OUT, { recursive: true });
    const shot = async (name) => { const s = await app.cdp('Page.captureScreenshot', { format: 'png' }); fs.writeFileSync(path.join(OUT, name + '.png'), Buffer.from(s.data, 'base64')); };
    for (const [W, H] of [[2560, 1250], [1366, 768]]) {
      for (const theme of [{ id: 'machina' }, { id: 'plateau', name: 'arbor' }, { id: 'flux' }]) {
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
        await click('#wz-sliver-tab-text', 800);
        await click('.wz-tutor-grip', 900);
        const geo = async () => ev(`(() => { const r = (s) => { const e = document.querySelector(s); if (!e) return null; const b = e.getBoundingClientRect(); return [Math.round(b.left), Math.round(b.top), Math.round(b.width), Math.round(b.height)]; }; const fs = (s) => { const e = document.querySelector(s); return e ? getComputedStyle(e).fontSize : null; }; return { col: r('.wz-type'), fontBox: r('.reorg-v2-fontbox'), face: r('.wz-type-face'), faceFs: fs('.wz-type-face'), size: r('.wz-type-size'), num: r('.wz-type-size .wz-type-num') }; })()`);
        const g1 = await geo();
        await shot(`fontbox-${name}-${W}`);
        await click('.wz-type-face', 600);
        await click('.wz-type-add', 600);
        const g2 = await ev(`(() => { const e = document.querySelector('.wz-type-addinput'); if (!e) return null; const b = e.getBoundingClientRect(); return { box: [Math.round(b.left), Math.round(b.top), Math.round(b.width), Math.round(b.height)], fs: getComputedStyle(e).fontSize }; })()`);
        await shot(`fontbox-add-${name}-${W}`);
        console.log(`INFO [${name}, ${W}] ` + JSON.stringify({ g1, addBox: g2 }));
        ok(`[${name}, ${W}] the Font box is on the page and fills its column`, !!g1.fontBox && !!g1.col && Math.abs(g1.fontBox[2] - g1.col[2]) <= 2, g1);
      }
    }
  });
} catch (e) { console.log('HARNESS ERROR', e && e.stack || e); fails += 1; }
console.log(fails === 0 ? `\nSIZE-S4-FONTBOX-FRAMES-DEC21 CAMERA: PASS (${count} checks)` : `\nSIZE-S4-FONTBOX-FRAMES-DEC21 CAMERA: FAIL - ${fails}/${count}`);
process.exit(fails === 0 ? 0 : 1);

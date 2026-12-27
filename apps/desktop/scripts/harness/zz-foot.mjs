// A PHONE'S FORMAT BAR AND FOOT (MOBILE-B; Fable, Dec 26, 9:08 am, for L126). B1-B3: in Draft (and Revise) every sign of the Format bar is on the screen and takes a finger: none stands under the hand tools'
// square. P1-P2: in Free Write her Page takes the room the faded bottom bar held: the count stands at the window's foot, a finger there lands on her Page, and the Page does not move while she types.
// Run (from apps/desktop, after build:web): node scripts/harness/phone-foot-dec26.mjs (a box turn, or Actions)
import { mkdirSync, writeFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const FRAMES = path.join(process.env.RUNNER_TEMP ? path.join(process.env.RUNNER_TEMP, 'suite') : os.tmpdir(), 'mobile-b-phone-foot');
mkdirSync(FRAMES, { recursive: true });
const EXPECTED = 6;
let count = 0, fails = 0;
const ok = (name, pass, got) => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || got === undefined ? '' : `  ${JSON.stringify(got).slice(0, 600)}`}`); };

try {
  await withHarness(async (app) => {
    const ev = (js) => app.evalJs(js);
    const soft = async (expr, timeout = 8000) => { try { await app.waitFor(expr, { label: expr.slice(0, 60), timeout }); return true; } catch { return false; } };
    const frame = async (name) => writeFileSync(path.join(FRAMES, `${name}.jpg`), Buffer.from((await app.cdp('Page.captureScreenshot', { format: 'jpeg', quality: 70 })).data, 'base64'));
    const size = (w, h) => app.cdp('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 1, mobile: true });
    const open = async (theme, mode, w, h) => {
      await size(390, 844);
      await ev(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-theme','${theme}'); null`);
      await app.reload();
      await app.waitFor("typeof window.wrizoCreateJournalPage === 'function'", { label: 'seams', timeout: 30000 });
      await ev(`(() => { window.wrizoCreateJournalPage({ id: 'p1', text: 'My mother kept bees. ', createdAt: new Date().toISOString(), origin: 'loose', source: 'page' }); localStorage.setItem('wrizo-mode-page-p1', '${mode}'); window.wrizoFlushNow(); return null; })()`);
      await size(w, h);
      await ev("location.hash = '#/'; null"); await sleep(500); await ev("location.hash = '#/page/p1'; null");
      await soft("!!document.querySelector('.mode-page') && !document.querySelector('.wz-splash')", 30000);
      await sleep(1500);
    };
    await app.goto('/');

    const bar = () => ev(`(() => {
      const signs = [...document.querySelectorAll('.mode-bar:not([data-pen]) .mode-tbtn')].filter((e) => e.getBoundingClientRect().width > 2);
      const bad = signs.map((e) => { const r = e.getBoundingClientRect(); const h = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return { sign: (e.title || e.textContent).trim().slice(0, 12), off: r.right > innerWidth + 1 || r.left < -1, under: !(h === e || e.contains(h)) }; }).filter((s) => s.off || s.under);
      return { signs: signs.length, bad };
    })()`);
    for (const [n, theme, mode] of [[1, 'machina', 'drafting'], [2, 'plateau', 'drafting'], [3, 'machina', 'revise']]) {
      const got = [];
      for (const [w, h] of [[390, 844], [360, 640]]) { await open(theme, mode, w, h); got.push({ w, ...(await bar()) }); await frame(`${theme}-${mode}-${w}`); }
      ok(`B${n} ${theme}, ${mode === 'revise' ? 'Revise' : 'Draft'}: every sign of the Format bar is on the screen and takes a finger, at 390 and at 360`, got.every((g) => g.signs >= 8 && g.bad.length === 0), got);
    }

    const foot = () => ev(`(() => {
      const page = document.querySelector('.mode-page'), f = document.querySelector('.mode-incentive-row'); if (!page || !f) return null;
      const p = page.getBoundingClientRect(), r = f.getBoundingClientRect();
      const h = document.elementFromPoint(innerWidth / 2, Math.min(p.bottom, innerHeight) - 20);
      return { win: innerHeight, top: Math.round(p.top), height: Math.round(p.height), pageBottom: Math.round(p.bottom), footBottom: Math.round(r.bottom), taps: !!h && page.contains(h) };
    })()`);
    for (const [n, theme] of [[1, 'machina'], [2, 'plateau'], [3, 'flux'], [4, 'nomad']]) {
      const got = [];
      for (const [w, h] of [[390, 544], [360, 640], [360, 544]]) {   // Dec 27: the narrow phone with its keyboard up, where the top row wrapped first
        await open(theme, 'journal', w, h);
        await ev("document.querySelector('.forward-only-editor')?.focus(); null");
        const before = await foot();
        for (const line of ['The second hive woke late this spring.', 'I stood in her veil with the smoker going out.', 'Nothing came at me.']) { await app.typeKeys(line); await app.typeKeys('\n'); await sleep(300); }
        await sleep(1200);
        const after = await foot();
        await frame(`${theme}-freewrite-${w}x${h}`);
        got.push({ before, after });
      }
      const good = ({ before: b, after: a }) => !!b && !!a && b.footBottom <= b.win + 1 && b.win - b.footBottom <= 20 && b.height >= Math.round(b.win * .6) + 40 && b.taps && a.taps && a.top === b.top && a.height === b.height;
      ok(`P${n} ${theme}, Free Write on a phone: the count stands at the window's foot, a finger low on the Page lands on it, and the Page does not move while she types`, got.every(good), got);
    }

    await ev("localStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-theme','machina'); null"); await app.reload();
    await app.waitFor("typeof window.wrizoCreateJournalPage === 'function'", { label: 'seams', timeout: 30000 });
    await ev("(() => { window.wrizoCreateJournalPage({ id: 'p2', text: 'One line.', createdAt: new Date().toISOString(), origin: 'loose', source: 'page' }); localStorage.setItem('wrizo-mode-page-p2', 'drafting'); window.wrizoFlushNow(); return null; })()");
    await app.emulateDpr(1, 1366, 768);
    await ev("location.hash = '#/'; null"); await sleep(500); await ev("location.hash = '#/page/p2'; null"); await soft("!!document.querySelector('.mode-page')", 20000); await sleep(1500);
    const desk = await ev("({ framed: !!document.querySelector('.desk-frame'), phoneBar: !!document.querySelector('.mode-row[data-framed=\"false\"] .mode-bar') })");
    ok('D1 at 1366 the desk stands as it did: no phone bar is drawn', desk.framed && !desk.phoneBar, desk);
  });
} catch (e) { console.log('ERROR ' + (e?.stack || e)); fails += 1; }
console.log(`\nPHONE-FOOT-DEC26 VERIFY: ${fails === 0 && count === EXPECTED ? 'PASS' : 'FAIL'} (${count - fails}/${EXPECTED})`);
process.exit(fails === 0 && count === EXPECTED ? 0 : 1);

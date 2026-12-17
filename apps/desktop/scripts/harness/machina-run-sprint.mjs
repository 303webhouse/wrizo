// MACHINA'S RUN IN SPRINT (Fable, Nov 28: FIX's job for L21). #149 leaves her page, her words and her progress in Free Write and Sprint; in Machina the progress was drawn and never seen: the paper-coloured
// sheet behind the zoomed column (src/machina2/sheet.ts, r10) is meant to stop at the readout under the page, but asked for a mockup class (.machina2-run) and so ran to the foot of the stage, over the Run.
// This reads REAL PIXELS (hit tests and computed styles all said "visible"): the readout's own rect shot with it shown and with it hidden. Real app, signed out, Sprint = Free Write.
//   R  the Run is painted in Sprint, at rest and after typing, at 1366 x 768, 1536 x 706 and 1920 x 1080
//   E  the sheet stands (the zoomed page stays paper, r10) and ends where the Draft page ends: 40 px above the stage's foot, above the readout
//   D  in Draft the Run is painted, in the running sheet's slim bar at the desk's foot (MOVED ON PURPOSE, Nick, Dec 16: "the word bar and p. N of M go in a slim bar over the window's foot"; before, Draft's Run had the very rect it has in Sprint)
//   PL with the Run turned off, Machina's plain row is painted in Sprint
//   DF under Distraction Free, the still word count is painted in Sprint
//   N  with progress turned off there is no readout and the sheet runs to the foot, as it did
//   MUT the sheet pushed back over the readout turns R's reading red
// Run: node scripts/harness/machina-run-sprint.mjs (from apps/desktop; Actions or the box). RUN_SHOTS=<dir> writes frames.
import fs from 'node:fs';
import path from 'node:path';
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_FLOURISH: '1', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');

const SHOTS = process.env.RUN_SHOTS || '';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const checks = [];
const ok = (name, pass, detail = '') => { checks.push({ name, pass: !!pass }); console.log(`${pass ? 'PASS' : 'FAIL'} ${name}${detail ? '  ' + String(detail).slice(0, 700) : ''}`); };
const J = (v) => JSON.stringify(v);
const TEXT = Array.from({ length: 60 }, (_, i) => `Line ${i}: the tunnel waits for her words and the lamp is warm tonight.`).join(String.fromCharCode(10));
const SIZES = [[1366, 768], [1536, 706], [1920, 1080]];

const GEO = (sel) => `(() => { const q = document.querySelector(${J(sel)}), col = document.querySelector('.desk-frame-stage .mode-pagecol'), stage = document.querySelector('.desk-frame-stage'), sh = document.querySelector('.machina2-sheet');
  const R = (e) => { if (!e) return null; const b = e.getBoundingClientRect(); return b.width > 1 && b.height > 1 ? [Math.round(b.left), Math.round(b.top), Math.round(b.right), Math.round(b.bottom)] : null; };
  return { readout: R(q), zoom: !!col && col.getAttribute('data-zoom') === 'true', stage: R(stage), sheet: sh && getComputedStyle(sh).display !== 'none' ? R(sh) : null, write: document.documentElement.hasAttribute('data-wz-write'), text: (document.querySelector('.forward-only-editor')?.textContent || '').slice(-30) }; })()`;

try { await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  const soft = async (expr, timeout = 15000) => { try { await app.waitFor(expr, { label: expr.slice(0, 60), timeout }); return true; } catch { return false; } };
  const shot = async (name) => { if (SHOTS) fs.writeFileSync(path.join(SHOTS, `${name}.png`), Buffer.from((await app.cdp('Page.captureScreenshot', { format: 'png' })).data, 'base64')); };
  // is the element SEEN: its rect's pixels change when it is hidden
  const painted = async (sel) => {
    const box = await ev(`(() => { const e = document.querySelector(${J(sel)}); if (!e) return null; const b = e.getBoundingClientRect(); return b.width > 1 ? { x: Math.floor(b.left), y: Math.floor(b.top), width: Math.ceil(b.width), height: Math.max(2, Math.ceil(b.height)) } : null; })()`);
    if (!box) return false;
    const clip = async () => (await app.cdp('Page.captureScreenshot', { format: 'png', clip: { ...box, scale: 1 } })).data;
    const shown = await clip();
    await ev(`document.querySelector(${J(sel)}).style.visibility = 'hidden'; true`); await sleep(500);
    const gone = await clip();
    await ev(`document.querySelector(${J(sel)}).style.visibility = ''; true`); await sleep(500);
    return shown !== gone;
  };
  let n = 0;
  const open = async ({ mode = 'journal', w = 1366, h = 768, runOff = false, df = false, progress = true } = {}) => {
    n += 1;
    const id = `mrs-${n}`;
    await app.emulateDpr(1, w, h);
    await ev("location.hash = '#/'; true"); await sleep(300);
    await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','4'); localStorage.setItem('wrizo-theme','machina'); true");
    await ev(`(() => { localStorage.setItem('wrizo-writing-settings', JSON.stringify({ instrumentsOn: ${progress}, progress: 'words', themeTracker: true })); localStorage.setItem('wrizo-writing-goal-lines', JSON.stringify({ n: 500, unit: 'words' }));
      const at = new Date().toISOString(), p = {}; if (${runOff}) p.flourishOff = { at, fieldAt: { machina: at }, machina: true }; if (${df}) p.distractionFree = { at, on: true }; localStorage.setItem('wrizo-reorg-prefs', JSON.stringify(p)); return true; })()`);
    await app.reload();
    await app.waitFor("typeof window.wrizoCreateJournalPage === 'function'", { label: 'the seams', timeout: 20000 });
    await ev(`window.wrizoCreateJournalPage(${J({ id, text: TEXT, createdAt: new Date().toISOString(), origin: 'loose', source: 'page' })}); localStorage.setItem('wrizo-mode-page-${id}', '${mode}'); window.wrizoFlushNow(); history.replaceState(null, '', '/#/page/${id}'); true`);
    await app.reload();
    await soft("!!document.querySelector('.forward-only-editor')", 20000);
    await soft("!document.querySelector('.wz-splash')");
    await sleep(3000);
    await ev("(() => { const ed = document.querySelector('.forward-only-editor'); ed.focus({ preventScroll: true }); const r = document.createRange(); r.selectNodeContents(ed); r.collapse(false); const g = getSelection(); g.removeAllRanges(); g.addRange(r); return true; })()");
  };

  await app.goto('/');
  for (const [w, h] of SIZES) {
    await open({ w, h });
    const rest = await painted('.machina-run');
    await app.typeKeys(' end'); await sleep(1200);
    const typed = await painted('.machina-run');
    const g = await ev(GEO('.machina-run'));
    const dv = await ev("(() => { const d = document.querySelector('.machina-run .wz-pagecount-div'); return d ? getComputedStyle(d).visibility : null; })()");
    ok(`V [${w}] nothing stray follows the count in Sprint: the divider before the hidden page count is hidden with it`, dv === 'hidden', J({ dv }));
    await shot(`sprint-${w}x${h}`);
    ok(`R [${w}] the Run is painted in Sprint, at rest and after typing`, g.write && g.zoom && !!g.readout && rest && typed && g.text.endsWith(' end'), J({ rest, typed, ...g }));
    ok(`E [${w}] the paper sheet stands and ends where the Draft page ends, 40 px above the stage's foot, above the Run`, !!g.sheet && !!g.stage && !!g.readout && Math.abs(g.sheet[3] - (g.stage[3] - 40)) <= 1 && g.sheet[3] <= g.readout[1], J({ sheet: g.sheet, stage: g.stage, run: g.readout }));
    await open({ w, h, mode: 'drafting' });
    const draft = await painted('.machina-run');
    const d = await ev(GEO('.machina-run'));
    // MOVED ON PURPOSE (Nick, Dec 16: the running sheet). As it stood, verbatim:
    //   ok(`D [${w}] in Draft the Run is painted, in the rect it has in Sprint`, draft && !d.write && J(d.readout) === J(g.readout), J({ draft, run: d.readout }));
    ok(`D [${w}] in Draft the Run is painted, inside the slim bar at the desk's foot`, draft && !d.write && !!d.readout && !!d.stage && h - d.stage[3] <= 16 && d.readout[1] >= d.stage[3] - 33 && d.readout[3] <= d.stage[3], J({ draft, run: d.readout, stage: d.stage }));
  }

  await open({ runOff: true });
  await app.typeKeys(' end'); await sleep(1200);
  const pl = await painted('[data-plain-tracker]');
  const plg = await ev(GEO('[data-plain-tracker]'));
  ok('PL with the Run off, the plain row is painted in Sprint', plg.write && pl && !!plg.readout, J({ pl, ...plg }));
  await open({ df: true });
  await app.typeKeys(' end'); await sleep(1200);
  const df = await painted('.wz-quiet-count');
  const dfg = await ev(GEO('.wz-quiet-count'));
  ok('DF under Distraction Free, the still word count is painted in Sprint', dfg.write && df && !!dfg.readout, J({ df, ...dfg }));
  await open({ progress: false });
  await sleep(600);
  const none = await ev(GEO('.machina-run, [data-plain-tracker], .wz-quiet-count'));
  ok('N with progress off there is no readout and the sheet runs to the stage\'s foot', none.write && !none.readout && !!none.sheet && Math.abs(none.sheet[3] - none.stage[3]) <= 1, J(none));

  await open();
  await ev("window.__mrs = setInterval(() => { const s = document.querySelector('.machina2-sheet'); if (s) s.style.setProperty('height', innerHeight + 'px', 'important'); }, 40); true"); await sleep(500);
  const mut = await painted('.machina-run');
  await ev('clearInterval(window.__mrs); true');
  ok('MUT the sheet pushed back over the Run turns R\'s reading red', mut === false, J({ painted: mut }));
}); } catch (e) { console.log('HARNESS ERROR', e && e.stack || e); ok('HARNESS ' + String(e && e.message || e).slice(0, 300), false); }

const bad = checks.filter((c) => !c.pass).length;
if (process.env.HARNESS_PARKED === '1') console.log('\nMACHINA-RUN-SPRINT PARKED: PASS (0 records) - a new file; it parks nothing of its own');
console.log(bad ? `\nMACHINA-RUN-SPRINT VERIFY: FAIL - ${bad}/${checks.length} failed` : `\nMACHINA-RUN-SPRINT VERIFY: PASS (${checks.length} checks)`);
process.exit(bad ? 1 : 0);

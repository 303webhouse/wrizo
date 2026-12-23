// SCRIPT, A SCREENPLAY'S PAGE NUMBER STANDS UNDER THE PAGE IN FLUX (Fable, Dec 23: live at 2560, "PG 1/3 +" stood on the last line). A script long enough to scroll.
//   FF1  at 2560 and 1366 the page's own scroll ends above the foot: at the top of the script and at its end, no line of hers is under "PG n/m +"
//   FF2  the foot is still there, whole and on screen
//   FF3  Machina's script keeps the whole height it had
//   FF0  every page opened
// Run: node scripts/harness/script-flux-foot-dec23.mjs (from apps/desktop, after pnpm build:web)
import fs from 'node:fs';
import path from 'node:path';

Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');

const J = (v) => JSON.stringify(v);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const checks = [];
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail: typeof detail === 'string' ? detail : J(detail) });
const FRAMES = process.env.WS_FRAMES || (process.env.RUNNER_TEMP ? path.join(process.env.RUNNER_TEMP, 'suite', 'frames') : '');
const ROWS = [['scene', 'INT. HARBOUR OFFICE - NIGHT'], ...Array.from({ length: 70 }, (_, i) => ['action', `Mara counts hull ${i + 1}.`])];
const docOf = (id) => ({ v: 1, scenes: [{ id: `${id}-0`, heading: { id: `${id}-0`, t: 'scene', text: ROWS[0][1] }, body: ROWS.slice(1).map(([t, text], i) => ({ id: `${id}-${i + 1}`, t, text })) }] });

await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  const until = (cond, label, timeout = 20000) => app.waitFor(cond, { label, timeout }).then(() => true, () => false);
  const shut = [];
  const frame = async (name) => { if (!FRAMES) return; const shot = await app.cdp('Page.captureScreenshot', { format: 'png' }); const data = shot.data ?? shot.result?.data; fs.mkdirSync(FRAMES, { recursive: true }); fs.writeFileSync(path.join(FRAMES, `${name}.png`), Buffer.from(data, 'base64')); };
  const fresh = async () => {
    await ev('window.__was = 1; null');
    await app.reload();
    return until("!window.__was && document.readyState === 'complete' && typeof window.wrizoCreateJournalPage === 'function' && !!localStorage.getItem('wz.owner')", 'a new document, signed in', 45000);
  };
  let n = 0;
  const open = async (theme, width, height) => {
    const id = `ff-${Date.now().toString(36)}-${++n}`;
    await app.emulateDpr(1, width, height);
    await ev("location.hash = '#/'; null"); await sleep(400);
    await ev(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','5'); localStorage.setItem('wrizo-theme-prefs', ${J(J({ voice: 'serif', page: 'dark', fade: 'on' }))}); localStorage.setItem('wrizo-theme', ${J(theme)}); null`);
    await fresh();
    await ev(`(() => { const W = window; W.wrizoCreateJournalPage({ id: ${J(id)}, text: ${J(ROWS.map((r) => r[1]).join('\n\n'))}, pageType: 'script', source: 'page' }); W.wrizoPatchEntry(${J(id)}, { script: ${J(docOf(id))} }); W.wrizoFlushNow(); return null; })()`);
    await ev(`history.replaceState(null, '', '/?reorg=1#/page/${id}'); null`);
    await fresh();
    if (!(await until("!!document.querySelector('.script-sheet .script-el') && !document.querySelector('.wz-splash')", 'the script page', 60000))) shut.push(`${theme} ${width}`);
    await sleep(1500);
  };
  // the foot's box, the scroll area's foot, and how many of her lines show any part of themselves under the foot
  const look = (where) => ev(`(async () => { const cap = document.querySelector('.desk-frame-scroll-cap'); cap.scrollTop = ${where === 'end' ? 'cap.scrollHeight' : '0'}; await new Promise((r) => setTimeout(r, 500));
    const foot = document.querySelector('[data-flux3-foot]'); const f = foot && foot.getBoundingClientRect(); const c = cap.getBoundingClientRect();
    const under = f ? [...document.querySelectorAll('.script-sheet .script-el')].filter((e) => { const r = e.getBoundingClientRect(); const top = Math.max(r.top, c.top), bottom = Math.min(r.bottom, c.bottom); return bottom > top && bottom > f.top + 1 && r.right > f.left && r.left < f.right; }).length : null;
    return { where: ${J(where)}, foot: f ? [Math.round(f.top), Math.round(f.bottom), Math.round(f.width)] : null, cap: Math.round(c.bottom), win: innerHeight, under }; })()`);

  const seen = [];
  for (const [width, height] of [[2560, 1250], [1366, 768]]) {
    await open('flux', width, height);
    for (const where of ['top', 'end']) seen.push({ width, ...(await look(where)) });
    await frame(`flux-script-foot-${width}`);
  }
  ok('FF1 at 2560 and 1366 the script\'s scroll ends above the foot, and no line of hers is under it', seen.length === 4 && seen.every((s) => s.foot && s.cap <= s.foot[0] && s.under === 0), seen);
  ok('FF2 the foot is still there, whole and on screen', seen.every((s) => s.foot && s.foot[2] > 0 && s.foot[1] <= s.win), seen);

  await open('machina', 2560, 1250);
  const machina = await ev("(() => { const cap = document.querySelector('.desk-frame-scroll-cap'); return { margin: getComputedStyle(cap).marginBottom, foot: !!document.querySelector('[data-flux3-foot]') }; })()");
  ok('FF3 Machina\'s script keeps the whole height it had', machina.margin === '0px' && !machina.foot, machina);
  ok('FF0 every page opened', shut.length === 0, shut);
}, { label: 'script-flux-foot' });

let fails = 0;
for (const c of checks) { if (!c.pass) fails += 1; console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}${c.pass ? '' : `  [${c.detail.slice(0, 1200)}]`}`); }
console.log(fails === 0 && checks.length === 4 ? `\nSCRIPT-FLUX-FOOT VERIFY: PASS (${checks.length} checks)` : `\nSCRIPT-FLUX-FOOT VERIFY: FAIL - ${fails + 4 - checks.length}/4 failed`);
process.exit(fails === 0 && checks.length === 4 ? 0 : 1);

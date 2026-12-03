// NO SECTION FOOT IN FREE WRITE (FIX; Nick, Dec 3, 9:01 am: Free Write is for the sentence, not for organizing; to move she X's out to Draft).
// Real pointer events only: nothing here is pressed by script. Real doors, ?reorg=1, 1366 x 768, Machina, Arbor and Flux (Wire In); the seeds go through the app's seams.
//
//   NF1  in Free Write, after she types, rests, moves the mouse and wheels to the end, there is no foot line: not on the page, and the pointer finds none anywhere on screen
//   NF2  CONTROL: a real press on the X leaves Free Write for Draft
//   NF3  in Draft the pointer finds the foot's "Next" again, and a real press on it opens Section 2
//   NF4  CONTROL: in Revise the pointer finds the foot too
//
// Run (repo root; the Actions harness, or a box turn):  node apps/desktop/scripts/harness/no-foot-free-write.mjs
import { withHarness } from '../runtime-verify.mjs';

const checks = [];
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail: typeof detail === 'string' ? detail : JSON.stringify(detail) });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const W = 1366, H = 768;
const LIFT = ['top', 'front', 'back', 'split', 'uplink'].map((p) => `plateau.${p}`).join(',');
const CFGS = [
  { name: 'Machina', theme: 'machina', q: 'reorg=1' },
  { name: 'Arbor', theme: 'plateau', q: `reorg=1&arbor2=1&reorglift=${LIFT}` },
  { name: 'Flux', theme: 'flux', q: 'reorg=1&flux3=1' },
];
const STAGE = "[...document.querySelectorAll('.reorg-top .desk-mode-tab[aria-selected=\"true\"]')].map((b) => b.getAttribute('data-mode-key')).join(',')";
// where an element is, whether it can be SEEN (shown, at half opacity or more all the way up) and whether the pointer would reach it at its middle. Nothing is pressed unless both are so.
const reach = (sel) => `(() => { const el = document.querySelector(${JSON.stringify(sel)}); if (!el) return { there: false }; const r = el.getBoundingClientRect();
  const x = Math.round(r.left + r.width / 2), y = Math.round(r.top + r.height / 2); const hit = document.elementFromPoint(x, y);
  let o = 1; for (let n = el; n; n = n.parentElement) o *= +getComputedStyle(n).opacity;
  const seen = r.width > 0 && r.height > 0 && getComputedStyle(el).visibility === 'visible' && o >= 0.5;
  return { there: true, x, y, seen, opacity: Math.round(o * 100) / 100, reachable: seen && !!hit && (el === hit || el.contains(hit)), under: hit ? String(hit.className || hit.tagName).slice(0, 50) : null }; })()`;
// every place on screen the pointer could be: does any of them belong to a foot line?
const SWEEP = `(() => { let found = 0; for (let y = 4; y < innerHeight; y += 8) for (let x = 8; x < innerWidth; x += 24) { const h = document.elementFromPoint(x, y); if (h && h.closest('[data-part-foot]')) found += 1; }
  return { inDom: document.querySelectorAll('[data-part-foot], [data-part-go]').length, found }; })()`;

try { await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  const move = async () => { for (const [x, y] of [[420, 300], [480, 350], [540, 400]]) { await app.mouseMove(x, y); await sleep(80); } await sleep(1600); };
  const press = async (x, y) => { await app.mouseMove(x, y); await sleep(300); await app.mouseDown(x, y); await app.mouseUp(x, y); };
  const wheelEnd = async () => { for (let i = 0; i < 6; i += 1) { await app.cdp('Input.dispatchMouseEvent', { type: 'mouseWheel', x: W / 2, y: H / 2, deltaX: 0, deltaY: 700 }); await sleep(200); } await sleep(700); };
  // the pointer's own look for something: rest, move, wheel to the end, move again
  const seek = async (sel) => { await move(); let at = await ev(reach(sel)); if (!at.reachable) { await wheelEnd(); await move(); at = await ev(reach(sel)); } return at; };
  await app.emulateDpr(1, W, H);
  let n = 0;
  for (const cfg of CFGS) {
    await app.goto('/');
    await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','4'); null");
    await ev(`localStorage.setItem('wrizo-theme', '${cfg.theme}'); history.replaceState(null, '', '/?${cfg.q}'); null`);
    await app.reload();
    await app.waitFor("!document.querySelector('.wz-splash')", { timeout: 20000, label: 'splash gone' }).catch(() => {});
    await app.waitFor("typeof window.wrizoCreateProject === 'function' && typeof window.wrizoCreateJournalPage === 'function'", { label: 'the seams', timeout: 20000 });
    n += 1;
    const a = `nf-${n}-a`, b = `nf-${n}-b`;
    await ev(`(() => { const W = window; const set = W.wrizoCreateProject('Doc ${n}');
      W.wrizoCreateJournalPage({ id: '${a}', text: 'First Part, the opening words.', createdAt: new Date().toISOString(), origin: 'project', source: 'page', projectId: set.id, orderIndex: 0 });
      W.wrizoCreateJournalPage({ id: '${b}', text: 'Second Part, other words here.', createdAt: new Date(Date.now() + 1).toISOString(), origin: 'project', source: 'page', projectId: set.id, orderIndex: 1 });
      localStorage.setItem('wrizo-mode-page-${a}', 'journal'); W.wrizoFlushNow(); return true; })()`);
    await ev(`location.hash = '#/page/${a}'`);
    await app.waitFor("!!document.querySelector('.forward-only-editor') && !!document.querySelector('.reorg-top')", { label: 'the page', timeout: 20000 });
    await sleep(1800);
    const NEXT = `[data-part-go="${b}"]`;
    const opened = await ev(STAGE);
    const ed = await ev("(() => { const r = document.querySelector('.forward-only-editor').getBoundingClientRect(); return { x: Math.round(r.left + r.width / 2), y: Math.round(Math.min(r.top + 40, innerHeight - 60)) }; })()");
    await press(ed.x, ed.y); await sleep(300);
    for (const ch of 'more') { await app.typeKeys(ch); await sleep(90); }
    await sleep(4000);
    await move();
    const rested = await ev(SWEEP);
    await wheelEnd(); await move();
    const ended = await ev(SWEEP);
    console.log(`READ ${cfg.name} Free Write: the top rail's Section count ${JSON.stringify(await ev(reach('[data-top-part-count]')))}`);
    ok(`NF1 [${cfg.name}] in Free Write there is no foot line, after she rests, moves the mouse and wheels to the end`, opened === 'freewrite' && rested.inDom === 0 && rested.found === 0 && ended.inDom === 0 && ended.found === 0, { opened, rested, ended });

    await move();
    const x = await ev(reach('[data-flux3-leave]'));
    if (x.reachable) await press(x.x, x.y);
    await sleep(2200);
    const left = await ev(STAGE);
    ok(`NF2 [${cfg.name}] CONTROL: a real press on the X leaves Free Write for Draft`, x.reachable === true && left === 'draft', { x, left });

    const foot = await seek(NEXT);
    if (foot.reachable) await press(foot.x, foot.y);
    await sleep(2500);
    const moved = { arrived: await ev(`location.hash.indexOf('${b}') >= 0`), stage: await ev(STAGE) };
    ok(`NF3 [${cfg.name}] in Draft the pointer finds the foot's Next, and a real press opens Section 2`, left === 'draft' && foot.reachable === true && moved.arrived === true, { left, foot, moved });

    await move();
    const tab = await ev(reach('.reorg-top .desk-mode-tab[data-mode-key="revise"]'));
    if (tab.reachable) await press(tab.x, tab.y);
    await sleep(2000);
    const revise = await ev(STAGE);
    const back = await seek(`[data-part-go="${a}"]`);
    ok(`NF4 [${cfg.name}] CONTROL: in Revise the pointer finds the foot too`, revise === 'revise' && back.reachable === true, { tab, revise, back });
  }
}); } catch (e) { console.log('HARNESS ERROR', e && e.stack || e); ok('HARNESS ' + String(e && e.message || e).slice(0, 300), false); }

let bad = 0;
for (const c of checks) { console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}${c.pass ? '' : `  -- ${c.detail.slice(0, 500)}`}`); if (!c.pass) bad += 1; }
console.log(bad ? `\nNO-FOOT-FREE-WRITE VERIFY: FAIL - ${bad}/${checks.length} failed` : `\nNO-FOOT-FREE-WRITE VERIFY: PASS (${checks.length} checks)`);
process.exit(bad || !checks.length ? 1 : 0);

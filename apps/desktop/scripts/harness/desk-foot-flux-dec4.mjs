// FLUX'S DESK REACHES THE FOOT OF THE WINDOW (Fable, Dec 4, 5:14 am: "Flux's 11 px black strip at the foot: yes, mend it the same way"). Machina's was mended in 7a664c68d.
//   F1  Flux: the desk's host ends at the window's foot, one colour is drawn 3 px and 30 px up, and the window does not scroll (a prose Page, a screenplay, a Board; 1366, 1920, 2560)
// The page's own colour is read back first: a run that does not wear live Flux fails.
// Run (repo root; the Actions harness): node apps/desktop/scripts/harness/desk-foot-flux-dec4.mjs
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_FLOURISH: '1', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const checks = [];
const ok = (name, pass, detail = '') => { checks.push({ name, pass: !!pass }); console.log(`${pass ? 'PASS' : 'FAIL'} ${name}${pass || !detail ? '' : '  ' + String(detail).slice(0, 900)}`); };
const J = (v) => JSON.stringify(v);
const SIZES = [[1366, 768], [1920, 1080], [2560, 1440]];
// the first painted ground under a point 3 px up, and under one 30 px up; and where the desk's host ends
const FOOT = `(() => { const paint = (y) => { for (const e of document.elementsFromPoint(innerWidth * 0.97, y)) { if (e.closest('.wz-mode-notice')) continue; const c = getComputedStyle(e).backgroundColor; if (c !== 'rgba(0, 0, 0, 0)' && c !== 'transparent') return [c, e.tagName + '.' + String(e.getAttribute('class') || '').split(' ')[0]]; } return null; };
  const host = document.querySelector('.desk-frame-host'); return { low: paint(innerHeight - 3), up: paint(innerHeight - 30), h: innerHeight, scrollH: document.scrollingElement.scrollHeight, hostEnds: host ? Math.round(host.getBoundingClientRect().bottom) : null }; })()`;

try { await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  const shots = process.env.RUNNER_TEMP ? path.join(process.env.RUNNER_TEMP, 'suite', 'foot-frames') : path.join(os.tmpdir(), 'foot-frames');
  fs.mkdirSync(shots, { recursive: true });
  const shot = async (name) => { try { const r = await app.cdp('Page.captureScreenshot', { format: 'png' }); fs.writeFileSync(`${shots}/${name}.png`, Buffer.from(r.data, 'base64')); } catch (e) { console.log('  no picture', name, String(e).slice(0, 120)); } };
  await app.emulateDpr(1, 1366, 768);
  await app.goto('/');
  await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-theme','flux'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','5'); true");
  await app.reload();
  await app.waitFor("typeof window.wrizoCreateJournalPage === 'function' && typeof window.wrizoCreateProject === 'function'", { label: 'the seams', timeout: 20000 });
  await ev(`(() => { const W = window; const mill = W.wrizoCreateProject('The Mill');
    W.wrizoCreateJournalPage({ id: 'fs-prose', text: 'Chapter One\\nThe rain had not stopped for three days.', createdAt: '2026-04-01T00:00:00.000Z', source: 'page', origin: 'project', projectId: mill.id, orderIndex: 0 });
    W.wrizoCreateJournalPage({ id: 'fs-script', text: '', createdAt: '2026-04-02T00:00:00.000Z', source: 'page', origin: 'project', projectId: mill.id, orderIndex: 1, pageType: 'script', script: { v: 1, scenes: [{ id: 's1', heading: { id: 's1', t: 'scene', text: 'INT. MILL - NIGHT' }, body: [
      { id: 'b1', t: 'action', text: 'The wheel turns. Water runs over the second step.' }] }] } });
    W.wrizoCreateJournalPage({ id: 'fs-board', text: '', createdAt: '2026-04-03T00:00:00.000Z', source: 'page', origin: 'loose', pageType: 'board', boxes: [{ id: 'c1', type: 'text', x: .1, y: .1, w: .2, h: .12, text: 'The flood' }] });
    W.wrizoFlushNow(); return true; })()`);

  for (const [w, h] of SIZES) for (const [kind, id] of [['prose', 'fs-prose'], ['screenplay', 'fs-script'], ['board', 'fs-board']]) {
    const tag = `Flux ${w} ${kind}`;
    await app.emulateDpr(1, w, h);
    await ev(`localStorage.setItem('wrizo-theme', 'flux'); localStorage.setItem('wrizo-mode-page-${id}', 'drafting'); history.replaceState(null, '', '/?reorg=1#/page/${id}'); true`);
    await app.reload();
    await app.waitFor("!!document.querySelector('.desk-frame-stage') && !document.querySelector('.wz-splash')", { label: tag, timeout: 25000 }).catch(() => {});
    await ev('document.fonts && document.fonts.ready.then(() => true)');
    await sleep(1800);
    const worn = await ev("({ theme: document.documentElement.getAttribute('data-theme'), flux3: document.documentElement.hasAttribute('data-flux3') })");
    if (worn.theme !== 'flux' || !worn.flux3) { ok(`${tag}: the page wears live Flux`, false, J(worn)); continue; }
    const f = await ev(FOOT);
    await shot(`${w}-${kind}`);
    console.log(`  FOOT [${tag}] ${J(f)}`);
    ok(`F1 [${tag}]: the desk reaches the foot of the window in one colour, and the window does not scroll`, !!f.low && !!f.up && f.low[0] === f.up[0] && f.hostEnds >= f.h - 1 && f.scrollH <= f.h, J(f));
  }
}); } catch (e) { console.log('HARNESS ERROR', (e && e.stack) || e); ok('HARNESS ' + String((e && e.message) || e).slice(0, 300), false); }

const bad = checks.filter((c) => !c.pass).length;
if (process.env.HARNESS_PARKED === '1') console.log('\nDESK-FOOT-FLUX-DEC4 PARKED: PASS (0 records) - a new file; it parks nothing of its own');
console.log(bad ? `\nDESK-FOOT-FLUX-DEC4 VERIFY: FAIL - ${bad}/${checks.length} failed` : `\nDESK-FOOT-FLUX-DEC4 VERIFY: PASS (${checks.length} checks)`);
process.exit(bad || !checks.length ? 1 : 0);

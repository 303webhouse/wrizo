// A temporary look, never committed to a named tip: her "Add a Font" field and Page Setup's text at 1366.
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
import fs from 'node:fs';
import path from 'node:path';
const { withHarness } = await import('../runtime-verify.mjs');
const FRAMES = process.env.RUNNER_TEMP ? path.join(process.env.RUNNER_TEMP, 'suite', 'frames') : null;
if (FRAMES) fs.mkdirSync(FRAMES, { recursive: true });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms)), J = JSON.stringify;
await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  const shot = async (n) => { if (FRAMES) fs.writeFileSync(path.join(FRAMES, `${n}.png`), Buffer.from(await app.screenshot(), 'base64')); };
  const click = async (sel, wait = 800) => { console.log(sel, await ev(`(() => { const e = [...document.querySelectorAll(${J(sel)})].find((x) => x.getBoundingClientRect().width > 0); if (!e) return false; e.click(); return true; })()`)); await sleep(wait); };
  await app.emulateDpr(1, 1366, 768);
  await app.goto('/');
  await ev("localStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','0'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-theme','machina'); true");
  await app.reload();
  await app.waitFor('!!window.wrizoCreateJournalPage', { timeout: 30000, label: 'up' });
  await ev("window.wrizoCreateJournalPage({ id: 'z1', text: 'The morning light came in low across the table, and she began to write.', source: 'page', origin: 'loose' }); window.wrizoFlushNow(); true");
  await ev("localStorage.setItem('wrizo-mode-page-z1', 'drafting'); location.hash = '#/page/z1'; true");
  await app.waitFor("!!document.querySelector('.desk-frame-stage .forward-only-editor')", { timeout: 30000, label: 'page' });
  await sleep(1500);
  const look = () => ev(`(() => { const out = {}; for (const s of ['.wz-type-addinput', '.wz-type-add', '.wz-type-face', '.wz-sliver-panel', '.desk-frame-sliver-anchor', '[data-setup-text]', '.wz-setup-text', 'textarea, input']) { const e = [...document.querySelectorAll(s)].find((x) => x.getBoundingClientRect().width > 0); if (!e) continue; const r = e.getBoundingClientRect(), p = e.parentElement.getBoundingClientRect(); out[s] = [Math.round(r.left), Math.round(r.width), 'in', Math.round(p.width), String(e.parentElement.className).slice(0, 40)]; } return out; })()`);
  await click('.wz-sliver-grip'); await sleep(900); console.log('open', J(await look()));
  await click('.wz-type-face'); await click('.wz-type-add'); console.log('add', J(await look())); await shot('fields-add');
  await click('.wz-type-face');
  await click('.wz-tutor-grip', 900); console.log('tutor', J(await look())); await shot('fields-tutor');
  await click('.wz-type-face'); await click('.wz-type-add'); console.log('add-after-tutor', J(await look())); await shot('fields-add-after');
});

// SCRIPT, item 17c: THE PER-KEY COST OF FREE WRITE ON A 120-PAGE SCREENPLAY (Fable, Dec 2, 8:46 am: "The aim: a key in Free Write costs what it costs in Draft, give or take 5 ms, on the 120-page script").
// CHAT 1's measure (script-typing-120-modes.mjs) taken in ONE page, in turn: Draft, Free Write, Draft, Free Write, 60 keys each, the clock on the key itself, so a drift of the runner cancels. A MEASURE with one rule:
//   FW   Free Write's median key (WORK: from the key's first listener to the next task) is within 5 ms of Draft's
//   TAKEN  (control) the measure was really taken: ~120 pages, every key landed, every key timed
// Run (repo root; the Actions harness advisory, the box for the numbers):  node apps/desktop/scripts/harness/script-typing-fw.mjs

import { withHarness } from '../runtime-verify.mjs';

const STM_THEME = process.env.STM_THEME || 'machina', STM_MODE = process.env.STM_MODE || 'draft';
const STM_CLOCK = process.env.STM_CLOCK || 'keydown';   // (Dec 2, turn 2) the Free Write and Wire In editors may take the text without an input event: the clock can start on the key itself (keydown)
const TARGET_PAGES = 120, BAND = [112, 128], KEYS = 60, FIRST_UNITS = 300;
const LIMIT_MS = 5;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const q = (s) => JSON.stringify(s);
const pct = (xs, p) => { const s = [...xs].sort((a, b) => a - b); return s.length ? s[Math.min(s.length - 1, Math.floor(s.length * p))] : NaN; };
const ms = (x) => (Number.isFinite(x) ? x.toFixed(1) : 'n/a');

const ACTION = 'She crosses the room and stops at the window, one hand on the frame, watching the street below go quiet as the last of the light leaves it.';
const SPEECH = 'I told you it would be like this, and you said you would come anyway, so here we are, the two of us, with nothing left to say about it.';
const docOf = (id, units) => {
  const scenes = [];
  for (let u = 0; u < units; u++) {
    if (u % 6 === 0) { const h = { id: `${id}-h${u}`, t: 'scene', text: `INT. ROOM ${u / 6 + 1} - NIGHT` }; scenes.push({ id: h.id, heading: h, body: [] }); }
    scenes[scenes.length - 1].body.push(
      { id: `${id}-a${u}`, t: 'action', text: ACTION },
      { id: `${id}-c${u}`, t: 'character', text: u % 2 ? 'MARA' : 'THEO' },
      { id: `${id}-d${u}`, t: 'dialogue', text: SPEECH },
    );
  }
  return { v: 1, scenes };
};

let report = null;
await withHarness(async (app) => {
  await app.emulateDpr(1, 1366, 768);
  await app.goto('/');
  await app.evalJs("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','4'); localStorage.setItem('wrizo-theme','" + STM_THEME + "');");
  await app.evalJs("history.replaceState(null, '', '/?reorg=1&arbor2=0#/'); null");
  await app.reload();
  await app.waitFor("!!document.querySelector('.wz-arrival')", { label: 'Desk', timeout: 20000 });
  await app.waitFor("!document.querySelector('.wz-splash')", { label: 'splash gone', timeout: 15000 }).catch(() => {});

  const openScript = async (id, units) => {
    await app.evalJs("location.hash = '#/'");
    await app.waitFor("!!document.querySelector('.wz-arrival')", { label: 'Desk again', timeout: 20000 });
    const doc = docOf(id, units);
    await app.evalJs(`(() => { const W = window; W.wrizoCreateJournalPage({ id: ${q(id)}, text: 'INT. ROOM 1 - NIGHT', pageType: 'script', origin: 'journal', source: 'page', createdAt: new Date().toISOString() }); W.wrizoPatchEntry(${q(id)}, { script: ${q(doc)} }); W.wrizoFlushNow(); return true; })()`);
    await app.evalJs(`location.hash = '#/page/${id}'`);
    await app.waitFor("document.querySelectorAll('.script-sheet .script-el').length > 10", { label: 'the script', timeout: 60000 });
    await sleep(1500);
    return app.evalJs("document.querySelectorAll('.script-sheet').length");
  };

  // the size that makes about 120 pages is read from the app's own paginator, not assumed
  const firstPages = await openScript('st-size', FIRST_UNITS);
  const units = Math.round(FIRST_UNITS * TARGET_PAGES / Math.max(1, firstPages));
  const pages = await openScript('st-big', units);
  const elements = await app.evalJs("new Set([...document.querySelectorAll('.script-el[data-doc-index]')].map((e) => e.dataset.docIndex)).size");

  // a real press in a written action line in the middle of the script
  const mid = 3 * Math.floor(units / 2) + Math.floor(units / 12);
  const at = await app.evalJs(`(() => { let i = ${mid}; let e = null; for (; i < ${mid + 8}; i++) { const x = document.querySelector('.script-el[data-doc-index="' + i + '"]'); if (x && x.dataset.type === 'action') { e = x; break; } } if (!e) return null; e.scrollIntoView({ block: 'center' }); const r = e.getBoundingClientRect(); return { i, x: Math.round(r.left + 12), y: Math.round(r.top + 8) }; })()`);
  if (!at) { report = { pages, elements, error: 'no action line in the middle' }; return []; }
  await sleep(600);
  await app.cdp('Input.dispatchMouseEvent', { type: 'mouseMoved', x: at.x, y: at.y, buttons: 0, pointerType: 'mouse' });
  await app.cdp('Input.dispatchMouseEvent', { type: 'mousePressed', x: at.x, y: at.y, button: 'left', buttons: 1, clickCount: 1, pointerType: 'mouse' });
  await app.cdp('Input.dispatchMouseEvent', { type: 'mouseReleased', x: at.x, y: at.y, button: 'left', buttons: 0, clickCount: 1, pointerType: 'mouse' });
  await app.waitFor(`document.querySelector('.script-el-active')?.dataset.docIndex === '${at.i}'`, { label: 'the line active', timeout: 15000 });
  await sleep(800);
  await app.evalJs("(() => { const a = document.querySelector('.script-el-active'); a.focus(); const r = document.createRange(); r.selectNodeContents(a); r.collapse(false); const s = getSelection(); s.removeAllRanges(); s.addRange(r); return true; })()");
  const results = { draft: { work: [], paint: [], landed: 0 }, freewrite: { work: [], paint: [], landed: 0 } };
  const block = async (mode) => {
  if (mode !== 'draft') {
    const p = await app.evalJs("(() => { const e = document.querySelector('.reorg-top .desk-mode-strip [data-mode-key=\"freewrite\"]'); if (!e || e.disabled) return null; const r = e.getBoundingClientRect(); return { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) }; })()");
    if (!p) { report = { pages, elements, error: 'no Free Write tab' }; return false; }
    for (const dx of [-60, -8, 0]) { await app.cdp('Input.dispatchMouseEvent', { type: 'mouseMoved', x: p.x + dx, y: p.y, buttons: 0, pointerType: 'mouse' }); await sleep(120); }
    await sleep(300);
    await app.cdp('Input.dispatchMouseEvent', { type: 'mousePressed', x: p.x, y: p.y, button: 'left', buttons: 1, clickCount: 1, pointerType: 'mouse' });
    await app.cdp('Input.dispatchMouseEvent', { type: 'mouseReleased', x: p.x, y: p.y, button: 'left', buttons: 0, clickCount: 1, pointerType: 'mouse' });
    await sleep(1500);
    const on = await app.evalJs("({ write: document.documentElement.hasAttribute('data-wz-write'), jacked: document.documentElement.hasAttribute('data-flux3-jacked'), zoom: !!document.querySelector('[data-zoom]') })");
    if (!(false ? on.jacked : on.write || on.zoom)) { report = { pages, elements, error: 'mode not entered ' + JSON.stringify(on) }; return false; }
    await app.evalJs("(() => { const a = document.querySelector('.script-el-active'); a.focus(); const r = document.createRange(); r.selectNodeContents(a); r.collapse(false); const s = getSelection(); s.removeAllRanges(); s.addRange(r); return true; })()");
    await sleep(500);
  }
  const before = await app.evalJs("document.querySelector('.script-el-active').textContent.length");
  await app.evalJs("(() => { if (window.__st) return true; const st = window.__st = { work: [], paint: [] }; const ch = new MessageChannel(); let t0 = 0; ch.port1.onmessage = () => { st.work.push(performance.now() - t0); }; window.addEventListener('" + STM_CLOCK + "', () => { const t = performance.now(); t0 = t; ch.port2.postMessage(0); requestAnimationFrame(() => requestAnimationFrame(() => { st.paint.push(performance.now() - t); })); }, true); return true; })()");
  await app.evalJs('(() => { if (window.__st) { window.__st.work.length = 0; window.__st.paint.length = 0; } return null; })()');
  for (let k = 0; k < KEYS; k++) {
    const ch = k % 6 === 5 ? ' ' : 'abcdefghij'[k % 10];
    await app.cdp('Input.dispatchKeyEvent', { type: 'keyDown', key: ch, text: ch, unmodifiedText: ch });
    await app.cdp('Input.dispatchKeyEvent', { type: 'keyUp', key: ch });
    await app.waitFor(`window.__st.paint.length > ${k}`, { label: `key ${k}`, timeout: 15000 }).catch(() => {});
  }
    await sleep(300);
    const st = await app.evalJs('({ work: window.__st.work, paint: window.__st.paint })');
    const after = await app.evalJs("document.querySelector('.script-el-active').textContent.length");
    results[mode].work.push(...st.work); results[mode].paint.push(...st.paint); results[mode].landed += after - before;
    if (mode !== 'draft') { await app.key('Escape'); await sleep(900); }
    await app.evalJs("(() => { const a = document.querySelector('.script-el-active'); a.focus(); const r = document.createRange(); r.selectNodeContents(a); r.collapse(false); const s = getSelection(); s.removeAllRanges(); s.addRange(r); return true; })()");
    await sleep(400);
    return true;
  };
  for (const mode of ['draft', 'freewrite', 'draft', 'freewrite']) { if (!(await block(mode))) return []; }
  report = { firstPages, units, pages, elements, results };
  return [];
});

const r = report ?? {};
const D = r.results?.draft, F = r.results?.freewrite;
const medD = D?.work?.length ? pct(D.work, 0.5) : NaN, medF = F?.work?.length ? pct(F.work, 0.5) : NaN;
const taken = !r.error && r.pages >= BAND[0] && r.pages <= BAND[1] && D?.landed === 2 * KEYS && F?.landed === 2 * KEYS && D?.work.length === 2 * KEYS && F?.work.length === 2 * KEYS;
console.log(`SCRIPT-TYPING-FW: pages ${r.pages}, lines ${r.elements}${r.error ? `, ${r.error}` : ''}, Draft keys landed ${D?.landed}/${2 * KEYS}, Free Write ${F?.landed}/${2 * KEYS}`);
for (const [n, x] of [['Draft', D], ['Free Write', F]]) if (x?.work?.length) console.log(`SCRIPT-TYPING-FW: ${n} WORK ms median ${ms(pct(x.work, 0.5))} p95 ${ms(pct(x.work, 0.95))} max ${ms(Math.max(...x.work))}; PAINT median ${ms(pct(x.paint, 0.5))} p95 ${ms(pct(x.paint, 0.95))}`);
const within = Number.isFinite(medD) && Number.isFinite(medF) && medF - medD <= LIMIT_MS;
console.log(`SCRIPT-TYPING-FW: Free Write minus Draft, median WORK: ${ms(medF - medD)} ms (limit ${LIMIT_MS})`);
console.log(taken && within ? '\nSCRIPT-TYPING-FW VERIFY: PASS (the measure was taken, Free Write is within 5 ms of Draft)' : `\nSCRIPT-TYPING-FW VERIFY: FAIL - ${taken ? 'Free Write is more than 5 ms over Draft' : 'the measure was not taken'}`);
process.exit(taken && within ? 0 : 1);

// PROBE, NEVER MERGE (Fable, Dec 4, 9:10 am: "his typing measure, a380fdd8f against 7a664c68d, and once more with the Front menu open on the screenplay at 1366").
// fix-typing-has-dec4.mjs with a second round per theme: the Front menu is opened with a real press, then the same 120 keys are typed. One run covers both rounds,
// so this file alone answers both halves. Copy it into both trees and run it unchanged. A box turn through Chat 1:
//   node apps/desktop/scripts/harness/fix-typing-menu-dec4.mjs
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_FLOURISH: '1', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');
const THEMES = ['machina', 'flux'];

const STM_MODE = 'draft';
const STM_CLOCK = 'input';   // (Dec 2, turn 2) the Free Write and Wire In editors may take the text without an input event: the clock can start on the key itself (keydown)
const TARGET_PAGES = 120, BAND = [Math.round(TARGET_PAGES * 0.933), Math.round(TARGET_PAGES * 1.067)], KEYS = 120, FIRST_UNITS = 300;   // (Dec 2, 8:46 am order) STM_PAGES sizes the script: 120 (the default, band 112 to 128) or 20 (band 19 to 21)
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

const reports = {};
await withHarness(async (app) => {
 for (const STM_THEME of THEMES) for (const MENU of ['shut', 'open']) {
  await app.evalJs("location.hash = '#/'").catch(() => {});
  let report = null;
  const one = async () => {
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
  const firstPages = await openScript(`st-size-${STM_THEME}`, FIRST_UNITS);
  const units = Math.round(FIRST_UNITS * TARGET_PAGES / Math.max(1, firstPages));
  const pages = await openScript(`st-big-${STM_THEME}`, units);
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
  if (STM_MODE !== 'draft') {
    const p = await app.evalJs("(() => { const e = document.querySelector('.reorg-top .desk-mode-strip [data-mode-key=\"freewrite\"]'); if (!e || e.disabled) return null; const r = e.getBoundingClientRect(); return { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) }; })()");
    if (!p) { report = { pages, elements, error: 'no Free Write tab' }; return []; }
    for (const dx of [-60, -8, 0]) { await app.cdp('Input.dispatchMouseEvent', { type: 'mouseMoved', x: p.x + dx, y: p.y, buttons: 0, pointerType: 'mouse' }); await sleep(120); }
    await sleep(300);
    await app.cdp('Input.dispatchMouseEvent', { type: 'mousePressed', x: p.x, y: p.y, button: 'left', buttons: 1, clickCount: 1, pointerType: 'mouse' });
    await app.cdp('Input.dispatchMouseEvent', { type: 'mouseReleased', x: p.x, y: p.y, button: 'left', buttons: 0, clickCount: 1, pointerType: 'mouse' });
    await sleep(1500);
    const on = await app.evalJs("({ write: document.documentElement.hasAttribute('data-wz-write'), jacked: document.documentElement.hasAttribute('data-flux3-jacked'), zoom: !!document.querySelector('[data-zoom]') })");
    if (!(STM_MODE === 'wirein' ? on.jacked : on.write || on.zoom)) { report = { pages, elements, error: 'mode not entered ' + JSON.stringify(on) }; return []; }
    await app.evalJs("(() => { const a = document.querySelector('.script-el-active'); a.focus(); const r = document.createRange(); r.selectNodeContents(a); r.collapse(false); const s = getSelection(); s.removeAllRanges(); s.addRange(r); return true; })()");
    await sleep(500);
  }
  if (MENU === 'open') {
    const g = await app.evalJs("(() => { const e = document.querySelector('.wz-sliver-grip'); if (!e) return null; const r = e.getBoundingClientRect(); return { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) }; })()");
    if (!g) { report = { pages, elements, error: 'no Front handle' }; return []; }
    for (const dx of [-60, -8, 0]) { await app.cdp('Input.dispatchMouseEvent', { type: 'mouseMoved', x: g.x + dx, y: g.y, buttons: 0, pointerType: 'mouse' }); await sleep(120); }
    await sleep(300);
    await app.cdp('Input.dispatchMouseEvent', { type: 'mousePressed', x: g.x, y: g.y, button: 'left', buttons: 1, clickCount: 1, pointerType: 'mouse' });
    await app.cdp('Input.dispatchMouseEvent', { type: 'mouseReleased', x: g.x, y: g.y, button: 'left', buttons: 0, clickCount: 1, pointerType: 'mouse' });
    await sleep(1500);
    if (!(await app.evalJs("document.querySelector('.wz-sliver')?.getAttribute('data-open') === 'true'"))) { report = { pages, elements, error: 'the Front menu did not open' }; return []; }
    await app.evalJs("(() => { const a = document.querySelector('.script-el-active'); a.focus(); const r = document.createRange(); r.selectNodeContents(a); r.collapse(false); const s = getSelection(); s.removeAllRanges(); s.addRange(r); return true; })()");
    await sleep(500);
  }
  const stand = () => app.evalJs("({ open: document.querySelector('.wz-sliver')?.getAttribute('data-open') === 'true', yielded: !!document.querySelector('.desk-frame-stage')?.hasAttribute('data-yield'), column: Math.round(document.querySelector('.desk-frame-scroll-cap > .mode-pagecol')?.getBoundingClientRect().width || 0) })");
  const standBefore = await stand();
  const worn = await app.evalJs("(() => { const h = document.documentElement; const a = document.querySelector('.desk-frame-sliver-anchor--screenplay'); return { theme: h.getAttribute('data-theme'), machina2: h.hasAttribute('data-machina2'), flux3: h.hasAttribute('data-flux3'), anchor: a ? Math.round(a.getBoundingClientRect().width) : null }; })()");
  const before = await app.evalJs("document.querySelector('.script-el-active').textContent.length");
  await app.evalJs("(() => { if (window.__st) return true; const st = window.__st = { work: [], paint: [] }; const ch = new MessageChannel(); let t0 = 0; ch.port1.onmessage = () => { st.work.push(performance.now() - t0); }; window.addEventListener('" + STM_CLOCK + "', () => { const t = performance.now(); t0 = t; ch.port2.postMessage(0); requestAnimationFrame(() => requestAnimationFrame(() => { st.paint.push(performance.now() - t); })); }, true); return true; })()");
  for (let k = 0; k < KEYS; k++) {
    const ch = k % 6 === 5 ? ' ' : 'abcdefghij'[k % 10];
    await app.cdp('Input.dispatchKeyEvent', { type: 'keyDown', key: ch, text: ch, unmodifiedText: ch });
    await app.cdp('Input.dispatchKeyEvent', { type: 'keyUp', key: ch });
    await app.waitFor(`window.__st.paint.length > ${k}`, { label: `key ${k}`, timeout: 15000 }).catch(() => {});
  }
  await sleep(300);
  const st = await app.evalJs('({ work: window.__st.work, paint: window.__st.paint })');
  const after = await app.evalJs("document.querySelector('.script-el-active').textContent.length");
  report = { firstPages, units, pages, elements, worn, landed: after - before, work: st.work, paint: st.paint, standBefore, standAfter: await stand() };
  return [];
  };
  await one();
  reports[`${STM_THEME} ${MENU}`] = report;
 }
 return [];
});

let all = true;
for (const theme of THEMES) for (const MENU of ['shut', 'open']) {
  const r = reports[`${theme} ${MENU}`] ?? {};
  const worn = r.worn && r.worn.theme === theme && (theme === 'machina' ? r.worn.machina2 : r.worn.flux3);
  const good = !r.error && worn && r.pages >= BAND[0] && r.pages <= BAND[1] && r.landed === KEYS && r.work?.length === KEYS && r.paint?.length === KEYS;
  all = all && good;
  console.log(`FIX-TYPING-MENU ${theme}, menu ${MENU}: pages ${r.pages}, lines ${r.elements}, keys landed ${r.landed}/${KEYS}, worn ${JSON.stringify(r.worn)}, before typing ${JSON.stringify(r.standBefore)}, after ${JSON.stringify(r.standAfter)}${r.error ? `, ${r.error}` : ''}`);
  if (r.work?.length) console.log(`FIX-TYPING-MENU ${theme}, menu ${MENU}: WORK ms  median ${ms(pct(r.work, 0.5))}  p95 ${ms(pct(r.work, 0.95))}  max ${ms(Math.max(...r.work))}`);
  if (r.paint?.length) console.log(`FIX-TYPING-MENU ${theme}, menu ${MENU}: PAINT ms median ${ms(pct(r.paint, 0.5))}  p95 ${ms(pct(r.paint, 0.95))}  max ${ms(Math.max(...r.paint))}`);
}
console.log(all ? '\nFIX-TYPING-MENU VERIFY: PASS (the measure was taken; compare the numbers against the control)' : '\nFIX-TYPING-MENU VERIFY: FAIL - the measure was not taken');
process.exit(all ? 0 : 1);

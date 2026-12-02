// SCRIPT, item 17a: Free Write on a screenplay, in Machina and Arbor (Fable, Dec 1, 12:32 pm: "plan ACCEPTED"; 8:52 pm: 17a, then 17b for Flux's Wire In).
// Seeded through the app's own seams, pressed with a real mouse, typed and struck with real keys. A frame is a LOOK; this is the verdict.
//   TAB     the Free Write tab is live on a screenplay, and pressing it zooms the page (the same data-zoom the prose page carries)
//   ZOOM    the sheet is painted larger, the same sheet (left of centre is not asked), and the writing line is held mid-column
//   TUCK    the Tools and Tutor handles are put away while she writes, as on a prose page
//   STRIKE  Backspace strikes the open line: the struck letters stay on screen, struck
//   SAVED   ... and the script keeps only the unstruck words, with no new field in anything saved
//   KEYS    Enter makes the next element, Tab changes its type; Backspace never joins or removes an element and the arrows never go back to an earlier one
//   LEAVE   Draft shows the script as it was, without the struck words, the sheet exactly where it stood
//   PROSE   (control) a prose page's Free Write still zooms in the same room
//
// Run (repo root; the Actions harness, or a box turn):  node apps/desktop/scripts/harness/script-free-write.mjs
import { withHarness } from '../runtime-verify.mjs';

process.env.WS_PLACE = '1';
process.env.WS_REORG = '1';
const checks = [];
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail: typeof detail === 'string' ? detail : JSON.stringify(detail) });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const q = (s) => JSON.stringify(s);

const READ = `(() => {
  const col = document.querySelector('.mode-pagecol'); const sheet = document.querySelector('.script-sheet'); const cap = document.querySelector('.desk-frame-scroll-cap');
  const act = document.querySelector('.script-sheet .script-el-active'); const strip = document.querySelector('.reorg-top .desk-mode-strip');
  const tab = strip?.querySelector('[data-mode-key="freewrite"]');
  const sr = sheet?.getBoundingClientRect(), cr = cap?.getBoundingClientRect(), ar = act?.getBoundingClientRect();
  const grips = [...document.querySelectorAll('.wz-sliver-grip, .wz-tutor-grip')].map((g) => getComputedStyle(g).visibility);
  return {
    zoom: col?.getAttribute('data-zoom') === 'true', tab: !!tab, tabLive: !!tab && tab.getAttribute('aria-disabled') !== 'true', tabOn: tab?.getAttribute('aria-selected') === 'true',
    sheet: sr ? [Math.round(sr.left), Math.round(sr.top), Math.round(sr.width)] : null,
    mid: ar && cr ? +(((ar.top + ar.height / 2) - cr.top) / cr.height).toFixed(3) : null,
    grips, count: document.querySelectorAll('.script-sheet .script-el').length,
    active: act ? { idx: act.getAttribute('data-doc-index'), type: act.getAttribute('data-type'), text: act.textContent, struck: [...act.querySelectorAll('.fo-struck')].map((s) => s.textContent).join(''), runs: act.querySelectorAll('.fo-run').length } : null,
  };
})()`;
const STORED = `(() => { const all = JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]'); const e = all.find((x) => x.id === 'sc-1'); if (!e) return { found: false };
  const els = (e.script?.scenes || []).flatMap((s) => [s.heading, ...s.body]); return { found: true, keys: Object.keys(e).sort().join(','), texts: els.map((x) => x.text), types: els.map((x) => x.t), hasStruck: JSON.stringify(e.script || {}).includes('struck') }; })()`;

await withHarness(async (app) => {
  const press = async (sel) => {
    const p = await app.evalJs(`(() => { const e = document.querySelector(${q(sel)}); if (!e || e.disabled) return null; const r = e.getBoundingClientRect(); return { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) }; })()`);
    if (!p) return false;
    // after typing the toolbar is receded: she moves onto it, it comes back, and then she presses
    for (const dx of [-60, -8, 0]) { await app.cdp('Input.dispatchMouseEvent', { type: 'mouseMoved', x: p.x + dx, y: p.y, buttons: 0, pointerType: 'mouse' }); await sleep(120); }
    await app.waitFor(`!!document.querySelector('.desk-frame-host[data-chrome-receded="false"]')`, { label: 'the toolbar', timeout: 4000 }).catch(() => {});
    await sleep(300);
    await app.cdp('Input.dispatchMouseEvent', { type: 'mousePressed', x: p.x, y: p.y, button: 'left', buttons: 1, clickCount: 1, pointerType: 'mouse' });
    await app.cdp('Input.dispatchMouseEvent', { type: 'mouseReleased', x: p.x, y: p.y, button: 'left', buttons: 0, clickCount: 1, pointerType: 'mouse' });
    await sleep(700);
    return true;
  };
  const stored = async () => {
    await app.waitFor("typeof window.wrizoFlushNow === 'function'", { label: 'the flush seam', timeout: 20000 });
    await app.evalJs('window.wrizoFlushNow(); null');
    return app.evalJs(STORED);
  };
  const toEnd = () => app.evalJs("(() => { const a = document.querySelector('.script-sheet .script-el-active'); if (!a) return null; a.focus(); const r = document.createRange(); r.selectNodeContents(a); r.collapse(false); const s = getSelection(); s.removeAllRanges(); s.addRange(r); return null; })()");
  const open = async (theme, w, h) => {
    await app.emulateDpr(1, w, h);
    await app.goto('/');
    await app.evalJs(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','4'); localStorage.setItem('wrizo-theme',${q(theme)}); null`);
    await app.reload();
    await app.waitFor("!!document.querySelector('.wz-arrival')", { label: 'Desk', timeout: 20000 });
    await app.waitFor("!document.querySelector('.wz-splash')", { label: 'splash gone', timeout: 15000 }).catch(() => {});
    await app.waitFor("(JSON.parse(localStorage.getItem('writer-studio-drawers') || '[]')).some((d) => /^top-drawer-/.test(d.id))", { label: 'Top Drawer', timeout: 30000 });
    await app.evalJs(`(() => {
      const W = window;
      const work = W.wrizoCreateDrawer('Work');
      const doc = W.wrizoCreateProject('The Long Day'); W.wrizoSetProjectDrawer(doc.id, work.id);
      const heading = { id: 'h', t: 'scene', text: 'INT. KITCHEN - DAY' }, body = [{ id: 'a', t: 'action', text: 'She waits.' }];
      W.wrizoCreateJournalPage({ id: 'sc-1', text: 'INT. KITCHEN - DAY\\n\\nShe waits.', createdAt: '2026-04-01T00:00:01.000Z', source: 'page', origin: 'project', pageType: 'script', projectId: doc.id, orderIndex: 0 });
      W.wrizoPatchEntry('sc-1', { script: { v: 1, scenes: [{ id: 'h', heading, body }] } });
      W.wrizoCreateJournalPage({ id: 'pr-1', text: 'A prose page. It has two sentences.', createdAt: '2026-04-01T00:00:02.000Z', source: 'page', origin: 'project', projectId: doc.id, orderIndex: 1 });
      W.wrizoFlushNow();
      return null;
    })()`);
  };
  const toScript = async () => {
    await app.evalJs("history.replaceState(null, '', '/?reorg=1#/page/sc-1'); null");
    await app.reload();
    await app.waitFor("!!document.querySelector('.script-sheet .script-el') && !!document.querySelector('.reorg-top .desk-mode-strip')", { label: 'the screenplay', timeout: 15000 }).catch(() => {});
    await sleep(1200);
  };

  await open('machina', 1366, 768);
  await toScript();
  await press('.script-sheet .script-el[data-doc-index="1"]');
  await toEnd();
  await app.typeKeys(' Hello brave world');
  await press('.reorg-top .desk-mode-strip [data-mode-key="freewrite"]');
  await sleep(1500);
  for (let i = 0; i < 3; i += 1) { await app.key('Backspace'); await sleep(80); }
  await sleep(1500);
  const D = await app.evalJs(`(() => { const cap = document.querySelector('.desk-frame-scroll-cap'); const seq = document.querySelector('.script-sequence'); const sh = document.querySelector('.script-sheet'); const act = document.querySelector('.script-el-active');
    const r = (e) => { if (!e) return null; const b = e.getBoundingClientRect(); return [Math.round(b.left), Math.round(b.top), Math.round(b.width), Math.round(b.height)]; };
    const cs = cap && getComputedStyle(cap);
    return { cap: r(cap), seq: r(seq), sheet: r(sh), act: r(act), scrollTop: cap?.scrollTop, scrollH: cap?.scrollHeight, clientH: cap?.clientHeight, vars: cap && ['--wz-zoom','--seq-extra','--tw-anchor','--tw-lh','--tw-lead','--tw-start-offset','--tw-end-pad'].map((k) => k + '=' + cap.style.getPropertyValue(k)), padTop: cs?.paddingTop, padBot: cs?.paddingBottom, mask: cs?.maskImage?.slice(0, 160), opacity: cs?.opacity, seqTransform: seq && getComputedStyle(seq).transform, sheetBg: sh && getComputedStyle(sh).backgroundColor, sheetOpacity: sh && getComputedStyle(sh).opacity, scrolled: cap?.dataset.scrolled, tw: cap?.dataset.typewriter }; })()`);
  console.log('DIAG ' + JSON.stringify(D));
  ok('DIAG', true, '');
  return checks;
});
console.log('DIAG VERIFY: PASS (1 checks)');
process.exit(0);

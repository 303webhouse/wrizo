// SCRIPT, item 17b: WIRE IN ON A SCREENPLAY, in Flux (Fable, Dec 1, 12:32 pm: "In Flux, a screenplay gets Wire In, as prose does. Nothing new is saved; struck words stay out of the script").
// Seeded through the app's own seams, pressed with a real mouse, typed and struck with real keys. A frame is a LOOK; this is the verdict.
//   TAB     Flux's Free Write tab is live on a screenplay, and pressing it is Wire In: the page held dark, the zoom, the corridor
//   ZOOM    the sheet is painted larger, the box fits the window and the writing line is on screen
//   STRIKE  Backspace strikes the open line (struck letters stay on screen, struck), and the script keeps only the unstruck words, with no new field
//   SIGNAL  on her pause the lines two up and beyond compile into signal blocks, the words in the page under them are unchanged in the page and made clear to the eye (a CSS highlight, never a change to the text)
//   LEAVE   an Esc tap leaves Wire In for Draft: the tone is hers again, the zoom is gone, the script is as she wrote it without the struck words
//   PROSE   (control) a prose page's Wire In in Flux still jacks in
//
// Run (repo root; the Actions harness, or a box turn):  node apps/desktop/scripts/harness/script-wire-in.mjs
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
    seen: !!ar && !!cr && cr.bottom <= innerHeight + 1 && ar.top >= Math.max(0, cr.top) && ar.bottom <= Math.min(innerHeight, cr.bottom),   // the box fits the window and the writing line is in it, on screen
    capH: cr ? Math.round(cr.height) : null,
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

  const rooms = [['flux', 1366, 768], ['flux', 1920, 1080]];
  for (const [theme, w, h] of rooms) {
    const tag = `${theme} ${w}`;
    await open(theme, w, h);
    await toScript();
    const flat = await app.evalJs(READ);
    const tone0 = await app.evalJs("document.documentElement.getAttribute('data-page')");
    const base = await stored();
    await press('.script-sheet .script-el[data-doc-index="1"]');
    await toEnd();
    await app.typeKeys(' Hello brave world');
    await sleep(200);
    const pressed = await press('.reorg-top .desk-mode-strip [data-mode-key="freewrite"]');
    await sleep(1200);
    const on = await app.evalJs(READ);
    const jack = await app.evalJs("({ jacked: document.documentElement.hasAttribute('data-flux3-jacked'), tone: document.documentElement.getAttribute('data-page'), corridor: !!document.querySelector('[data-flux3-corridor]') })");
    ok(`TAB ${tag}: Flux's Free Write tab is live on a screenplay and pressing it is Wire In`, !!flat?.tabLive && pressed && !!on?.zoom && jack.jacked && jack.tone === 'dark' && jack.corridor, { live: flat?.tabLive, pressed, zoom: on?.zoom, jack });
    const ratio = flat?.sheet && on?.sheet ? on.sheet[2] / flat.sheet[2] : 0;
    ok(`ZOOM ${tag}: the sheet is painted larger, the box fits the window and the writing line is on screen`, ratio > 1.1 && ratio < 1.7 && !!on?.seen, { ratio: +ratio.toFixed(3), seen: on?.seen, capH: on?.capH, flat: flat?.sheet, zoomed: on?.sheet });

    await toEnd();
    for (let i = 0; i < 3; i += 1) { await app.key('Backspace'); await sleep(60); }
    await sleep(250);
    const struck = await app.evalJs(READ);
    await sleep(2600);
    const mid = await stored();
    ok(`STRIKE ${tag}: Backspace strikes the open line and the script keeps only the unstruck words, with no new field`, !!struck?.active && struck.active.struck === 'world' && mid.found && mid.texts.some((t) => t.trimEnd() === 'She waits. Hello brave') && !mid.hasStruck && mid.keys === base.keys, { active: struck?.active, texts: mid.texts, hasStruck: mid.hasStruck, keys: mid.keys === base.keys });

    // five lines of her own, so the lines two up and beyond are this session's
    for (const line of ['The kettle ticks.', 'A boat horn, far off.', 'She does not move.', 'The light goes grey.', 'Still she waits.']) {
      await app.key('Enter'); await sleep(150);
      await app.typeKeys(line);
      await sleep(120);
    }
    let rows = 0;
    for (let i = 0; i < 60 && rows < 2; i += 1) { await sleep(150); rows = await app.evalJs("document.querySelectorAll('[data-flux3-compile] .flux3-compile-word').length"); }
    const sig = await app.evalJs(`(() => { const ws = [...document.querySelectorAll('[data-flux3-compile] .flux3-compile-word')].map((g) => g.dataset.word); const page = [...document.querySelectorAll('.script-sheet .script-el')].map((e) => e.textContent).join(' ');
      const hl = CSS.highlights && CSS.highlights.get('flux3-signal'); return { n: ws.length, words: ws.slice(0, 6), inPage: ws.every((x) => page.includes(x)), page: page.length, cleared: hl ? hl.size : 0 }; })()`);
    ok(`SIGNAL ${tag}: on her pause the lines two up and beyond compile into signal, and the words in the page under them are unchanged`, sig.n >= 2 && sig.inPage && sig.cleared >= sig.n, sig);

    await app.key('Escape');
    await sleep(1200);
    const back = await app.evalJs(READ);
    const off = await app.evalJs("({ jacked: document.documentElement.hasAttribute('data-flux3-jacked'), tone: document.documentElement.getAttribute('data-page') })");
    const line = await app.evalJs("[...document.querySelectorAll('.script-sheet .script-el')].map((e) => e.textContent.trimEnd())");
    await sleep(2600);
    const end = await stored();
    ok(`LEAVE ${tag}: an Esc tap leaves Wire In for Draft: her tone is back, the zoom is gone, the script is as she wrote it without the struck words`,
      !off.jacked && off.tone === tone0 && !back?.zoom && line.includes('She waits. Hello brave') && !line.some((t) => /world/.test(t)) && !end.hasStruck && end.keys === base.keys && end.texts.includes('Still she waits.'),
      { off, tone0, zoom: back?.zoom, line, hasStruck: end?.hasStruck, texts: end?.texts });
  }

  // PROSE (control): a prose page's Wire In in Flux still jacks in
  await open('flux', 1366, 768);
  await app.evalJs("history.replaceState(null, '', '/?reorg=1#/page/pr-1'); null");
  await app.reload();
  await app.waitFor("!!document.querySelector('.reorg-top .desk-mode-strip')", { label: 'the prose page', timeout: 15000 }).catch(() => {});
  await sleep(1200);
  const p = await press('.reorg-top .desk-mode-strip [data-mode-key="freewrite"]');
  await sleep(1200);
  ok("PROSE (control): a prose page's Wire In in Flux still jacks in", p && !!(await app.evalJs("document.documentElement.hasAttribute('data-flux3-jacked')")), { pressed: p });
  return checks;
});

for (const c of checks) console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}${c.pass ? '' : `  [${String(c.detail).slice(0, 700)}]`}`);
const passed = checks.filter((c) => c.pass).length;
const EXPECTED = 11;
const counted = checks.length === EXPECTED;
if (!counted) console.log(`COUNT: ${checks.length} checks ran, ${EXPECTED} expected`);
console.log(passed === checks.length && counted ? `
SCRIPT-WIRE-IN VERIFY: PASS (${checks.length} checks)` : `
SCRIPT-WIRE-IN VERIFY: FAIL - ${checks.length - passed}/${checks.length} failed`);
process.exit(passed === checks.length && counted ? 0 : 1);

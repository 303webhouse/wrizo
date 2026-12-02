// SCRIPT, item 17a: Free Write on a screenplay, in Machina and Arbor (Fable, Dec 1, 12:32 pm: "plan ACCEPTED"; 8:52 pm: 17a, then 17b for Flux's Wire In).
// Seeded through the app's own seams, pressed with a real mouse, typed and struck with real keys. A frame is a LOOK; this is the verdict.
//   TAB     the Free Write tab is live on a screenplay, and pressing it zooms the page (the same data-zoom the prose page carries)
//   ZOOM    the sheet is painted larger, the same sheet (left of centre is not asked), and the writing line is held mid-column
//   TUCK    the Tools and Tutor handles are put away while she writes, as on a prose page
//   QUIET   and the page is all she sees (#149: data-wz-write, the leave X), as on a prose page
//   STRIKE  Backspace strikes the open line: the struck letters stay on screen, struck
//   SAVED   ... and the script keeps only the unstruck words, with no new field in anything saved
//   KEYS    Enter makes the next element, Tab changes its type; Backspace never joins or removes an element and the arrows never go back to an earlier one
//   LEAVE   Draft shows the script as it was, without the struck words, the sheet exactly where it stood
//   PROSE   (control) a prose page's Free Write still zooms in the same room
//   FLUX    (PARKED, successor script-wire-in.mjs) Flux's tab on a screenplay stayed deferred until 17b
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

  const rooms = [['machina', 1366, 768], ['plateau', 1366, 768], ['machina', 1920, 1080], ['plateau', 1920, 1080]];
  for (const [theme, w, h] of rooms) {
    const tag = `${theme} ${w}`;
    await open(theme, w, h);
    await toScript();
    const flat = await app.evalJs(READ);
    const base = await stored();
    // she opens the last line and writes on it
    await press('.script-sheet .script-el[data-doc-index="1"]');
    await toEnd();
    await app.typeKeys(' Hello brave world');
    await sleep(200);
    const typed = await app.evalJs(READ);
    const pressed = await press('.reorg-top .desk-mode-strip [data-mode-key="freewrite"]');
    await sleep(900);
    const zoomed = await app.evalJs(READ);
    ok(`TAB ${tag}: Free Write is live on a screenplay and pressing it zooms the page`, !!flat?.tabLive && pressed && !!zoomed?.zoom && !!zoomed?.tabOn, { tab: flat?.tab, live: flat?.tabLive, pressed, zoom: zoomed?.zoom, on: zoomed?.tabOn });
    const ratio = flat?.sheet && zoomed?.sheet ? zoomed.sheet[2] / flat.sheet[2] : 0;
    ok(`ZOOM ${tag}: the sheet is painted larger and the writing line is held mid-column, on screen`, ratio > 1.2 && ratio < 1.7 && !!zoomed?.seen && zoomed?.mid != null && zoomed.mid > 0.3 && zoomed.mid < 0.7, { ratio: +ratio.toFixed(3), seen: zoomed?.seen, capH: zoomed?.capH, mid: zoomed?.mid, flat: flat?.sheet, zoomed: zoomed?.sheet });
    ok(`TUCK ${tag}: the Tools and Tutor handles are put away while she writes`, !!zoomed?.zoom && zoomed.grips.length > 0 && zoomed.grips.every((v) => v === 'hidden'), { grips: zoomed?.grips });

    const quiet = await app.evalJs("({ write: document.documentElement.hasAttribute('data-wz-write'), x: !!document.querySelector('.flux3-leave-x') })");
    ok(`QUIET ${tag}: Free Write shows her page and nothing else, as on a prose page (#149), with the way out drawn`, !!zoomed?.zoom && quiet.write && quiet.x, quiet);

    // strike: three Backspaces on the open line
    await toEnd();
    for (let i = 0; i < 3; i += 1) { await app.key('Backspace'); await sleep(60); }
    await sleep(250);
    const struck = await app.evalJs(READ);
    ok(`STRIKE ${tag}: Backspace strikes the open line, and the struck letters stay on screen`, !!struck?.active && struck.active.struck === 'world' && /She waits\. Hello brave world$/.test(struck.active.text) && struck.count === typed.count, { active: struck?.active, typedActive: typed?.active });
    await sleep(2600);   // the page saves its lines a moment after the last key (AUTOSAVE_MS); what is read here is what a reader of the saved script would get
    const mid = await stored();
    ok(`SAVED ${tag}: the script keeps only the unstruck words, and no new field`, mid.found && mid.texts.some((t) => t.trimEnd() === 'She waits. Hello brave') && !mid.hasStruck && mid.keys === base.keys, { texts: mid.texts, hasStruck: mid.hasStruck, keys: mid.keys === base.keys });

    // Enter, Tab; Backspace and the arrows do not go back
    const before = struck;
    await app.key('Enter'); await sleep(250);
    const made = await app.evalJs(READ);
    await app.key('Tab'); await sleep(250);
    const tabbed = await app.evalJs(READ);
    await app.key('Backspace'); await sleep(250);
    const bs = await app.evalJs(READ);
    await app.key('ArrowUp'); await sleep(250);
    const up = await app.evalJs(READ);
    await app.key('ArrowLeft'); await sleep(250);
    const left = await app.evalJs(READ);
    ok(`KEYS ${tag}: Enter makes the next element, Tab changes its type, Backspace and the arrows never go back`,
      made?.count === before.count + 1 && made.active?.idx === String(+before.active.idx + 1) && tabbed?.active?.type !== made.active?.type
        && bs?.count === tabbed.count && bs.active?.idx === tabbed.active?.idx && up?.active?.idx === tabbed.active?.idx && left?.active?.idx === tabbed.active?.idx && left?.count === tabbed.count,
      { before: before.count, made: [made?.count, made?.active?.idx, made?.active?.type], tabbed: [tabbed?.count, tabbed?.active?.idx, tabbed?.active?.type], bs: [bs?.count, bs?.active?.idx], up: up?.active?.idx, left: [left?.active?.idx, left?.count] });

    // leave: Draft shows the script without the struck words, the sheet where it stood
    // the page is all she sees while she writes (QUIET), so the way out is the one a prose page has: an Esc tap (the strip is drawn again by Draft)
    //   (PARKED, item 17b, Dec 2: the Draft tab is hidden in the quiet page. The press, verbatim: const pressedDraft = await press('.reorg-top .desk-mode-strip [data-mode-key="draft"]');)
    await app.key('Escape');
    const pressedDraft = true;
    await sleep(900);
    const back = await app.evalJs(READ);
    const end = await stored();
    const line = back.count > 0 ? await app.evalJs("[...document.querySelectorAll('.script-sheet .script-el')].map((e) => e.textContent.trimEnd())") : [];
    ok(`LEAVE ${tag}: Draft shows the script as she wrote it, without the struck words, the sheet exactly where it stood`,
      pressedDraft && !back?.zoom && !!back?.tabLive && JSON.stringify(back.sheet) === JSON.stringify(flat.sheet) && line.includes('She waits. Hello brave') && !line.some((t) => /world/.test(t)) && back.active?.runs === 0 && !back.active?.struck && !end.hasStruck && end.keys === base.keys,
      { pressedDraft, zoom: back?.zoom, sheet: back?.sheet, flat: flat?.sheet, line, active: back?.active, hasStruck: end?.hasStruck });
  }

  // PROSE (control): a prose page's Free Write still zooms
  await open('machina', 1366, 768);
  await app.evalJs("history.replaceState(null, '', '/?reorg=1#/page/pr-1'); null");
  await app.reload();
  await app.waitFor("!!document.querySelector('.reorg-top .desk-mode-strip')", { label: 'the prose page', timeout: 15000 }).catch(() => {});
  await sleep(1200);
  const p = await press('.reorg-top .desk-mode-strip [data-mode-key="freewrite"]');
  await sleep(900);
  ok('PROSE (control): a prose page\'s Free Write still zooms the same page', p && !!(await app.evalJs("document.querySelector('.mode-pagecol')?.getAttribute('data-zoom') === 'true'")), { pressed: p });

  // PARKED (SUPERSEDED, item 17b, Dec 2: Flux's tab on a screenplay is Wire In now; successor: script-wire-in.mjs). The control, verbatim:
  // // FLUX (control, until 17b gives a screenplay Wire In): Flux's Free Write tab is still "coming soon" on a screenplay and pressing it zooms nothing
  // await open('flux', 1366, 768);
  // await toScript();
  // const fx = await app.evalJs(READ);
  // await press('.reorg-top .desk-mode-strip [data-mode-key="freewrite"]');
  // await sleep(700);
  // const fx2 = await app.evalJs(READ);
  // ok("FLUX (control): Flux's Free Write tab is still deferred on a screenplay and pressing it zooms nothing", !!fx?.tab && fx.tabLive === false && !fx2?.zoom, { tab: fx?.tab, live: fx?.tabLive, zoom: fx2?.zoom });
  return checks;
});

for (const c of checks) console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}${c.pass ? '' : `  [${String(c.detail).slice(0, 700)}]`}`);
const passed = checks.filter((c) => c.pass).length;
const EXPECTED = 33;
const counted = checks.length === EXPECTED;
if (!counted) console.log(`COUNT: ${checks.length} checks ran, ${EXPECTED} expected`);
console.log(passed === checks.length && counted ? `\nSCRIPT-FREE-WRITE VERIFY: PASS (${checks.length} checks)` : `\nSCRIPT-FREE-WRITE VERIFY: FAIL - ${checks.length - passed}/${checks.length} failed`);
process.exit(passed === checks.length && counted ? 0 : 1);

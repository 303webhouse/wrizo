// KINDS OF BOARD, as frames (FIX, Dec 9; step 4 S1, behind ?plans=1, Machina). One screen per mockup it answers (F:\wrizo-work\wrizors-dec6-presets\), 1366 wide, Machina night:
//   b10a-new-board        "New Board" over a Page: the name typed, World chosen
//   b10b-kind-menu        a World Board with the kind chip beside its name and its menu open
//   b10a-map-opens        what "Make Board" leaves for a Map: the Board in Open with the ink tab out
//   s1-storyboard-opens   a Board of the kind Storyboard, opened: its view and its drawer's grip
//   s1-storyboard-to-open the same Board after she picks Open, with no load between
//   gh workflow run frames.yml --ref ci/actions-harness -f ref=<sha> -f themes=machina -f widths=1366 -f tones=dark \
//      -f screens_file=apps/desktop/scripts/frames/plan-kinds.mjs -f screens=b10a-new-board,b10b-kind-menu,b10a-map-opens,s1-storyboard-opens
// A frame is a LOOK (a PNG a person reads), never a verdict: it writes no assertion. Seeded through the app's own seams; the switch is the address's ?plans=1.
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const card = (id, x, y, text) => ({ id, kind: 'text', x, y, w: 0.2, h: 0.16, z: 1, text });   // a Card's place is a fraction of the Board

// As she sees it at her desk: Night picked (Machina's room follows the clock when she has picked none), and a mouse (headless Chrome reports (hover:none), so the stylesheet's own (hover:hover) rules are laid down, as frames/plan-basics.mjs does)
const look = async (app) => {
  await app.evalJs("document.documentElement.setAttribute('data-room', 'dark'); null");
  await app.evalJs(`(() => { for (const sh of [...document.styleSheets]) { let rules; try { rules = [...sh.cssRules]; } catch { continue; } for (const r of rules) { if (r.type === CSSRule.MEDIA_RULE && /hover:\\s*hover/.test(r.conditionText) && !/pointer|min-width|max-width/.test(r.conditionText)) for (const inner of [...r.cssRules]) { try { sh.insertRule(inner.cssText, sh.cssRules.length); } catch { /* a rule the sheet will not take */ } } } } return null; })()`);
  await sleep(500);
};

async function seed(app) {
  await app.evalJs("localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','4'); null");
  try { await app.waitFor("typeof window.wrizoCreateJournalPage === 'function' && typeof window.wrizoCreateBinder === 'function'", { label: 'the seams', timeout: 30000 }); } catch { /* the frame shows what is there */ }
  const have = await app.evalJs("(JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]')).some((e) => e.id === 'kf-page')");
  if (have) return;
  await app.evalJs(`(() => {
    const W = window;
    const drawer = W.wrizoCreateDrawer('Salt Crown').id;
    const doc = W.wrizoCreateBinder('Tidebreak', 'book', drawer).id;
    const at = '2026-04-01T00:00:00.000Z';
    W.wrizoCreateJournalPage({ id: 'kf-page', text: 'The tide went out farther than anyone in Corrow had seen it go, and it did not come back for three days.', createdAt: at, source: 'page', origin: null, projectId: doc });
    W.wrizoCreateJournalPage({ id: 'kf-world', text: 'The Drowned Kingdom', createdAt: at, source: 'page', origin: null, projectId: doc, pageType: 'board',
      boxes: ${JSON.stringify([{ id: 'kf-meta', kind: 'board-meta', x: 0, y: 0, w: 0, h: 0, z: 0, boardKind: 'world' }, card('kf-1', 0.05, 0.08, 'The Warden'), card('kf-2', 0.3, 0.08, 'Corrow, the town at the water'), card('kf-3', 0.55, 0.08, 'The Stone Road'), card('kf-4', 0.05, 0.32, 'What the bell is for')])} });
    W.wrizoCreateJournalPage({ id: 'kf-story', text: 'The Crossing', createdAt: at, source: 'page', origin: null, projectId: doc, pageType: 'board',
      boxes: ${JSON.stringify([{ id: 'kf-smeta', kind: 'board-meta', x: 0, y: 0, w: 0, h: 0, z: 0, boardKind: 'storyboard' }, card('kf-s1', 0.05, 0.08, 'Low water'), card('kf-s2', 0.3, 0.08, 'The road')])} });
    W.wrizoFlushNow();
    return doc;
  })()`);
  await sleep(400);
}

async function open(app, id) {
  await app.waitFor('!!window.wrizoTheme', { label: 'the theme seam', timeout: 20000 }).catch(() => {});
  await app.evalJs(`window.wrizoTheme.set('machina')`);
  await app.evalJs('window.wrizoFlushNow && window.wrizoFlushNow()');
  await app.evalJs(`history.replaceState(null, '', '/?reorg=1&plans=1#/page/${id}')`);
  await app.reload();
  await app.waitFor("!!document.querySelector('.show-as-btn') || !!document.querySelector('.forward-only-editor')", { label: 'the surface', timeout: 20000 }).catch(() => {});
  await app.waitFor("!document.querySelector('.wz-splash')", { label: 'splash gone', timeout: 15000 }).catch(() => {});
  await sleep(1200);
  await look(app);
}
const click = async (app, sel, ms = 700) => { await app.evalJs(`document.querySelector(${JSON.stringify(sel)})?.click(); null`); await sleep(ms); };

async function dialog(app, name, kind) {
  await seed(app);
  await open(app, 'kf-page');
  await click(app, '[data-reorg-rail] [data-category="plan"]', 900);
  await click(app, '.wz-sections[data-kind="boards"] .wz-cascade-action-door', 800);
  await click(app, '[data-new-board-name]', 200);
  await app.cdp('Input.insertText', { text: name });
  await click(app, `[data-kind-tile="${kind}"]`, 600);
}

export default {
  'b10a-new-board': async (app) => { await dialog(app, 'The Drowned Kingdom', 'world'); },
  's1-storyboard-opens': async (app) => { await seed(app); await open(app, 'kf-story'); },
  's1-storyboard-to-open': async (app) => { await seed(app); await open(app, 'kf-story'); await click(app, '.show-as-btn[data-view="open"]', 1500); },
  'b10b-kind-menu': async (app) => {
    await seed(app);
    await open(app, 'kf-world');
    await click(app, '[data-board-kind-chip]', 700);
  },
  'b10a-map-opens': async (app) => {
    await dialog(app, 'The Coast', 'map');
    await click(app, '[data-new-board-make]', 2000);
  },
};

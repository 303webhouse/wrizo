// LATE-PARTS-DEC26 (Fable, Dec 26: the first file everyone loads had passed its 1000 KB). What only a press opens waits in a file of its own (components/later.tsx, store/laterCode.ts), as the Board has since Dec 24.
//   LP1  the first file holds none of them, and another file holds each
//   LP2  each comes by itself once the app is quiet: nothing is pressed
//   LP3  and then, with NO connection, each opens, leaves and opens again with no reload: + New's window, Where Did I Say That?, the Continuity Check, Build Index with its pages counted, a preset's own window,
//        the color rows under the five tiles
//   LP4  with no connection a Word file and a PDF still come out
//   LP5  with the writers kept from her from the start, the download says it failed, and with the way back her next press gives the file
//   LP6  Find or Do asked for before its file is here (a slow line): what she types waits for the box, and none of it lands in her words
// Run: node scripts/harness/late-parts-dec26.mjs   (from apps/desktop, built)
const { withHarness } = await import('../runtime-verify.mjs');
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const DIST = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../dist-web');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const J = (v) => JSON.stringify(v);
let count = 0, fails = 0;
const ok = (name, pass, got) => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${got === undefined ? '' : `  ${J(got)?.slice(0, 900)}`}`); };
/** what waits: a mark of its own, and the file that holds it */
const PARTS = { 'New': 'data-new-tile', 'Import on a Board': 'data-import-here', 'Where Did I Say That?': 'data-said-more', 'the Continuity Check': 'data-cc-total', 'Build Index': 'data-index-mentions', 'a preset\'s window': 'data-pe-lands-head', 'Save as a Preset': 'data-sap-board',
  // SUPERSEDED (EXPORT, Dec 27: Import is the Export window's sister; its screen's frame is gone). As it stood:
  //> 'the Walk': 'data-walk-title', 'the color rows': 'data-tc-quieted', 'Find or Do': 'data-find-scrim', 'New Project\'s own page': 'cp-eyebrow', 'the Journal\'s spread': 'spread-port', 'Import': 'data-import-frame', 'the legal pages': 'data-legal',
  'the Walk': 'data-walk-title', 'the color rows': 'data-tc-quieted', 'Find or Do': 'data-find-scrim', 'New Project\'s own page': 'cp-eyebrow', 'the Journal\'s spread': 'spread-port', 'Import': 'data-import-window', 'the legal pages': 'data-legal',
  'the Word and PDF writers': 'pdfFaceNames:()',
  // THE FIRST FILE (Fable, Dec 27, 3:20 am): five parts only a press shows wait too
  'the Figures tab': 'data-figures-count', 'the preset picker': 'data-my-presets-scrim', 'Back Plan': 'data-plan-from-preset', 'the Guide\u2019s panel': 'data-guide-not-sure', 'Find Places and What\u2019s Missing?': 'data-studio-stretch',
  // (Fable, Dec 31: and Settings)
  'Settings': 'data-account-fold',
  // (Fable, Jan 1: and New Project's gallery, and a Project's room)
  'the New Project gallery': 'data-project-empty', 'a Project\u2019s room': 'data-room-card-name', 'Roll for Ideas': 'data-roll-sounds' };

try {
  const page = fs.readFileSync(path.join(DIST, 'index.html'), 'utf8');
  const entry = /\/assets\/(index-[A-Za-z0-9_-]+\.js)/.exec(page)?.[1];
  const read = (f) => fs.readFileSync(path.join(DIST, 'assets', f), 'utf8');
  const first = read(entry), rest = fs.readdirSync(path.join(DIST, 'assets')).filter((f) => f.endsWith('.js') && f !== entry);
  const fileOf = Object.fromEntries(Object.entries(PARTS).map(([name, mark]) => [name, mark.endsWith(':()') ? rest.find((f) => /^fileWriters-/.test(f)) : rest.find((f) => read(f).includes(mark))]));
  const inFirst = Object.entries(PARTS).filter(([, mark]) => !mark.endsWith(':()') && first.includes(mark)).map(([name]) => name);
  if (first.includes('%PDF-1') || first.includes('word/_rels/document.xml.rels')) inFirst.push('a writer');
  ok('LP1 the first file holds none of what only a press opens, and another file holds each', inFirst.length === 0 && Object.values(fileOf).every(Boolean), { inFirst, fileOf });

// SUCCESSOR's helper (FIX; Nick, Dec 30, 7:14: the top row is the modes'; New Note, Export and Search left it): Export is asked by its own key, Ctrl + Shift + E, where the top row's button was pressed
const byExportKey = async (app, wait = 1500) => { for (const type of ['rawKeyDown', 'keyUp']) await app.cdp('Input.dispatchKeyEvent', { type, key: 'E', code: 'KeyE', windowsVirtualKeyCode: 69, nativeVirtualKeyCode: 69, modifiers: 10 }); await new Promise((r) => setTimeout(r, wait)); return app.evalJs("!!document.querySelector('[data-export-window]')"); };

  await withHarness(async (app) => {
    const ev = (js) => app.evalJs(js);
    const soft = async (e, label, timeout = 8000) => { try { await app.waitFor(e, { label, timeout }); return true; } catch { return false; } };
    const online = (on) => app.cdp('Network.emulateNetworkConditions', { offline: !on, latency: 0, downloadThroughput: on ? -1 : 0, uploadThroughput: on ? -1 : 0 });
    const press = async (sel, wait = 500) => { const hit = await ev(`(() => { const b = document.querySelector(${J(sel)}); if (!b) return false; b.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true })); b.dispatchEvent(new MouseEvent('mousedown', { bubbles: true, cancelable: true })); b.click(); return true; })()`); await sleep(wait); return hit; };
    const has = (sel) => ev(`!!document.querySelector(${J(sel)})`);
    const esc = async () => { for (const type of ['rawKeyDown', 'keyUp']) await app.cdp('Input.dispatchKeyEvent', { type, key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27 }); await sleep(500); };
    const ctrlK = async () => { for (const type of ['rawKeyDown', 'keyUp']) await app.cdp('Input.dispatchKeyEvent', { type, key: 'k', code: 'KeyK', windowsVirtualKeyCode: 75, modifiers: 2 }); };
    const go = async (id) => { await ev(`location.hash = '#/page/${id}'; null`); await sleep(1800); };
    const tab = async (key) => { await ev(`window.wrizoOpenMenuAt(${J(key)}); null`); await sleep(900); };
    const CARDS = [{ id: 'cd-1', kind: 'text', cardKind: 'person', text: 'Maren\nHarbormaster', x: 0.05, y: 0.05, w: 0.2, h: 0.12, z: 1 }];
    const up = async () => {
      await app.emulateDpr(1, 1920, 970);
      await app.goto('/');
      await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-first-run-done','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); null");
      await app.reload();
      await soft("typeof window.wrizoCreateJournalPage === 'function'", 'the seams', 30000);
      await ev(`(() => { const W = window; const d = W.wrizoCreateDrawer('The Salt Road'), p = W.wrizoCreateProject('Bread and Brine'); W.wrizoSetProjectDrawer(p.id, d.id);
        const mk = (row, i) => W.wrizoCreateJournalPage({ createdAt: '2026-04-01T00:00:0' + i + '.000Z', origin: 'project', source: 'page', projectId: p.id, pageType: 'manuscript', orderIndex: i, ...row });
        mk({ id: 'lp-1', text: 'Maren counted the hulls. The tide was late, and Maren was not.' }, 0);
        mk({ id: 'lp-ix', text: '' }, 1);
        W.wrizoCreateJournalPage({ id: 'lp-b', text: 'People', pageType: 'board', createdAt: '2026-04-02T00:00:00.000Z', origin: 'project', source: 'page', projectId: p.id, boxes: ${J(CARDS)} });
        W.wrizoPatchEntry('lp-ix', { pageSettings: { name: 'Index' } }); W.wrizoPatchProject(p.id, { docSettings: { menuType: 'story', index: { v: 1, entries: { e1: { id: 'e1', term: 'Maren', at: '2026-04-01T00:00:00.000Z' } } } } });
        const q = W.wrizoCreateProject('Tide Tables'); W.wrizoSetProjectDrawer(q.id, d.id); mk({ id: 'lp-pa', text: 'The tide was read at noon.', projectId: q.id }, 2); W.wrizoPatchProject(q.id, { docSettings: { menuType: 'paper' } });
        localStorage.setItem('wrizo-mode-page-lp-pa', 'drafting');
        localStorage.setItem('wrizo-mode-page-lp-1', 'drafting'); localStorage.setItem('wrizo-mode-page-lp-ix', 'drafting'); W.wrizoFlushNow(); return true; })()`);
      await ev("window.wrizoTheme.set('machina'); history.replaceState(null, '', '/?reorg=1&plans=1&studio=1#/page/lp-1'); null");
      await app.reload();
      await soft("!document.querySelector('.wz-splash') && !!document.querySelector('.forward-only-editor')", 'the Page', 25000);
      await ev("window.__same = 1; window.wrizoContinuityRoad = { ask: () => Promise.resolve({ pairs: [] }), kept: () => [], keep: () => [] }; null");
    };
    await app.cdp('Network.enable');

    await up();
    const names = Object.values(fileOf).filter(Boolean);
    const came = () => ev(`(() => { const got = performance.getEntriesByType('resource').map((e) => e.name); return ${J(names)}.filter((f) => !got.some((g) => g.includes(f))); })()`);
    let missing = names;
    for (let i = 0; i < 60 && missing.length; i += 1) { await sleep(500); missing = await came(); }
    ok('LP2 each comes by itself once the app is quiet: nothing is pressed', missing.length === 0, { missing });
    await sleep(800);
    await online(false);

    /** opens, leaves, opens again: [first, gone, again] */
    const twice = async (open, there, leave) => { const out = []; await open(); out.push(await soft(there, 'open', 6000)); await leave(); out.push(!(await ev(there))); await open(); out.push(await soft(there, 'open again', 6000)); await leave(); return out; };
    const at = (sel) => `!!document.querySelector(${J(sel)})`;
    const all = {};
    all.New = await twice(async () => { if (!(await has('[data-new="window"]'))) await press('[data-reorg-rail] [data-category="reorg-docs"]', 900); await press('[data-new="window"]', 600); }, at('[data-new-window] [data-new-tile]'), esc);
    const checks = async () => { await tab('feedback'); if (await has('[data-fb-foot=checks] > button[aria-expanded=false]')) await press('[data-fb-foot=checks] > button[aria-expanded=false]'); };
    all.Said = await twice(async () => { await checks(); await press('[data-said-door]', 700); }, at('[data-said="list"]'), async () => { await press('[data-said="list"] button', 600); if (await has('[data-said="list"]')) await esc(); });
    all.Continuity = await twice(async () => { await checks(); await press('[data-cc-door]', 700); }, at('[data-cc-total], [data-cc-send], [data-cc]'), async () => { await press('[data-cc] button', 600); if (await has('[data-cc]')) await esc(); });
    await go('lp-ix');
    const counted = await soft("/\\d/.test(document.querySelector('.wz-index-printed')?.textContent ?? '')", 'her Index with its pages', 8000);
    all.Index = await twice(() => press('[data-index-edit], [data-index-offer]', 800), at('[data-index-window]'), esc);
    await go('lp-1');
    all.Colors = await twice(async () => { await press('.wz-strip-item[data-category="theme"]', 900); }, at('[data-tc-fold], [data-tc-theme]'), async () => { await press('.wz-strip-item[data-category="theme"]', 700); if (await has('[data-tc-theme]')) await esc(); });
    all.Find = await twice(() => ctrlK(), at('[data-find-scrim] input'), esc);
    // THE FIVE OF THE FIRST FILE, with no connection
    all.Plan = await twice(() => tab('plan'), at('[data-back-plan]'), () => tab('feedback'));
    all.Picker = await twice(async () => { await tab('plan'); await press('[data-plan-empty-preset], [data-plan-from-preset]', 700); await press('[data-plan-my-presets]', 900); }, at('[data-my-presets-scrim]'), esc);
    all.Guide = await twice(async () => { if (!(await has('[data-new="window"]'))) await press('[data-reorg-rail] [data-category="reorg-docs"]', 900); await press('[data-new="window"]', 600); await press('[data-new-tile="unsure"]', 900); }, at('[data-guide-head]'), async () => { await esc(); await esc(); });
    await go('lp-pa');
    all.Figures = await twice(() => tab('figures'), at('[data-figures]'), () => tab('text'));
    await go('lp-b');
    all.Studio = await twice(() => tab('feedback'), at('[data-studio-find]'), () => tab('notes'));
    await go('lp-1');   // back on her Page, where the files below are asked from
    const same = await ev('window.__same === 1');
    ok('LP3 with no connection each opens, leaves and opens again, with no reload; her Index counts its pages', same && counted && Object.values(all).every((r) => r.every(Boolean)), { same, counted, ...all });

    // the files, with no connection
    const hook = "window.__files = window.__files || []; if (!window.__made) { window.__made = URL.createObjectURL.bind(URL); URL.createObjectURL = (b) => { if (b instanceof Blob) window.__files.push({ type: b.type, size: b.size }); return window.__made(b); }; } null";
    // SUCCESSOR (FIX; Nick, Dec 30, 7:14: the top row is the modes'; New Note, Export and Search left it). The old line, verbatim:
    //> const make = async (kind) => { await ev(hook); await ev('window.__files.length = 0; null'); if (!(await has('[data-export-window]'))) await press('[data-top-export]', 2000);
    const make = async (kind) => { await ev(hook); await ev('window.__files.length = 0; null'); if (!(await has('[data-export-window]'))) await byExportKey(app, 2000);
      await press(`[data-export-quick="${kind}"]`, 4000); return ev('window.__files.slice()'); };
    const word = await make('docx'), pdf = await make('pdf');
    ok('LP4 with no connection a Word file and a PDF still come out', word.some((f) => /wordprocessingml/.test(f.type) && f.size > 2000) && pdf.some((f) => /pdf/.test(f.type) && f.size > 1000), { word, pdf });
    await online(true);

    // kept from her from the start
    await app.cdp('Network.setBlockedURLs', { urls: [`*${fileOf['the Word and PDF writers']}*`] });
    await up(); await sleep(2500);
    const none = await make('docx');
    const said = await ev("document.querySelector('[data-export-said]')?.textContent ?? ''");
    await app.cdp('Network.setBlockedURLs', { urls: [] });
    const then = await make('docx');
    ok('LP5 with the writers kept from her nothing is saved and she is told; with the way back her next press gives the file', none.length === 0 && /did.?n.t|fail|could not/i.test(said) && then.some((f) => /wordprocessingml/.test(f.type)), { none, said, then });

    // asked for before it is here
    const slow = (ms) => app.cdp('Network.emulateNetworkConditions', { offline: false, latency: ms, downloadThroughput: -1, uploadThroughput: -1 });
    await app.cdp('Network.setCacheDisabled', { cacheDisabled: true }); await slow(3000);
    await app.reload(); await soft("!document.querySelector('.wz-splash') && !!document.querySelector('.forward-only-editor')", 'the Page, slowly', 60000);
    const words = await ev("document.querySelector('.forward-only-editor').innerText"), notYet = await ev(`!performance.getEntriesByType('resource').some((e) => e.name.includes(${J(fileOf['Find or Do'])}))`);
    await ev("document.querySelector('.forward-only-editor').focus(); null"); await ctrlK(); await app.typeKeys('exporx'); await app.key('Backspace'); await app.typeKeys('t');
    // SUCCESSOR (Fable, Jan 1, 2027: this check's own server answers six files at a time, three seconds each, and the parts that come by themselves before this one hold more files than they did (New Window's pictures). Live, a browser asks for them all at once. What the line is about, that her typing waits for the box, is asked as before; only the wait is longer). The old line, verbatim:
    //> const waited = !(await has('[data-find-scrim]')), came6 = await soft("!!document.querySelector('[data-find-scrim] input')", 'the box', 20000); await sleep(400);
    const waited = !(await has('[data-find-scrim]')), came6 = await soft("!!document.querySelector('[data-find-scrim] input')", 'the box', 45000); await sleep(400);
    const typed = await ev("document.querySelector('[data-find-scrim] input')?.value ?? null"), now = await ev("document.querySelector('.forward-only-editor').innerText");
    await slow(0);
    ok('LP6 asked for before it is here, what she types waits for the box and none of it lands in her words', notYet && waited && came6 && typed === 'export' && now === words, { notYet, waited, came: came6, typed, same: now === words });
  });
} catch (e) { console.log('HARNESS ERROR', (e && e.stack) || e); fails += 1; }
console.log(fails === 0 ? `\nLATE-PARTS-DEC26 VERIFY: PASS (${count} checks)` : `\nLATE-PARTS-DEC26 VERIFY: FAIL - ${fails}/${count} failed`);

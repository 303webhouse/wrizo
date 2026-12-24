// THE MAP SECTION ON THE SCREEN (TRUST; Fable, Dec 24: tip 6; pictures 05 and 11): Special Sections offers her Map, its page is the picture in Page Ink with only the names her Page says, what she lettered
// joins only when she ticks it, and Turned turns it. Nothing is written into the Section. Run (from apps/desktop): node scripts/harness/map-section-dec24-live.mjs (a box turn)
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
const { withHarness } = await import('../runtime-verify.mjs');
const here = path.dirname(fileURLToPath(import.meta.url)), DESKTOP = path.resolve(here, '..', '..'), require = createRequire(path.join(DESKTOP, 'package.json'));
const { build } = createRequire(require.resolve('vite'))('esbuild');
const res = await build({ stdin: { contents: "export { hold, roll } from './studio/land/land';", resolveDir: path.join(DESKTOP, 'src'), loader: 'ts' }, bundle: true, write: false, format: 'esm', platform: 'node', logLevel: 'silent' });
const land = await import('data:text/javascript;base64,' + Buffer.from(res.outputFiles[0].text).toString('base64'));
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const J = (v) => JSON.stringify(v);
const EXPECTED = 7;
const checks = [];
const ok = (name, pass, detail) => { checks.push(!!pass); console.log((pass ? 'PASS ' : 'FAIL ') + name + (pass || detail === undefined ? '' : ' | ' + J(detail).slice(0, 600))); };
const place = (id, name, x, y, z) => ({ id, kind: 'text', x, y, w: 0.08, h: 0.04, z, cardKind: 'studio-place', text: name });
const boxes = [
  { id: 'meta', kind: 'board-meta', x: 0, y: 0, w: 0, h: 0, z: 0, boardKind: 'map', land: { held: land.hold(land.roll('coast', 9)), at: '2026-04-01T00:00:00.000Z' } },
  place('varn', 'Varn', 0.62, 0.3, 1), place('tern', 'Tern Light', 0.75, 0.22, 2), place('abbey', 'Glass Abbey', 0.45, 0.18, 3),
  { id: 'pinned', kind: 'text', x: 0.3, y: 0.4, w: 0.1, h: 0.05, z: 9, text: 'ask Dan about tides' },
];
const strokes = [{ points: [], color: '#000000', width: 2, letter: { kind: 'label', a: { x: 0.2, y: 0.5 }, b: { x: 0.34, y: 0.5 }, text: 'MOVE THIS?', size: 0.02 } }];
const BODY = "(() => { const m = document.querySelector('[data-map-page]'); if (!m) return null; const i = m.querySelector('img'); return { state: m.dataset.mapState, places: m.dataset.mapPlaces, labels: m.dataset.mapLabels, w: i ? i.naturalWidth : 0, h: i ? i.naturalHeight : 0, shown: i ? Math.round(i.getBoundingClientRect().width) : 0 }; })()";
try {
  await withHarness(async (app) => {
    const js = (e) => app.evalJs(e);
    const press = async (sel) => { await js(`document.querySelector(${J(sel)})?.click(); null`); await sleep(1000); };
    const drawn = async () => { await app.waitFor("document.querySelector('[data-map-page]')?.dataset.mapState === 'drawn'", { label: 'the picture', timeout: 30000 }).catch(() => {}); await sleep(600); return js(BODY); };
    const stored = async () => { await js('window.wrizoFlushNow && window.wrizoFlushNow(); null'); return js("JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]')"); };
    await app.emulateDpr(1, 1920, 1080);
    await app.goto('/');
    await js("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); null");
    await app.reload();
    await app.waitFor("typeof window.wrizoCreateJournalPage === 'function' && typeof window.wrizoCreateBinder === 'function' && typeof window.wrizoCreateDrawer === 'function' && !!window.wrizoTheme", { label: 'the seams', timeout: 30000 });
    await js(`(() => { const W = window; const d = W.wrizoCreateDrawer('The Salt Road'); const p = W.wrizoCreateBinder('Draft One', 'book', d.id ?? d);
      const mk = (row, i) => W.wrizoCreateJournalPage({ createdAt: '2026-04-01T00:00:0' + i + '.000Z', origin: 'project', source: 'page', projectId: p.id ?? p, ...row });
      mk({ id: 'ch-1', text: 'They left Varn at dusk and steered for Tern Light.', orderIndex: 0, pageType: 'manuscript' }, 0);
      mk({ id: 'chart', pageType: 'board', text: 'Map', boxes: ${J(boxes)}, strokes: ${J(strokes)} }, 1);
      W.wrizoPatchEntry('chart', { strokes: ${J(strokes)} }); W.wrizoPatchEntry('ch-1', { orderIndex: 0 }); W.wrizoFlushNow(); return true; })()`);
    await js("window.wrizoTheme.set('machina'); localStorage.setItem('wrizo-mode-page-ch-1', 'drafting'); location.hash = '#/page/ch-1'; null");
    await app.reload();
    await app.waitFor("!!document.querySelector('.forward-only-editor') && !document.querySelector('.wz-splash')", { label: 'the page', timeout: 25000 }).catch(() => {}); await sleep(1300);
    if (!(await js("document.querySelector('.wz-sliver')?.getAttribute('data-open') === 'true'"))) { await press('.wz-sliver-grip'); }
    await press('#wz-sliver-tab-parts');
    await press('.wz-sliver [data-doc-menu-item="special"]');
    const offer = await js("(document.querySelector('[data-doc-menu] [data-world-pick=\"map\"]') || {}).textContent || null");
    ok('L1 Special Sections offers her Map, with its places counted', offer === 'Map3 Places', offer);
    await press('[data-doc-menu] [data-world-pick="map"]');
    const made = (await stored()).find((e) => e.pageSettings?.builds?.kind === 'map');
    ok('L2 the Section is added at the front and says it builds itself', !!made && made.orderIndex < 1 && !!(await js(`!!document.querySelector('.wz-sliver [data-part-row="${made?.id}"] [data-builds]')`)), made && [made.orderIndex, made.pageSettings]);
    if (made) { await js(`localStorage.setItem('wrizo-mode-page-${made.id}', 'drafting'); location.hash = '#/page/${made.id}'; null`); await app.reload(); await app.waitFor("!!document.querySelector('[data-map-page]')", { label: 'the map page', timeout: 30000 }).catch(() => {}); }
    const first = await drawn();
    ok('L3 its page is the picture, at 300 dots an inch, with the names her Page says and nothing lettered', !!first && first.state === 'drawn' && first.w === 1950 && first.shown > 300 && first.places === 'Varn|Tern Light' && first.labels === '', first);
    if (!(await js("document.querySelector('.wz-sliver')?.getAttribute('data-open') === 'true'"))) { await press('.wz-sliver-grip'); }
    await press('#wz-sliver-tab-parts');
    const lists = await js("(() => { const s = document.querySelector('.wz-sliver [data-map-shows]'); if (!s) return null; const of = (k) => [...s.querySelectorAll('[data-map-list=\"' + k + '\"] [data-map-row]')].map((r) => [r.textContent.trim(), r.querySelector('input').checked]); return { named: of('named'), others: of('others'), labels: of('labels'), title: s.querySelector('[data-map-title]').value }; })()");
    ok('L4 What Shows: the places named, the others off, what she lettered off, the title her Project\'s name', !!lists && J(lists.named) === J([['Varn', true], ['Tern Light', true]]) && J(lists.others) === J([['Glass Abbey', false]]) && J(lists.labels) === J([['MOVE THIS?', false]]) && lists.title === 'The Salt Road', lists);
    await press('.wz-sliver [data-map-list="labels"] [data-map-row] input');
    const withLabel = await drawn();
    ok('L5 ticked, her label is in the picture', !!withLabel && withLabel.labels === 'MOVE THIS?', withLabel);
    await press('.wz-sliver [data-map-stands="turned"]'); await sleep(800);
    const turned = await drawn();
    ok('L6 Turned, the picture stands on its side', !!turned && turned.h > turned.w, turned);
    const kept = (await stored()).find((e) => e.id === made?.id);
    ok('L7 nothing is written into the Section but her presses', !!kept && kept.text === '' && kept.pageSettings.builds.stands.v === 'turned', kept && [kept.text, kept.pageSettings.builds]);
  });
} catch (e) { ok('the walk finished', false, e && e.stack ? e.stack.split('\n').slice(0, 4).join(' | ') : String(e)); }
const passed = checks.filter(Boolean).length;
console.log(passed === checks.length && checks.length === EXPECTED ? `\nMAP-SECTION-LIVE VERIFY: PASS (${checks.length} checks)` : `\nMAP-SECTION-LIVE VERIFY: FAIL - ${checks.length - passed}/${checks.length} failed (of ${EXPECTED})`);
process.exit(passed === checks.length && checks.length === EXPECTED ? 0 : 1);

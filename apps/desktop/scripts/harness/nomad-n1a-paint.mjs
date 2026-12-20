// nomad-n1a-paint.mjs - NOMAD ROUND 2, N1a: THE SOFT GROUND IS NOT PAINTED AGAIN WHILE SHE TYPES (Fable, Dec 19, 9:03 pm, item 2: "The bands now pass through an SVG blur ... and the path through a
// CSS blur. Both sit behind the page she types on. Show that neither layer is painted again while she types: by day at 2560, 200 real keystrokes with the walk's marks advancing, paint counts for the land's
// layer and the paths' layer (zero, or say what repaints and why)"). Read from the browser's own layer tree (CDP LayerTree: every paint names the layer it lands on), not from a guess:
//   P1  by day at 2560 x 1250, Nomad: the land (svg.nomad-land, the bands behind their blur) and the paths (svg.nomad-paths, behind theirs) each stand on a layer of their own
//   P2  200 real keystrokes land in her page (CDP key events, a word at a time with a typist's pauses) and the walk's marks advance (more marks on the ground after than before)
//   P3  the land's layer is painted 0 times while she types
//   P4  the paths' layer is painted 0 times while she types
//   (the detail of P3 and P4 names every layer that was painted while she typed, with its count and its owner, so "what repaints and why" is on the record)
// Run: node scripts/harness/nomad-n1a-paint.mjs   (from apps/desktop, dist-web built; the harness job on Actions)
import { withHarness } from '../runtime-verify.mjs';

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const checks = [];
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail });
const J = (x) => JSON.stringify(x);
const EXPECTED = 4;
const PAGE = 'n1a-paint';
const WORDS = (n) => Array.from({ length: n }, (_, i) => ['the', 'bell', 'rang', 'at', 'low', 'water', 'and', 'nobody', 'owned', 'up'][i % 10]).join(' ');
// 200 keystrokes: words of the language she writes in, spaces between
const TYPED = (() => { const w = 'the tide went out farther than anyone had seen it go and it did not come back for three days so she walked out past the posts onto the sand'.split(' '); let s = ''; let i = 0; while (s.length < 200) { s += (s ? ' ' : '') + w[i % w.length]; i++; } return s.slice(0, 200); })();

await withHarness(async (app) => {
  const ev = (s) => app.evalJs(s);
  await app.emulateDpr(1, 2560, 1250);
  await app.goto('/');
  await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','5')");
  await app.reload();
  await app.waitFor("!!document.querySelector('.wz-arrival') && !document.querySelector('.wz-splash')", { label: 'Desk', timeout: 20000 });
  await ev(`window.wrizoCreateJournalPage(${J({ id: PAGE, text: WORDS(10), createdAt: '2026-04-01T00:00:00.000Z', origin: 'loose', source: 'page' })})`);
  await ev("window.wrizoSetWritingGoal({ n: 60, unit: 'words' })");
  await sleep(600);
  await ev(`localStorage.setItem('wrizo-theme','nomad'); localStorage.setItem('wrizo-nomad','1'); localStorage.setItem('wrizo-mode-page-${PAGE}','drafting'); history.replaceState(null,'','/?reorg=1&nomad=1#/page/${PAGE}')`);
  await app.reload();
  await app.waitFor("!!document.querySelector('.forward-only-editor') && !document.querySelector('.wz-splash')", { label: 'the page', timeout: 20000 });
  await ev("document.documentElement.setAttribute('data-room', 'light')");
  await app.waitFor("document.documentElement.getAttribute('data-nomad-room') === 'light'", { timeout: 8000, label: 'the day room' }).catch(() => {});
  await sleep(3000);

  // the two layers' owners, by the DOM's backend ids
  const doc = await app.cdp('DOM.getDocument', { depth: 1 });
  const backendOf = async (sel) => { const q = await app.cdp('DOM.querySelector', { nodeId: doc.root.nodeId, selector: sel }); if (!q || !q.nodeId) return null; const d = await app.cdp('DOM.describeNode', { nodeId: q.nodeId }); return d.node.backendNodeId; };
  const landNode = await backendOf('svg.nomad-land'), pathsNode = await backendOf('svg.nomad-paths');

  let layers = [];
  const painted = new Map();
  let counting = false;
  const off = app.tap((method, params) => {
    if (method === 'LayerTree.layerTreeDidChange' && params && params.layers) layers = params.layers;
    if (method === 'LayerTree.layerPainted' && counting && params) painted.set(params.layerId, (painted.get(params.layerId) || 0) + 1);
  });
  await app.cdp('LayerTree.enable');
  await sleep(1500);
  const layerOf = (backend) => layers.find((l) => l.backendNodeId === backend) || null;
  const landLayer = layerOf(landNode), pathsLayer = layerOf(pathsNode);
  const theme = await ev("document.documentElement.getAttribute('data-theme')"), room = await ev("document.documentElement.getAttribute('data-nomad-room')"), size = await ev('[innerWidth, innerHeight]');
  ok('P1 by day at 2560 x 1250, Nomad: the land and the paths each stand on a layer of their own', theme === 'nomad' && room === 'light' && size[0] === 2560 && size[1] === 1250 && !!landLayer && !!pathsLayer,
    J({ theme, room, size, landNode, pathsNode, landLayer: landLayer && { id: landLayer.layerId, w: landLayer.width, h: landLayer.height }, pathsLayer: pathsLayer && { id: pathsLayer.layerId, w: pathsLayer.width, h: pathsLayer.height }, layers: layers.length }));

  // her caret at the end of her words
  const end = await ev("(() => { const el = document.querySelector('.forward-only-editor'); const r = el.getBoundingClientRect(); return [Math.round(r.left + r.width / 2), Math.round(r.top + Math.min(r.height, 120) / 2)]; })()");
  await app.mouseMove(end[0], end[1]); await app.mouseDown(end[0], end[1]); await app.mouseUp(end[0], end[1]); await sleep(400);
  await app.key('End', {}); await sleep(200);
  await app.mouseMove(40, 1200); await sleep(1200);   // the pointer off her page, and the sky settled
  const wordsBefore = await ev("(document.querySelector('.forward-only-editor').innerText.match(/\\S+/g) || []).length");
  const marksBefore = await ev("document.querySelectorAll('.nomad-dent:not(.nomad-dent-kept)').length");
  const landBefore = landLayer ? landLayer.paintCount : null, pathsBefore = pathsLayer ? pathsLayer.paintCount : null;

  counting = true;
  const words = (' ' + TYPED).split(/(?= )/);
  for (const w of words) { await app.typeKeys(w); await sleep(140); }
  await sleep(1500);   // her pause: the sky reads the words, the marks land
  counting = false;
  await sleep(300);

  const wordsAfter = await ev("(document.querySelector('.forward-only-editor').innerText.match(/\\S+/g) || []).length");
  const marksAfter = await ev("document.querySelectorAll('.nomad-dent:not(.nomad-dent-kept)').length");
  const typed = (' ' + TYPED).length;
  ok('P2 200 real keystrokes land in her page and the walk\'s marks advance', typed >= 200 && wordsAfter - wordsBefore >= 30 && marksAfter > marksBefore, J({ typed, wordsBefore, wordsAfter, marksBefore, marksAfter }));

  // who painted, and how often
  const landNow = layerOf(landNode), pathsNow = layerOf(pathsNode);
  const owners = [];
  for (const [id, n] of [...painted.entries()].sort((a, b) => b[1] - a[1]).slice(0, 8)) {
    const l = layers.find((x) => x.layerId === id);
    let owner = null;
    if (l && l.backendNodeId) { try { const d = await app.cdp('DOM.describeNode', { backendNodeId: l.backendNodeId }); const a = d.node.attributes || []; const ci = a.indexOf('class'), ii = a.indexOf('id'); owner = d.node.nodeName.toLowerCase() + (ii >= 0 ? '#' + a[ii + 1] : '') + (ci >= 0 ? '.' + String(a[ci + 1]).split(/\s+/).slice(0, 2).join('.') : ''); } catch { owner = 'node ' + l.backendNodeId; } }
    owners.push({ layer: id, paints: n, owner: owner || (l ? `(no node) ${Math.round(l.width)}x${Math.round(l.height)}` : '(gone)') });
  }
  const landPaints = landLayer ? (painted.get(landLayer.layerId) || 0) : null, pathsPaints = pathsLayer ? (painted.get(pathsLayer.layerId) || 0) : null;
  const landDelta = landNow && landBefore !== null ? landNow.paintCount - landBefore : null, pathsDelta = pathsNow && pathsBefore !== null ? pathsNow.paintCount - pathsBefore : null;
  ok('P3 the land\'s layer (the bands behind their blur) is painted 0 times while she types', landPaints === 0 && (landDelta === null || landDelta === 0), J({ landPaints, landDelta, painted: owners }));
  ok('P4 the paths\' layer (behind its blur) is painted 0 times while she types', pathsPaints === 0 && (pathsDelta === null || pathsDelta === 0), J({ pathsPaints, pathsDelta, painted: owners }));
  off();
  await app.cdp('LayerTree.disable').catch(() => {});
});

for (const c of checks) console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}${c.pass ? '' : `  [${c.detail}]`}`);
// the record either way: what painted while she typed
for (const c of checks) if (c.pass && /P3|P4/.test(c.name)) console.log(`      ${c.detail}`);
const passed = checks.filter((c) => c.pass).length;
console.log(passed === checks.length && checks.length === EXPECTED ? `NOMAD-N1A-PAINT VERIFY: PASS (${checks.length} checks)` : `NOMAD-N1A-PAINT VERIFY: FAIL (${checks.length - passed} of ${checks.length}, expected ${EXPECTED})`);
process.exit(passed === checks.length && checks.length === EXPECTED ? 0 : 1);

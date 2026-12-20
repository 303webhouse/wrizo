// nomad-n1a-paint.mjs - NOMAD ROUND 2, N1a: THE SOFT GROUND IS NOT PAINTED AGAIN WHILE SHE TYPES (Fable, Dec 19, 9:03 pm, item 2: "The bands now pass through an SVG blur ... and the path through a
// CSS blur. Both sit behind the page she types on. Show that neither layer is painted again while she types: by day at 2560, 200 real keystrokes with the walk's marks advancing, paint counts for the land's
// layer and the paths' layer (zero, or say what repaints and why)").
// Read from the browser's own trace: every RasterTask names the layer whose tile it paints (tileData.layerId), and the layer tree names the node that owns each layer. Two earlier versions measured
// nothing (LayerTree's layerPainted is never sent; this Chrome writes no PaintInvalidationTracking), so this one carries a control (P3) that must see the screen painted while the keys go down.
// The Page is seeded as nomad-s3c-live.mjs seeds its day walk (150 words of a 200-word goal), so the walk's marks stand and advance.
//   P1  by day at 2560 x 1250, Nomad: the land (svg.nomad-land, the bands behind their blur) and the paths (svg.nomad-paths, behind theirs) are on the screen, each on a layer of its own
//   P2  200 real keystrokes (CDP key events) in four runs of 50, a typist's pause after each, land in her page, and the walk's marks advance (more marks on the ground at the end than at the start)
//   P3  the control: the trace sees tiles painted while the keys go down (her words)
//   P4  the land's layer (the bands and their blur) is painted 0 times in the whole window: keys and pauses, marks landing included
//   P5  (the first statement, 'the paths' layer is painted 0 times while the keys go down', was false: a door that joins the path while she types redraws it once. Measured Dec 20: 21 tiles in one pass
//       of 3 ms, 425 ms into the run in which two doors joined; none in the three runs where none did) - P5 now: the paths' layer is never painted by a key. It is painted only in a run in which a door
//       joined the path (its lines changed), and then in one pass (every tile within 50 ms)
// Run: node scripts/harness/nomad-n1a-paint.mjs   (from apps/desktop, dist-web built; the harness job on Actions)
import { withHarness } from '../runtime-verify.mjs';

process.env.WS_FLOURISH = '1';   // the sky (and its walk) is Nomad's flourish; the driver pins flourishes off unless a file asks (nomad-s3c-live.mjs); without it no mark is ever drawn

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const checks = [];
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail });
const J = (x) => JSON.stringify(x);
const EXPECTED = 5;
const PAGE = 'n1a-paint';
const CATS = ['toplevel', 'devtools.timeline', 'disabled-by-default-devtools.timeline', 'disabled-by-default-devtools.timeline.layers', 'cc'];
const WORDS = (n) => Array.from({ length: n }, (_, i) => ['the', 'bell', 'rang', 'at', 'low', 'water', 'and', 'nobody', 'owned', 'up'][i % 10]).join(' ');
// 200 keystrokes in four runs of 50: words, spaces between
const RUNS = (() => { const w = 'the tide went out farther than anyone had seen it go and it did not come back for three days so she walked out past the posts onto the sand and kept on'.split(' '); let s = ''; let i = 0; while (s.length < 200) { s += ' ' + w[i % w.length]; i++; } s = s.slice(0, 200); return [s.slice(0, 50), s.slice(50, 100), s.slice(100, 150), s.slice(150, 200)]; })();

await withHarness(async (app) => {
  // PARKED, NOT DELETED (item141 reads a brace-less arrow's body as running to the next brace, which hid this file's waitFor from it; the successor gives the helper its own braces), verbatim:
  //> const ev = (s) => app.evalJs(s);
  const ev = (s) => { return app.evalJs(s); };
  // opened at 2560 x 1250 (the sky is read again after the room settles, for the record)
  await app.emulateDpr(1, 2560, 1250);
  await app.goto('/');
  await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','4')");
  await app.reload();
  // PARKED, NOT DELETED (L99's guards, item141: the seams below were read before a wait that names them; the successor waits for both), verbatim:
  //> await app.waitFor("!!document.querySelector('.wz-arrival') && !document.querySelector('.wz-splash')", { label: 'Desk', timeout: 20000 });
  await app.waitFor("!!document.querySelector('.wz-arrival') && !document.querySelector('.wz-splash') && typeof window.wrizoCreateJournalPage === 'function' && typeof window.wrizoSetWritingGoal === 'function'", { label: 'Desk and its seams', timeout: 20000 });
  await ev(`window.wrizoCreateJournalPage(${J({ id: PAGE, text: WORDS(150), createdAt: '2026-04-01T00:00:00.000Z', origin: 'loose', source: 'page' })})`);
  await ev("window.wrizoSetWritingGoal({ n: 200, unit: 'words' })");
  await sleep(600);
  await ev(`localStorage.setItem('wrizo-theme','nomad'); localStorage.setItem('wrizo-nomad','1'); localStorage.setItem('wrizo-mode-page-${PAGE}','drafting'); history.replaceState(null,'','/?reorg=1&nomad=1#/page/${PAGE}')`);
  await app.reload();
  await app.waitFor("!!document.querySelector('.forward-only-editor') && !document.querySelector('.wz-splash')", { label: 'the page', timeout: 20000 });
  await ev("document.documentElement.setAttribute('data-room', 'light')");
  await app.waitFor("document.documentElement.getAttribute('data-nomad-room') === 'light'", { timeout: 8000, label: 'the day room' }).catch(() => {});
  await sleep(3200);
  const skyAt = async () => ev("(() => { const s = document.querySelector('svg.nomad-sky'); return { svg: !!s, dents: document.querySelectorAll('.nomad-dent').length, w: innerWidth }; })()");
  const sky1366 = await skyAt();
  await app.emulateDpr(1, 2560, 1250); await sleep(2500);
  const sky2560 = await skyAt();

  // the nodes of the land and the paths, by backend id
  const doc = await app.cdp('DOM.getDocument', { depth: -1 });
  const nodesOf = async (sel) => { const q = await app.cdp('DOM.querySelectorAll', { nodeId: doc.root.nodeId, selector: sel }); const out = []; for (const id of (q.nodeIds || []).slice(0, 800)) { try { out.push((await app.cdp('DOM.describeNode', { nodeId: id })).node.backendNodeId); } catch {} } return out; };
  const landIds = new Set(await nodesOf('svg.nomad-land, svg.nomad-land *')), pathIds = new Set(await nodesOf('svg.nomad-paths, svg.nomad-paths *'));
  // the layer tree, kept up to date through the whole window: every layer the land or the paths ever owned is theirs
  let layers = [];
  const landLayers = new Set(), pathLayers = new Set();
  const own = () => { for (const l of layers) { if (!l.backendNodeId) continue; if (landIds.has(l.backendNodeId)) landLayers.add(String(l.layerId)); if (pathIds.has(l.backendNodeId)) pathLayers.add(String(l.layerId)); } };
  const offL = app.tap((m, p) => { if (m === 'LayerTree.layerTreeDidChange' && p && p.layers) { layers = p.layers; own(); } });
  await app.cdp('LayerTree.enable').catch(() => {}); await sleep(1500);
  const shown = await ev("(() => { const b = (s) => { const e = document.querySelector(s); if (!e) return null; const r = e.getBoundingClientRect(); return getComputedStyle(e).display === 'none' ? 'hidden' : [Math.round(r.width), Math.round(r.height)]; }; return { land: b('svg.nomad-land'), paths: b('svg.nomad-paths'), pathLines: document.querySelectorAll('svg.nomad-paths line').length, theme: document.documentElement.getAttribute('data-theme'), room: document.documentElement.getAttribute('data-nomad-room'), size: [innerWidth, innerHeight] }; })()");
  const at1 = { land: [...landLayers], paths: [...pathLayers], layers: layers.length, sky1366, sky2560, skyHere: await ev("(() => { const s = document.querySelector('svg.nomad-sky'); return { svg: !!s, dents: document.querySelectorAll('.nomad-dent').length, df: document.documentElement.hasAttribute('data-distraction-free'), host: document.getElementById('nomad-sky') ? document.getElementById('nomad-sky').innerHTML.length : null, goalKeys: Object.keys(localStorage).filter((k) => /goal|flourish/i.test(k)) }; })()") };
  ok('P1 by day at 2560 x 1250, Nomad: the land and the paths are on the screen, each on a layer of its own', shown.theme === 'nomad' && shown.room === 'light' && shown.size[0] === 2560 && shown.size[1] === 1250 && Array.isArray(shown.land) && Array.isArray(shown.paths) && shown.pathLines > 0 && landLayers.size > 0 && pathLayers.size > 0,
    J({ ...shown, landNodes: landIds.size, pathNodes: pathIds.size, ...at1 }));

  // her caret at the end of her words, the pointer off the page
  const at = await ev("(() => { const el = document.querySelector('.forward-only-editor'); const r = el.getBoundingClientRect(); return [Math.round(r.left + r.width / 2), Math.round(r.top + Math.min(r.height, 120) / 2)]; })()");
  await app.mouseMove(at[0], at[1]); await app.mouseDown(at[0], at[1]); await app.mouseUp(at[0], at[1]); await sleep(400);
  await app.key('End'); await sleep(200);
  await app.mouseMove(40, 1240); await sleep(2500);
  const words = () => ev("(document.querySelector('.forward-only-editor').innerText.match(/\\S+/g) || []).length");
  const marks = () => ev("document.querySelectorAll('svg.nomad-sky .nomad-dent:not(.nomad-dent-kept)').length");
  const sky = () => ev("(() => { const s = document.querySelector('svg.nomad-sky'); return s ? { goal: s.getAttribute('data-goal'), words: s.getAttribute('data-words'), dents: s.querySelectorAll('.nomad-dent').length } : { none: true, host: !!document.getElementById('nomad-sky') }; })()");
  // what the paths and doors are while the keys go down and after (why the paths' layer is painted, if it is): their lines, their opacity, the writing state
  const look = () => ev("(() => { const p = document.querySelector('svg.nomad-paths'), d = document.querySelector('.nomad-doors'); const sig = p ? [...p.querySelectorAll('line')].map((l) => l.getAttribute('x1') + ',' + l.getAttribute('y1') + ',' + l.getAttribute('x2') + ',' + l.style.strokeWidth).join(';') : ''; let h = 0; for (const c of sig) h = (h * 31 + c.charCodeAt(0)) | 0; return { lines: p ? p.querySelectorAll('line').length : 0, sig: h, pOp: p && getComputedStyle(p).opacity, dOp: d && getComputedStyle(d).opacity, doors: document.querySelectorAll('.nomad-door').length, writing: document.documentElement.getAttribute('data-wz-writing'), lift: document.documentElement.hasAttribute('data-nomad-lift') }; })()");
  const w0 = await words(), m0 = await marks(), s0 = await sky(), l0 = await look();

  // the trace: four runs of 50 keys, each marked in it (console.timeStamp), a typist's pause after each long enough for her progress to be read and the marks to land
  await app.cdp('Tracing.start', { traceConfig: { includedCategories: CATS, recordMode: 'recordContinuously' }, transferMode: 'ReturnAsStream' });
  await sleep(500);
  const steps = [];
  for (let r = 0; r < RUNS.length; r++) {
    await ev(`console.timeStamp('n1a-keys-${r}-on')`);
    const ws = RUNS[r].split(/(?= )/); let mid = null;
    for (let i = 0; i < ws.length; i++) { await app.typeKeys(ws[i]); await sleep(110); if (i === Math.floor(ws.length / 2)) mid = await look(); }
    await sleep(250);
    await ev(`console.timeStamp('n1a-keys-${r}-off')`);
    await sleep(3200);   // her pause: the save, then the reading 1.5 s after it, then the marks
    steps.push({ words: await words(), marks: await marks(), mid, after: await look() });
  }
  const done = app.waitEvent('Tracing.tracingComplete', 30000);
  await app.cdp('Tracing.end');
  const tc = await done;
  offL(); await app.cdp('LayerTree.disable').catch(() => {});
  let evs = [];
  if (tc && tc.stream) {
    let s = '';
    for (;;) { const r = await app.cdp('IO.read', { handle: tc.stream, size: 4 << 20 }); s += r.base64Encoded ? Buffer.from(r.data, 'base64').toString('utf8') : r.data; if (r.eof) break; }
    await app.cdp('IO.close', { handle: tc.stream });
    try { const j = JSON.parse(s); evs = Array.isArray(j) ? j : (j.traceEvents || []); } catch {}
  }
  const w1 = await words(), m1 = await marks();
  ok('P2 200 real keystrokes in four runs land in her page, and the walk\'s marks advance', RUNS.join('').length === 200 && w1 - w0 >= 30 && m1 > m0, J({ keys: RUNS.join('').length, w0, w1, m0, m1, s0, l0, steps }));

  // the windows the keys went down in
  const stamp = (msg) => { const e = evs.find((x) => x.name === 'TimeStamp' && x.args && x.args.data && x.args.data.message === msg); return e ? e.ts : null; };
  const wins = RUNS.map((_, r) => [stamp(`n1a-keys-${r}-on`), stamp(`n1a-keys-${r}-off`)]).filter(([a, b]) => a !== null && b !== null);
  const inKeys = (ts) => wins.some(([a, b]) => ts >= a && ts <= b);
  const t0 = wins.length ? wins[0][0] : 0, tEnd = evs.reduce((m, e) => Math.max(m, e.ts || 0), 0);
  const raster = evs.filter((e) => e.name === 'RasterTask' && e.ts >= t0 && e.args && e.args.tileData);
  const layerOf = (e) => { const d = e.args.tileData; const id = d.layerId ?? (d.tileId && d.tileId.layerId); return id === undefined ? null : String(id); };
  const byLayer = (pick) => { const t = {}; for (const e of raster.filter(pick)) { const k = layerOf(e) ?? 'no layer id'; t[k] = (t[k] || 0) + 1; } return t; };
  const keysT = byLayer((e) => inKeys(e.ts)), pauseT = byLayer((e) => !inKeys(e.ts));
  const sum = (t, ids) => [...ids].reduce((a, id) => a + (t[id] || 0), 0);
  const total = (t) => Object.values(t).reduce((a, n) => a + n, 0);
  // who owns the other layers painted (for the record: what repaints and why)
  const owners = {};
  for (const id of new Set([...Object.keys(keysT), ...Object.keys(pauseT)])) {
    const l = layers.find((x) => String(x.layerId) === id);
    let o = l ? `(no node) ${Math.round(l.width)}x${Math.round(l.height)}` : 'gone';
    if (l && l.backendNodeId) { try { const d = await app.cdp('DOM.describeNode', { backendNodeId: l.backendNodeId }); const a = d.node.attributes || []; const ci = a.indexOf('class'), ii = a.indexOf('id'); o = d.node.nodeName.toLowerCase() + (ii >= 0 ? '#' + a[ii + 1] : '') + (ci >= 0 ? '.' + String(a[ci + 1]).split(/\s+/).slice(0, 2).join('.') : ''); } catch { o = 'node ' + l.backendNodeId; } }
    owners[id] = { owner: o, keys: keysT[id] || 0, pauses: pauseT[id] || 0 };
  }
  const sample = raster.length ? J(raster[0].args.tileData).slice(0, 200) : null;
  // the paths' paints run by run: how many, and how long after the run's first key the first and last fell (a door joining at a pause, or the first key's writing state)
  const perRun = wins.map(([a, b], r) => { const p = raster.filter((e) => pathLayers.has(layerOf(e)) && e.ts >= a && e.ts <= b).map((e) => Math.round((e.ts - a) / 1000)); const d = raster.filter((e) => e.ts >= a && e.ts <= b && owners[layerOf(e)] && /nomad-door/.test(owners[layerOf(e)].owner)).map((e) => Math.round((e.ts - a) / 1000)); return { run: r, paths: p.length, firstMs: p.length ? Math.min(...p) : null, lastMs: p.length ? Math.max(...p) : null, doors: d.length, doorsFirstMs: d.length ? Math.min(...d) : null }; });
  const record = { perRun, windows: wins.length, rasterTasks: raster.length, landLayers: [...landLayers], pathLayers: [...pathLayers], owners, sample, spanMs: Math.round((tEnd - t0) / 1000) };
  ok('P3 the control: the trace sees tiles painted while the keys go down (her words)', wins.length === 4 && total(keysT) >= 4 && !keysT['no layer id'], J(record));
  ok('P4 the land\'s layer (the bands and their blur) is painted 0 times in the whole window, keys and pauses, marks landing included', wins.length === 4 && raster.length > 0 && landLayers.size > 0 && sum(keysT, landLayers) === 0 && sum(pauseT, landLayers) === 0,
    J({ land: { keys: sum(keysT, landLayers), pauses: sum(pauseT, landLayers) }, ...record }));
  const changed = steps.map((s, r) => { const before = r === 0 ? l0 : steps[r - 1].after; return !!before && !!s.mid && !!s.after && (before.sig !== s.mid.sig || s.mid.sig !== s.after.sig); });
  const onePass = perRun.every((p, r) => p.paths === 0 || (changed[r] && p.lastMs - p.firstMs <= 50));
  ok('P5 the paths\' layer is never painted by a key: only in a run in which a door joined the path, and then in one pass (50 ms)', wins.length === 4 && raster.length > 0 && pathLayers.size > 0 && onePass,
    J({ paths: { keys: sum(keysT, pathLayers), pauses: sum(pauseT, pathLayers), changed }, ...record }));
});

for (const c of checks) console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}${c.pass ? '' : `  [${c.detail}]`}`);
// the record either way: what was painted, while the keys went down and at her pauses
for (const c of checks) if (c.pass) console.log(`      ${c.name.slice(0, 3)} ${c.detail}`);
const passed = checks.filter((c) => c.pass).length;
console.log(passed === checks.length && checks.length === EXPECTED ? `NOMAD-N1A-PAINT VERIFY: PASS (${checks.length} checks)` : `NOMAD-N1A-PAINT VERIFY: FAIL (${checks.length - passed} of ${checks.length}, expected ${EXPECTED})`);
process.exit(passed === checks.length && checks.length === EXPECTED ? 0 : 1);

// nomad-n1a-paint.mjs - NOMAD ROUND 2, N1a: THE SOFT GROUND IS NOT PAINTED AGAIN WHILE SHE TYPES (Fable, Dec 19, 9:03 pm, item 2: "The bands now pass through an SVG blur ... and the path through a
// CSS blur. Both sit behind the page she types on. Show that neither layer is painted again while she types: by day at 2560, 200 real keystrokes with the walk's marks advancing, paint counts for the land's
// layer and the paths' layer (zero, or say what repaints and why)").
// Read from the browser's own trace (the paint invalidations Chrome records, each naming the node it repaints: the pattern of arbor-keyflip.mjs), not from a guess. The first version read LayerTree's
// layerPainted, which this Chrome never sends: it saw no paint anywhere, her page included, so its "0" said nothing. This one carries a control (P3) that must see her own words repainted.
//   P1  by day at 2560 x 1250, Nomad: the land (svg.nomad-land, the bands behind their blur) and the paths (svg.nomad-paths, behind theirs) are on the screen (the layers they stand on are recorded)
//   P2  200 real keystrokes (CDP key events) in four runs of 50, a typist's pause after each, land in her page, and the walk's marks advance (more marks on the ground at the end than at the start)
//   P3  the control: the trace sees her typing (paint invalidations inside her page while the keys go down)
//   P4  the land (the bands and their blur) is painted 0 times in the whole window: keys and pauses, marks landing included
//   P5  the paths are painted 0 times while the keys go down (what the paths repaint at her pauses, when the doors they run through change, is recorded beside it, with its count)
// Run: node scripts/harness/nomad-n1a-paint.mjs   (from apps/desktop, dist-web built; the harness job on Actions)
import { withHarness } from '../runtime-verify.mjs';

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const checks = [];
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail });
const J = (x) => JSON.stringify(x);
const EXPECTED = 5;
const PAGE = 'n1a-paint';
const CATS = ['toplevel', 'devtools.timeline', 'disabled-by-default-devtools.timeline', 'disabled-by-default-devtools.timeline.invalidationTracking'];
const WORDS = (n) => Array.from({ length: n }, (_, i) => ['the', 'bell', 'rang', 'at', 'low', 'water', 'and', 'nobody', 'owned', 'up'][i % 10]).join(' ');
// 200 keystrokes in four runs of 50: words, spaces between
const RUNS = (() => { const w = 'the tide went out farther than anyone had seen it go and it did not come back for three days so she walked out past the posts onto the sand and kept on'.split(' '); let s = ''; let i = 0; while (s.length < 200) { s += ' ' + w[i % w.length]; i++; } s = s.slice(0, 200); return [s.slice(0, 50), s.slice(50, 100), s.slice(100, 150), s.slice(150, 200)]; })();
const CLASSIFY = `function () { const e = this.nodeType === 1 ? this : this.parentElement; if (!e) return 'detached'; if (e.closest('svg.nomad-land')) return 'land'; if (e.closest('svg.nomad-paths')) return 'paths';
  if (e.closest('svg.nomad-sky')) return 'sky (the marks)'; if (e.closest('.forward-only-editor')) return 'her page'; if (e.closest('#nomad-room')) return 'room';
  const c = e.className && e.className.baseVal !== undefined ? e.className.baseVal : String(e.className || ''); return 'other: ' + e.tagName.toLowerCase() + (c ? '.' + c.split(/\\s+/)[0] : ''); }`;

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
  await sleep(3500);

  // P1: both on the screen; the layers they stand on, from the layer tree, for the record
  const doc = await app.cdp('DOM.getDocument', { depth: -1 });
  const nodesOf = async (sel) => { const q = await app.cdp('DOM.querySelectorAll', { nodeId: doc.root.nodeId, selector: sel }); const out = []; for (const id of (q.nodeIds || []).slice(0, 800)) { try { out.push((await app.cdp('DOM.describeNode', { nodeId: id })).node.backendNodeId); } catch {} } return out; };
  const landIds = new Set(await nodesOf('svg.nomad-land, svg.nomad-land *')), pathIds = new Set(await nodesOf('svg.nomad-paths, svg.nomad-paths *'));
  let layers = [];
  const offL = app.tap((m, p) => { if (m === 'LayerTree.layerTreeDidChange' && p && p.layers) layers = p.layers; });
  await app.cdp('LayerTree.enable').catch(() => {}); await sleep(1200); offL(); await app.cdp('LayerTree.disable').catch(() => {});
  const onLayer = (ids) => layers.filter((l) => l.backendNodeId && ids.has(l.backendNodeId)).map((l) => `${l.layerId} ${Math.round(l.width)}x${Math.round(l.height)}`);
  const shown = await ev("(() => { const b = (s) => { const e = document.querySelector(s); if (!e) return null; const r = e.getBoundingClientRect(); return getComputedStyle(e).display === 'none' ? 'hidden' : [Math.round(r.width), Math.round(r.height)]; }; return { land: b('svg.nomad-land'), paths: b('svg.nomad-paths'), pathLines: document.querySelectorAll('svg.nomad-paths line').length, theme: document.documentElement.getAttribute('data-theme'), room: document.documentElement.getAttribute('data-nomad-room'), size: [innerWidth, innerHeight] }; })()");
  ok('P1 by day at 2560 x 1250, Nomad: the land and the paths are on the screen', shown.theme === 'nomad' && shown.room === 'light' && shown.size[0] === 2560 && shown.size[1] === 1250 && Array.isArray(shown.land) && Array.isArray(shown.paths) && shown.pathLines > 0 && landIds.size > 1 && pathIds.size > 1,
    J({ ...shown, landNodes: landIds.size, pathNodes: pathIds.size, landLayer: onLayer(landIds), pathsLayer: onLayer(pathIds), layers: layers.length }));

  // her caret at the end of her words, the pointer off the page
  const at = await ev("(() => { const el = document.querySelector('.forward-only-editor'); const r = el.getBoundingClientRect(); return [Math.round(r.left + r.width / 2), Math.round(r.top + Math.min(r.height, 120) / 2)]; })()");
  await app.mouseMove(at[0], at[1]); await app.mouseDown(at[0], at[1]); await app.mouseUp(at[0], at[1]); await sleep(400);
  await app.key('End'); await sleep(200);
  await app.mouseMove(40, 1240); await sleep(2500);
  const words = () => ev("(document.querySelector('.forward-only-editor').innerText.match(/\\S+/g) || []).length");
  const marks = () => ev("document.querySelectorAll('svg.nomad-sky .nomad-dent:not(.nomad-dent-kept)').length");
  const sky = () => ev("(() => { const s = document.querySelector('svg.nomad-sky'); return s ? { goal: s.getAttribute('data-goal'), words: s.getAttribute('data-words'), dents: s.querySelectorAll('.nomad-dent').length, kids: s.children.length } : { none: true, host: !!document.getElementById('nomad-sky'), df: document.documentElement.getAttribute('data-wz-df') }; })()");
  const w0 = await words(), m0 = await marks();

  // the trace: four runs of 50 keys, each marked in the trace (console.timeStamp), a typist's pause after each long enough for her progress to be read and the marks to land
  await app.cdp('Tracing.start', { traceConfig: { includedCategories: CATS, recordMode: 'recordContinuously' }, transferMode: 'ReturnAsStream' });
  await sleep(500);
  const steps = [];
  for (let r = 0; r < RUNS.length; r++) {
    await ev(`console.timeStamp('n1a-keys-${r}-on')`);
    for (const word of RUNS[r].split(/(?= )/)) { await app.typeKeys(word); await sleep(110); }
    await sleep(250);
    await ev(`console.timeStamp('n1a-keys-${r}-off')`);
    await sleep(3200);   // her pause: the save, then the reading 1.5 s after it, then the marks
    steps.push({ words: await words(), marks: await marks(), sky: await sky() });
  }
  const done = app.waitEvent('Tracing.tracingComplete', 30000);
  await app.cdp('Tracing.end');
  const tc = await done;
  let evs = [];
  if (tc && tc.stream) {
    let s = '';
    for (;;) { const r = await app.cdp('IO.read', { handle: tc.stream, size: 4 << 20 }); s += r.base64Encoded ? Buffer.from(r.data, 'base64').toString('utf8') : r.data; if (r.eof) break; }
    await app.cdp('IO.close', { handle: tc.stream });
    try { const j = JSON.parse(s); evs = Array.isArray(j) ? j : (j.traceEvents || []); } catch {}
  }
  const w1 = await words(), m1 = await marks();
  ok('P2 200 real keystrokes in four runs land in her page, and the walk\'s marks advance', RUNS.join('').length === 200 && w1 - w0 >= 30 && m1 > m0, J({ keys: RUNS.join('').length, w0, w1, m0, m1, steps }));

  // the windows the keys went down in
  const stamp = (msg) => { const e = evs.find((x) => x.name === 'TimeStamp' && x.args && x.args.data && x.args.data.message === msg); return e ? e.ts : null; };
  const wins = RUNS.map((_, r) => [stamp(`n1a-keys-${r}-on`), stamp(`n1a-keys-${r}-off`)]).filter(([a, b]) => a !== null && b !== null);
  const inKeys = (ts) => wins.some(([a, b]) => ts >= a && ts <= b);
  const inv = evs.filter((e) => /^(Paint|Raster)InvalidationTracking$/.test(e.name) && e.args && e.args.data && e.args.data.nodeId);
  // whose node each invalidation repaints: the land's and the paths' own nodes as they stood (caught even if a node was since taken away), else asked of the page now
  const where = new Map();
  for (const id of new Set(inv.map((e) => e.args.data.nodeId))) { if (landIds.has(id)) where.set(id, 'land'); else if (pathIds.has(id)) where.set(id, 'paths'); }
  const rest = [...new Set(inv.map((e) => e.args.data.nodeId))].filter((id) => !where.has(id)).slice(0, 400);
  if (rest.length) {
    let pushed = { nodeIds: [] };
    try { pushed = await app.cdp('DOM.pushNodesByBackendIdsToFrontend', { backendNodeIds: rest }); } catch {}
    for (let i = 0; i < rest.length; i++) {
      const nid = (pushed.nodeIds || [])[i];
      if (!nid) { where.set(rest[i], 'gone (taken away since)'); continue; }
      try { const o = await app.cdp('DOM.resolveNode', { nodeId: nid }); const r = await app.cdp('Runtime.callFunctionOn', { objectId: o.object.objectId, functionDeclaration: CLASSIFY, returnByValue: true }); where.set(rest[i], r.result.value); } catch { where.set(rest[i], 'unread'); }
    }
  }
  const tally = (pick) => { const t = {}; for (const e of inv.filter(pick)) { const k = where.get(e.args.data.nodeId) || 'unread'; t[k] = (t[k] || 0) + 1; } return t; };
  const keysT = tally((e) => inKeys(e.ts)), pauseT = tally((e) => !inKeys(e.ts));
  const why = (k) => [...new Set(inv.filter((e) => where.get(e.args.data.nodeId) === k).map((e) => `${e.args.data.reason || '?'} ${String(e.args.data.nodeName || '').slice(0, 40)}`))].slice(0, 6);
  // what the trace holds, for the record (which paint events this Chrome writes, and what each carries)
  const names = {}; for (const e of evs) if (/Invalidat|Paint|Raster|Layeriz|Commit/.test(e.name)) { const k = e.name; if (!names[k]) names[k] = { n: 0, keys: Object.keys((e.args && e.args.data) || e.args || {}).slice(0, 8).join(',') }; names[k].n++; }
  const record = { windows: wins.length, invalidations: inv.length, events: evs.length, whileKeys: keysT, atPauses: pauseT, names };
  ok('P3 the control: the trace sees her typing (her page repainted while the keys go down)', wins.length === 4 && (keysT['her page'] || 0) >= 20, J(record));
  ok('P4 the land (the bands and their blur) is painted 0 times in the whole window, keys and pauses, marks landing included', wins.length === 4 && inv.length > 0 && !keysT.land && !pauseT.land, J({ land: { keys: keysT.land || 0, pauses: pauseT.land || 0, why: why('land') }, ...record }));
  ok('P5 the paths are painted 0 times while the keys go down (their repaints at her pauses are recorded)', wins.length === 4 && inv.length > 0 && !keysT.paths, J({ paths: { keys: keysT.paths || 0, pauses: pauseT.paths || 0, why: why('paths') }, ...record }));
});

for (const c of checks) console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}${c.pass ? '' : `  [${c.detail}]`}`);
// the record either way: what was painted, while the keys went down and at her pauses
for (const c of checks) if (c.pass && /^P[1-5]/.test(c.name)) console.log(`      ${c.name.slice(0, 3)} ${c.detail}`);
const passed = checks.filter((c) => c.pass).length;
console.log(passed === checks.length && checks.length === EXPECTED ? `NOMAD-N1A-PAINT VERIFY: PASS (${checks.length} checks)` : `NOMAD-N1A-PAINT VERIFY: FAIL (${checks.length - passed} of ${checks.length}, expected ${EXPECTED})`);
process.exit(passed === checks.length && checks.length === EXPECTED ? 0 : 1);

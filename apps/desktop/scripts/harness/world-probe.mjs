// A PROBE, NEVER MERGED (PRESETS-B; Fable, Dec 23, today-dec23.md): the World room's first check. Can three of her Boards stand live side by side as the split's light panels, at 2560 and at 1366, without the
// Page's side loading anything? It measures and says; only what would stop the answer fails a line.
import { withHarness } from '../runtime-verify.mjs';

Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const J = JSON.stringify;
const checks = [];
const ok = (name, pass, detail = '') => { checks.push({ name, pass: !!pass }); console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${detail ? `  [${(typeof detail === 'string' ? detail : J(detail)).slice(0, 1400)}]` : ''}`); };

const def = (id, name, fields = []) => ({ id: `kind-${id}`, kind: 'connection', x: 0, y: 0, w: 0, h: 0, z: 0, cardKindDef: { id, name, fields } });
const cards = (prefix, n, kind) => Array.from({ length: n }, (_, i) => ({ id: `${prefix}${i}`, kind: 'text', x: (i % 5) * 0.19 + 0.02, y: Math.floor(i / 5) * 0.11 + 0.02, w: 0.17, h: 0.09, z: 1, text: `${prefix} ${i}\nA line of her own words about this one, long enough to wrap twice on a small Card.`, ...(kind ? { cardKind: kind, fields: { role: 'Harbourmaster', from: 'Varn' } } : {}) }));
const BOARDS = {
  map: cards('Cove', 60),
  people: [def('person', 'Person', [{ id: 'role', name: 'Role', type: 'text' }, { id: 'from', name: 'From', type: 'text' }]), ...cards('Jonah', 40, 'person')],
  places: [def('studio-place', 'Place', [{ id: 'from', name: 'Where', type: 'text' }]), ...cards('Quay', 30, 'studio-place')],
};

await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  const fresh = async () => { await ev('window.__was = 1; null'); await app.reload(); await app.waitFor("!window.__was && document.readyState === 'complete' && typeof window.wrizoCreateJournalPage === 'function' && !!window.wrizoTheme && !!localStorage.getItem('wz.owner')", { label: 'a new document, signed in', timeout: 45000 }); };
  const JS = "performance.getEntriesByType('resource').filter((e) => /\\.(js|css)(\\?|$)/.test(e.name)).map((e) => [e.name.split('/').pop().split('?')[0], Math.round((e.decodedBodySize || 0) / 1024)])";
  const RAF = "window.__f = []; window.__on = true; (function tick(last) { requestAnimationFrame((t) => { if (!window.__on) return; if (last) window.__f.push(t - last); tick(t); }); })(0); null";
  const frames = () => ev("window.__on = false; (() => { const f = window.__f.slice().sort((a, b) => a - b); return f.length ? { n: f.length, median: Math.round(f[f.length >> 1]), worst: Math.round(f[f.length - 1]) } : null; })()");
  const centre = (sel) => ev(`(() => { const e = document.querySelector(${J(sel)}); if (!e) return null; const r = e.getBoundingClientRect(); return { x: Math.round(r.left + Math.min(r.width, 60) / 2), y: Math.round(r.top + Math.min(r.height, 24) / 2) }; })()`);
  const stored = () => ev(`(() => { const es = JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]'); const of = (id) => JSON.stringify((es.find((e) => e.id === id) || {}).boxes || []); return { map: of('w-map'), people: of('w-people'), places: of('w-places') }; })()`);
  const changed = (a, b) => ['map', 'people', 'places'].filter((k) => a[k] !== b[k]);

  for (const [width, height] of [[2560, 1250], [1366, 768]]) {
    await app.emulateDpr(1, width, height);
    await ev("location.hash = '#/'; null"); await sleep(400);
    await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-first-run-done','1'); localStorage.setItem('wrizo-splash-hold','50'); null");
    await fresh();
    await ev(`(() => { const W = window; const p = W.wrizoCreateProject('The Cove');
      W.wrizoCreateJournalPage({ id: 'w-page', text: 'A page.', projectId: p.id, origin: 'project', source: 'page', createdAt: '2026-04-01T00:00:00.000Z' });
      ${Object.entries(BOARDS).map(([k, boxes]) => `W.wrizoCreateJournalPage({ id: 'w-${k}', text: ${J(k)}, pageType: 'board', projectId: p.id, origin: 'project', source: 'page', createdAt: '2026-04-02T00:00:00.000Z', boxes: ${J(boxes)} });`).join(' ')}
      W.wrizoFlushNow(); return null; })()`);
    await ev("window.wrizoTheme.set('machina'); history.replaceState(null, '', '/?reorg=1&plans=1#/page/w-page'); null");
    await fresh();
    await app.waitFor("!!document.querySelector('.forward-only-editor') && !document.querySelector('.wz-splash')", { label: 'the page', timeout: 60000 });
    await sleep(2500);
    const onPage = await ev(JS);
    const before = await ev('({ nodes: document.getElementsByTagName("*").length, heap: Math.round((performance.memory?.usedJSHeapSize || 0) / 1048576) })');
    const t0 = await ev("window.__t0 = performance.now(); location.hash = '#/world-probe?b=w-map,w-people,w-places'; window.__t0");
    await app.waitFor("document.querySelectorAll('[data-world-panel] [data-split-box]').length >= 130", { label: 'three panels drawn', timeout: 30000 });
    const ms = await ev(`Math.round(performance.now() - ${t0})`);
    await sleep(1500);
    const loaded = (await ev(JS)).filter(([n]) => !onPage.some(([m]) => m === n));
    const panels = await ev("Array.from(document.querySelectorAll('[data-world-panel]')).map((p) => { const wr = p.querySelector('[data-split-board-wrap]').getBoundingClientRect(); const seen = Array.from(p.querySelectorAll('[data-split-box]')).filter((b) => { const r = b.getBoundingClientRect(); return r.right > wr.left && r.left < wr.right && r.bottom > wr.top && r.top < wr.bottom; }).length; const first = p.querySelector('[data-split-box]').getBoundingClientRect(); return { w: Math.round(p.getBoundingClientRect().width), cards: p.querySelectorAll('[data-split-box]').length, seen, cardW: Math.round(first.width), scale: p.querySelector('[data-split-board]').dataset.scale }; })");
    const after = await ev('({ nodes: document.getElementsByTagName("*").length, heap: Math.round((performance.memory?.usedJSHeapSize || 0) / 1048576), over: document.documentElement.scrollWidth - innerWidth })');
    console.log(`NOTE  [${width}] three panels drawn in ${ms} ms (with the wait's own steps); panels ${J(panels)}; elements ${before.nodes} on the Page, ${after.nodes} with the room; heap ${before.heap} -> ${after.heap} MB`);
    console.log(`NOTE  [${width}] JS and CSS the Page had loaded: ${onPage.length} files, ${onPage.reduce((a, [, k]) => a + k, 0)} KB; loaded only when the room opened: ${J(loaded)}`);
    ok(`P1 [${width}] three Boards stand side by side, every Card drawn, nothing wider than the window`, panels.length === 3 && J(panels.map((p) => p.cards)) === J([60, 40, 30]) && after.over <= 0, { panels, over: after.over });
    ok(`P2 [${width}] the room loads one small file of its own; the panel and its Cards were already there with the Page`, loaded.length <= 1 && loaded.every(([, kb]) => kb <= 5), loaded);

    // a drag in the middle panel
    await ev("localStorage.getItem('x'); null");
    const s0 = await stored();
    const at = await centre('[data-world-panel="w-people"] [data-split-box="Jonah0"]');
    await ev(RAF);
    await app.mouseMove(at.x, at.y); await app.mouseDown(at.x, at.y);
    for (let i = 1; i <= 24; i += 1) { await app.mouseMove(at.x + i * 3, at.y + i * 2, { buttons: 1 }); await sleep(16); }
    await app.mouseUp(at.x + 72, at.y + 48);
    await sleep(900);
    const drag = await frames();
    await ev('window.wrizoFlushNow(); null');
    const s1 = await stored();
    ok(`P3 [${width}] a drag in one panel moves that Board's Card and no other Board`, J(changed(s0, s1)) === J(['people']), { changed: changed(s0, s1), frames: drag });

    // the wheel over one panel
    const scales = () => ev("Array.from(document.querySelectorAll('[data-split-board]')).map((b) => b.dataset.scale)");
    const z0 = await scales();
    await ev("(() => { const w = document.querySelector('[data-world-panel=\"w-map\"] [data-split-board-wrap]'); const r = w.getBoundingClientRect(); w.dispatchEvent(new WheelEvent('wheel', { ctrlKey: true, deltaY: -200, clientX: r.left + 40, clientY: r.top + 40, bubbles: true, cancelable: true })); return null; })()");
    await sleep(500);
    const z1 = await scales();
    ok(`P4 [${width}] each panel keeps its own zoom`, z1[0] !== z0[0] && z1[1] === z0[1] && z1[2] === z0[2], { z0, z1 });

    // words typed in the third panel
    await ev("(() => { const b = document.querySelector('[data-world-panel=\"w-places\"] [data-split-box=\"Quay0\"]'); const r = b.getBoundingClientRect(); b.dispatchEvent(new MouseEvent('dblclick', { bubbles: true, cancelable: true, clientX: r.left + 10, clientY: r.top + 10 })); return null; })()");
    await sleep(900);
    const open = await ev("!!document.querySelector('[role=dialog] [contenteditable=true], [role=dialog] textarea')");
    const s2 = await stored();
    await ev(RAF);
    for (const ch of ' and more words here') { await app.type(ch); await sleep(40); }
    const typing = await frames();
    await sleep(1400);
    await ev('window.wrizoFlushNow(); null');
    const s3 = await stored();
    ok(`P5 [${width}] a Card's words are edited in its panel and only its Board is written`, open && J(changed(s2, s3)) === J(['places']), { open, changed: changed(s2, s3), frames: typing });
  }
});

const failed = checks.filter((c) => !c.pass).length;
console.log(`\nWORLD-PROBE VERIFY: ${failed ? `FAIL - ${failed}/${checks.length} failed` : `PASS (${checks.length} checks)`}`);
process.exit(failed ? 1 : 0);

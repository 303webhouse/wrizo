// SCRIPT batch 3, item 14: THE SCENE LIST (the review's finding 18; Fable, Nov 30, 5:50 pm). A script had no list of its scenes and no way to move one: Ctrl+A takes one line and a selection cannot
// cross lines, so a scene could not even be cut and pasted. Machina, ?reorg=1, seeded through the app's own seams; the real list, keys, drag events and mouse.
//
// THE LIST  L1  the open Section's scenes show, in order, in capitals; each other screenplay Section has its fold, closed; a prose and an empty one have none
//           L2  a loose screenplay page lists its own
// FOLDS     G1  a closed Section's fold opens its scenes (Fable, Nov 30, 9:18 pm: the one she is in starts open, the others closed unless she opened them before)
//           G2  opened before: it is still open when she comes back, on this device
//           G3  a Section that was open only because she was in it is closed from another
//           G4  closed again, it stays closed
//           G5  she can close the Section she is in, and it starts open again next time
// JUMP      J1  a scene of the open Section: the caret is at the start of its slugline, in view
//           J2  a scene of another Section: that Section opens, the caret at that slugline
// KEYS      K1  Alt+Down moves a scene below the next with all its lines; the lines above the first slugline stay on top; the Sections do not move
//           K2  Undo on the line under the list puts the script back as it was
//           K3  Alt+Down on a Section's last scene puts it first in the next screenplay Section, past a prose one
//           K4  Undo puts both Sections back
// DRAG      D1  a scene dropped on another's upper half moves before it, and the open page shows the new order
//           D2  a scene dropped on an empty Section's row moves there, and leaves no blank heading above itself
// SAFE      W1  across Sections the destination is written before the source: between the two the scene is in both
//           F1  what a scene carries beyond its lines travels with it
//           T1  a letter typed after a move is saved onto the new order, and brings nothing back
//
// Run (repo root; the Actions harness, or a box turn):  node apps/desktop/scripts/harness/script-scene-list.mjs
import { withHarness } from '../runtime-verify.mjs';

process.env.WS_PLACE = '1';
process.env.WS_MACHINA2 = 'default';
process.env.WS_REORG = '1';
const checks = [];
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail: typeof detail === 'string' ? detail : JSON.stringify(detail) });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const q = (s) => JSON.stringify(s);
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);

const ALL = "(JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]'))";
const SCRIPT = (id) => `(() => { if (window.wrizoFlushNow) window.wrizoFlushNow(); return ${ALL}.find((x) => x.id === ${q(id)})?.script || null; })()`;
const LISTS = "Object.fromEntries([...document.querySelectorAll('.wz-sliver [data-scene-list]')].map((l) => [l.getAttribute('data-scene-list'), [...l.querySelectorAll('[data-scene]')].map((b) => (b.textContent || '').trim())]))";
const FOLDS = "Object.fromEntries([...document.querySelectorAll('.wz-sliver [data-scene-fold]')].map((b) => [b.getAttribute('data-scene-fold'), b.getAttribute('aria-expanded')]))";
const LABELS = "[...document.querySelectorAll('.wz-sliver [data-scene-fold]')].map((b) => b.getAttribute('aria-label'))";
const SAID = "(document.querySelector('.wz-sliver [data-row-said]') || {}).textContent || ''";
const AT = `(() => { const a = document.querySelector('.script-el-active'); if (!a) return null; const s = getSelection(); let offset = null; if (s.rangeCount && a.contains(s.anchorNode)) { const r = document.createRange(); r.selectNodeContents(a); r.setEnd(s.anchorNode, s.anchorOffset); offset = r.toString().length; }
  const box = a.getBoundingClientRect(); let view = { top: 0, bottom: innerHeight }; for (let p = a.parentElement; p; p = p.parentElement) { const o = getComputedStyle(p).overflowY; if (o === 'auto' || o === 'scroll') { view = p.getBoundingClientRect(); break; } }
  return { text: a.textContent, offset, focused: document.activeElement === a, inView: box.top >= view.top - 1 && box.bottom <= view.bottom + 1, hash: location.hash }; })()`;
const lines = (script) => (script?.scenes ?? []).flatMap((s) => [s.heading, ...s.body]).map((e) => e.text);
const heads = (script) => (script?.scenes ?? []).filter((s) => s.heading.t === 'scene').map((s) => s.heading.id);

await withHarness(async (app) => {
  const press = async (sel) => {
    const p = await app.evalJs(`(() => { const e = document.querySelector(${q(sel)}); if (!e || e.disabled) return null; e.scrollIntoView({ block: 'nearest' }); const r = e.getBoundingClientRect(); const x = Math.round(r.left + r.width / 2), y = Math.round(r.top + r.height / 2); const h = document.elementFromPoint(x, y); return { x, y, hit: !!h && (h === e || e.contains(h)) }; })()`);
    if (!p || !p.hit) return false;
    await app.cdp('Input.dispatchMouseEvent', { type: 'mouseMoved', x: p.x, y: p.y, buttons: 0, pointerType: 'mouse' });
    await app.cdp('Input.dispatchMouseEvent', { type: 'mousePressed', x: p.x, y: p.y, button: 'left', buttons: 1, clickCount: 1, pointerType: 'mouse' });
    await app.cdp('Input.dispatchMouseEvent', { type: 'mouseReleased', x: p.x, y: p.y, button: 'left', buttons: 0, clickCount: 1, pointerType: 'mouse' });
    await sleep(300);
    return true;
  };
  const sectionsTab = async () => {
    if (!(await app.evalJs("document.querySelector('.wz-sliver')?.getAttribute('data-open') === 'true'"))) { await press('.wz-sliver-grip'); await sleep(600); }
    await press('#wz-sliver-tab-parts'); await sleep(400);
  };
  const openPage = async (id) => {
    await app.waitFor('!!window.wrizoTheme', { label: 'the theme seam', timeout: 20000 });
    await app.evalJs(`window.wrizoFlushNow(); window.wrizoTheme.set('machina'); history.replaceState(null, '', '/?reorg=1&arbor2=0#/page/${id}'); null`);
    await app.reload();
    await app.waitFor("!!document.querySelector('.script-sheet .script-el')", { label: 'the page', timeout: 15000 }).catch(() => {});
    await app.evalJs('document.fonts.ready.then(() => null)');
    await sleep(900);
    await sectionsTab();
  };
  const scene = (id) => `.wz-sliver [data-scene="${id}"]`;
  const altKey = async (id, key, vk) => {
    const there = await app.evalJs(`(() => { const b = document.querySelector(${q(scene(id))}); if (!b) return false; b.focus(); return true; })()`);
    if (!there) return false;
    const p = { key, code: key, windowsVirtualKeyCode: vk, nativeVirtualKeyCode: vk, modifiers: 1 };
    await app.cdp('Input.dispatchKeyEvent', { type: 'rawKeyDown', ...p });
    await app.cdp('Input.dispatchKeyEvent', { type: 'keyUp', ...p });
    await sleep(700);
    return true;
  };
  const down = (id) => altKey(id, 'ArrowDown', 40);
  const undo = async () => { const pressed = await press('.wz-sliver [data-parts-undo]'); await sleep(600); return pressed; };
  // a drag as the list reads one: dragstart on the scene, over and drop on the target at `frac` of its height, dragend
  const drag = async (from, target, frac) => {
    const r = await app.evalJs(`(() => { const s = document.querySelector(${q(scene(from))}), t = document.querySelector(${q(target)}); if (!s || !t) return null; const dt = new DataTransfer(); const at = (el, f) => { const b = el.getBoundingClientRect(); return { clientX: b.left + b.width / 2, clientY: b.top + b.height * f }; };
      s.dispatchEvent(new DragEvent('dragstart', { bubbles: true, cancelable: true, dataTransfer: dt, ...at(s, 0.5) }));
      const over = new DragEvent('dragover', { bubbles: true, cancelable: true, dataTransfer: dt, ...at(t, ${frac}) }); t.dispatchEvent(over);
      t.dispatchEvent(new DragEvent('drop', { bubbles: true, cancelable: true, dataTransfer: dt, ...at(t, ${frac}) }));
      s.dispatchEvent(new DragEvent('dragend', { bubbles: true, dataTransfer: dt }));
      return { taken: over.defaultPrevented }; })()`);
    await sleep(800);
    return r;
  };

  await app.emulateDpr(1, 1366, 768);
  await app.goto('/');
  await app.evalJs("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','4'); localStorage.setItem('wrizo-theme','machina');");
  await app.reload();
  await app.waitFor("!!document.querySelector('.wz-arrival')", { label: 'Desk', timeout: 20000 });
  await app.waitFor("!document.querySelector('.wz-splash')", { label: 'splash gone', timeout: 15000 }).catch(() => {});
  await app.waitFor("(JSON.parse(localStorage.getItem('writer-studio-drawers') || '[]')).some((d) => /^top-drawer-/.test(d.id))", { label: 'Top Drawer', timeout: 30000 });
  await app.evalJs(`(() => {
    const W = window;
    let n = 0;
    const page = (id, text, extra) => W.wrizoCreateJournalPage({ id, text, createdAt: '2026-04-01T00:00:' + String(10 + n++) + '.000Z', source: 'page', origin: 'project', ...extra });
    const scene = (id, head, many, extra) => ({ id, heading: { id, t: 'scene', text: head }, body: Array.from({ length: many }, (_, i) => ({ id: id + '-' + i, t: 'action', text: head.split(' - ')[0] + ' line ' + (i + 1) + '.' })), ...extra });
    const lead = (id, text) => ({ id, heading: { id, t: 'transition', text }, body: [] });
    const scriptPage = (id, scenes, extra) => { page(id, scenes.flatMap((s) => [s.heading, ...s.body]).map((e) => e.text).filter(Boolean).join('\\n\\n'), { pageType: 'script', ...extra }); W.wrizoPatchEntry(id, { script: { v: 1, scenes } }); };
    const work = W.wrizoCreateDrawer('Work');
    const d = W.wrizoCreateProject('Feature'); W.wrizoSetProjectDrawer(d.id, work.id);
    scriptPage('sa1', [lead('lead', 'fade in:'), scene('kit', 'int. kitchen - day', 20), scene('yard', 'ext. yard - day', 20, { beatId: 'beat-7' }), scene('hall', 'int. hall - night', 4)], { projectId: d.id, orderIndex: 0 });
    page('notes', 'Private notes about the ferry.', { projectId: d.id, orderIndex: 1 });
    scriptPage('sa2', [scene('harb', 'ext. harbour - night', 3)], { projectId: d.id, orderIndex: 2 });
    scriptPage('sa3', [{ id: 'blank', heading: { id: 'blank', t: 'scene', text: '' }, body: [] }], { projectId: d.id, orderIndex: 3 });
    scriptPage('lo', [scene('bus', 'int. bus - day', 2), scene('stop', 'ext. bus stop - day', 2)], { origin: 'loose' });
    W.wrizoFlushNow();
    return null;
  })()`);

  // ---- THE LIST
  await openPage('sa1');
  const l1 = await app.evalJs(LISTS);
  const labels = await app.evalJs(LABELS);
  const f1 = await app.evalJs(FOLDS);
  ok('L1: the open Section\'s scenes show, in order, in capitals; each other screenplay Section has its fold, closed; a prose and an empty one have none',
    same(l1, { sa1: ['INT. KITCHEN - DAY', 'EXT. YARD - DAY', 'INT. HALL - NIGHT'] }) && same(f1, { sa1: 'true', sa2: 'false' }) && labels.length === 2 && labels.every((x) => /^Scenes in /.test(x || '')), { l1, f1, labels });

  // ---- FOLDS
  const fold = (id) => press(`.wz-sliver [data-scene-fold="${id}"]`);
  const shut = async (id) => { if ((await app.evalJs(FOLDS))[id] === 'true') await fold(id); };
  const g1p = await fold('sa2');
  const g1 = await app.evalJs(LISTS);
  ok('G1: a closed Section\'s fold opens its scenes', g1p && same(g1.sa2, ['EXT. HARBOUR - NIGHT']), { g1p, g1 });
  await openPage('sa1');
  const g2 = await app.evalJs(FOLDS);
  ok('G2: opened before: it is still open when she comes back', same(g2, { sa1: 'true', sa2: 'true' }), { g2 });
  await openPage('sa2');
  const g3 = await app.evalJs(FOLDS);
  ok('G3: a Section open only because she was in it is closed from another', same(g3, { sa1: 'false', sa2: 'true' }), { g3 });
  await openPage('sa1');
  const g4p = await fold('sa2');
  await openPage('sa1');
  const g4 = await app.evalJs(FOLDS);
  ok('G4: closed again, it stays closed', g4p && same(g4, { sa1: 'true', sa2: 'false' }), { g4p, g4 });
  const g5p = await fold('sa1');
  const g5a = await app.evalJs(LISTS);
  await openPage('sa1');
  const g5b = await app.evalJs(LISTS);
  ok('G5: she can close the Section she is in, and it starts open again next time', g5p && !g5a.sa1 && !!g5b.sa1, { g5p, closed: !g5a.sa1, back: !!g5b.sa1 });

  // ---- JUMP
  const j1p = await press(scene('hall'));
  await sleep(500);
  const j1 = await app.evalJs(AT);
  ok('J1: a scene of the open Section: the caret is at the start of its slugline, in view', j1p && j1?.text === 'int. hall - night' && j1.offset === 0 && j1.focused && j1.inView && j1.hash.includes('/page/sa1'), { j1p, j1 });
  await openPage('sa1');
  await fold('sa2');
  const j2p = await press(scene('harb'));
  await sleep(1500);
  const j2 = await app.evalJs(AT);
  ok('J2: a scene of another Section: that Section opens, the caret at that slugline', j2p && j2?.hash.includes('/page/sa2') && j2.text === 'ext. harbour - night' && j2.offset === 0 && j2.focused, { j2p, j2 });

  // ---- KEYS
  await openPage('sa1');
  const before = await app.evalJs(SCRIPT('sa1'));
  const order0 = await app.evalJs(`window.wrizoParts.partsOfDoc(${ALL}.find((x) => x.id === 'sa1').projectId).map((p) => p.id)`);
  const k1p = await down('kit');
  const k1 = await app.evalJs(SCRIPT('sa1'));
  const order1 = await app.evalJs(`window.wrizoParts.partsOfDoc(${ALL}.find((x) => x.id === 'sa1').projectId).map((p) => p.id)`);
  const want1 = lines({ scenes: [before.scenes[0], before.scenes[2], before.scenes[1], before.scenes[3]] });
  ok('K1: Alt+Down moves a scene below the next with all its lines; the lead stays on top; the Sections do not move', k1p && same(heads(k1), ['yard', 'kit', 'hall']) && same(lines(k1), want1) && same(order1, order0), { k1p, heads: heads(k1), first: lines(k1).slice(0, 3), order1 });
  const k2p = await undo();
  const k2 = await app.evalJs(SCRIPT('sa1'));
  ok('K2: Undo puts the script back as it was', k2p && same(lines(k2), lines(before)) && same(heads(k2), ['kit', 'yard', 'hall']), { k2p, said: await app.evalJs(SAID), heads: heads(k2) });

  const other = await app.evalJs(SCRIPT('sa2'));
  await shut('sa2');
  const k3p = await down('hall');
  const k3a = await app.evalJs(SCRIPT('sa1')), k3b = await app.evalJs(SCRIPT('sa2'));
  const k3shown = (await app.evalJs(LISTS)).sa2 || [];
  ok('K3: Alt+Down on a Section\'s last scene puts it first in the next screenplay Section, past a prose one, which opens to show it', k3p && same(heads(k3a), ['kit', 'yard']) && same(heads(k3b), ['hall', 'harb']) && lines(k3b).includes('int. hall line 4.') && k3shown.includes('INT. HALL - NIGHT'), { k3p, a: heads(k3a), b: heads(k3b), k3shown });
  const k4p = await undo();
  const k4a = await app.evalJs(SCRIPT('sa1')), k4b = await app.evalJs(SCRIPT('sa2'));
  ok('K4: Undo puts both Sections back', k4p && same(lines(k4a), lines(before)) && same(lines(k4b), lines(other)), { k4p, a: heads(k4a), b: heads(k4b) });

  // ---- DRAG
  await openPage('sa1');
  const d1p = await drag('hall', scene('kit'), 0.2);
  const d1 = await app.evalJs(SCRIPT('sa1'));
  const shown = await app.evalJs("[...document.querySelectorAll('.script-sheet .script-el[data-type=\"scene\"]')].map((e) => e.textContent)");
  ok('D1: a scene dropped on another\'s upper half moves before it, and the open page shows the new order', !!d1p?.taken && same(heads(d1), ['hall', 'kit', 'yard']) && same(shown, ['int. hall - night', 'int. kitchen - day', 'ext. yard - day']), { d1p, heads: heads(d1), shown });
  const d2p = await drag('yard', '.wz-sliver [data-part-row="sa3"]', 0.5);
  const d2a = await app.evalJs(SCRIPT('sa1')), d2b = await app.evalJs(SCRIPT('sa3'));
  ok('D2: a scene dropped on an empty Section\'s row moves there, with no blank heading above it', !!d2p?.taken && same(heads(d2a), ['hall', 'kit']) && same(heads(d2b), ['yard']) && d2b?.scenes.length === 1 && lines(d2b).length === 21, { d2p, a: heads(d2a), b: d2b?.scenes.map((s) => s.heading.id) });
  ok('F1: what a scene carries beyond its lines travels with it', d2b?.scenes[0]?.beatId === 'beat-7', { carried: d2b?.scenes[0]?.beatId ?? null });

  // a letter typed after the moves: onto the open page's new order, and nothing comes back
  const typedAt = await press('.script-sheet .script-el[data-doc-index="1"]');
  await sleep(300);
  for (const ch of 'Z') { await app.cdp('Input.dispatchKeyEvent', { type: 'keyDown', key: ch, text: ch, unmodifiedText: ch }); await app.cdp('Input.dispatchKeyEvent', { type: 'keyUp', key: ch }); }
  await sleep(2800);
  const t1 = await app.evalJs(SCRIPT('sa1'));
  ok('T1: a letter typed after a move is saved onto the new order and brings nothing back', typedAt && same(heads(t1), ['hall', 'kit']) && lines(t1).join('|').includes('Z'), { typedAt, heads: heads(t1) });

  // ---- the order of the two writes, read from storage between them
  const mid = await app.evalJs(`(() => { if (!window.wrizoScenes) return null; return window.wrizoScenes.moveMidpoint('sa3', 'yard', 'sa2', null); })()`);
  const after2 = await app.evalJs(SCRIPT('sa2')), after3 = await app.evalJs(SCRIPT('sa3'));
  ok('W1: across Sections the destination is written before the source: between the two the scene is in both', !!mid && mid.from.includes('yard') && mid.to.includes('yard') && heads(after2).includes('yard') && !heads(after3).includes('yard'), { mid, to: heads(after2), from: heads(after3) });

  // ---- a loose page
  await openPage('lo');
  const l2 = await app.evalJs(LISTS);
  ok('L2: a loose screenplay page lists its own scenes', same(l2, { lo: ['INT. BUS - DAY', 'EXT. BUS STOP - DAY'] }), { l2 });
  return checks;
});

for (const c of checks) console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}${c.detail ? `  [${String(c.detail).slice(0, 600)}]` : ''}`);
const passed = checks.filter((c) => c.pass).length;
const EXPECTED = 18;
const counted = checks.length === EXPECTED;
if (!counted) console.log(`COUNT: ${checks.length} checks ran, ${EXPECTED} expected`);
console.log(passed === checks.length && counted ? `\nSCRIPT-SCENE-LIST VERIFY: PASS (${checks.length} checks)` : `\nSCRIPT-SCENE-LIST VERIFY: FAIL - ${checks.length - passed}/${checks.length} failed`);
process.exit(passed === checks.length && counted ? 0 : 1);

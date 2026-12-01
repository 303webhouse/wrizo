// SCRIPT batch 3, item 15: SPLIT AND MERGE A SCREENPLAY AT SCENE BOUNDARIES (the review's finding 17; Fable, Nov 30, 5:50 pm). Both refused a screenplay. Machina, ?reorg=1, seeded through
// the app's own seams; the real Structure button, row menu, drag events and keys.
//
// SPLIT  S1  Split here, the caret in the second scene: that scene and the ones after become a new Section right below; this one keeps the rest, and shows it
//        S2  what a scene carries beyond its lines goes with it
//        S3  Undo puts it back and the new Section is set aside
//        S4  in the first scene nothing is written, and the line says where to put the caret
//        W1  the new Section is written before the old one is shortened: between the two the scene is in both
// JOIN   J1  a screenplay joins the screenplay above: its scenes follow, and the open page shows them
//        J2  Undo brings both back
//        J3  joining the Section she is on takes her to the one above, joined
//        J4  a screenplay and a prose Section are never joined
//        D1  a drag held on a screenplay asks, and Merge joins them
//        W2  the one above has the scenes before the emptied one is set aside
//        T1  a letter typed after a join is saved with the joined scenes, none lost
//
// Run (repo root; the Actions harness, or a box turn):  node apps/desktop/scripts/harness/script-split-merge.mjs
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
// the live Sections of a Doc, in order, each with its scene headings and its lines
const DOC = (docId) => `(() => { if (window.wrizoFlushNow) window.wrizoFlushNow(); return window.wrizoParts.partsOfDoc(${q(docId)}).map((p) => { const e = ${ALL}.find((x) => x.id === p.id); const sc = e?.script?.scenes ?? []; return { id: p.id, heads: sc.map((s) => s.heading.id), lines: sc.flatMap((s) => [s.heading, ...s.body]).map((x) => x.text), beat: sc.find((s) => s.beatId)?.beatId ?? null, kind: p.kind }; }); })()`;
const SHOWN = "[...document.querySelectorAll('.script-sheet .script-el[data-type=\"scene\"]')].map((e) => e.textContent.toUpperCase())";
const SAID = "(document.querySelector('.wz-sliver [data-row-said]') || {}).textContent || ''";

await withHarness(async (app) => {
  const press = async (sel) => {
    const p = await app.evalJs(`(() => { const e = document.querySelector(${q(sel)}); if (!e || e.disabled) return null; e.scrollIntoView({ block: 'nearest' }); const r = e.getBoundingClientRect(); const x = Math.round(r.left + r.width / 2), y = Math.round(r.top + r.height / 2); const h = document.elementFromPoint(x, y); return { x, y, hit: !!h && (h === e || e.contains(h)) }; })()`);
    if (!p || !p.hit) return false;
    await app.cdp('Input.dispatchMouseEvent', { type: 'mouseMoved', x: p.x, y: p.y, buttons: 0, pointerType: 'mouse' });
    await app.cdp('Input.dispatchMouseEvent', { type: 'mousePressed', x: p.x, y: p.y, button: 'left', buttons: 1, clickCount: 1, pointerType: 'mouse' });
    await app.cdp('Input.dispatchMouseEvent', { type: 'mouseReleased', x: p.x, y: p.y, button: 'left', buttons: 0, clickCount: 1, pointerType: 'mouse' });
    await sleep(350);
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
    await sleep(900);
    await sectionsTab();
  };
  let n = 0;
  // a fresh Doc each time, so no step leans on the one before: A (lead, kitchen, yard, hall), B (harbour), notes (prose), C (attic)
  const seed = async () => {
    const t = `t${(n += 1)}`;
    await app.evalJs("history.replaceState(null, '', '/?reorg=1&arbor2=0#/'); null");
    await app.reload();
    await app.waitFor('!!window.wrizoCreateProject', { label: 'the seams', timeout: 20000 });
    const docId = await app.evalJs(`(() => {
      const W = window, t = ${q(t)};
      let k = 0;
      const page = (id, text, extra) => W.wrizoCreateJournalPage({ id, text, createdAt: '2026-04-01T00:00:' + String(10 + k++) + '.000Z', source: 'page', origin: 'project', ...extra });
      const scene = (id, head, extra) => ({ id: t + id, heading: { id: t + id, t: 'scene', text: head }, body: [0, 1].map((i) => ({ id: t + id + i, t: 'action', text: head.split(' - ')[0] + ' line ' + (i + 1) + '.' })), ...extra });
      const scriptPage = (id, scenes, extra) => { page(t + id, scenes.flatMap((s) => [s.heading, ...s.body]).map((e) => e.text).join('\\n\\n'), { pageType: 'script', ...extra }); W.wrizoPatchEntry(t + id, { script: { v: 1, scenes } }); };
      const work = W.wrizoCreateDrawer('Work ' + t);
      const d = W.wrizoCreateProject('Feature ' + t); W.wrizoSetProjectDrawer(d.id, work.id);
      scriptPage('a', [{ id: t + 'lead', heading: { id: t + 'lead', t: 'transition', text: 'FADE IN:' }, body: [] }, scene('kit', 'INT. KITCHEN - DAY'), scene('yard', 'EXT. YARD - DAY', { beatId: 'beat-7' }), scene('hall', 'INT. HALL - NIGHT')], { projectId: d.id, orderIndex: 0 });
      scriptPage('b', [scene('harb', 'EXT. HARBOUR - NIGHT')], { projectId: d.id, orderIndex: 1 });
      page(t + 'notes', 'Private notes about the ferry.', { projectId: d.id, orderIndex: 2 });
      scriptPage('c', [scene('attic', 'INT. ATTIC - DAY')], { projectId: d.id, orderIndex: 3 });
      W.wrizoFlushNow();
      return d.id;
    })()`);
    return { t, docId, a: `${t}a`, b: `${t}b`, notes: `${t}notes`, c: `${t}c`, kit: `${t}kit`, yard: `${t}yard`, hall: `${t}hall`, harb: `${t}harb`, lead: `${t}lead` };
  };
  const structure = async () => {
    if ((await app.evalJs("document.querySelector('[data-parts-structure-toggle]')?.getAttribute('aria-expanded')")) !== 'true') await press('[data-parts-structure-toggle]');
  };
  // the caret into the line at this place, then Split here
  const splitAt = async (index) => {
    await structure();
    const inLine = await press(`.script-el[data-doc-index="${index}"]`);
    await sleep(300);
    const pressed = await press('[data-parts-split]');
    await sleep(900);
    return inLine && pressed;
  };
  const undo = async () => { const pressed = await press('.wz-sliver [data-parts-undo]'); await sleep(900); return pressed; };
  const rowJoin = async (id) => { await press(`[data-part-more="${id}"]`); const pressed = await press(`[data-part-menu="${id}"] [data-part-act="join"]`); await sleep(1500); return pressed; };
  // a drag as the list reads one, held on the target's middle until a merge arms
  const dragMerge = async (from, to) => {
    const ev = (type, target) => app.evalJs(`(() => { const t = document.querySelector('[data-part-row="${target}"]'); const r = t.getBoundingClientRect(); const e = new DragEvent(${q(type)}, { bubbles: true, cancelable: true, dataTransfer: window.__dt, clientX: r.left + r.width / 2, clientY: r.top + r.height / 2 }); t.dispatchEvent(e); return e.defaultPrevented; })()`);
    const began = await app.evalJs(`(() => { const s = document.querySelector('[data-part-row="${from}"]'); const tag = s?.querySelector('.reorg-parts-tag'); if (!tag) return false; const r = tag.getBoundingClientRect(); tag.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, clientX: r.left + 2, clientY: r.top + 2 })); window.__dt = new DataTransfer(); s.dispatchEvent(new DragEvent('dragstart', { bubbles: true, cancelable: true, dataTransfer: window.__dt })); return true; })()`);
    if (!began) return false;
    await ev('dragover', to); await sleep(900); await ev('dragover', to); await sleep(200);
    await ev('drop', to); await sleep(500);
    return true;
  };

  await app.emulateDpr(1, 1366, 768);
  await app.goto('/');
  await app.evalJs("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','4'); localStorage.setItem('wrizo-theme','machina');");
  await app.reload();
  await app.waitFor("!!document.querySelector('.wz-arrival')", { label: 'Desk', timeout: 20000 });
  await app.waitFor("!document.querySelector('.wz-splash')", { label: 'splash gone', timeout: 15000 }).catch(() => {});
  await app.waitFor("(JSON.parse(localStorage.getItem('writer-studio-drawers') || '[]')).some((d) => /^top-drawer-/.test(d.id))", { label: 'Top Drawer', timeout: 30000 });

  // ---- SPLIT (the lines of A: lead 0, kitchen 1-3, yard 4-6, hall 7-9)
  let x = await seed();
  await openPage(x.a);
  const before = await app.evalJs(DOC(x.docId));
  const s1p = await splitAt(5);
  const s1 = await app.evalJs(DOC(x.docId));
  const s1said = await app.evalJs(SAID), s1shown = await app.evalJs(SHOWN);
  const born = s1.find((p) => ![x.a, x.b, x.notes, x.c].includes(p.id));
  ok('S1: Split here in the second scene: it and the ones after become a new Section right below; this one keeps the rest, and shows it',
    s1p && !!born && s1[1]?.id === born.id && same(s1[0].heads, [x.lead, x.kit]) && same(born.heads, [x.yard, x.hall]) && same(s1shown, ['INT. KITCHEN - DAY']) && s1said.includes('EXT. YARD - DAY'), { s1p, order: s1.map((p) => p.id), a: s1[0]?.heads, born: born?.heads, s1shown, s1said });
  ok('S2: what a scene carries beyond its lines goes with it', born?.beat === 'beat-7' && s1[0]?.beat === null, { born: born?.beat ?? null, a: s1[0]?.beat ?? null });
  const s3p = await undo();
  const s3 = await app.evalJs(DOC(x.docId));
  ok('S3: Undo puts it back and the new Section is set aside', s3p && same(s3.map((p) => p.id), before.map((p) => p.id)) && same(s3[0].lines, before[0].lines), { s3p, order: s3.map((p) => p.id), heads: s3[0]?.heads, said: await app.evalJs(SAID) });

  x = await seed();
  await openPage(x.a);
  const s4before = await app.evalJs(DOC(x.docId));
  const s4p = await splitAt(2);
  const s4 = await app.evalJs(DOC(x.docId)), s4said = await app.evalJs(SAID);
  ok('S4: in the first scene nothing is written, and the line says where to put the caret', s4p && same(s4, s4before) && /caret/i.test(s4said), { s4p, same: same(s4, s4before), s4said });

  x = await seed();
  const w1 = await app.evalJs(`(() => { const P = window.wrizoParts; return P.splitScriptMidpoint ? P.splitScriptMidpoint(${q(x.a)}, ${q(x.yard)}) : null; })()`);
  ok('W1: the new Section is written before the old one is shortened: between the two the scene is in both', !!w1?.r?.ok && w1.mid.filter((r) => r.heads.includes(x.yard)).length === 2, { w1 });

  // ---- JOIN
  x = await seed();
  await openPage(x.a);
  const j0 = await app.evalJs(DOC(x.docId));
  const j1p = await rowJoin(x.b);
  const j1 = await app.evalJs(DOC(x.docId)), j1shown = await app.evalJs(SHOWN);
  ok('J1: a screenplay joins the screenplay above: its scenes follow, and the open page shows them',
    j1p && same(j1.map((p) => p.id), [x.a, x.notes, x.c]) && same(j1[0].heads, [x.lead, x.kit, x.yard, x.hall, x.harb]) && j1shown.includes('EXT. HARBOUR - NIGHT'), { j1p, order: j1.map((p) => p.id), heads: j1[0]?.heads, j1shown });
  const j2p = await undo();
  const j2 = await app.evalJs(DOC(x.docId));
  ok('J2: Undo brings both back', j2p && same(j2.map((p) => p.id), j0.map((p) => p.id)) && same(j2[0].lines, j0[0].lines) && same(j2[1].lines, j0[1].lines), { j2p, order: j2.map((p) => p.id), said: await app.evalJs(SAID) });

  x = await seed();
  await openPage(x.b);
  const j3p = await rowJoin(x.b);
  const j3 = await app.evalJs(DOC(x.docId)), j3at = await app.evalJs('location.hash'), j3shown = await app.evalJs(SHOWN);
  ok('J3: joining the Section she is on takes her to the one above, joined', j3p && j3at.includes('/page/' + x.a) && same(j3[0].heads, [x.lead, x.kit, x.yard, x.hall, x.harb]) && j3shown.includes('EXT. HARBOUR - NIGHT'), { j3p, j3at, heads: j3[0]?.heads, j3shown });

  x = await seed();
  await openPage(x.a);
  const j4before = await app.evalJs(DOC(x.docId));
  const j4p = await rowJoin(x.c);
  const j4 = await app.evalJs(DOC(x.docId)), j4said = await app.evalJs(SAID);
  ok('J4: a screenplay and a prose Section are never joined', j4p && same(j4, j4before) && /not (joined|merged)/i.test(j4said), { j4p, same: same(j4, j4before), j4said });

  x = await seed();
  await openPage(x.a);
  const d1p = await dragMerge(x.b, x.a);
  const asked = await app.evalJs("!!document.querySelector('[data-parts-ask]')");
  const went = asked && await press('[data-ask-merge]');
  await sleep(1200);
  const d1 = await app.evalJs(DOC(x.docId));
  ok('D1: a drag held on a screenplay asks, and Merge joins them', d1p && asked && went && same(d1.map((p) => p.id), [x.a, x.notes, x.c]) && same(d1[0].heads, [x.lead, x.kit, x.yard, x.hall, x.harb]), { d1p, asked, order: d1.map((p) => p.id), heads: d1[0]?.heads, said: await app.evalJs(SAID) });

  // a letter typed after the merge, on the open page
  const tp = await press('.script-el[data-doc-index="2"]');
  for (const ch of 'Z') { await app.cdp('Input.dispatchKeyEvent', { type: 'keyDown', key: ch, text: ch, unmodifiedText: ch }); await app.cdp('Input.dispatchKeyEvent', { type: 'keyUp', key: ch }); }
  await sleep(2800);
  const t1 = await app.evalJs(DOC(x.docId));
  ok('T1: a letter typed after a join is saved with the joined scenes, none lost', tp && same(t1[0].heads, [x.lead, x.kit, x.yard, x.hall, x.harb]) && t1[0].lines.join('|').includes('Z'), { tp, heads: t1[0]?.heads });

  x = await seed();
  const w2 = await app.evalJs(`(() => { const r = window.wrizoParts.joinMidpoint(${q(x.b)}); return { ok: !!r.r?.ok, mid: (r.mid?.rows ?? []).filter((e) => e.id === ${q(x.a)} || e.id === ${q(x.b)}).map((e) => ({ id: e.id, harbour: (e.text || '').includes('EXT. HARBOUR') })) }; })()`);
  ok('W2: the one above has the scenes before the emptied one is set aside', w2.ok && w2.mid.length === 2 && w2.mid.every((r) => r.harbour), w2);
  return checks;
});

for (const c of checks) console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}${c.detail ? `  [${String(c.detail).slice(0, 600)}]` : ''}`);
const passed = checks.filter((c) => c.pass).length;
const EXPECTED = 12;
const counted = checks.length === EXPECTED;
if (!counted) console.log(`COUNT: ${checks.length} checks ran, ${EXPECTED} expected`);
console.log(passed === checks.length && counted ? `\nSCRIPT-SPLIT-MERGE VERIFY: PASS (${checks.length} checks)` : `\nSCRIPT-SPLIT-MERGE VERIFY: FAIL - ${checks.length - passed}/${checks.length} failed`);
process.exit(passed === checks.length && counted ? 0 : 1);

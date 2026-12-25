// SCRIPT batch 3, item 13: A SCREENPLAY PAGE'S SECTIONS ARE ONE SCRIPT (the review's finding 17; Fable, Nov 30, 5:50 pm). Each act restarted at page 1, a later act did not know an earlier one's
// characters, the list read 0 words for written acts and called every unnamed one "Untitled".
// Machina, ?reorg=1, seeded through the app's own seams; the real list, menu and keys.
//
// PAGE NUMBERS  N0  (control) the first Section's sheets read none, 2., 3.
//               N1  a later Section's sheets number on from it; a prose Section and an empty one add nothing
//               N2  an empty Section's blank sheet carries the next number
//               N3  the last Section counts every screenplay Section before it
//               N4  lines that arrive in an earlier Section move the open page's numbers, with no reload
//               N5  (control) a loose screenplay page numbers from one
// THE LIST      W1  each screenplay Section reads the scenes of its script (until L108: its words)
//               L1  an unnamed one reads its first slugline, in capitals; her own name stands; with no slugline it stays Untitled
//               L2  (control) reading them stored no name
//               D1  the Doc a loose screenplay page grows into takes its first slugline's name
//               R1  a preset leaves a written, unnamed screenplay Section as hers and adds after it
// NAMES         C1  a character from an earlier Section is offered
//               C2  a location from an earlier Section is offered
//               C3  a character from a later Section is offered
//               C4  (control) a loose page offers nothing from a Doc
//
// Run (repo root; the Actions harness, or a box turn):  node apps/desktop/scripts/harness/script-one-script.mjs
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
const ENTRY = (id) => `(() => { if (window.wrizoFlushNow) window.wrizoFlushNow(); return ${ALL}.find((x) => x.id === ${q(id)}) || null; })()`;
const NUMBERS = "[...document.querySelectorAll('.script-sheet')].map((s) => (s.querySelector('.script-page-number') || {}).textContent || '')";
const ROWS = "(() => { const l = document.querySelector('.wz-sliver [data-reorg-parts]'); if (!l) return null; return Object.fromEntries([...l.querySelectorAll('[data-part-row]')].map((b) => [b.getAttribute('data-part-row'), { name: b.querySelector('.reorg-parts-name')?.textContent, words: b.querySelector('.reorg-parts-words')?.textContent }])); })()";
const OFFERED = "[...document.querySelectorAll('.script-autocomplete [role=\"option\"]')].map((o) => o.textContent.trim())";
const words = (n) => `${n} word${n === 1 ? '' : 's'}`;
const count = (t) => { const s = String(t || '').trim(); return s ? s.split(/\s+/).length : 0; };
const from = (first, sheets) => Array.from({ length: sheets }, (_, i) => (first + i === 1 ? '' : `${first + i}.`));

await withHarness(async (app) => {
  const press = async (sel) => {
    const p = await app.evalJs(`(() => { const e = document.querySelector(${q(sel)}); if (!e || e.disabled) return null; e.scrollIntoView({ block: 'center' }); const r = e.getBoundingClientRect(); const x = Math.round(r.left + r.width / 2), y = Math.round(r.top + r.height / 2); const h = document.elementFromPoint(x, y); return { x, y, hit: !!h && (h === e || e.contains(h)) }; })()`);
    if (!p || !p.hit) return false;
    await app.cdp('Input.dispatchMouseEvent', { type: 'mouseMoved', x: p.x, y: p.y, buttons: 0, pointerType: 'mouse' });
    await app.cdp('Input.dispatchMouseEvent', { type: 'mousePressed', x: p.x, y: p.y, button: 'left', buttons: 1, clickCount: 1, pointerType: 'mouse' });
    await app.cdp('Input.dispatchMouseEvent', { type: 'mouseReleased', x: p.x, y: p.y, button: 'left', buttons: 0, clickCount: 1, pointerType: 'mouse' });
    await sleep(250);
    return true;
  };
  const openPage = async (id) => {
    await app.waitFor('!!window.wrizoTheme', { label: 'the theme seam', timeout: 20000 });
    await app.evalJs(`window.wrizoFlushNow(); window.wrizoTheme.set('machina'); history.replaceState(null, '', '/?reorg=1&arbor2=0#/page/${id}'); null`);
    await app.reload();
    await app.waitFor("!!document.querySelector('.script-sheet .script-el')", { label: 'the page', timeout: 15000 }).catch(() => {});
    await app.evalJs('document.fonts.ready.then(() => null)');
    await sleep(900);
  };
  const sectionsTab = async () => {
    if (!(await app.evalJs("document.querySelector('.wz-sliver')?.getAttribute('data-open') === 'true'"))) { await press('.wz-sliver-grip'); await sleep(600); }
    await press('#wz-sliver-tab-parts'); await sleep(400);
  };
  // press the element at this place in the script, then type; what the list under it offers
  const offered = async (index, text) => {
    const pressed = await press(`.script-el[data-doc-index="${index}"]`);
    await sleep(200);
    if (pressed) for (const ch of text) { await app.cdp('Input.dispatchKeyEvent', { type: 'keyDown', key: ch, text: ch, unmodifiedText: ch }); await app.cdp('Input.dispatchKeyEvent', { type: 'keyUp', key: ch }); }
    await sleep(300);
    return { pressed, options: await app.evalJs(OFFERED) };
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
    const el = (id, t, text) => ({ id, t, text });
    const page = (id, text, extra) => W.wrizoCreateJournalPage({ id, text, createdAt: '2026-04-01T00:00:' + String(10 + n++) + '.000Z', source: 'page', origin: 'project', ...extra });
    const scriptPage = (id, els, extra) => {
      page(id, els.map((e) => e.text).filter(Boolean).join('\\n\\n'), { pageType: 'script', ...extra });
      const scenes = [];
      for (const e of els) { if (e.t === 'scene' || !scenes.length) scenes.push({ id: e.id, heading: e, body: [] }); else scenes[scenes.length - 1].body.push(e); }
      W.wrizoPatchEntry(id, { script: { v: 1, scenes } });
    };
    const lines = (id, many) => Array.from({ length: many }, (_, i) => el(id + '-l' + i, 'action', 'Line ' + (i + 1) + ' holds its place.'));
    const work = W.wrizoCreateDrawer('Work');
    const doc = (title) => { const d = W.wrizoCreateProject(title); W.wrizoSetProjectDrawer(d.id, work.id); return d; };
    const long = doc('The Long Day'), preset = doc('Short One');
    scriptPage('od1', [el('od1-h', 'scene', 'int. kitchen - day'), el('od1-c', 'character', 'mara'), el('od1-d', 'dialogue', 'Morning.'), ...lines('od1', 62), el('od1-end', 'character', '')], { projectId: long.id, orderIndex: 0 });
    page('notes', 'Private notes about the day.', { projectId: long.id, orderIndex: 1 });
    scriptPage('empty', [el('em-h', 'scene', '')], { projectId: long.id, orderIndex: 2 });
    scriptPage('od2', [el('od2-h', 'scene', 'ext. harbour - night'), el('od2-c', 'character', 'delia'), el('od2-d', 'dialogue', 'Evening.'), ...lines('od2', 34), el('od2-c2', 'character', ''), el('od2-s2', 'scene', '')], { projectId: long.id, orderIndex: 3 });
    W.wrizoPatchEntry('od2', { pageSettings: { margins: 'normal', lineSpacing: 1.6, pageNumbers: { on: false, placement: 'bottom-center' }, headers: { on: false, text: '' }, footers: { on: false, text: '' }, name: 'Act Two' } });
    scriptPage('od3', [el('od3-t', 'transition', 'fade in:'), el('od3-a', 'action', 'Fog on the water.')], { projectId: long.id, orderIndex: 4 });
    scriptPage('od4', [el('od4-h', 'scene', 'int. lighthouse - dawn'), el('od4-a', 'action', 'The lamp turns.')], { projectId: long.id, orderIndex: 5 });
    scriptPage('lo1', [el('lo1-h', 'scene', 'int. bus - day'), ...lines('lo1', 34), el('lo1-c', 'character', '')], { origin: 'loose' });
    scriptPage('lo2', [el('lo2-h', 'scene', 'int. night market - later'), el('lo2-a', 'action', 'Stalls close one by one.')], { origin: 'loose' });
    scriptPage('pz1', [el('pz1-h', 'scene', 'int. shed - day'), el('pz1-a', 'action', 'She has already written this act.')], { projectId: preset.id, orderIndex: 0 });
    W.wrizoFlushNow();
    return null;
  })()`);

  // ---- PAGE NUMBERS
  await openPage('od1');
  const n0 = await app.evalJs(NUMBERS);
  const one = n0.length;
  ok('N0 (control): the first Section\'s sheets read none, 2., 3.', one >= 3 && same(n0, from(1, one)), { n0 });
  await openPage('od2');
  const n1 = await app.evalJs(NUMBERS);
  const two = n1.length;
  ok('N1: a later Section numbers on from the first; the prose Section and the empty one add nothing', two >= 2 && same(n1, from(one + 1, two)), { first: one, n1 });
  await openPage('empty');
  const n2 = await app.evalJs(NUMBERS);
  ok('N2: an empty Section\'s blank sheet carries the next number', same(n2, [`${one + 1}.`]), { n2 });
  await openPage('od3');
  const three = (await app.evalJs(NUMBERS)).length;
  await openPage('od4');
  const n3 = await app.evalJs(NUMBERS);
  ok('N3: the last Section counts every screenplay Section before it', same(n3, from(one + two + three + 1, 1)), { want: from(one + two + three + 1, 1), n3 });

  await openPage('od2');
  await app.evalJs(`(() => { const e = ${ALL}.find((x) => x.id === 'od1'); const s = e.script.scenes[0]; const more = Array.from({ length: 40 }, (_, i) => ({ id: 'od1-new' + i, t: 'action', text: 'A line from elsewhere ' + i + '.' })); window.wrizoPatchEntry('od1', { script: { v: 1, scenes: [{ ...s, body: [...s.body, ...more] }, ...e.script.scenes.slice(1)] }, text: e.text + '\\n\\n' + more.map((m) => m.text).join('\\n\\n') }); window.wrizoFlushNow(); return null; })()`);
  await sleep(900);
  const n4 = await app.evalJs(NUMBERS);
  await openPage('od1');
  const oneNow = (await app.evalJs(NUMBERS)).length;
  ok('N4: lines that arrive in an earlier Section move the open page\'s numbers, with no reload', oneNow > one && same(n4, from(oneNow + 1, two)), { before: one, now: oneNow, n4 });

  await openPage('lo1');
  const n5 = await app.evalJs(NUMBERS);
  ok('N5 (control): a loose screenplay page numbers from one', n5.length >= 2 && same(n5, from(1, n5.length)), { n5 });

  // ---- THE LIST
  await openPage('od2');
  await sectionsTab();
  const rows = (await app.evalJs(ROWS)) || {};
  const text = {};
  for (const id of ['od1', 'empty', 'od2', 'od3', 'od4']) text[id] = (await app.evalJs(ENTRY(id))).text;
  const got = Object.fromEntries(Object.keys(text).map((id) => [id, rows[id]?.words]));
  // SUPERSEDED (Fable, Dec 23, L108: a script's Sections are its acts, and each reads its scenes, not its words (Nick's Scenes tab; SCRIPT)). The original, verbatim:
  // const want = Object.fromEntries(Object.keys(text).map((id) => [id, words(count(text[id]))]));
  // ok('W1: each screenplay Section reads the words of its script', count(text.od1) > 300 && same(got, want), { got, want });
  const sceneIds = {};
  for (const id of Object.keys(text)) sceneIds[id] = await app.evalJs(`(() => { const e = ${ALL}.find((x) => x.id === ${JSON.stringify(id)}); return (e.script?.scenes || []).filter((s) => s.heading?.t === 'scene' && (s.heading.text || '').trim()).length; })()`);
  const want = Object.fromEntries(Object.keys(text).map((id) => [id, sceneIds[id] === 0 ? 'No Scenes' : `${sceneIds[id]} Scene${sceneIds[id] === 1 ? '' : 's'}`]));
  ok('W1-S: each screenplay Section reads the scenes of its script: an empty one and one with no slugline say No Scenes', count(text.od1) > 300 && same(sceneIds, { od1: 1, empty: 0, od2: 1, od3: 0, od4: 1 }) && same(got, want), { got, want });
  const names = Object.fromEntries(Object.keys(text).map((id) => [id, rows[id]?.name]));
  const wantNames = { od1: 'INT. KITCHEN - DAY', empty: 'Untitled', od2: 'Act Two', od3: 'Untitled', od4: 'INT. LIGHTHOUSE - DAWN' };
  ok('L1: an unnamed Section reads its first slugline; her name stands; no slugline stays Untitled', same(names, wantNames), { names });
  const stored = {};
  for (const id of ['od1', 'od3', 'od4']) stored[id] = (await app.evalJs(ENTRY(id))).pageSettings?.name ?? null;
  ok('L2 (control): reading them stored no name', same(stored, { od1: null, od3: null, od4: null }), stored);

  const title = await app.evalJs("(() => { const r = window.wrizoParts.ensureDoc('lo2'); const p = JSON.parse(localStorage.getItem('writer-studio-projects') || '[]').find((x) => x.id === r.docId); return p ? p.title : null; })()");
  ok('D1: the Doc a loose screenplay page grows into takes its first slugline\'s name', title === 'INT. NIGHT MARKET - LATER', { title });

  await openPage('pz1');
  await sectionsTab();
  // SUPERSEDED (PRESETS-B, Dec 25: Sections has one +; From a Preset stands behind the mark beside New Section (menu review, piece F)). As it stood:
  //> await press('.wz-sliver [data-doc-kind]'); await sleep(300);
  await press('.wz-sliver [data-doc-menu-item="special"]'); await sleep(300);
  await press('.wz-sliver [data-doc-kind]'); await sleep(300);
  await press('[data-doc-menu] [data-doc-menu-item="presets"]'); await sleep(300);
  const picked = await app.evalJs("(() => { const b = document.querySelector('[data-doc-menu] [data-preset-pick=\"short-film\"]'); if (!b) return false; b.click(); return true; })()");
  await sleep(900);
  const parts = await app.evalJs(`(() => { window.wrizoFlushNow(); const me = ${ALL}.find((e) => e.id === 'pz1'); return ${ALL}.filter((e) => e.projectId === me.projectId && !e.deletedAt && e.pageType !== 'board').sort((a, b) => (a.orderIndex ?? 1e9) - (b.orderIndex ?? 1e9)).map((e) => [e.id === 'pz1' ? 'hers' : 'new', (e.pageSettings || {}).name || null]); })()`);
  ok('R1: a preset leaves a written, unnamed screenplay Section as hers and adds after it', picked && same(parts, [['hers', null], ['new', 'Beginning'], ['new', 'Middle'], ['new', 'End']]), { picked, parts });

  // ---- NAMES (typing changes the page, so these come last)
  await openPage('od2');
  const at2 = await app.evalJs(`[...(${ALL}.find((x) => x.id === 'od2').script.scenes)].flatMap((s) => [s.heading, ...s.body]).findIndex((e) => e.id === 'od2-c2')`);
  const c1 = await offered(at2, 'MA');
  ok('C1: a character from an earlier Section is offered', c1.pressed && same(c1.options, ['MARA']), c1);
  await openPage('od2');
  const c2 = await offered(at2 + 1, 'INT. KI');
  ok('C2: a location from an earlier Section is offered', c2.pressed && same(c2.options, ['KITCHEN']), c2);
  await openPage('od1');
  const at1 = await app.evalJs(`[...(${ALL}.find((x) => x.id === 'od1').script.scenes)].flatMap((s) => [s.heading, ...s.body]).findIndex((e) => e.id === 'od1-end')`);
  const c3 = await offered(at1, 'DE');
  ok('C3: a character from a later Section is offered', c3.pressed && same(c3.options, ['DELIA']), c3);
  await openPage('lo1');
  const atLoose = await app.evalJs(`[...(${ALL}.find((x) => x.id === 'lo1').script.scenes)].flatMap((s) => [s.heading, ...s.body]).findIndex((e) => e.id === 'lo1-c')`);
  const c4 = await offered(atLoose, 'MA');
  ok('C4 (control): a loose page offers nothing from a Doc', c4.pressed && same(c4.options, []), c4);
  return checks;
});

for (const c of checks) console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}${c.detail ? `  [${String(c.detail).slice(0, 600)}]` : ''}`);
const passed = checks.filter((c) => c.pass).length;
const EXPECTED = 15;
const counted = checks.length === EXPECTED;
if (!counted) console.log(`COUNT: ${checks.length} checks ran, ${EXPECTED} expected`);
console.log(passed === checks.length && counted ? `\nSCRIPT-ONE-SCRIPT VERIFY: PASS (${checks.length} checks)` : `\nSCRIPT-ONE-SCRIPT VERIFY: FAIL - ${checks.length - passed}/${checks.length} failed`);
process.exit(passed === checks.length && counted ? 0 : 1);

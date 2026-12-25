// THE PRESET EDITOR (PRESETS-B, step 2 P3; build brief of Dec 6: "The preset editor (A3): new, edit, rename, duplicate, delete; rows, levels, colours and a question under a row, with the Plan's own grip and keys").
// Behind ?plans=1, Machina. Everything is done by hand on the screen; nothing is seeded but one loose Page to stand on.
//
// NEW   N1 the My Presets box offers New Preset; it opens the editor of mockup A3: an empty name, "Page preset", Cancel, Save to My Presets (waiting for a name), How It Lands
//       N2 Add Row and Enter make rows; Alt+Right nests one; the right side shows the levels
//       N3 Add a Question puts one under the chosen row; the colour square offers the six slots
//       N4 Alt+Up moves a row with the rows under it, and the question and colour go along
//       N5 a Section added, named and coloured shows on the right; removing a row offers Undo, which puts it back where it was
//       N6 words copied from elsewhere do not paste into a row
//       N7 Save keeps exactly that shape under her account, the box shows the new card chosen, and nothing else of hers is written
// EDIT  E1 Edit on the chosen card opens it filled; a new name and a new row name save over the SAME preset: same id, same made date, a later stamp
//       E2 Cancel writes nothing; Escape does not throw away changes, and closes when there are none
// COPY  C1 Duplicate makes a second preset of the same shape with its own id, named "(copy)", and chooses it
//
// Run (the Actions harness):  node apps/desktop/scripts/harness/my-presets-edit.mjs
import { withHarness } from '../runtime-verify.mjs';
const { menuAt } = await import('../menu-at.mjs');

const checks = [];
const ok = (name, pass, detail = '') => { checks.push({ name, pass: !!pass }); console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${detail ? `  [${String(detail).slice(0, 900)}]` : ''}`); };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const J = (s) => JSON.stringify(s);

function allJs() { return "(() => { if (window.wrizoFlushNow) window.wrizoFlushNow(); return localStorage.getItem('writer-studio-journal-entries') || '[]'; })()"; }
function listJs() { return '(() => (window.wrizoMyPresets ? window.wrizoMyPresets.list() : null))()'; }
function heldJs() { return "(() => (window.wrizoMyPresets && window.wrizoMyPresets.held ? window.wrizoMyPresets.held() : null))()"; }

async function press(app, sel) {
  const at = await app.evalJs(`(() => { const e = document.querySelector(${J(sel)}); if (!e) return { why: 'absent' }; e.scrollIntoView({ block: 'nearest' }); const r = e.getBoundingClientRect(); if (!r.width || !r.height) return { why: 'no size' }; if (e.disabled) return { why: 'disabled' }; return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; })()`);
  if (!at || at.why) return at || { why: 'null' };
  await app.mouseMove(at.x, at.y); await app.mouseDown(at.x, at.y); await app.mouseUp(at.x, at.y); await sleep(450);
  return { pressed: true };
}
const has = (app, sel) => app.evalJs(`!!document.querySelector(${J(sel)})`);
const type = async (app, text) => { for (const ch of text) { await app.typeKeys(ch); await sleep(15); } await sleep(200); };
const altKey = async (app, key) => {
  const vk = { ArrowLeft: 37, ArrowUp: 38, ArrowRight: 39, ArrowDown: 40 }[key];
  const p = { key, code: key, windowsVirtualKeyCode: vk, nativeVirtualKeyCode: vk, modifiers: 1 };
  await app.cdp('Input.dispatchKeyEvent', { type: 'rawKeyDown', ...p });
  await app.cdp('Input.dispatchKeyEvent', { type: 'keyUp', ...p });
  await sleep(400);
};
// the editor as she reads it: the rows in order, the Sections she edits, and the right side
const SEEN = `(() => { const d = document.querySelector('[data-preset-editor]'); if (!d) return null; const t = (e) => (e ? e.textContent.trim() : null);
  return {
    name: d.querySelector('[data-pe-name]')?.value, kind: t(d.querySelector('[data-pe-kind]')), cancel: t(d.querySelector('[data-pe-cancel]')), save: t(d.querySelector('[data-pe-save]')), saveOff: !!d.querySelector('[data-pe-save]')?.disabled,
    rows: [...d.querySelectorAll('[data-pe-row]')].map((r) => [r.querySelector('[data-pe-text]')?.value, t(r.querySelector('[data-pe-level]')), r.querySelector('[data-pe-ask]')?.value ?? null, r.querySelector('[data-pe-colour]')?.getAttribute('data-pe-colour') || '']),
    sections: [...d.querySelectorAll('[data-pe-section]')].map((s) => s.querySelector('[data-pe-section-text]')?.value),
    lands: t(d.querySelector('[data-pe-lands-head]')), landSections: [...d.querySelectorAll('[data-pe-land-section]')].map(t), landRows: [...d.querySelectorAll('[data-pe-land-row]')].map((r) => [t(r), r.getAttribute('data-pe-land-row')]),
  }; })()`;
const seen = (app) => app.evalJs(SEEN);
const rowSel = (n) => `[data-preset-editor] [data-pe-row]:nth-of-type(${n})`;

async function openMine(app) {
  await app.waitFor('!!window.wrizoTheme', { label: 'the theme seam', timeout: 20000 });
  await app.evalJs("window.wrizoTheme.set('machina')");
  await app.evalJs("localStorage.setItem('wrizo-mode-page-me-loose', 'drafting')");
  await app.evalJs('window.wrizoFlushNow && window.wrizoFlushNow()');
  await app.evalJs("history.replaceState(null, '', '/?reorg=1&arbor2=0&flux3=0&plans=1#/page/me-loose')");
  await app.reload();
  await app.waitFor("!!document.querySelector('.forward-only-editor') && !!document.querySelector('.wz-tutor-grip')", { label: 'the page', timeout: 20000 }).catch(() => {});
  await sleep(900);
  // SUPERSEDED (PRESETS-B, Dec 25: the handle is gone since the Edge; scripts/menu-at.mjs opens the menu at its tab as a hand does). As it stood:
  //> if (!await app.evalJs("document.querySelector('.wz-tutor-panel')?.getAttribute('data-open') === 'true'")) { await press(app, '.wz-tutor-grip'); await sleep(400); }
  //> await press(app, '#wz-tutor-tab-plan');
  await menuAt(app, 'right', 'plan');
  await app.waitFor("!!document.querySelector('[data-back-plan]')", { label: 'the Plan tab', timeout: 10000 }).catch(() => {});
  await sleep(300);
  if (!await has(app, '[data-plan-preset-list]')) await press(app, '[data-plan-presets]');
  await press(app, '[data-plan-my-presets]');
}

await withHarness(async (app) => {
  await app.emulateDpr(1, 1366, 768);
  await app.goto('/');
  await app.evalJs("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-done', '1'); null");
  await app.reload();
  await app.waitFor("!!document.querySelector('.wz-arrival')", { label: 'Desk', timeout: 20000 });
  await app.waitFor("typeof window.wrizoCreateJournalPage === 'function'", { label: 'the seams', timeout: 20000 });
  try { await app.waitFor("!document.querySelector('.wz-splash')", { label: 'splash gone', timeout: 15000 }); } catch { /* what follows records it */ }
  await app.evalJs("(() => { window.wrizoCreateJournalPage({ id: 'me-loose', text: 'A loose page', createdAt: '2026-04-01T00:00:00.000Z', source: 'page', origin: 'loose' }); window.wrizoFlushNow(); return null; })()");

  // ---------------------------------------------------------------- NEW
  await openMine(app);
  const offered = await app.evalJs("(() => { const b = document.querySelector('[data-mine-new]'); return b ? b.textContent.trim() : null; })()");
  const before = await app.evalJs(allJs());
  await press(app, '[data-mine-new]');
  const n1 = await seen(app);
  const focused = await app.evalJs("document.activeElement?.hasAttribute('data-pe-name') || false");
  ok('N1: My Presets offers New Preset; the editor opens with an empty name in hand, "Page preset", Cancel, Save to My Presets waiting for a name, and How It Lands',
    offered === 'New Preset' && !!n1 && n1.name === '' && focused && n1.kind === 'Page preset' && n1.cancel === 'Cancel' && n1.save === 'Save to My Presets' && n1.saveOff && n1.rows.length === 0 && n1.lands === 'HOW IT LANDS', J({ offered, focused, n1 }));
  await type(app, 'Mystery');

  await press(app, '[data-pe-add-row]');
  await type(app, 'The Crime'); await app.key('Enter'); await sleep(250);
  await type(app, 'Blind Spot'); await altKey(app, 'ArrowRight');
  await app.key('Enter'); await sleep(250);
  await type(app, 'The Gathering'); await altKey(app, 'ArrowLeft');
  const n2 = await seen(app);
  ok('N2: Add Row and Enter make rows; Alt+Right nests one and Alt+Left brings the next back; the right side shows the same levels',
    !!n2 && J(n2.rows.map((r) => r.slice(0, 2))) === J([['The Crime', 'L1'], ['Blind Spot', 'L2'], ['The Gathering', 'L1']]) && J(n2.landRows) === J([['The Crime', '0'], ['Blind Spot', '1'], ['The Gathering', '0']]) && !n2.saveOff, J(n2));

  await press(app, `${rowSel(1)} [data-pe-text]`);
  await press(app, '[data-pe-add-ask]');
  await type(app, 'What is taken?');
  await press(app, `${rowSel(1)} [data-pe-colour]`);
  const swatches = await app.evalJs("[...document.querySelectorAll('[data-pe-swatch]')].map((s) => [s.getAttribute('data-pe-swatch'), !!(s.getAttribute('aria-label') || '')])");
  await press(app, '[data-pe-swatch="c"]');
  const n3 = await seen(app);
  ok('N3: Add a Question puts one under the chosen row; the colour square offers the six slots and none, each named, and takes the one picked',
    !!n3 && n3.rows[0][2] === 'What is taken?' && n3.rows[0][3] === 'c' && J((swatches || []).map((s) => s[0])) === J(['none', 'a', 'b', 'c', 'd', 'e', 'f']) && swatches.every((s) => s[1]) && !await has(app, '[data-pe-swatch]'), J({ n3, swatches }));

  await press(app, `${rowSel(3)} [data-pe-text]`);
  await altKey(app, 'ArrowUp');
  const up = await seen(app);
  await altKey(app, 'ArrowDown');
  const down = await seen(app);
  ok('N4: Alt+Up moves a row past the row above WITH the rows under it, its question and colour along; Alt+Down puts it back',
    !!up && J(up.rows.map((r) => r[0])) === J(['The Gathering', 'The Crime', 'Blind Spot']) && up.rows[1][2] === 'What is taken?' && up.rows[1][3] === 'c' && up.rows[2][1] === 'L2' && !!down && J(down.rows.map((r) => r[0])) === J(['The Crime', 'Blind Spot', 'The Gathering']), J({ up, down }));

  await press(app, '[data-pe-add-section]');
  await type(app, 'Part One');
  await press(app, '[data-pe-section] [data-pe-section-colour]');
  await press(app, '[data-pe-swatch="b"]');
  const withSection = await seen(app);
  await press(app, `${rowSel(2)} [data-pe-remove]`);
  const removed = await seen(app);
  const undoLine = await app.evalJs("document.querySelector('[data-pe-gone] span')?.textContent || null");
  await press(app, '[data-pe-undo]');
  const back = await seen(app);
  ok('N5: an added Section shows on the right; removing a row says so with Undo, which puts it back where it was, its level kept',
    !!withSection && J(withSection.sections) === J(['Part One']) && J(withSection.landSections) === J(['Part One']) && !!removed && removed.rows.length === 2 && undoLine === '“Blind Spot” removed.' && !!back && J(back.rows) === J(withSection.rows), J({ withSection, removed, undoLine, back }));

  const walled = await app.evalJs(`(() => { const el = document.querySelector(${J(`${rowSel(1)} [data-pe-text]`)}); if (!el) return null; const dt = new DataTransfer(); dt.setData('text/plain', 'Words lifted whole from somewhere else entirely.'); const ev = new ClipboardEvent('paste', { clipboardData: dt, bubbles: true, cancelable: true }); el.dispatchEvent(ev); return ev.defaultPrevented; })()`);
  ok('N6: words copied from elsewhere do not paste into a row (the paste wall stands here as in a Card)', walled === true, J(walled));

  const untouched = await app.evalJs(allJs()) === before;
  await press(app, '[data-pe-save]');
  const one = (await app.evalJs(listJs())) || [];
  const p = one[0]?.preset;
  const shape = p && { kind: p.kind, name: p.name, sections: p.sections, rows: p.rows };
  const want = { kind: 'page', name: 'Mystery', sections: [{ name: 'Part One', level: 0, colour: 'b' }], rows: [{ name: 'The Crime', level: 0, ask: 'What is taken?', colour: 'c' }, { name: 'Blind Spot', level: 1 }, { name: 'The Gathering', level: 0 }] };
  const chosen = await app.evalJs("(() => { const c = document.querySelector('[data-mine-card][aria-pressed=\"true\"] .wz-mine-name'); return c ? c.textContent : null; })()");
  ok('N7: Save keeps exactly that shape under her account, the box shows the new card chosen, and nothing else of hers was written',
    one.length === 1 && J(shape) === J(want) && chosen === 'Mystery' && !await has(app, '[data-preset-editor]') && untouched && await app.evalJs(allJs()) === before, J({ one, chosen, untouched }));

  // ---------------------------------------------------------------- EDIT
  const id = one[0]?.id;
  const stamp1 = (await app.evalJs(heldJs()))?.fieldAt?.[id];
  await press(app, `[data-mine-edit="${id}"]`);
  const filled = await seen(app);
  await press(app, '[data-pe-name]'); await app.evalJs("document.querySelector('[data-pe-name]')?.select(); null"); await type(app, 'Mystery Two');
  await press(app, `${rowSel(3)} [data-pe-text]`); await app.evalJs("document.activeElement?.select?.(); null"); await type(app, 'The Reveal');
  await press(app, '[data-pe-save]');
  const two = (await app.evalJs(listJs())) || [];
  const stamp2 = (await app.evalJs(heldJs()))?.fieldAt?.[id];
  ok('E1: Edit opens the preset filled; saving a new name and row name writes over the SAME preset - same id, same made date, a later stamp, the rest unchanged',
    !!filled && filled.name === 'Mystery' && J(filled.rows) === J(back && back.rows) && two.length === 1 && two[0].id === id && two[0].preset.name === 'Mystery Two' && two[0].preset.made === p.made && two[0].preset.rows[2].name === 'The Reveal' && J(two[0].preset.rows.slice(0, 2)) === J(want.rows.slice(0, 2)) && J(two[0].preset.sections) === J(want.sections) && !!stamp1 && stamp2 > stamp1, J({ filled, two, stamp1, stamp2 }));

  const kept = J(await app.evalJs(heldJs()));
  await press(app, `[data-mine-edit="${id}"]`);
  await press(app, '[data-pe-name]'); await type(app, ' extra');
  await app.key('Escape'); await sleep(300);
  const stillOpen = await has(app, '[data-preset-editor]');
  await press(app, '[data-pe-cancel]');
  const cancelled = !await has(app, '[data-preset-editor]') && J(await app.evalJs(heldJs())) === kept;
  await press(app, `[data-mine-edit="${id}"]`);
  await app.key('Escape'); await sleep(300);
  const cleanClosed = !await has(app, '[data-preset-editor]') && await has(app, '[data-my-presets]');
  ok('E2: Escape keeps the editor while there are changes; Cancel writes nothing; with no changes Escape closes the editor and leaves My Presets open', stillOpen && cancelled && cleanClosed, J({ stillOpen, cancelled, cleanClosed }));

  // ---------------------------------------------------------------- COPY
  await press(app, `[data-mine-copy="${id}"]`);
  const three = (await app.evalJs(listJs())) || [];
  const copy = three.find((x) => x.id !== id);
  const orig = three.find((x) => x.id === id);
  const picked = await app.evalJs("document.querySelector('[data-mine-card][aria-pressed=\"true\"]')?.getAttribute('data-mine-card') || null");
  ok('C1: Duplicate makes a second preset of the same shape with its own id, named "(copy)", and chooses it',
    three.length === 2 && !!copy && !!orig && copy.preset.name === 'Mystery Two (copy)' && J(copy.preset.rows) === J(orig.preset.rows) && J(copy.preset.sections) === J(orig.preset.sections) && picked === copy.id, J({ three, picked }));
  return checks;
});

const passed = checks.filter((c) => c.pass).length;
console.log(passed === checks.length ? `\nMY-PRESETS-EDIT VERIFY: PASS (${checks.length} checks)` : `\nMY-PRESETS-EDIT VERIFY: FAIL - ${checks.length - passed}/${checks.length} failed`);
process.exit(passed === checks.length ? 0 : 1);

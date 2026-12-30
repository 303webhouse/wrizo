// FLUX'S TOP ROW. Nick, Dec 3, 4:44 pm, on live L37: "the writing modes were moved into the center of the screen instead of being right-aligned, which is where
// they should be." A new ruling: right-aligned, in every theme. It replaces A3 of his Dec 2 notes, whose checks are parked whole at the foot of this file.
//
// R1  at 1366, 1920 and 2560 the writing modes and the search box stand at the row's right end
// R2  at each width they stand where they stood whatever the Section is called (a short name, a very long one, a short one again)
// R3  nothing of the crumb runs under a mode, however long the Section's name
// R4  the top bar is still 52 px and the page's rect does not change from Section to Section
// THEME  every page opened wore the theme it had set
//
// Run (repo root; a box turn, or the Actions harness):  node apps/desktop/scripts/harness/flux-dec2-toprow.mjs
process.env.WS_PLACE = '1';
process.env.WS_REORG = '1';
const { withHarness } = await import('../runtime-verify.mjs');

const checks = [];
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail: typeof detail === 'string' ? detail : JSON.stringify(detail) });
// Every page this file opens, as [the theme it set, the theme the page wears]: a check that sets a theme reads it back (Fable, Dec 3).
const worn = [];
const wear = async (set, run) => { worn.push([set, await run("document.documentElement.getAttribute('data-theme')")]); };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const q = (s) => JSON.stringify(s);
const LONG = 'A Section Title That Goes On And On Past Any Room The Crumb Could Give It On Any Screen';

// SUCCESSOR (FIX; Nick, Dec 30, 7:14: the top row is the modes'; New Note, Export and Search left it). One line of the reading below changed; as it stood, verbatim:
//> if (!names || !modes.length || !search) return null;
// SUCCESSOR (FIX; Nick, Dec 30, 7:14: the top row is the modes'; New Note, Export and Search left it). One line of the reading below changed; as it stood, verbatim:
//> return { crumbEnd: Math.round(lastRight * 10) / 10, names: R(names), modes: modes.map(R), search: R(search), note: noteEl ? R(noteEl) : null, exp: expEl ? R(expEl) : null, beam: R(t), inside: lastRight <= names.getBoundingClientRect().right + 1,
const ROW = `(() => { const t = document.querySelector('.reorg-top'); if (!t) return null; const R = (e) => { const b = e.getBoundingClientRect(); return [b.left, b.top, b.right, b.bottom].map((v) => Math.round(v * 10) / 10); };
  const names = t.querySelector('.reorg-top-names'), modes = [...t.querySelectorAll('.desk-mode-tab, .board-door, .page-plan-door:not([data-top-strut])')], search = t.querySelector('.reorg-top-search'), noteEl = t.querySelector('.reorg-top-notes'), expEl = t.querySelector('[data-top-export]');
  if (!names || !modes.length ) return null;
  const part = t.querySelector('.reorg-top-name[data-top-name="part"]'), label = part && (part.querySelector('.reorg-top-name-btn') || part);
  const lastRight = Math.max(...[...names.querySelectorAll('.reorg-top-name, .reorg-top-part, .reorg-top-part-count')].map((e) => e.getBoundingClientRect().right));
  return { crumbEnd: Math.round(lastRight * 10) / 10, names: R(names), modes: modes.map(R), search: search ? R(search) : null, note: noteEl ? R(noteEl) : null, exp: expEl ? R(expEl) : null, beam: R(t), inside: lastRight <= names.getBoundingClientRect().right + 1,
    part: label ? { text: label.textContent.trim().slice(0, 24), cut: label.scrollWidth > label.clientWidth + 1, tail: getComputedStyle(label).textOverflow } : null,
    bar: t.closest('.chrome-top').getBoundingClientRect().height, w: innerWidth }; })()`;
const PAGE = "(() => ['.mode-pagecol', '.mode-page'].map((s) => { const p = document.querySelector(s); if (!p) return '-'; const r = p.getBoundingClientRect(); return [r.left, r.top, r.width, r.height].map((v) => Math.round(v * 10) / 10).join(','); }).join('|'))()";

async function seed(app) {
  await app.emulateDpr(1, 1366, 768);
  await app.goto('/');
  await app.evalJs("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','4'); null");
  await app.reload();
  await app.waitFor("!!document.querySelector('.wz-arrival')", { label: 'Desk' });
  await app.waitFor("!document.querySelector('.wz-splash')", { label: 'splash gone', timeout: 15000 }).catch(() => {});
  await app.waitFor("(JSON.parse(localStorage.getItem('writer-studio-drawers') || '[]')).some((d) => /^top-drawer-/.test(d.id))", { label: 'Top Drawer', timeout: 30000 });
  await app.evalJs(`(() => { const W = window; const page = (id, text, extra) => W.wrizoCreateJournalPage({ id, text, createdAt: '2026-04-01T00:00:00.000Z', source: 'page', ...extra });
    const d = W.wrizoCreateDrawer('Fiction'); const mill = W.wrizoCreateProject('The Mill'); W.wrizoSetProjectDrawer(mill.id, d.id);
    page('dc-1', 'Dawn\\nThe rain had not stopped.', { origin: 'project', projectId: mill.id, orderIndex: 0 });
    page('dc-2', 'Dusk\\nThe river rose.', { origin: 'project', projectId: mill.id, orderIndex: 1 });
    page('dc-3', 'Noon\\nThe water fell.', { origin: 'project', projectId: mill.id, orderIndex: 2 });
    W.wrizoPatchEntry('dc-2', { pageSettings: { name: ${q(LONG)} } });   // her own name for the Section (a stand-in from its words is only a few of them)
    W.wrizoFlushNow(); return true; })()`);
  await sleep(400);
}
async function open(app, id = 'dc-1', w = 1366, h = 768) {
  const theme = 'flux';
  await app.emulateDpr(1, w, h);
  await app.waitFor("typeof window.wrizoTheme === 'object'", { label: 'the theme seam', timeout: 15000 }).catch(() => {});
  await app.evalJs(`window.wrizoTheme.set(${q(theme)}); null`);
  await app.evalJs(`history.replaceState(null, '', '/?reorg=1#/page/${id}'); null`);
  await app.reload();
  await app.waitFor("!!document.querySelector('.forward-only-editor') && !!document.querySelector('[data-reorg-rail]') && !!document.querySelector('.reorg-top')", { label: `the page (${theme})`, timeout: 20000 }).catch(() => {});
  await app.waitFor("!document.querySelector('.wz-splash')", { label: 'splash gone', timeout: 15000 }).catch(() => {});
  await wear(theme, (js) => app.evalJs(js));
  await sleep(1500);
  await app.mouseMove(Math.round(w / 2), 420); await sleep(400);
}

const SIZES = [[1366, 768], [1920, 1080], [2560, 1440]];
await withHarness(async (app) => {
  await seed(app);
  const read = {};
  for (const [w, h] of SIZES) {
    for (const id of ['dc-1', 'dc-2', 'dc-3']) {
      await open(app, id, w, h);
      read[`${id}@${w}`] = { row: await app.evalJs(ROW), page: await app.evalJs(PAGE) };
    }
  }
  for (const [w] of SIZES) {
    const all = ['dc-1', 'dc-2', 'dc-3'].map((id) => read[`${id}@${w}`]);
    const [a, b, c] = all;
    const r = a.row;
    // PARKED 2026-12-17 (TRUST, Notes slice 1: Notes replaced the Journal). The check as it stood, verbatim; live successor below:
    //> const atEnd = (x) => !!x && x.w - x.search[2] >= 0 && x.w - x.search[2] <= 100 && x.search[0] - x.modes[x.modes.length - 1][2] >= 4 && x.search[0] - x.modes[x.modes.length - 1][2] <= 32;
    //> ok(`R1 [${w}] the writing modes and the search box stand at the row's right end`, all.every((x) => atEnd(x.row)), all.map((x) => x.row && { fromEnd: x.row.w - x.row.search[2], modes: x.row.modes[0], search: x.row.search }));
    // PARKED 2026-12-25 (POLISH; menus piece L stands Export in the top row, between New Note and Search). The line as it stood, verbatim; live successor below:
    //> const atEnd = (x) => !!x && !!x.note && x.w - x.search[2] >= 0 && x.w - x.search[2] <= 100 && x.note[0] - x.modes[x.modes.length - 1][2] >= 4 && x.note[0] - x.modes[x.modes.length - 1][2] <= 32 && x.search[0] - x.note[2] >= 0 && x.search[0] - x.note[2] <= 32;
    //> ok(`R1 [Notes successor] [${w}] the writing modes, New Note and the search box stand at the row's right end, in that order`, all.every((x) => atEnd(x.row)), all.map((x) => x.row && { fromEnd: x.row.w - x.row.search[2], modes: x.row.modes[0], note: x.row.note, search: x.row.search }));
    // SUCCESSOR (FIX; Nick, Dec 30, 7:14: the top row is the modes'; New Note, Export and Search left it). The old line, verbatim:
    //> const atEnd = (x) => !!x && !!x.note && x.w - x.search[2] >= 0 && x.w - x.search[2] <= 100 && x.note[0] - x.modes[x.modes.length - 1][2] >= 4 && x.note[0] - x.modes[x.modes.length - 1][2] <= 32 && (x.exp ?? x.search)[0] - x.note[2] >= 0 && (x.exp ?? x.search)[0] - x.note[2] <= 32 && (!x.exp || (x.search[0] - x.exp[2] >= 0 && x.search[0] - x.exp[2] <= 32));
    const atEnd = (x) => !!x && x.w - x.modes[x.modes.length - 1][2] >= 0 && x.w - x.modes[x.modes.length - 1][2] <= 100;
    // SUCCESSOR (FIX; Nick, Dec 30, 7:14: the top row is the modes'; New Note, Export and Search left it). The old line, verbatim:
    //> ok(`R1 [Export successor] [${w}] the writing modes, New Note, Export and the search box stand at the row's right end, in that order`, all.every((x) => atEnd(x.row)), all.map((x) => x.row && { fromEnd: x.row.w - x.row.search[2], modes: x.row.modes[0], note: x.row.note, exp: x.row.exp, search: x.row.search }));
    ok(`R1 [successor] [${w}] the writing modes stand at the row's right end`, all.every((x) => atEnd(x.row)), all.map((x) => x.row && { fromEnd: x.row.w - x.row.modes[x.row.modes.length - 1][2], modes: x.row.modes[0] }));
    // SUCCESSOR (FIX; Nick, Dec 30, 7:14: the top row is the modes'; New Note, Export and Search left it). The old line, verbatim:
    //> ok(`R2 [${w}] they stand where they stood, whatever the Section is called`, !!r && all.every((x) => !!x.row && q([x.row.modes, x.row.search]) === q([r.modes, r.search])), all.map((x) => x.row && [x.row.modes[0], x.row.search]));
    ok(`R2 [successor] [${w}] they stand where they stood, whatever the Section is called`, !!r && all.every((x) => !!x.row && q(x.row.modes) === q(r.modes)), all.map((x) => x.row && x.row.modes[0]));
    ok(`R3 [${w}] nothing of the crumb runs under a mode, however long the Section's name`, all.every((x) => !!x.row && x.row.crumbEnd <= x.row.modes[0][0]), all.map((x) => x.row && { crumbEnd: x.row.crumbEnd, firstMode: x.row.modes[0][0], part: x.row.part }));
    ok(`R4 [${w}] the top bar is 52 px and the page stands where it stood from Section to Section`, [a, b, c].every((x) => !!x.row && Math.round(x.row.bar) === 52) && a.page === b.page && a.page === c.page, { bars: all.map((x) => x.row && x.row.bar), pages: all.map((x) => x.page) });
  }
});

ok('THEME every page this file opened wore the theme it had set', worn.length > 0 && worn.every(([set, wears]) => set === wears), { opened: worn.length, wrong: worn.filter(([set, wears]) => set !== wears).slice(0, 4) });
for (const c of checks) console.log(`${c.pass ? 'PASS' : 'FAIL'} ${c.name}${c.pass ? '' : '\n     ' + String(c.detail).slice(0, 1500)}`);
const EXPECTED = 13;   // four at each of three widths, and THEME
const pass = checks.length === EXPECTED && checks.every((c) => c.pass);
console.log(pass ? `\nFLUX-DEC2-TOPROW VERIFY: PASS (${checks.length} checks)` : `\nFLUX-DEC2-TOPROW VERIFY: FAIL - ${checks.filter((c) => !c.pass).length}/${checks.length} failed${checks.length === EXPECTED ? '' : ` (expected ${EXPECTED} checks)`}`);
process.exit(pass ? 0 : 1);

// PARKED WHOLE, VERBATIM (Nick, Dec 3, 4:44 pm; Fable, Dec 3, 4:47 pm): A3's checks as they stood. The ruling they read was replaced; the successor is above.
// // FLUX'S TOP ROW, DEC 2 (Nick's note A3: "The writing modes move left, beside the crumb. The search box moves with them."; Fable, Dec 3, 5:25 am: its own tip, and the row must hold still).
// //
// // T1  at 1366 and at 1920 the writing modes stand just after the crumb's room, the search box just after them, and the top beam ends at the search box
// // T2  at both widths the crumb's room, every mode and the search box stand where they stood whatever the Section is called (a short name, a very long one, a short one again)
// // T3  a name too long for the room is cut with an ellipsis, inside the room: nothing of the crumb runs under a mode
// // T4  the top bar is still 52 px and the page's rect does not change from Section to Section
// // The way-back chip over the row is read by reorg-guide-walk-live G5 and G7; the row during an in-place switch by sections-inplace-dec2.
// //
// // Run (repo root; a box turn, or the Actions harness):  node apps/desktop/scripts/harness/flux-dec2-toprow.mjs
// process.env.WS_PLACE = '1';
// process.env.WS_REORG = '1';
// const { withHarness } = await import('../runtime-verify.mjs');
//
// const checks = [];
// const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail: typeof detail === 'string' ? detail : JSON.stringify(detail) });
// // Every page this file opens, as [the theme it set, the theme the page wears]: a check that sets a theme reads it back (Fable, Dec 3).
// const worn = [];
// const wear = async (set, run) => { worn.push([set, await run("document.documentElement.getAttribute('data-theme')")]); };
// const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
// const q = (s) => JSON.stringify(s);
// const LONG = 'A Section Title That Goes On And On Past Any Room The Crumb Could Give It On Any Screen';
//
// const ROW = `(() => { const t = document.querySelector('.reorg-top'); if (!t) return null; const R = (e) => { const b = e.getBoundingClientRect(); return [b.left, b.top, b.right, b.bottom].map((v) => Math.round(v * 10) / 10); };
//   const names = t.querySelector('.reorg-top-names'), modes = [...t.querySelectorAll('.desk-mode-tab, .board-door, .page-plan-door:not([data-top-strut])')], search = t.querySelector('.reorg-top-search');
//   if (!names || !modes.length || !search) return null;
//   const part = t.querySelector('.reorg-top-name[data-top-name="part"]'), label = part && (part.querySelector('.reorg-top-name-btn') || part);
//   const lastRight = Math.max(...[...names.querySelectorAll('.reorg-top-name, .reorg-top-part, .reorg-top-part-count')].map((e) => e.getBoundingClientRect().right));
//   return { names: R(names), modes: modes.map(R), search: R(search), beam: R(t), inside: lastRight <= names.getBoundingClientRect().right + 1,
//     part: label ? { text: label.textContent.trim().slice(0, 24), cut: label.scrollWidth > label.clientWidth + 1, tail: getComputedStyle(label).textOverflow } : null,
//     bar: t.closest('.chrome-top').getBoundingClientRect().height, w: innerWidth }; })()`;
// const PAGE = "(() => ['.mode-pagecol', '.mode-page'].map((s) => { const p = document.querySelector(s); if (!p) return '-'; const r = p.getBoundingClientRect(); return [r.left, r.top, r.width, r.height].map((v) => Math.round(v * 10) / 10).join(','); }).join('|'))()";
//
// async function seed(app) {
//   await app.emulateDpr(1, 1366, 768);
//   await app.goto('/');
//   await app.evalJs("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','4'); null");
//   await app.reload();
//   await app.waitFor("!!document.querySelector('.wz-arrival')", { label: 'Desk' });
//   await app.waitFor("!document.querySelector('.wz-splash')", { label: 'splash gone', timeout: 15000 }).catch(() => {});
//   await app.waitFor("(JSON.parse(localStorage.getItem('writer-studio-drawers') || '[]')).some((d) => /^top-drawer-/.test(d.id))", { label: 'Top Drawer', timeout: 30000 });
//   await app.evalJs(`(() => { const W = window; const page = (id, text, extra) => W.wrizoCreateJournalPage({ id, text, createdAt: '2026-04-01T00:00:00.000Z', source: 'page', ...extra });
//     const d = W.wrizoCreateDrawer('Fiction'); const mill = W.wrizoCreateProject('The Mill'); W.wrizoSetProjectDrawer(mill.id, d.id);
//     page('dc-1', 'Dawn\\nThe rain had not stopped.', { origin: 'project', projectId: mill.id, orderIndex: 0 });
//     page('dc-2', 'Dusk\\nThe river rose.', { origin: 'project', projectId: mill.id, orderIndex: 1 });
//     page('dc-3', 'Noon\\nThe water fell.', { origin: 'project', projectId: mill.id, orderIndex: 2 });
//     W.wrizoPatchEntry('dc-2', { pageSettings: { name: ${q(LONG)} } });   // her own name for the Section (a stand-in from its words is only a few of them)
//     W.wrizoFlushNow(); return true; })()`);
//   await sleep(400);
// }
// async function open(app, id = 'dc-1', w = 1366, h = 768) {
//   const theme = 'flux';
//   await app.emulateDpr(1, w, h);
//   await app.waitFor("typeof window.wrizoTheme === 'object'", { label: 'the theme seam', timeout: 15000 }).catch(() => {});
//   await app.evalJs(`window.wrizoTheme.set(${q(theme)}); null`);
//   await app.evalJs(`history.replaceState(null, '', '/?reorg=1#/page/${id}'); null`);
//   await app.reload();
//   await app.waitFor("!!document.querySelector('.forward-only-editor') && !!document.querySelector('[data-reorg-rail]') && !!document.querySelector('.reorg-top')", { label: `the page (${theme})`, timeout: 20000 }).catch(() => {});
//   await app.waitFor("!document.querySelector('.wz-splash')", { label: 'splash gone', timeout: 15000 }).catch(() => {});
//   await wear(theme, (js) => app.evalJs(js));
//   await sleep(1500);
//   await app.mouseMove(Math.round(w / 2), 420); await sleep(400);
// }
//
// await withHarness(async (app) => {
//   await seed(app);
//   const read = {};
//   for (const [w, h] of [[1366, 768], [1920, 1080]]) {
//     for (const id of ['dc-1', 'dc-2', 'dc-3']) {
//       await open(app, id, w, h);
//       read[`${id}@${w}`] = { row: await app.evalJs(ROW), page: await app.evalJs(PAGE) };
//     }
//   }
//   for (const w of [1366, 1920]) {
//     const [a, b, c] = ['dc-1', 'dc-2', 'dc-3'].map((id) => read[`${id}@${w}`]);
//     const r = a.row;
//     const beside = !!r && r.modes[0][0] - r.names[2] >= 6 && r.modes[0][0] - r.names[2] <= 48 && r.search[0] - r.modes[r.modes.length - 1][2] >= 4 && r.search[0] - r.modes[r.modes.length - 1][2] <= 32
//       && Math.abs(r.beam[2] - r.search[2]) <= 1 && r.search[2] <= r.w - 40;
//     ok(`T1 [${w}] the modes stand just after the crumb's room, the search box just after them, and the top beam ends at the search box`, beside, r);
//     const stood = (x) => !!x.row && !!r && q([x.row.names, x.row.modes, x.row.search, x.row.beam]) === q([r.names, r.modes, r.search, r.beam]);
//     ok(`T2 [${w}] the crumb's room, the modes and the search box stand where they stood, whatever the Section is called`, stood(b) && stood(c), { first: r && [r.names, r.modes[0], r.search], long: b.row && [b.row.names, b.row.modes[0], b.row.search], third: c.row && [c.row.names, c.row.modes[0], c.row.search] });
//     ok(`T3 [${w}] a name too long for the room is cut with an ellipsis, and nothing of the crumb runs past its room`, !!b.row && !!b.row.part && b.row.part.cut && b.row.part.tail === 'ellipsis' && b.row.inside && !!r && r.inside, { part: b.row && b.row.part, inside: b.row && b.row.inside });
//     ok(`T4 [${w}] the top bar is 52 px and the page stands where it stood from Section to Section`, [a, b, c].every((x) => !!x.row && Math.round(x.row.bar) === 52) && a.page === b.page && a.page === c.page, { bars: [a, b, c].map((x) => x.row && x.row.bar), pages: [a.page, b.page, c.page] });
//   }
// });
//
// ok('THEME every page this file opened wore the theme it had set', worn.length > 0 && worn.every(([set, wears]) => set === wears), { opened: worn.length, wrong: worn.filter(([set, wears]) => set !== wears).slice(0, 4) });
// for (const c of checks) console.log(`${c.pass ? 'PASS' : 'FAIL'} ${c.name}${c.pass ? '' : '\n     ' + String(c.detail).slice(0, 1500)}`);
// const EXPECTED = 9;   // four at each of two widths, and THEME
// const pass = checks.length === EXPECTED && checks.every((c) => c.pass);
// console.log(pass ? `\nFLUX-DEC2-TOPROW VERIFY: PASS (${checks.length} checks)` : `\nFLUX-DEC2-TOPROW VERIFY: FAIL - ${checks.filter((c) => !c.pass).length}/${checks.length} failed${checks.length === EXPECTED ? '' : ` (expected ${EXPECTED} checks)`}`);
// process.exit(pass ? 0 : 1);

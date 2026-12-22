// I2b, HER SWATCHES ACROSS TWO DEVICES, in the real app: the two places a Project is merged in persistence/syncApply.ts (the pull's own applyRemoteRecords) and the box merge of a Board (mergeBoxLists), reached through the seams
// (wrizoApplyRemoteProject, wrizoApplyRemoteBoard, wrizoMarkClean: a fixture for "another device pushed this", never raw storage). The pure rules are in ink-swatches-sync-unit-dec21.mjs; this proves they are WIRED.
//   P1  the pulled copy is NEWER and this device holds no unsynced edit: it wins the Project (its title, its other settings), and the swatch only this device had joins it; the Project is stamped after the pulled copy and is unsynced, so it goes back
//   P2a/P2b  this device holds an unsynced edit: it stays the winner (its title) and takes the swatch the other device made; its time does NOT move when it is older than the pulled copy, and moves one millisecond when it is newer (Fable, Dec 22; the old P2 is parked below)
//   P3  a delete made here (a stamp) is not undone by a pulled copy that still holds the swatch
//   P4  no swatch anywhere: the pulled copy is stored exactly as it came, and is not marked unsynced
//   B1  a Board with an unsynced edit here and a pulled copy: the board-meta box holds the swatches of both, and the other cards are as they were
// Red first. Run: node scripts/harness/ink-swatches-sync-dec21.mjs   (from apps/desktop; dist-web built)
process.env.WS_REORG = '1';
const { withHarness } = await import('../runtime-verify.mjs');
const checks = [];
const ok = (name, pass, detail = '') => { checks.push({ name, pass: !!pass }); console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${detail ? `  [${typeof detail === 'string' ? detail : JSON.stringify(detail).slice(0, 400)}]` : ''}`); };
const run = (app, js) => app.evalJs(`(async () => { ${js} })()`).catch((e) => { console.log('  (page: ' + String(e.message).slice(0, 90) + ')'); return null; });
const T = (k) => `2026-12-21T10:00:${String(k).padStart(2, '0')}.000Z`;
const J = JSON.stringify;

await withHarness(async (app) => {
  await app.goto('/');
  await app.evalJs("localStorage.clear(); localStorage.setItem('wrizo-first-run-complete', '1')");
  await app.reload();
  await app.waitFor("!!document.querySelector('.wz-arrival')", { label: 'Desk before fixture' });
  await app.waitFor("typeof window.wrizoApplyRemoteProject === 'function' && typeof window.wrizoMarkClean === 'function' && typeof window.wrizoApplyRemoteBoard === 'function'", { label: 'the seams', timeout: 20000 }).catch(() => {});

  const sw = (id, hex, k, extra = {}) => ({ id, hex, at: T(k), ...extra });
  const live = (list) => (list ?? []).filter((s) => !s.gone).map((s) => s.id).sort();
  const dirty = (id) => run(app, `window.wrizoFlushNow(); const d = JSON.parse(localStorage.getItem('writer-studio-dirty-v1') || '{}'); return ((d.projects || []).includes(${J(id)}));`);
  // a Project here: made through the seams (so it is unsynced, as a new Project is), given a swatch, then (when clean) acknowledged by the account
  const make = (title, swatches, clean) => run(app, `
    const p = window.wrizoCreateProject(${J(title)});
    const q = window.wrizoPatchProject(p.id, { docSettings: Object.assign({}, p.docSettings || {}, { font: 'Here' }, ${J(swatches)}.length ? { swatches: ${J(swatches)} } : {}) });
    if (${J(!!clean)} && window.wrizoMarkClean) window.wrizoMarkClean(p.id);
    return q;`);
  const pull = (p, changes) => run(app, `return window.wrizoApplyRemoteProject ? window.wrizoApplyRemoteProject(${J({ ...(p ?? { id: 'none' }), ...changes })}) : null;`);

  // P1: clean here, the pulled copy is newer
  {
    const here = await make('Alder', [sw('a', '#111111', 1)], true);
    const after = await pull(here ?? { id: 'none' }, { title: 'Alder (phone)', updatedAt: '2099-01-01T00:00:00.000Z', docSettings: { font: 'There', swatches: [sw('b', '#222222', 2)] } });
    const d = await dirty(here?.id);
    ok('P1: a newer pulled Project wins the Project (its title and settings) and takes the swatch only this device had; stamped after the pulled copy and unsynced, so it goes back', !!after && after.title === 'Alder (phone)' && after.docSettings.font === 'There' && JSON.stringify(live(after.docSettings.swatches)) === JSON.stringify(['a', 'b']) && after.updatedAt > '2099-01-01T00:00:00.000Z' && d === true, { title: after?.title, font: after?.docSettings?.font, swatches: live(after?.docSettings?.swatches), at: after?.updatedAt, dirty: d });
  }
  // P2 (Fable, Dec 22, 7:05 am): an unsynced edit here. The old P2 asserted the older copy is stamped AFTER the pulled one; that is the wrong law (the account takes only a newer stamp, so an older copy stamped up
  // over a pulled copy beats the other device's newer title, font and Trash). Parked verbatim below, with two successors:
  // OLD (parked): ok('P2: with an unsynced edit here, this copy stays the winner (its title, its settings), takes the swatch the other device made, and is stamped after the pulled copy', !!after && after.title === 'Birch (mine)' && after.docSettings.font === 'Here' && JSON.stringify(live(after.docSettings.swatches)) === JSON.stringify(['a', 'b']) && after.updatedAt > '2099-01-01T00:00:00.000Z' && d === true, { title: after?.title, font: after?.docSettings?.font, swatches: live(after?.docSettings?.swatches), at: after?.updatedAt });
  const mineAfterPull = async (title, pulledAt) => {
    const here = await make(title, [sw('a', '#111111', 1)], false);
    const mine = await run(app, `return window.wrizoPatchProject(${J(here?.id)}, { title: ${J(title + ' (mine)')} });`);
    const after = await pull(here ?? { id: 'none' }, { title: title + ' (theirs)', updatedAt: pulledAt, docSettings: { font: 'There', swatches: [sw('b', '#222222', 2)] } });
    return { mine, after, d: await dirty(here?.id) };
  };
  {
    const { mine, after, d } = await mineAfterPull('Birch', '2099-01-01T00:00:00.000Z');
    ok('P2a: an unsynced copy here that is OLDER than the pulled one stays the winner (its title, its settings), takes the swatch the other device made, and its time does NOT move (the account would take it over the other device\'s newer copy otherwise)', !!after && !!mine && after.title === 'Birch (mine)' && after.docSettings.font === 'Here' && J(live(after.docSettings.swatches)) === J(['a', 'b']) && after.updatedAt === mine.updatedAt && d === true, { title: after?.title, swatches: live(after?.docSettings?.swatches), at: after?.updatedAt, was: mine?.updatedAt, dirty: d });
  }
  {
    const { mine, after, d } = await mineAfterPull('Cedar', '2000-01-01T00:00:00.000Z');
    ok('P2b: an unsynced copy here that is NEWER than the pulled one stays the winner, takes the swatch, and moves by one millisecond', !!after && !!mine && after.title === 'Cedar (mine)' && J(live(after.docSettings.swatches)) === J(['a', 'b']) && Date.parse(after.updatedAt) === Date.parse(mine.updatedAt) + 1 && d === true, { title: after?.title, swatches: live(after?.docSettings?.swatches), at: after?.updatedAt, was: mine?.updatedAt, dirty: d });
  }
  // P3: a delete here is not undone
  {
    const here = await make('Cedar', [sw('a', '#111111', 5, { gone: true }), sw('c', '#333333', 1)], true);
    const after = await pull(here ?? { id: 'none' }, { title: 'Cedar (phone)', updatedAt: '2099-01-01T00:00:00.000Z', docSettings: { font: 'There', swatches: [sw('a', '#111111', 1), sw('c', '#333333', 1)] } });
    ok('P3: the swatch she deleted here (a stamp) is not brought back by a newer pulled copy that still holds it', !!after && JSON.stringify(live(after.docSettings.swatches)) === JSON.stringify(['c']) && after.docSettings.swatches.some((s) => s.id === 'a' && s.gone), { swatches: after?.docSettings?.swatches?.map((s) => [s.id, !!s.gone]) });
  }
  // P4: no swatch anywhere: as it came, and not marked unsynced
  {
    const here = await make('Dune', [], true);
    const came = { title: 'Dune (phone)', updatedAt: '2099-01-01T00:00:00.000Z', docSettings: { font: 'There' } };
    const after = await pull(here ?? { id: 'none' }, came);
    const d = await dirty(here?.id);
    ok('P4: with no swatch on either side the pulled Project is stored exactly as it came (its time, its settings) and is not marked unsynced', !!after && after.title === came.title && after.updatedAt === came.updatedAt && JSON.stringify(after.docSettings) === JSON.stringify(came.docSettings) && d === false, { at: after?.updatedAt, docSettings: after?.docSettings, dirty: d });
  }
  // B1: a Board with an unsynced edit here and a pulled copy
  {
    const meta = (swatches, at) => ({ id: 'bm', kind: 'board-meta', x: 0, y: 0, w: 0, h: 0, z: 0, updatedAt: at, inkSwatches: swatches });
    const card = { id: 'card', kind: 'text', text: 'Alpha', x: 0.2, y: 0.1, w: 0.2, h: 0.1, z: 0, updatedAt: T(1) };
    const board = { id: 'sync-b', text: 'A board', pageType: 'board', origin: 'journal', source: 'page', createdAt: '2026-12-01T00:00:00.000Z', boxes: [meta([sw('a', '#111111', 1)], T(5)), card] };
    await run(app, `window.wrizoCreateJournalPage(${J(board)}); return null;`);
    const after = await run(app, `
      const e = (window.wrizoStoredBoxes && window.wrizoStoredBoxes('sync-b')) || [];
      const rec = { id: 'sync-b', text: 'A board', pageType: 'board', origin: 'journal', source: 'page', createdAt: '2026-12-01T00:00:00.000Z', updatedAt: '2099-01-01T00:00:00.000Z',
        boxes: [{ id: 'bm', kind: 'board-meta', x: 0, y: 0, w: 0, h: 0, z: 0, updatedAt: ${J(T(3))}, inkSwatches: ${J([sw('b', '#222222', 2)])} }, e.find((b) => b.id === 'card')] };
      return window.wrizoApplyRemoteBoard(rec);`);
    const m = (after ?? []).find((b) => b.kind === 'board-meta');
    ok('B1: a Board with an unsynced edit here and a pulled copy: the board-meta box holds the swatches of both, and the other card is as it was', !!m && JSON.stringify(live(m.inkSwatches)) === JSON.stringify(['a', 'b']) && (after ?? []).some((b) => b.id === 'card' && b.text === 'Alpha') && (after ?? []).length === 2, { swatches: live(m?.inkSwatches), boxes: (after ?? []).map((b) => b.id) });
  }
});

const failed = checks.filter((c) => !c.pass).length;
console.log(`\nINK-SWATCHES-SYNC-DEC21 VERIFY: ${failed ? `FAIL - ${failed}/${checks.length} failed` : `PASS - ${checks.length}/${checks.length}`}`);
process.exit(failed ? 1 : 0);

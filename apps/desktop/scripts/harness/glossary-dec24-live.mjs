// WORDS AND THE GLOSSARY, ON THE SCREEN (TRUST; Fable, Dec 24, 10:18 am): Words is a row under From a Preset beside Factions, and Whose Word links to a faction; Special Sections offers Glossary; its page
// lists only the Words this Page says, A to Z; What Shows has its three presses and no order; the lines come in by them; Before You Export counts Words; and it reads in all four themes.
// Run (from apps/desktop): node scripts/harness/glossary-dec24-live.mjs (a box turn)
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');
const { openBoardPresets } = await import('./presets-b/board-door.mjs');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const J = (v) => JSON.stringify(v);
const EXPECTED = 9;
const checks = [];
const ok = (name, pass, detail) => { checks.push(!!pass); console.log((pass ? 'PASS ' : 'FAIL ') + name + (pass || detail === undefined ? '' : ' | ' + J(detail).slice(0, 600))); };
const card = (id, i, cardKind, text, extra = {}) => ({ id, kind: 'text', x: 0.2, y: 0.1 + i * 0.1, w: 0.1, h: 0.05, z: i + 1, ...(cardKind ? { cardKind } : {}), text, ...extra });
const factions = [{ id: 'kf', kind: 'connection', x: 0, y: 0, w: 0, h: 0, z: 0, updatedAt: '2026-04-01T00:00:00.000Z', cardKindDef: { id: 'faction', name: 'Faction', fields: [] } }, card('guild', 0, 'faction', 'The Pilots')];
const WORDS = [
  card('neap', 1, 'word', 'neap', { fields: { alsocalled: 'neaps', means: 'The lowest tide.', said: 'neep', whose: { e: 'fac', b: 'guild' } } }),
  card('berth', 2, 'word', 'berth', { fields: { means: 'A place to tie up.' } }),
  card('scrip', 3, 'word', 'scrip', { fields: { means: 'Paper money.' } }),
];
// SUPERSEDED (PRESETS-B, Dec 25: a Board's Presets is New's own Every Preset now (Fable, 7:49 am): no doors, rows by name inside each family, each row its name, what it makes in its tip). As it stood:
//> const PANEL = '.deck-wizard-dialog';
const PANEL = '[data-new-window][data-view="board"]';
const PAGE = "(() => { const b = document.querySelector('[data-built-list]'); return b ? [...b.querySelectorAll('.wz-row')].map((r) => r.textContent.trim()) : null; })()";
const LINES = ['berth · A place to tie up.', 'neap · neep · The lowest tide. · The Pilots'];
try {
  await withHarness(async (app) => {
    const js = (e) => app.evalJs(e);
    const press = async (sel, wait = 1000) => { await js(`document.querySelector(${J(sel)})?.click(); null`); await sleep(wait); };
    const soft = async (expr, timeout = 20000) => { try { await app.waitFor(expr, { label: expr.slice(0, 60), timeout }); return true; } catch { return false; } };
    const stored = async () => { await js('window.wrizoFlushNow && window.wrizoFlushNow(); null'); return js("JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]')"); };
    const sliver = async () => { if (!(await js("document.querySelector('.wz-sliver')?.getAttribute('data-open') === 'true'"))) await press('.wz-sliver-grip'); };
    const open = async (id, ready) => { await js(`localStorage.setItem('wrizo-mode-page-${id}', 'drafting'); location.hash = '#/page/${id}'; null`); await app.reload(); const there = await soft(`!!document.querySelector(${J(ready)}) && !document.querySelector('.wz-splash')`); await sleep(1100); return there; };
    await app.emulateDpr(1, 1920, 1080);
    await app.goto('/');
    await js("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-first-run-done','1'); localStorage.setItem('wrizo-splash-hold','50'); null");
    await app.reload();
    await app.waitFor("typeof window.wrizoCreateJournalPage === 'function' && typeof window.wrizoCreateBinder === 'function' && typeof window.wrizoCreateDrawer === 'function' && !!window.wrizoTheme", { label: 'the seams', timeout: 30000 });
    await js(`(() => { const W = window; const d = W.wrizoCreateDrawer('The Salt Road'); const p = W.wrizoCreateBinder('Draft One', 'book', d.id ?? d);
      const mk = (row, i) => W.wrizoCreateJournalPage({ createdAt: '2026-04-01T00:00:0' + i + '.000Z', origin: 'project', source: 'page', projectId: p.id ?? p, ...row });
      mk({ id: 'ch-1', text: 'The ninth berth had taken water in the neaps.', orderIndex: 0, pageType: 'manuscript' }, 0);
      mk({ id: 'fac', pageType: 'board', text: 'Factions', boxes: ${J(factions)} }, 1);
      mk({ id: 'wds', pageType: 'board', text: 'Words', boxes: ${J([card('a', 0, null, 'Notes')])} }, 2);
      W.wrizoPatchEntry('ch-1', { orderIndex: 0 }); W.wrizoFlushNow(); return true; })()`);
    await js("window.wrizoTheme.set('machina'); null");
    await open('wds', '.board-canvas [data-box-id="a"]');
    // SUPERSEDED (PRESETS-B, Dec 25: a Board with squares on its edges (piece H) has its Presets on the preset square; it has no Tools to open first). As it stood:
    //> await sliver();
    //> const found = await js("(() => { const b = [...document.querySelectorAll('.wz-sliver .wz-sliver-item-btn')].find((x) => /From a (Preset|deck)/i.test(x.textContent)); if (b) b.click(); return !!b; })()");
    const found = await openBoardPresets(app, press);
    await soft(`!!document.querySelector('${PANEL}')`, 8000);
    // SUPERSEDED (PRESETS-B, Dec 25: a Board's Presets is New's own Every Preset now (Fable, 7:49 am): no doors, rows by name inside each family, each row its name, what it makes in its tip). As it stood:
    //> if ((await js(`document.querySelector('${PANEL} [data-door="story"]')?.getAttribute('aria-expanded')`)) !== 'true') await press(`${PANEL} [data-door="story"]`, 700);
    // SUPERSEDED (PRESETS-B, Dec 25: a Board's Presets is New's own Every Preset now (Fable, 7:49 am): no doors, rows by name inside each family, each row its name, what it makes in its tip). As it stood:
    //> const row = await js(`(() => { const all = [...document.querySelectorAll('${PANEL} [data-kinds-preset]')]; const c = all.find((x) => x.dataset.kindsPreset === 'words'); return c ? [all.map((x) => x.dataset.kindsPreset).slice(-2), c.querySelector('.wz-bp-name')?.textContent.trim(), c.querySelector('.wz-bp-line')?.textContent.trim()] : null; })()`);
    // SUCCESSOR (FIX, Jan 1: L137's preset tiles hold the name in its own line over what it is for). The old line:
    //> const row = await js(`(() => { const c = document.querySelector('${PANEL} [data-kinds-preset="words"]'); return c ? [c.textContent.trim(), !!document.querySelector('${PANEL} [data-kinds-preset="factions"]')] : null; })()`);
    const row = await js(`(() => { const c = document.querySelector('${PANEL} [data-kinds-preset="words"]'); return c ? [c.querySelector('b')?.textContent.trim(), !!document.querySelector('${PANEL} [data-kinds-preset="factions"]')] : null; })()`);
    await press(`${PANEL} [data-kinds-preset="words"]`, 2600);
    const made0 = ((await stored()).find((e) => e.id === 'wds')?.boxes ?? []).find((b) => b.cardKindDef?.id === 'word')?.cardKindDef;
    // SUPERSEDED (PRESETS-B, Dec 25: a Board's Presets is New's own Every Preset now (Fable, 7:49 am): no doors, rows by name inside each family, each row its name, what it makes in its tip). As it stood:
    //> ok('L1 Words stands after Factions; taken, the Board has the kind Word with its four lines, and Whose Word links to a faction', found && J(row) === J([['factions', 'words'], 'Words', 'The words your world made up.'])
    ok('L1 Words stands after Factions; taken, the Board has the kind Word with its four lines, and Whose Word links to a faction', found && J(row) === J(['Words', true])
      && J(made0?.fields.map((f) => f.name)) === J(['Also Called', 'What It Means', "How It’s Said", 'Whose Word']) && made0.fields[3].to === 'faction', [found, row, made0]);
      // SUPERSEDED (PRESETS-B, Dec 26: Nick, the app's quotes and apostrophes are curly). As it stood:
      //> && J(made0?.fields.map((f) => f.name)) === J(['Also Called', 'What It Means', "How It's Said", 'Whose Word']) && made0.fields[3].to === 'faction', [found, row, made0]);
    await js("location.hash = '#/'; null"); await app.reload(); await app.waitFor("typeof window.wrizoPatchEntry === 'function'", { label: 'the desk', timeout: 20000 }); await sleep(900);
    await js(`(() => { window.wrizoPatchEntry('wds', { boxes: window.wrizoStoredBoxes('wds').concat(${J(WORDS)}) }); window.wrizoFlushNow(); return true; })()`);
    await open('ch-1', '.forward-only-editor');
    await sliver();
    await press('#wz-sliver-tab-parts');
    await press('.wz-sliver [data-doc-menu-item="special"]');
    const offer = await js("(document.querySelector('[data-doc-menu] [data-world-pick=\"glossary\"]') || {}).textContent || null");
    ok('L2 Special Sections offers Glossary, with its count', offer === 'Glossary3 Words', offer);
    await press('[data-doc-menu] [data-world-pick="glossary"]');
    const made = (await stored()).find((e) => e.pageSettings?.builds?.kind === 'glossary');
    ok('L3 the Section stands at the back and says it builds itself', !!made && made.orderIndex > 0 && !!(await js(`!!document.querySelector('.wz-sliver [data-part-row="${made?.id}"] [data-builds]')`)), made && [made.orderIndex, made.pageSettings?.name]);
    if (made) await open(made.id, '[data-built-list]');
    const first = await js(PAGE);
    ok('L4 its page lists only the Words this Page says, A to Z, the words alone', J(first) === J(['berth', 'neap']), first);
    await sliver();
    await press('#wz-sliver-tab-parts');
    const tools = await js("[[...document.querySelectorAll('.wz-sliver [data-shows-press]')].map((b) => b.textContent), !!document.querySelector('.wz-sliver [data-shows-order]')]");
    ok("L5 What Shows has How It’s Said, What It Means and Whose Word, and no order", J(tools) === J([["How It’s Said", 'What It Means', 'Whose Word'], false]), tools);
    // SUPERSEDED (PRESETS-B, Dec 26: Nick, the app's quotes and apostrophes are curly). As it stood:
    //> ok("L5 What Shows has How It's Said, What It Means and Whose Word, and no order", J(tools) === J([["How It's Said", 'What It Means', 'Whose Word'], false]), tools);
    for (const part of ['said', 'means', 'whose']) await press(`.wz-sliver [data-shows-press="${part}"]`);
    const lines = await js(PAGE);
    ok('L6 a line each: the word, how it is said, what it means, whose', J(lines) === J(LINES), lines);
    const kept = (await stored()).find((e) => e.id === made?.id);
    ok('L7 nothing is written into the Section but her presses', !!kept && kept.text === '' && kept.pageSettings.builds.cards?.neap?.held?.means?.mine === 'The lowest tide.', kept && [kept.text, kept.pageSettings.builds.cards]);
    await app.keyCombo('e', { shift: true }); await sleep(900);
    await soft("!!document.querySelector('[data-export-window] [data-export-before]')", 10000);
    const counts = await js("[...document.querySelectorAll('[data-export-window] [data-bx-world]')].map((b) => [b.getAttribute('data-bx-world'), b.textContent.trim()])");
    ok('L8 Before You Export counts her Words as Words', J(counts) === J([['words', '2 Words']]), counts);
    await press('[data-export-close]', 700);
    const seen = [];
    for (const theme of ['arbor', 'flux', 'nomad', 'machina']) {
      await js(`window.wrizoTheme.set('${theme}'); null`);
      if (made) await open(made.id, '[data-built-list]');
      seen.push([theme, await js("(() => { const b = document.querySelector('[data-built-list]'); if (!b) return null; return [...b.querySelectorAll('.wz-row')].filter((r) => r.getBoundingClientRect().height > 0).map((r) => r.textContent.trim()); })()")]);
    }
    ok('L9 the Glossary stands in all four themes', seen.every(([, v]) => J(v) === J(LINES)), seen);
  });
} catch (e) { ok('the walk finished', false, e && e.stack ? e.stack.split('\n').slice(0, 4).join(' | ') : String(e)); }
const passed = checks.filter(Boolean).length;
console.log(passed === checks.length && checks.length === EXPECTED ? `\nGLOSSARY-LIVE VERIFY: PASS (${checks.length} checks)` : `\nGLOSSARY-LIVE VERIFY: FAIL - ${checks.length - passed}/${checks.length} failed (of ${EXPECTED})`);
process.exit(passed === checks.length && checks.length === EXPECTED ? 0 : 1);

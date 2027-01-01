// THE INSIDES OF PLAN AND NOTES (PRESETS-B; the menu review, piece Q; Nick's yes, Dec 25, 12:41 am). Fable's asks of Dec 25 (3:11, 4:19, 4:31 and 5:30 am) are the lines below.
//   Q1  Notes: a blank note stands first; Enter keeps it with this Page, at the top under it, its words and when; no head, no count, no "?"
//   Q2  then Your World (only where there is one), then Sources with its +
//   Q3  an empty Plan: her one sentence, one line to type in, From a Preset and From My Sections; no "no Plan yet", no button that does what the line does
//   Q4  the window mark, the split mark and the Presets mark stand in the menu's head beside the ×; no second "Plan", no "Presets" word at the top (the menu's own head still says Plan, once)
//   Q5  with rows: the rows, and From a Preset at the foot; no "of N rows" line while none has a Section
//   Q6  a paper keeps Sources first, with its notes under it
//   Q7  a script's Story Bible: no 0 beside a head that has nothing, and the + of every heading and row in one column
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const checks = [];
const ok = (name, pass, detail) => checks.push({ name, pass: !!pass, detail: detail === undefined ? '' : JSON.stringify(detail) });

await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  const press = async (sel, wait = 800) => {
    const p = await ev(`(() => { const e = document.querySelector(${JSON.stringify(sel)}); if (!e) return null; e.scrollIntoView({ block: 'nearest' }); const r = e.getBoundingClientRect(); const x = r.left + r.width / 2, y = r.top + r.height / 2; const h = document.elementFromPoint(x, y); return { x, y, hit: !!h && (h === e || e.contains(h)) }; })()`);
    if (!p || !p.hit) return false;
    await app.mouseMove(p.x, p.y); await app.mouseDown(p.x, p.y); await app.mouseUp(p.x, p.y); await sleep(wait);
    return true;
  };
  const card = (id, words, extra = {}) => ({ id, kind: 'text', x: 0.05, y: 0.05, w: 0.2, h: 0.1, z: 1, text: words, updatedAt: '2026-04-01T00:00:00.000Z', ...extra });
  const person = { id: 'kind-person', kind: 'connection', x: 0, y: 0, w: 0, h: 0, z: 0, updatedAt: '2026-04-01T00:00:00.000Z', cardKindDef: { id: 'person', name: 'Person', fields: [] } };

  await app.emulateDpr(1, 2560, 1250);
  await app.goto('/');
  await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); null");
  await app.reload();
  await app.waitFor("typeof window.wrizoCreateJournalPage === 'function' && !!localStorage.getItem('wz.owner')", { label: 'the seams', timeout: 30000 });
  await ev(`(() => { const W = window; const d = W.wrizoCreateDrawer('The Salt Road'); const p = W.wrizoCreateBinder('The Ninth Boat', 'book', d.id ?? d); const pid = p.id ?? p;
    W.wrizoCreateJournalPage({ id: 'ch-1', text: 'The water had been in the kitchen.', projectId: pid, origin: 'project', source: 'page', createdAt: '2026-04-01T00:00:00.000Z' });
    W.wrizoCreateJournalPage({ id: 'pp-1', text: 'Counting the dead at sea.', projectId: pid, origin: 'project', source: 'page', createdAt: '2026-04-02T00:00:00.000Z' });
    W.wrizoPatchEntry('pp-1', { pageSettings: { menuType: 'paper' } });
    W.wrizoCreateJournalPage({ id: 'cast', pageType: 'board', text: 'People', projectId: pid, origin: 'project', source: 'page', boxes: ${JSON.stringify([person, card('maren', 'Maren Oake', { cardKind: 'person' })])}, createdAt: '2026-04-02T00:00:00.000Z' });
    const bare = W.wrizoCreateDrawer('Letters'); const l = W.wrizoCreateBinder('Letters', 'book', bare.id ?? bare);
    W.wrizoCreateJournalPage({ id: 'le-1', text: 'Dear Hesper.', projectId: l.id ?? l, origin: 'project', source: 'page', createdAt: '2026-04-02T00:00:00.000Z' });
    const f = W.wrizoCreateBinder('Low Water, the Film', 'screenplay', d.id ?? d);
    W.wrizoCreateJournalPage({ id: 'sc-1', text: 'INT. KITCHEN - NIGHT\\n\\nMAREN\\nThe water is in the house.', projectId: f.id ?? f, origin: 'project', source: 'page', pageType: 'script', createdAt: '2026-04-03T00:00:00.000Z' });
    W.wrizoFlushNow(); window.wrizoTheme.set('machina'); return null; })()`);
  const up = async (id) => {
    await ev(`location.hash = '#/page/${id}'; null`); await sleep(300); await app.reload();
    await ev("window.machina2Clock?.('23:00'); null");
    await app.waitFor("!!document.querySelector('.wz-tutor-grip') && !document.querySelector('.wz-splash')", { label: 'page ' + id, timeout: 30000 }); await sleep(1500);
  };
  const tab = async (id) => {
    if (!(await ev("document.querySelector('.wz-tutor-panel')?.getAttribute('data-open') === 'true'"))) await press('.wz-tutor-grip', 900);
    if (!(await ev(`document.getElementById('wz-tutor-tab-${id}')?.getAttribute('aria-selected') === 'true'`))) await press(`#wz-tutor-tab-${id}`, 900);
  };
  const one = async (name, fn) => { try { await fn(); } catch (e) { ok(name, false, String(e).slice(0, 300)); } };
  const notes = () => ev(`(() => { const p = document.querySelector('.wz-tutor-panel'); if (!p) return null; const seen = (e) => !!e && e.getClientRects().length > 0; const g = p.querySelector('[data-notes-here]'); const b = g?.querySelector('[data-notes-here-blank]'); const s = p.querySelector('[data-back-assets]'); const c = p.querySelector('[data-cite-sources]'); const w = p.querySelector('[data-world-beside-row]');
    const before = (a, c) => !!a && !!c && !!(a.compareDocumentPosition(c) & Node.DOCUMENT_POSITION_FOLLOWING);
    return { blank: seen(b), first: !!b && !b.previousElementSibling, head: !!g?.querySelector('[data-notes-here-head]'), rows: [...(g?.querySelectorAll('[data-notes-here-row]') ?? [])].map((r) => ({ words: r.querySelector('[data-notes-here-words]')?.textContent, when: r.querySelector('[data-notes-here-when]')?.textContent })),
      help: [...p.querySelectorAll('button')].filter((e) => seen(e) && e.textContent.trim() === '?').length, world: w ? w.querySelector('span')?.textContent : null, notesThenWorld: before(g, w ?? s), worldThenSources: !w || before(w, s), plus: seen(p.querySelector('[data-back-assets-tools] button')), sourcesThenNotes: before(c, g) }; })()`);

  await one('Q1', async () => {
    await up('ch-1'); await tab('links');
    const empty = await notes();
    await press('[data-notes-here-blank]', 300); await app.typeKeys('Ask Jory about the tides'); await app.key('Enter'); await sleep(900);
    const kept = await notes();
    const from = await ev("(window.wrizoFlushNow(), JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]').flatMap((e) => e.boxes || []).find((b) => b.text === 'Ask Jory about the tides')?.fromPage ?? null)");
    ok('Q1 Notes: a blank note stands first; Enter keeps it with this Page, at the top under it, its words and when; no head, no count, no "?"', !!empty && empty.blank && empty.first && !empty.head && empty.rows.length === 0 && empty.help === 0 && !!kept && kept.rows.length === 1 && kept.rows[0].words === 'Ask Jory about the tides' && !!kept.rows[0].when && !kept.head && from === 'ch-1', { empty, kept, from });
    await up('le-1'); await tab('links');
    const bare = await notes();
    ok('Q2 then Your World, only where there is one, then Sources with its +', !!kept && kept.world === 'Your World' && kept.notesThenWorld && kept.worldThenSources && kept.plus && !!bare && bare.world === null && bare.plus, { kept: kept && { world: kept.world, plus: kept.plus, notesThenWorld: kept.notesThenWorld, worldThenSources: kept.worldThenSources }, bare: bare && { world: bare.world, plus: bare.plus } });
  });

  const plan = () => ev(`(() => { const p = document.querySelector('.wz-tutor-panel'); const seen = (e) => !!e && e.getClientRects().length > 0; const e = p?.querySelector('[data-back-plan-empty]'); const head = document.getElementById('wz-tutor-tools'); const at = (s) => { const x = document.querySelector(s); return !!x && !!head && head.contains(x) && seen(x); };
    const words = (el) => (el?.innerText ?? '').replace(/\\s+/g, ' ').trim();
    return { empty: e ? words(e) : null, lines: p?.querySelectorAll('[data-plan-add]').length ?? 0, buttons: [...(e?.querySelectorAll('button') ?? [])].filter(seen).map((b) => b.textContent.trim()), tools: { full: at('[data-plan-full]'), split: at('[data-plan-split]'), presets: at('[data-plan-presets]') },
      words: [...(p?.querySelectorAll('span, button, h2, h3, div') ?? [])].filter((x) => seen(x) && !x.children.length && /^(Plan|Presets)$/.test(x.textContent.trim()) && !x.closest('[role="tablist"]')).map((x) => x.textContent.trim()),
      rows: p?.querySelectorAll('[data-plan-row]').length ?? 0, foot: (() => { const f = p?.querySelector('[data-plan-from-preset]'), l = p?.querySelector('.wz-back-plan-list'); return !!f && !!l && seen(f) && !!(l.compareDocumentPosition(f) & Node.DOCUMENT_POSITION_FOLLOWING) ? f.textContent.replace('›', '').trim() : null; })(), ofRows: /rows have Sections/.test(p?.innerText ?? '') }; })()`);

  await one('Q3', async () => {
    await up('ch-1'); await tab('plan');
    const e = await plan();
    // SUCCESSOR (Fable, Jan 1, 2027: no "a" in the app's menus; Nick, 12:05 am). The old line, verbatim:
    //> ok('Q3 an empty Plan: her one sentence, one line to type in, From a Preset and From My Sections; no "no Plan yet", no button that does what the line does', !!e && !!e.empty && e.empty.startsWith('A Plan is what you mean to write. Sections are what you have written.') && !/no Plan yet|Type the First Row/i.test(e.empty) && e.lines === 1 && JSON.stringify(e.buttons) === JSON.stringify(['From a Preset', 'From My Sections']), e);
    ok('Q3 an empty Plan: her one sentence, one line to type in, From a Preset and From My Sections; no "no Plan yet", no button that does what the line does', !!e && !!e.empty && e.empty.startsWith('A Plan is what you mean to write. Sections are what you have written.') && !/no Plan yet|Type the First Row/i.test(e.empty) && e.lines === 1 && JSON.stringify(e.buttons) === JSON.stringify(['From Preset', 'From My Sections']), e);
    for (const row of ['The kitchen', 'The third stair']) { await press('[data-plan-add]', 300); await app.typeKeys(row); await app.key('Enter'); await sleep(800); }
    const r = await plan();
    ok('Q4 the window, split and Presets marks stand in the menu\'s head beside the ×; no second "Plan", no "Presets" word at the top', !!r && r.tools.full && r.tools.split && r.tools.presets && r.words.filter((w) => w === 'Presets').length === 0 && r.words.length <= 1 && !!e && !e.words.includes('Presets') && e.words.length <= 1, { rows: r && r.tools, words: r && r.words, emptyWords: e && e.words });
    // SUCCESSOR (Fable, Jan 1, 2027: no "a" in the app's menus; Nick, 12:05 am). The old line, verbatim:
    //> ok('Q5 with rows: the rows, From a Preset at the foot, and no "of N rows have Sections" while none has one', !!r && r.rows === 2 && r.foot === 'From a Preset' && !r.ofRows, r);
    ok('Q5 with rows: the rows, From a Preset at the foot, and no "of N rows have Sections" while none has one', !!r && r.rows === 2 && r.foot === 'From Preset' && !r.ofRows, r);
  });

  await one('Q6', async () => {
    await up('pp-1'); await tab('links');
    const paper = await notes();
    ok('Q6 a paper keeps Sources first, with its notes under it', !!paper && paper.sourcesThenNotes && paper.blank, paper);
  });

  await one('Q7', async () => {
    await up('sc-1'); await tab('links');
    const bible = await ev(`(() => { const p = document.querySelector('.wz-tutor-panel'); const seen = (e) => !!e && e.getClientRects().length > 0; return { zeros: [...p.querySelectorAll('span, small, b')].filter((e) => seen(e) && !e.children.length && e.textContent.trim() === '0').length, plus: [...p.querySelectorAll('.wz-sb-add')].filter(seen).map((e) => Math.round(e.getBoundingClientRect().right)) }; })()`);
    ok('Q7 a script\'s Story Bible: no 0 beside a head with nothing, and every + in one column', !!bible && bible.zeros === 0 && bible.plus.length >= 2 && Math.max(...bible.plus) - Math.min(...bible.plus) <= 1, bible);
  });
});

for (const c of checks) console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}${c.pass ? '' : `  [${String(c.detail).slice(0, 800)}]`}`);
const passed = checks.filter((c) => c.pass).length;
const all = checks.length === 7 && passed === checks.length;
console.log(all ? `Q-INSIDES-DEC25 VERIFY: PASS (${checks.length} checks)` : `Q-INSIDES-DEC25 VERIFY: FAIL - ${checks.length - passed}/${checks.length} failed`);
process.exit(all ? 0 : 1);

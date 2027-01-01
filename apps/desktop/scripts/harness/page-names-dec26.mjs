// WHAT A PAGE IS CALLED (Fable, Dec 26; reorg/pageHead.ts). She can name a Page that is in no Project in the top row; every list went on saying its first line, so it could not be found by its name. A Section pinned to a Board, and one in the
// Project's own list behind the square at the top of the rail, never said its name.
//   PN1  she names a loose Page in the top row: the Shelf's list says that name, the Shelf's Card is headed by it under its day, with her words from the first one below; Find's row says it as the place
//   PN2  a named Section pinned to a Board: its name, then its words from the first; a line that says the name again is not said twice
//   PN3  the Project's own list (the square at the top of the rail) says each Section's name; an empty one's too
//   PN4  a poem from the Poem preset is one Section called "Poem": the Card and the list go by its first line, not by that
//   PN5  a Page with no name goes by its first words as ever
//   PN6  the one rule, asked of each: her name; a preset's working name only while there are no words; else the first line
// Red without it: PN1, PN2, PN3 and PN6 (PN4 and PN5 are the controls). Run: node scripts/harness/page-names-dec26.mjs (from apps/desktop; Actions or the box).
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1', WS_RAIL_GROWS: '1' });
const { withHarness } = await import('../runtime-verify.mjs');
const J = (v) => JSON.stringify(v), sleep = (ms) => new Promise((r) => setTimeout(r, ms)), EXPECTED = 6;
let count = 0, fails = 0;
const ok = (name, pass, got) => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || got === undefined ? '' : `  ${J(got).slice(0, 1200)}`}`); };
const TIDE = 'The tide was out and nobody had told the boats. I stood on the slip until my shoes were wet.', LOW = 'The water had been in the kitchen before it was in the street.', POEM = 'What the gauge said\nIt said the sea is patient\nand has your street by heart';

try {
  await withHarness(async (app) => {
    const ev = (js) => app.evalJs(js), until = (cond, label, timeout = 20000) => app.waitFor(cond, { label, timeout }).then(() => true, () => false);
    const ready = async () => { await app.reload(); await app.waitFor("typeof window.wrizoCreateJournalPage === 'function' && !!window.wrizoPatchEntry", { label: 'the seams', timeout: 30000 }); };
    const go = async (hash, sel) => { await ev(`location.hash = ${J(hash)}; null`); await until(`!!document.querySelector(${J(sel)}) && !document.querySelector('.wz-splash')`, hash, 30000); await sleep(1100); };
    const press = async (sel, wait = 700) => { const had = await ev(`(() => { const e = document.querySelector(${J(sel)}); e?.click(); return !!e; })()`); await sleep(wait); return had; };
    const cards = () => ev("[...document.querySelectorAll('.board-box')].map((b) => ({ day: b.querySelector('.board-pin-badge')?.textContent ?? '', head: b.querySelector('.board-pin-title')?.textContent ?? '', words: b.querySelector('.board-pin-excerpt')?.textContent ?? '' }))");
    await app.emulateDpr(1, 1366, 768); await app.goto('/');
    await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete', '1'); localStorage.setItem('wrizo-splash-hold', '50'); localStorage.setItem('wrizo-tutor-disclosure-seen', '1'); localStorage.setItem('wrizo-tutor-disclosure-seen-2', '1'); localStorage.setItem('wrizo-theme', 'machina'); null"); await ready();
    await ev(`(() => { const W = window, dr = W.wrizoCreateDrawer('The Salt Road'), book = W.wrizoCreateProject('The Ninth Boat', 'creative'); W.wrizoSetProjectDrawer(book.id, dr.id);
      const page = (id, text, more, settings) => { W.wrizoCreateJournalPage({ id, text, createdAt: '2026-04-0' + (Number(id.slice(1)) + 1) + 'T12:00:00.000Z', source: 'page', pageType: 'manuscript', ...more }); if (settings) W.wrizoPatchEntry(id, { pageSettings: settings }); localStorage.setItem('wrizo-mode-page-' + id, 'drafting'); };
      page('l1', ${J(TIDE)}, { origin: 'loose' }); page('l2', 'Nobody has named this one. It goes by what it says.', { origin: 'loose' }); page('l3', ${J(POEM)}, { origin: 'loose' }, { name: 'Poem', menuType: 'poem' });
      [['s1', ${J(LOW)}, 'Low Water'], ['s2', 'The Second Count\\nShe had her mother’s hands.', 'The Second Count'], ['s3', '', 'The Wall']].forEach(([id, text, name], i) => page(id, text, { origin: 'project', projectId: book.id, orderIndex: i }, { name }));
      const pin = (id, entryId, x) => ({ id, kind: 'page-pin', entryId, x, y: 0.05, w: 0.22, h: 0.12, z: 1, updatedAt: '2026-04-01T00:00:00.000Z' });
      W.wrizoCreateJournalPage({ id: 'bd', text: 'Ideas', createdAt: '2026-04-01T00:00:00.000Z', source: 'page', origin: 'project', projectId: book.id, pageType: 'board', boxes: [pin('p1', 's1', 0.04), pin('p2', 's2', 0.3)] });
      W.wrizoFlushNow(); return null; })()`); await sleep(2500); await ready();

    await go('#/page/l1', '.reorg-top-names'); await press('.reorg-top-name[data-top-name="doc"] .reorg-top-name-btn', 400);
    await ev("(() => { const i = document.querySelector('[data-top-rename=\"doc\"]'); Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(i, 'Slip, Before Work'); i.dispatchEvent(new Event('input', { bubbles: true })); return null; })()"); await app.key('Enter'); await sleep(2800);
    await press('[data-category="reorg-docs"], [data-category="reorg-projects"]', 900); await ev("[...document.querySelectorAll('.wz-onelist [role=\"tab\"], .wz-onelist button')].find((e) => e.textContent.trim() === 'Shelf')?.click(); null"); await sleep(900); const list = await ev("[...document.querySelectorAll('.wz-cascade-panel [data-entry-id]')].map((e) => e.innerText.split('\\n')[0].trim())"); await app.key('Escape'); await sleep(400);
    await go('#/shelf-board', '.board-box'); const shelf = await cards(), mine = shelf.find((c) => c.head === 'Slip, Before Work');
    await app.cdp('Input.dispatchKeyEvent', { type: 'rawKeyDown', key: 'k', code: 'KeyK', windowsVirtualKeyCode: 75, modifiers: 2 }); await app.cdp('Input.dispatchKeyEvent', { type: 'keyUp', key: 'k', code: 'KeyK', windowsVirtualKeyCode: 75, modifiers: 2 }); await until("!!document.querySelector('.wz-find input, [data-find] input, [role=\"dialog\"] input')", 'Find'); await sleep(200);
    await app.typeKeys('shoes'); await sleep(900); const where = await ev("[...document.querySelectorAll('[data-find-row]')].map((e) => e.querySelector('.wz-find-where')?.textContent ?? '')"); await app.key('Escape'); await sleep(300);
    ok('PN1 a loose Page she named goes by that name in the Shelf\'s list, on its Card there under its day, and in Find; her words begin under it', list.includes('Slip, Before Work') && !!mine && mine.words.startsWith('The tide was out and nobody had told the boats.') && mine.day.length > 3 && where.some((w) => w.startsWith('Slip, Before Work')), { list, shelf, where });
    const plain = shelf.find((c) => c.head.startsWith('Nobody has named')), poem = shelf.find((c) => c.head === 'What the gauge said');
    ok('PN4 a poem from its preset goes by its first line, on the Card and in the list, not by "Poem"', !!poem && poem.words.startsWith('It said the sea is patient') && list.includes('What the gauge said') && !list.includes('Poem'), { list, shelf });
    ok('PN5 a Page with no name goes by its first words', !!plain && plain.head.startsWith('Nobody has named this one.') && list.some((x) => x.startsWith('Nobody has named this one.')), { list, plain });

    await go('#/page/bd', '.board-box'); const pins = await cards();
    // SUCCESSOR (FIX, Jan 1: Fable, Dec 31, a Page of several Sections stands on a Board by its first one and goes by its own name; a later Section keeps its own). The old line:
    //> ok('PN2 on a Board a Section says its name, then its words from the first; a line that is the name is not said twice', J(pins.map((p) => [p.head, p.words])) === J([['Low Water', LOW], ['The Second Count', 'She had her mother’s hands.']]), pins);
    ok('PN2 on a Board a Section says its name, then its words from the first; a line that is the name is not said twice', J(pins.map((p) => [p.head, p.words])) === J([['The Ninth Boat', LOW], ['The Second Count', 'She had her mother’s hands.']]), pins);

    await go('#/page/s1', '.forward-only-editor'); await press('[data-reorg-where]', 900);
    const own = await ev("[...document.querySelectorAll('[data-reorg-list] [data-entry-id][data-depth=\"1\"] .wz-reorg-list-title')].map((e) => e.textContent.trim())"); await app.key('Escape'); await sleep(300);
    ok('PN3 the Project\'s own list says each Section\'s name, an empty one\'s too', J(own.slice(0, 3)) === J(['Low Water', 'The Second Count', 'The Wall']), own);
    const picks = await ev(`(() => { const W = window; return typeof W.wrizoPageHead === 'function' ? ['s1', 's2', 's3', 'l1', 'l2', 'l3', 'bd'].map((id) => W.wrizoPageHead(id)) : null; })()`);
    ok('PN6 the one rule: her name; a preset\'s working name only while there are no words; else her first line; a Board by its first line', J(picks) === J(['Low Water', 'The Second Count', 'The Wall', 'Slip, Before Work', 'Nobody has named this one. It goes by what it says.', 'What the gauge said', 'Ideas']), picks);
  });
} catch (e) { ok('the run ended before its end', false, String(e?.stack ?? e).slice(0, 700)); }
console.log(!fails && count === EXPECTED ? `\nPAGE-NAMES-DEC26 VERIFY: PASS (${count} checks)` : `\nPAGE-NAMES-DEC26 VERIFY: FAIL - ${fails}/${count} failed (expected ${EXPECTED} checks)`);
process.exit(!fails && count === EXPECTED ? 0 : 1);

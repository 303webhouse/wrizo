// EVERY ROW CAN BE NAMED WHERE IT STANDS (Fable, Dec 31). Rename stood in a Project's ⋯ and in no other row's: a Page, a Section or a Board could be named only where it was open.
// Real presses on the rail's lists: the ⋯, Rename, her word, Enter.
//   R1  Rename stands in the ⋯ of a Page, a Section, a loose Page and a Board
//   R2  a Page of Sections: its new name shows in the list and in the top row, and is kept as its title; its Sections' names stay
//   R3  a Section: its new name shows in both, and is kept as its own name; its words stay
//   R4  a loose Page: the same, its words untouched
//   R5  a Board: its new name shows in the list and at the head of the Board; its Cards stay
//   R6  Escape leaves the name as it was and the list open; an empty name changes nothing
// Run: node scripts/harness/rename-rows-dec31.mjs   (from apps/desktop)
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const q = (s) => JSON.stringify(s);
let n = 0, bad = 0;
const ok = (name, pass, got) => { n += 1; if (!pass) bad += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || got === undefined ? '' : `  ${JSON.stringify(got)}`}`); };

try {
  await withHarness(async (app) => {
    const ev = (js) => app.evalJs(js);
    const tap = async (find, wait = 500) => {
      const p = await ev(`(() => { const e = ${find}; if (!e) return null; e.scrollIntoView({ block: 'nearest' }); const r = e.getBoundingClientRect(); return r.width > 2 ? { x: r.left + r.width / 2, y: r.top + r.height / 2 } : null; })()`);
      if (!p) return false;
      await app.mouseMove(p.x, p.y); await app.mouseDown(p.x, p.y); await app.mouseUp(p.x, p.y); await sleep(wait); return true;
    };
    const dots = (name) => tap(`[...document.querySelectorAll('[data-onelist] [aria-label]')].find((b) => b.getAttribute('aria-label') === ${q(`More for ${name}`)} && b.getBoundingClientRect().width > 3)`);
    const items = () => ev("[...document.querySelectorAll('[role=menu] [role=menuitem]')].map((e) => e.textContent.trim())");
    const pick = (word) => tap(`[...document.querySelectorAll('[role=menu] [role=menuitem]')].find((e) => e.textContent.trim() === ${q(word)})`);
    const list = async (page, category) => {
      await ev(`location.hash = '#/page/${page}'; null`); await sleep(1100);
      if (!(await ev("!!document.querySelector('[data-onelist]')"))) await ev(`document.querySelector('[data-reorg-rail] [data-category="${category}"]')?.click(); null`);
      await sleep(900);
    };
    const names = () => ev("[...document.querySelectorAll('[data-onelist] :is(.wz-one-row .wz-one-name, .wz-place-page-title)')].map((e) => e.textContent.trim())");
    const top = () => ev("document.querySelector('.reorg-top-names')?.innerText.replace(/\\s+/g, ' ').trim() ?? ''");
    const kept = () => ev("(() => { window.wrizoFlushNow(); const es = JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]'), ps = JSON.parse(localStorage.getItem('writer-studio-projects') || '[]'); const e = (id) => { const x = es.find((y) => y.id === id) || {}; return { name: x.pageSettings?.name ?? null, text: x.text, boxes: (x.boxes || []).length }; }; return { a: e('rn-a'), b: e('rn-b'), loose: e('rn-l'), board: e('rn-w'), title: ps.find((p) => p.id === es.find((y) => y.id === 'rn-a')?.projectId)?.title ?? null }; })()");
    // the ⋯ of `old`, Rename, `next` typed, then Enter (or the key given); whether Rename stood there and the field held the old name
    const rename = async (old, next, key = 'Enter') => {
      const had = await dots(old), menu = await items(), there = await pick('Rename');
      const field = await ev("(() => { const a = document.activeElement; return a && a.tagName === 'INPUT' ? a.value : null; })()");
      await app.key('a', { ctrl: true }).catch(() => {}); await ev("document.activeElement?.select?.(); null");
      if (next) await app.typeKeys(next); else await ev("(() => { const a = document.activeElement; Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(a, ''); a.dispatchEvent(new Event('input', { bubbles: true })); })(); null");
      await app.key(key); await sleep(800);
      return { had, there, field, menu };
    };
    await app.emulateDpr(1, 1536, 864);
    await app.goto('/');
    await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); null");
    await app.reload();
    await app.waitFor("typeof window.wrizoCreateJournalPage === 'function' && !!localStorage.getItem('wz.owner')", { label: 'the seams', timeout: 30000 });
    await ev(`(() => { const W = window; const d = W.wrizoCreateDrawer('The Salt Road'), p = W.wrizoCreateBinder('The Ninth Boat', 'book', d.id ?? d), id = p.id ?? p;
      W.wrizoCreateJournalPage({ id: 'rn-a', text: 'The water had been in the kitchen.', projectId: id, origin: 'project', source: 'page', pageType: 'manuscript', orderIndex: 0, createdAt: '2026-04-01T00:00:00.000Z' }); W.wrizoPatchEntry('rn-a', { pageSettings: { name: 'Low Water' } });
      W.wrizoCreateJournalPage({ id: 'rn-b', text: 'She counted.', projectId: id, origin: 'project', source: 'page', pageType: 'manuscript', orderIndex: 1, createdAt: '2026-04-02T00:00:00.000Z' }); W.wrizoPatchEntry('rn-b', { pageSettings: { name: 'The Second Count' } });
      W.wrizoCreateJournalPage({ id: 'rn-w', text: 'Ideas', projectId: id, origin: 'project', source: 'page', pageType: 'board', createdAt: '2026-04-03T00:00:00.000Z' }); W.wrizoPatchEntry('rn-w', { boxes: [{ id: 'k1', x: 60, y: 60, w: 200, h: 120, text: 'The Quay', kind: 'text' }] });
      W.wrizoCreateJournalPage({ id: 'rn-l', text: 'A list of lamps.', projectId: null, origin: 'loose', source: 'page', createdAt: '2026-04-04T00:00:00.000Z' });
      W.wrizoFlushNow(); W.wrizoTheme.set('machina'); return null; })()`);
    await ev("location.hash = '#/page/rn-a'; null"); await app.reload();
    await app.waitFor("!!document.querySelector('.forward-only-editor') && !document.querySelector('.wz-splash')", { label: 'the page', timeout: 30000 }); await sleep(900);

    await list('rn-a', 'reorg-docs');
    const page = await rename('The Ninth Boat', 'The Tenth Boat'), afterPage = { names: await names(), top: await top(), kept: await kept() };
    ok('R2 a Page of Sections takes its new name, in the list, in the top row and as its title; its Sections keep theirs', page.there && page.field === 'The Ninth Boat' && afterPage.names.includes('The Tenth Boat') && /The Tenth Boat/.test(afterPage.top) && afterPage.kept.title === 'The Tenth Boat' && afterPage.kept.a.name === 'Low Water', { page, afterPage });
    const part = await rename('Low Water', 'High Water'), afterPart = { names: await names(), top: await top(), kept: await kept() };
    ok('R3 a Section takes its new name, in both, as its own; its words stay', part.there && part.field === 'Low Water' && afterPart.names.includes('High Water') && /High Water/.test(afterPart.top) && afterPart.kept.a.name === 'High Water' && afterPart.kept.a.text === 'The water had been in the kitchen.' && afterPart.kept.title === 'The Tenth Boat', { part, afterPart });
    await rename('High Water', 'Nothing', 'Escape'); const left = { names: await names(), open: await ev("!!document.querySelector('[data-onelist]')") };
    await rename('High Water', ''); const empty = await names();
    ok('R6 Escape leaves the name and the list as they were; an empty name changes nothing', left.open && left.names.includes('High Water') && !left.names.includes('Nothing') && empty.includes('High Water'), { left, empty });

    await ev("document.querySelector('[data-onelist] [data-tab=\"shelf\"]')?.click(); null"); await sleep(900);
    const loose = await rename('A list of lamps.', 'Lamps'), afterLoose = { names: await names(), kept: await kept() };
    ok('R4 a loose Page takes its new name; its words stay', loose.there && afterLoose.names.includes('Lamps') && afterLoose.kept.loose.name === 'Lamps' && afterLoose.kept.loose.text === 'A list of lamps.', { loose, afterLoose });

    await ev("document.querySelector('[data-onelist] [data-tab=\"boards\"]')?.click(); null"); await sleep(900);
    const board = await rename('Ideas', 'Loose Ends'), afterBoard = { names: await names(), kept: await kept() };
    await ev("location.hash = '#/page/rn-w'; null"); await sleep(1500); const head = await top();
    ok('R5 a Board takes its new name, in the list and at its head; its Card stays', board.there && afterBoard.names.includes('Loose Ends') && /Loose Ends/.test(head) && afterBoard.kept.board.boxes === 1, { board, afterBoard, head });
    ok('R1 Rename stands in the ⋯ of a Page, a Section, a loose Page and a Board', [page, part, loose, board].every((x) => x.had && x.menu.includes('Rename')), [page.menu, part.menu, loose.menu, board.menu]);
  });
} catch (e) {
  n += 1; bad += 1; console.log('HARNESS ERROR: ' + String(e && e.stack || e).slice(0, 900));
}
console.log(bad ? `RENAME-ROWS-DEC31 VERIFY: FAIL - ${bad}/${n}` : `RENAME-ROWS-DEC31 VERIFY: PASS (${n} checks)`);
process.exit(bad ? 1 : 0);

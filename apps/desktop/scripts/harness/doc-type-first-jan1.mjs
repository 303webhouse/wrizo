// WHICH SECTION GIVES A PAGE ITS TYPE (FIX found it on L136's whole run, Jan 1; Fable). A Section with no type of its own takes the one of the Section the Page begins with, and of no other.
//   D1  a Story that begins in its first Section: a later Section has Names in the middle, as a Story has
//   D2  with a Title Page put in front of it, it still has: what stands in front of the writing is not where it begins
//   D3  a book with no type, and one poem added to it: its other Sections keep the menus of a Page with no type
// RED: D3 on L135 (every chapter became a poem); D2 on the first mend of it. Run (from apps/desktop; dist-web built): node scripts/harness/doc-type-first-jan1.mjs.
const { hand, sleep } = await import('../nomad-hand.mjs');
await hand('DOC-TYPE-FIRST-JAN1', 3, async (k) => { const { ev, ok } = k; await k.window(2046, 1003); await k.fresh();
  const made = (name, rows) => ev(`(() => { const W = window, set = W.wrizoCreateProject(${JSON.stringify(name)}, 'creative'), rows = ${JSON.stringify(rows)}; rows.forEach((r, i) => { W.wrizoCreateJournalPage({ id: r.id, text: r.text, createdAt: '2026-04-0' + (i + 1) + 'T00:00:00.000Z', source: 'page', origin: 'project', projectId: set.id }); W.wrizoPatchEntry(r.id, { orderIndex: r.at, ...(r.with ? { pageSettings: r.with } : {}) }); }); W.wrizoFlushNow(); return null; })()`);
  const middle = async (id) => { await k.go(id, { theme: 'machina', tone: 'light' }); await ev("window.wrizoOpenMenuAt('sections'); null"); await sleep(900); return ev("['names', 'ink', 'figures'].filter((id) => { const e = document.querySelector('#wz-sliver-tab-' + id); return !!e && e.getClientRects().length > 0; }).join('|')"); };
  await made('The Ninth Boat', [{ id: 'dt-1', text: 'The water came up in the night.', at: 1, with: { menuType: 'story', name: 'Low Water' } }, { id: 'dt-2', text: 'Nobody argued with the Counter.', at: 2, with: { name: 'The Second Count' } }]);
  const one = await middle('dt-2'); ok('D1 a later Section of a Story has Names in the middle', one === 'names', one);
  await ev("(() => { const W = window, e = JSON.parse(localStorage.getItem('writer-studio-journal-entries')).find((x) => x.id === 'dt-1'); W.wrizoCreateJournalPage({ id: 'dt-0', text: '', createdAt: '2026-04-09T00:00:00.000Z', source: 'page', origin: 'project', projectId: e.projectId }); W.wrizoPatchEntry('dt-0', { orderIndex: 0, pageSettings: { name: 'Title Page', template: 'title' } }); W.wrizoFlushNow(); return null; })()");
  const two = await middle('dt-2'); ok('D2 a Title Page in front of it changes nothing', two === 'names', two);
  await made('The Salt Road', [{ id: 'dt-3', text: 'The road gave out at the third house.', at: 0, with: { name: 'One' } }, { id: 'dt-4', text: 'The lamp went out twice.', at: 1, with: { name: 'A Song', menuType: 'poem' } }, { id: 'dt-5', text: 'In the morning it was lit.', at: 2, with: { name: 'Two' } }]);
  const three = await middle('dt-5'); ok('D3 one poem added to a book leaves its other Sections as they were', three === 'ink', three);
});

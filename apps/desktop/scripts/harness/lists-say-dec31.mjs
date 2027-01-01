// WHAT THE LISTS SAY AND OFFER (Fable, Dec 31: the app walked as a new writer, with a paper and a Project).
//   B1  a Section the app fills (her sources, a contents, the index) says "Builds Itself" where it read "Not begun", in the Front menu's list and in the rail's; one she has not written still says "Not begun"
//   B2  a paper is offered no letter or ship's log "In the Story"; a story is
//   O1  Move on a Page in a Project offers "Not in a Project", and asks to be sure by its name, its Sections and the Project
//   O2  Move pressed, the Page and its Sections are in no Project, in their order; a Page in none is not offered it
// Run: node scripts/harness/lists-say-dec31.mjs   (from apps/desktop)
import { hand, sleep, J } from '../nomad-hand.mjs';

await hand('LISTS-SAY-DEC31', 4, async (k) => {
  await k.window(1536, 864, 1); await k.fresh();
  const { ev, ok } = k;
  await ev(`(() => { const W = window, d = W.wrizoCreateDrawer('The Salt Road'), id = d.id ?? d, p = W.wrizoCreateBinder('Counting the Dead', 'book', id), s = W.wrizoCreateBinder('The Ninth Boat', 'book', id), P = p.id ?? p, S = s.id ?? s, at = (n) => '2026-04-0' + n + 'T00:00:00.000Z';
    W.wrizoCreateJournalPage({ id: 'ls-1', source: 'page', origin: 'project', projectId: P, orderIndex: 1, text: 'The tides at Varn have been measured since 1811.', createdAt: at(1) });
    for (const [n, name] of [[2, 'Table of Contents'], [3, 'Sources'], [4, 'Index'], [5, 'Method']]) { W.wrizoCreateJournalPage({ id: 'ls-' + n, source: 'page', origin: 'project', projectId: P, orderIndex: n, text: '', createdAt: at(n) }); W.wrizoPatchEntry('ls-' + n, { pageSettings: { name } }); }
    W.wrizoDocSettings.set('ls-1', { menuType: 'paper' });
    W.wrizoCreateJournalPage({ id: 'ls-s', source: 'page', origin: 'project', projectId: S, orderIndex: 1, text: 'The ferry came in late.', createdAt: at(6) }); W.wrizoCreateJournalPage({ id: 'ls-t', source: 'page', origin: 'project', projectId: S, orderIndex: 2, text: 'Nobody argued.', createdAt: at(7) }); W.wrizoDocSettings.set('ls-s', { menuType: 'story' });
    W.wrizoFlushNow(); return null; })()`);
  const more = async () => { await k.press('.wz-sliver-panel .reorg-dockind-btn', 600); const r = await ev("(() => { const m = document.querySelector('.reorg-dockind-menu'); return m ? { head: !!m.querySelector('[data-story-head]'), picks: m.querySelectorAll('[data-story-pick]').length, rows: m.querySelectorAll('button').length } : null; })()"); await k.key('Escape', 'Escape', 27); return r; };

  await k.go('ls-1', { theme: 'machina' }); await sleep(600); await ev("window.wrizoOpenMenuAt('sections'); null"); await sleep(900);
  const front = await ev("[...document.querySelectorAll('.wz-sliver-panel [data-part-row]')].map((r) => [r.querySelector('.reorg-parts-name')?.textContent.trim(), (r.querySelector('.reorg-parts-words')?.textContent ?? '').trim()])");
  const paper = await more();
  await k.go('ls-1', { theme: 'machina' }); await sleep(600); await k.press('.wz-strip-item[data-category="reorg-docs"]', 1200);   // (at this width the open menu lies over the rail)
  const rail = await ev("[...document.querySelectorAll('[data-onelist] .wz-one-row')].map((r) => [r.querySelector('.wz-one-name')?.textContent.trim(), r.innerText.replace(/\\s+/g, ' ')])");
  const says = (rows, name, what) => rows.some(([n, w]) => n === name && w.includes(what));
  const fills = ['Table of Contents', 'Sources', 'Index'];
  ok('B1 a Section the app fills says so in both lists, and one she has not begun still says that', fills.every((n) => says(front, n, 'Builds Itself') && says(rail, n, 'Builds Itself')) && says(front, 'Method', 'Not begun') && says(rail, 'Method', 'Not begun'), { front, rail });
  await k.go('ls-s', { theme: 'machina' }); await sleep(600); await ev("window.wrizoOpenMenuAt('sections'); null"); await sleep(900);
  const story = await more();
  ok('B2 a paper is offered nothing out of the story, and a story is', !!paper && paper.rows > 4 && !paper.head && paper.picks === 0 && !!story && story.head && story.picks >= 4, { paper, story });

  const dots = async (name) => { await ev(`document.querySelector('[aria-label=${J('More for ' + name)}]')?.click(); null`); await sleep(500); };
  const item = async (word) => { const r = await ev(`(() => { const b = [...document.querySelectorAll('[role=menuitem]')].find((e) => e.getClientRects().length && e.textContent.trim().startsWith(${J(word)})); b?.click(); return !!b; })()`); await sleep(800); return r; };
  await k.go('ls-s', { theme: 'machina' }); await sleep(600); await k.press('.wz-strip-item[data-category="reorg-docs"]', 1200); await dots('The Ninth Boat'); await item('Move');
  const picks = await ev("[...document.querySelectorAll('[data-page-act-pick]')].map((b) => b.textContent.trim())"); await k.press('[data-page-act-pick="out"]', 600);
  const sure = await ev("document.querySelector('[data-page-act-title]')?.textContent.trim() ?? null");
  // SUCCESSOR (Fable, Jan 1, 2027: no "a" in the app's menus; Nick, 12:05 am). The old line, verbatim:
  //> ok('O1 Move offers "Not in a Project", and asks to be sure', picks.includes('Not in a Project') && picks.at(-1) === '+ New Project' && sure === 'Take “The Ninth Boat” and its 2 Sections out of The Salt Road?', { picks, sure });
  ok('O1 Move offers "Not in a Project", and asks to be sure', picks.includes('Not in Project') && picks.at(-1) === '+ New Project' && sure === 'Take “The Ninth Boat” and its 2 Sections out of The Salt Road?', { picks, sure });
  await k.press('[data-page-act-go]', 900);
  const now = await ev("(() => { window.wrizoFlushNow(); const g = (k) => JSON.parse(localStorage.getItem(k) || '[]'), es = g('writer-studio-journal-entries'), ps = g('writer-studio-projects'), a = es.find((e) => e.id === 'ls-s'), b = es.find((e) => e.id === 'ls-t'), p = ps.find((x) => x.id === a?.projectId); return { one: a?.projectId === b?.projectId && a.orderIndex < b.orderIndex, set: p?.title ?? null, drawer: p?.drawerId ?? null }; })()");
  await dots('The Ninth Boat'); const offers = await ev("[...document.querySelectorAll('[role=menuitem]')].filter((e) => e.getClientRects().length).map((e) => e.textContent.trim())"); await item('Move'); const again = await ev("[...document.querySelectorAll('[data-page-act-pick]')].map((b) => b.textContent.trim())");
  // SUCCESSOR (Fable, Jan 1, 2027: no "a" in the app's menus; Nick, 12:05 am). The old line, verbatim:
  //> ok('O2 the Page and its Sections are in no Project, in their order, and it is not offered the way out again', now.one && now.set === 'The Ninth Boat' && now.drawer === null && !again.includes('Not in a Project'), { now, offers, again });
  ok('O2 the Page and its Sections are in no Project, in their order, and it is not offered the way out again', now.one && now.set === 'The Ninth Boat' && now.drawer === null && !again.includes('Not in Project'), { now, offers, again });
});

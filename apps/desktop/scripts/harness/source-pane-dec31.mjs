// A SOURCE BESIDE HER PAPER, AND WHERE A TOOL'S PRESS LANDS (Fable, Dec 31: walked as somebody who has never cited anything). "+" gave a Card in the Board's dress, twelve boxes and an "Undock"; the cite for the source she had
// just filled in went to the first letter of her page, for its boxes had taken her caret; in Nomad and Fugue the pane stood where the list had been measured, with no ground and its × in the middle of it.
//   P1  "+" opens the source in the menu's own pane: what it is in four words, three boxes, her caret in the first; no "Card" and no "Undock"
//   P2  Book brings a book's boxes; what she fills is shown as it will print; Cite stands under it
//   P3  Cite from there goes where her caret was on the page, before the full stop; the page number given, she goes on after it
//   P4  the pane stands whole in the window on a ground of its own, and its × (where the look has one) at its head, as it grows and when the list is back
//   N1  [machina] a paper's Boards have their "+" on their own row
//   N2  [machina] a scene break pressed after a note's box had the keyboard stands under the line her caret was on
//   N3  [machina] a new Page is Untitled until her first pause, and then her first words: it is never called by the one letter that made it
// Run: node scripts/harness/source-pane-dec31.mjs   (from apps/desktop)
import { hand, sleep, J } from '../nomad-hand.mjs';

const LOOKS = ['machina', 'nomad', 'volant'];
await hand('SOURCE-PANE-DEC31', LOOKS.length * 4 + 3, async (k) => {
  await k.window(1536, 864, 1); await k.fresh();
  const { ev, ok, app } = k;
  await ev(`(() => { const W = window; for (const t of ${J(LOOKS)}) { W.wrizoCreateJournalPage({ id: 'sp-' + t, source: 'page', origin: 'loose', text: 'The tides at Varn have been measured since 1811.' }); W.wrizoDocSettings.set('sp-' + t, { menuType: 'paper' }); }
    W.wrizoCreateJournalPage({ id: 'sp-b', source: 'page', origin: 'loose', text: 'The ferry came in late.\\n\\nNobody argued with her.\\n\\nThe lamp was still lit.' }); W.wrizoFlushNow(); return null; })()`);
  const LIVE = "[...document.querySelectorAll('.forward-only-editor')].find((e) => !e.closest('.wz-letter-measure') && e.getBoundingClientRect().width > 40)";
  // (what she types is saved at her first pause)
  const text = async (id) => { await sleep(2600); return ev(`(() => { window.wrizoFlushNow(); return (JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]').find((e) => e.id === '${id}') || {}).text ?? null; })()`); };
  // her caret by a press at a word's end, as she puts it there
  const caretAfter = async (word) => {
    const p = await ev(`(() => { const ed = ${LIVE}, w = document.createTreeWalker(ed, NodeFilter.SHOW_TEXT); let t; while ((t = w.nextNode())) { const i = t.data.indexOf(${J(word)}); if (i < 0) continue; const r = document.createRange(); r.setStart(t, i + ${word.length} - 1); r.setEnd(t, i + ${word.length}); const b = r.getBoundingClientRect(); return [b.right - 0.5, b.top + b.height / 2]; } return null; })()`);
    if (p) await k.press(p, 300); return !!p;
  };
  const type = async (words) => { await app.typeKeys(words); await sleep(250); };
  const box = (n) => ev(`(() => { const b = document.querySelectorAll('.wz-link-dock--source input.wz-cf-value')[${n}]; b?.focus(); return !!b; })()`);
  const pane = () => ev(`(() => { const d = document.querySelector('.wz-tutor-panel[data-open="true"] > :is(.wz-link-dock, .wz-drawer-slide)'); if (!d) return null; const r = d.getBoundingClientRect(), x = [...document.querySelectorAll('.wz-tutor-grip')].map((e) => e.getBoundingClientRect()).find((b) => b.width > 4), c = getComputedStyle(d).backgroundColor;
    const clear = /rgba\\(.*, ?0\\)|transparent/.test(c); return { top: Math.round(r.top), foot: Math.round(r.bottom), high: innerHeight, ground: !clear, x: x ? [Math.round(x.top + x.height / 2 - r.top), Math.round(r.right - x.left)] : null, shown: [...document.querySelectorAll('.wz-link-dock--source [data-src-cite]')].map((e) => { const b = e.getBoundingClientRect(); return b.bottom <= Math.min(innerHeight, r.bottom) + 1 && b.height > 10; })[0] ?? null }; })()`);

  for (const theme of LOOKS) {
    const tag = `[${theme}]`, id = `sp-${theme}`;
    await k.go(id, { theme }); await sleep(700); await caretAfter('1811.');
    await ev("window.wrizoOpenMenuAt('notes'); null"); await sleep(1100);
    await k.press('[data-cite-new]', 1000);
    const one = await ev("(() => { const d = document.querySelector('.wz-link-dock--source'); if (!d) return null; const b = [...d.querySelectorAll('input.wz-cf-value')].filter((e) => e.getClientRects().length); return { types: [...d.querySelectorAll('[data-src-type]')].map((e) => e.textContent), boxes: b.length, caret: b.indexOf(document.activeElement), says: d.innerText.replace(/\\s+/g, ' ') }; })()");
    ok(`P1 ${tag} "+" opens the source in the menu's own pane: four words, three boxes, her caret in the first`, !!one && one.types.join() === 'Book,Article,Chapter,Web Page' && one.boxes === 3 && one.caret === 0 && !/card|undock/i.test(one.says), one);
    await k.press('[data-src-type="Book"]', 500);
    for (const [i, words] of ['Varley, Anna', '1998', 'The Tide Tables of Varn', 'Harbor Press'].entries()) { await box(i); await type(words); }
    await sleep(700);
    const two = await ev("(() => { const d = document.querySelector('.wz-link-dock--source'), l = d?.querySelector('[data-src-line]'); return d && { lit: d.querySelector('[data-src-type][aria-pressed=\"true\"]')?.textContent ?? null, names: [...d.querySelectorAll('[data-card-field] dt')].map((e) => e.textContent), line: l?.textContent ?? null, em: l?.querySelector('em')?.textContent ?? null, head: d.querySelector('[data-src-name]')?.textContent, cite: !!d.querySelector('[data-src-cite][aria-disabled=\"false\"]') }; })()");
    ok(`P2 ${tag} Book brings a book's boxes, and what she fills is shown as it will print`, !!two && two.lit === 'Book' && two.names.includes('Publisher') && !two.names.includes('Volume (Issue)') && two.line === 'MLAVarley, Anna. The Tide Tables of Varn. Harbor Press, 1998.' && two.em === 'The Tide Tables of Varn' && two.head === 'Varley (1998)' && two.cite, two);
    const grown = await pane(); await k.shot(`source-pane-${theme}`);
    await k.press('[data-src-cite]', 1100);
    const put = await text(id), back = await pane();
    await type('14'); await k.key('Enter', 'Enter', 13, 0, 600); await type(' The oldest gauge is wood.'); await sleep(700);
    const on = await text(id);
    ok(`P3 ${tag} Cite goes where her caret was, before the full stop, and she goes on after it`, /^The tides at Varn have been measured since 1811 \[@[^\]|]+\]\.$/.test(put ?? '') && /^The tides at Varn have been measured since 1811 \[@[^\]|]+\|p\. 14\]\. The oldest gauge is wood\.$/.test(on ?? ''), { put, on });
    const whole = (p) => !!p && p.ground && p.top >= 0 && p.foot <= p.high && (!p.x || (p.x[0] > 0 && p.x[0] < 60 && p.x[1] < 70));
    ok(`P4 ${tag} the pane stands whole in the window on a ground of its own, its × at its head, grown and when the list is back`, whole(grown) && grown.shown === true && whole(back), { grown, back });
  }

  await k.go('sp-machina', { theme: 'machina' }); await sleep(600); await ev("window.wrizoOpenMenuAt('notes'); null"); await sleep(1000);
  const row = await ev("(() => { const g = document.querySelector('.wz-sources [data-source-group=\"boards\"]'), h = g?.querySelector('[data-source-toggle]')?.getBoundingClientRect(), p = g?.querySelector('[data-back-assets-tools] button')?.getBoundingClientRect(); return h && p ? { off: Math.round(Math.abs((h.top + h.bottom) / 2 - (p.top + p.bottom) / 2)), right: p.left >= h.right - 1 } : { g: !!g, h: !!h, p: !!p }; })()");
  ok('N1 a paper\'s Boards have their "+" on their own row', row.off <= 2 && row.right, row);

  await k.go('sp-b', { theme: 'machina' }); await sleep(600); await caretAfter('late.'); await ev("window.wrizoOpenMenuAt('notes'); null"); await sleep(900);
  const noted = await ev("(() => { const b = document.querySelector('.wz-tutor-panel textarea'); b?.focus(); return !!b; })()"); await type('a lamp'); await ev("window.wrizoOpenMenuAt('text'); null"); await sleep(900);
  await k.press('.wz-sliver-panel [data-scene-break]', 800); const broke = await text('sp-b');
  ok('N2 a scene break pressed after a note\'s box had the keyboard stands under the line her caret was on', noted && (broke ?? '').startsWith('The ferry came in late.\n>< * * *'), { noted, broke });

  await ev("location.hash = '#/page/new'; null"); await app.reload(); await app.waitFor(`!!(${LIVE}) && !document.querySelector('.wz-splash')`, { label: 'a new page', timeout: 25000 }); await sleep(900);
  await ev(`(${LIVE}).focus(); null`); await sleep(200); await app.typeKeys('Lanterns'); await sleep(150);
  const name = () => ev("document.querySelector('[data-top-name=\"doc\"]')?.textContent.trim() ?? null"), first = await name(); await sleep(3200); const then = await name();
  ok('N3 a new Page is Untitled until her first pause, and then her first words', first === 'Untitled' && then === 'Lanterns', { first, then });
});

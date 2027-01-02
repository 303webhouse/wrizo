// THE LONG DASH, IN THE APP (Nick, Jan 1, 2027: "em dashes aren't being autoformatted ... Two hyphens + a space or letter should turn the hyphens into an em dash. Three hyphens should also just autoturn into an em dash").
//   D1  Draft: two hyphens and a letter, two and a space, three: a long dash each time; a single hyphen stays
//   D2  one Ctrl + Z gives her the hyphens back, and they stay
//   D3  Free Write, as she types on
//   D4  a note (the Notes tab's blank one), a comment-sized field, a Board's own note, a Page's name
//   D5  a screenplay keeps her two hyphens (that is how a script writes one)
//   D6  three hyphens alone on a line stay as they are (a scene break), until words follow
// RED on L138: D1, D2, D3, D4. Run: node scripts/harness/long-dash-jan1.mjs (after build:web).
process.env.WS_CURLY = '1';
const { hand, sleep } = await import('../nomad-hand.mjs');
await hand('LONG-DASH-JAN1', 6, async (k) => { const { app, ev } = k; await k.window(1536, 864); await k.fresh();
  const AT = '2026-12-01T00:00:00.000Z', J = JSON.stringify, D = '\u2014';
  await ev(`window.wrizoCreateJournalPage({ id: 'ld-1', text: 'The ferry.', createdAt: '${AT}', source: 'page', origin: 'loose' }); window.wrizoCreateJournalPage({ id: 'ld-2', text: 'The quay.', createdAt: '${AT}', source: 'page', origin: 'loose' });
    window.wrizoCreateJournalPage({ id: 'ld-b', text: 'The Crossing', pageType: 'board', boxes: [{ id: 'n1', kind: 'text', x: .1, y: .1, w: .24, h: .16, z: 1, text: 'The bell\\nNobody owns it.', updatedAt: '${AT}' }], createdAt: '${AT}', origin: null, source: null });
    window.wrizoCreateJournalPage({ id: 'ld-s', text: '', pageType: 'script', script: { v: 1, scenes: [{ id: 's1', heading: { id: 's1', type: 'scene', text: 'INT. QUAY - NIGHT' }, body: [{ id: 'a1', type: 'action', text: 'She waits' }] }] }, createdAt: '${AT}', source: 'page', origin: 'loose' }); window.wrizoFlushNow(); null`);
  const end = () => ev("(() => { const e = document.querySelector('.forward-only-editor'); e.focus(); const s = getSelection(); s.selectAllChildren(e); s.collapseToEnd(); return null; })()"), said = () => ev("document.querySelector('.forward-only-editor').innerText.replace(/\\u200b/g, '').replace(/\\\\(?=-)/g, '')"), undo = async () => { await app.keyCombo('z'); await sleep(220); };
  await k.go('ld-1', { theme: 'plateau', tone: 'dark' }); await end(); await app.typeKeys(' It is-- she said--the third---time, a well-known one - late.'); await sleep(250); const one = await said();
  k.ok('D1 Draft: two hyphens and a space or a letter, and three, make a long dash; one hyphen stays', one === `The ferry. It is${D} she said${D}the third${D}time, a well-known one - late.`, one);
  await app.typeKeys(' x--y'); await sleep(200); const before = await said(); await undo(); const back = await said(); await app.typeKeys('z'); await sleep(200); const after = await said();
  k.ok('D2 one Ctrl + Z gives the hyphens back, and they stay', before.endsWith(`x${D}y`) && back.endsWith('x--y') && after.endsWith('x--yz'), [before.slice(-8), back.slice(-8), after.slice(-8)]);
  await app.key('Enter'); await sleep(120); await app.typeKeys('---'); await sleep(150); const alone = (await said()).split('\n').pop(); await app.key('Enter'); await sleep(150); const kept = (await said()).split('\n').filter((l) => l.trim()).pop();
  k.ok('D6 three hyphens alone on a line stay', alone === '---' && kept === '---', { alone, kept });
  await k.go('ld-2', { theme: 'plateau', tone: 'dark' }); await ev("[...document.querySelectorAll('.desk-mode-tab')].find((b) => /free write/i.test(b.getAttribute('aria-label') || b.title || b.textContent))?.click(); null"); await sleep(1500); await end(); await app.typeKeys(' And then-- nothing--not one---boat'); await sleep(500); const free = await said();
  k.ok('D3 Free Write makes it as she types on', free.trim() === `The quay. And then${D} nothing${D}not one${D}boat`, free);
  const box = (sel) => ev(`document.querySelector(${J(sel)})?.value ?? null`), into = async (sel, words) => { await ev(`document.querySelector(${J(sel)})?.focus(); null`); await app.typeKeys(words); await sleep(250); return box(sel); };
  await k.go('ld-1', { theme: 'plateau', tone: 'dark' }); await ev("window.wrizoOpenMenuAt('notes'); null"); await sleep(900); const note = await into('[data-notes-here-blank]', 'a note-- and--more---here'); await app.key('Escape'); await sleep(200);
  await k.go('ld-b', { theme: 'plateau', tone: 'dark' }); const at = await k.at('[data-box-id="n1"]'); for (const c of [1, 2]) for (const t of ['mousePressed', 'mouseReleased']) await app.cdp('Input.dispatchMouseEvent', { type: t, x: at[0], y: at[1], button: 'left', clickCount: c }); await sleep(1000);
  await ev("(() => { const e = document.querySelector('.board-popup-editor'); e.focus(); const s = getSelection(); s.selectAllChildren(e); s.collapseToEnd(); return null; })()"); await app.typeKeys(' But-- listen---there'); await sleep(300); const mine = await ev("document.querySelector('.board-popup-editor')?.innerText"), name = await into('[data-note-name]', '--again');
  k.ok('D4 a note, a Board\u2019s own note and its name', note === `a note${D} and${D}more${D}here` && /But\u2014 listen\u2014there/.test(mine ?? '') && /\u2014again/.test(name ?? ''), { note, mine, name }); await app.key('Escape'); await sleep(300);
  await k.go('ld-s', { theme: 'plateau', tone: 'dark' }); await sleep(600); const spot = await ev("(() => { const e = [...document.querySelectorAll('.script-sheet .script-el')].find((x) => /She waits/.test(x.textContent)), g = document.createRange(); g.selectNodeContents(e); const q = [...g.getClientRects()].pop(); return [Math.round(q.right - 2), Math.round(q.top + q.height / 2)]; })()"); await k.press(spot, 400); await app.key('End'); await app.typeKeys(' -- for him'); await sleep(400); const line = await ev("[...document.querySelectorAll('.script-sheet .script-el')].find((x) => /She waits/.test(x.textContent))?.textContent");
  k.ok('D5 a screenplay keeps her two hyphens', /She waits -- for him/.test(line ?? ''), line);
});

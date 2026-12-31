// A SITTING'S ROW SAYS WHAT SHE WROTE (Fable, Dec 30; store/sessionLog.ts, components/useSessionLog.ts). Found while her profile's numbers were drawn: the row's words were the whole Page's count each time she left it, its time how long the Page had
// been open, and a window closed on a Page left no row. The privacy notice says "when you wrote, for how long, how many words", and the owner's weekly totals are summed from these rows.
//   S1  a Page of three hundred words, twelve typed, the Page left: one row, twelve words, the first key's time, and her time at the keys, not the time the Page stood open
//   S2  the window closed on the Page: its row is there when she comes back
//   S3  the window put away and brought back: one row, brought up to date, never two
//   S4  a line of hers pasted again is not written again; a paragraph cut and put elsewhere counts for nothing
//   S5  words taken out again are not counted; a Page only shortened counts none
//   S6  half an hour without a key ends a sitting: the next key begins another row, and neither holds the pause
//   S7  opened and read, no key: no words and no first key, as before; a Page passed through leaves nothing
//   S8  a screenplay's sitting is kept the same way
//   S9  words she says aloud (Dictate) are hers too: one event may carry a sentence, and all of it counts
const { hand, sleep, J } = await import('../nomad-hand.mjs');
const LONG = Array.from({ length: 30 }, (_, i) => `Line ${i + 1} of the tide table was copied out by hand`).join('.\n') + '.';
await hand('SITTING-RECORD-DEC30', 12, async (k) => { const { app, ev, ok } = k; await k.window(1366, 768); await k.fresh();
  const make = (id, text, more = '') => ev(`(() => { window.wrizoCreateJournalPage({ id: '${id}', text: ${J(text)}, createdAt: '2026-04-03T10:00:00.000Z', source: 'page', origin: 'loose'${more} }); localStorage.setItem('wrizo-mode-page-${id}', 'drafting'); window.wrizoFlushNow(); return null; })()`);
  const rows = (since) => ev(`(window.wrizoSittings?.() ?? []).filter((r) => r.startedAt >= ${J(since)}).map((r) => ({ id: r.id, words: r.words, sec: r.durationSec, first: r.firstKeystrokeAt, at: r.startedAt, end: r.endedAt, surface: r.surface }))`);
  const now = () => ev('new Date().toISOString()'), end = () => ev("(() => { const e = document.querySelector('.mode-page .forward-only-editor'); e.focus(); const s = getSelection(); s.selectAllChildren(e); s.collapseToEnd(); return null; })()");
  const type = async (words, gap = 12) => { for (const ch of words) { await app.cdp('Input.dispatchKeyEvent', { type: 'keyDown', key: ch, text: ch }); await app.cdp('Input.dispatchKeyEvent', { type: 'keyUp', key: ch }); await sleep(gap); } };
  const leave = async (id = 'zp') => { await ev(`location.hash = '#/page/${id}'; null`); await sleep(1300); };
  await make('sr-1', LONG); await make('sr-2', LONG); await make('sr-3', LONG); await make('sr-s', 'INT. KITCHEN - NIGHT\n\nWater on the floor.', ", pageType: 'script', script: " + J({ v: 1, scenes: [{ id: 'k1', heading: { id: 'k1', t: 'scene', text: 'INT. KITCHEN - NIGHT' }, body: [{ id: 'ka', t: 'action', text: 'Water on the floor.' }] }] }));
  const whole = LONG.split(/\s+/).length;

  await k.go('zp', { theme: 'machina' }); let t = await now(); await leave('sr-1'); await sleep(2600); await end(); await type(' and the bell on the hill rang once for nobody at all'); await sleep(2400); await leave(); let r = await rows(t); const one = r.find((x) => x.words > 0);
  ok('S1 twelve words typed into a Page of three hundred: a row of twelve', whole > 280 && r.filter((x) => x.first).length === 1 && one?.words === 12 && !!one.first && one.surface === 'page', { whole, r });
  ok('S1 its time is her time at the keys, not the time the Page stood open', !!one && one.sec <= 3 && (Date.parse(one.first) - Date.parse(one.at)) >= 2000 && Date.parse(one.end) - Date.parse(one.first) < 4000, one);

  t = await now(); await leave('sr-1'); await sleep(800); await end(); await type(' she wrote five words more'); await sleep(200); await app.reload(); await app.waitFor("typeof window.wrizoSittings === 'function'", { label: 'the seam', timeout: 25000 }).catch(() => {}); await sleep(1500); r = await rows(t);
  ok('S2 the window closed on the Page: its row is there', r.filter((x) => x.first).length === 1 && r.find((x) => x.first)?.words === 5, r);

  await k.go('sr-2', { theme: 'machina' }); t = await now(); await leave('sr-2x'); await leave('sr-2'); await sleep(700); await end(); const hide = (on) => ev(`(() => { Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => '${on ? 'hidden' : 'visible'}' }); document.dispatchEvent(new Event('visibilitychange')); return null; })()`);
  await type(' one two three'); await hide(true); await sleep(300); const first = await rows(t); await hide(false); await type(' four five'); await hide(true); await sleep(300); const then = await rows(t); await hide(false); await leave(); const last = await rows(t), with_ = (list) => list.filter((x) => x.first);
  ok('S3 put away and brought back: one row, brought up to date', with_(first).length === 1 && with_(first)[0].words === 3 && with_(then).length === 1 && with_(then)[0].id === with_(first)[0].id && with_(then)[0].words === 5 && with_(last).length === 1 && with_(last)[0].words === 5, { first, then, last });

  // the browser's own clipboard, by the browser's own keys. (Only words of her own can be pasted into a Page; what comes from outside is refused, and counts for nothing)
  await app.cdp('Browser.grantPermissions', { permissions: ['clipboardReadWrite', 'clipboardSanitizedWrite'], origin: app.base });
  const clip = async (what, key, code, vk) => { for (const type of ['keyDown', 'keyUp']) await app.cdp('Input.dispatchKeyEvent', { type, key, code, modifiers: 2, windowsVirtualKeyCode: vk, ...(type === 'keyDown' ? { commands: [what] } : {}) }); await sleep(500); }, long = () => ev("document.querySelector('.mode-page .forward-only-editor').innerText.length"), say = async (key, vk, what, mod = 0) => { for (const type of ['keyDown', 'keyUp']) await app.cdp('Input.dispatchKeyEvent', { type, key, code: key, modifiers: mod, windowsVirtualKeyCode: vk, ...(type === 'keyDown' ? { commands: [what] } : {}) }); await sleep(120); };
  // a line of hers chosen as a hand chooses it: a press in it, to its end, and back to its start with Shift held
  const row = (n) => ev(`(() => { const page = document.querySelector('.mode-page .forward-only-editor'), all = page.querySelectorAll('.wz-row'), r = all[all.length - ${n}]; r.scrollIntoView({ block: 'center' }); const w = document.createTreeWalker(r, NodeFilter.SHOW_TEXT); let a = null, b = null, x; while ((x = w.nextNode())) { a = a ?? x; b = x; } page.focus(); getSelection().setBaseAndExtent(a, 0, b, b.length); return getSelection().toString().split(/\\s+/).length; })()`);
  t = await now(); await leave('sr-3'); await sleep(700); await end(); await type(' and'); const before = await long(), took = await row(4);   // (counted from the end: the page stands at its foot)
  await clip('copy', 'c', 'KeyC', 67); await end(); await clip('paste', 'v', 'KeyV', 86); const after = await long(); await end(); await type(' hers too'); await leave(); r = with_(await rows(t));
  ok('S4 a line of hers pasted again and three words typed: three', took >= 8 && after > before + 30 && r.length === 1 && r[0].words === 3, { before, after, took, r });
  t = await now(); await leave('sr-2'); await sleep(700); await end(); await type(' but'); await row(5); const whole2 = await long(); await clip('cut', 'x', 'KeyX', 88); const shorter = await long(); await end(); await clip('paste', 'v', 'KeyV', 86); const again = await long(); await leave(); r = with_(await rows(t));
  ok('S4 a line cut and put at the end, one word typed: one', shorter < whole2 - 20 && again > shorter + 20 && r.length === 1 && r[0].words === 1, { whole2, shorter, again, r });

  t = await now(); await leave('sr-3'); await sleep(700); await end(); await type(' alpha beta gamma delta'); for (let i = 0; i < 12; i += 1) await k.key('Backspace', 'Backspace', 8, 0, 20); await leave(); r = with_(await rows(t)); ok('S5 four typed, two taken out again: two', r.length === 1 && r[0].words === 2, r);
  t = await now(); await leave('sr-3'); await sleep(700); await end(); for (let i = 0; i < 40; i += 1) await k.key('Backspace', 'Backspace', 8, 0, 12); await leave(); r = await rows(t); ok('S5 a Page only shortened: no words, and never fewer than none', r.every((x) => x.words === 0), r);

  t = await now(); await leave('sr-3'); await sleep(2500); await leave('sr-1'); await sleep(11000); await leave(); r = await rows(t); ok('S7 passed through: nothing. Read for ten seconds: a row with no words and no first key', r.length === 1 && r[0].words === 0 && r[0].first === null && r[0].sec >= 10, r);

  t = await now(); await leave('sr-s'); await sleep(2200); await ev("(() => { const e = [...document.querySelectorAll('[contenteditable=\"plaintext-only\"]')].filter((x) => x.offsetHeight > 4).pop(); e.focus(); const s = getSelection(); s.selectAllChildren(e); s.collapseToEnd(); return null; })()"); await type(' and on the stairs'); await sleep(300); await leave(); r = with_(await rows(t)); ok('S8 a screenplay: its words too', r.length === 1 && r[0].words === 4 && r[0].surface === 'script' && r[0].sec <= 3, r);

  // the engine's stand-in, as dictate-live has it
  await ev("(() => { window.SpeechRecognition = class { constructor() { window.__rec = this; } static available() { return Promise.resolve('available'); } static install() { return Promise.resolve(true); } start() { this.live = true; } stop() { this.live = false; this.onend?.(); } abort() { this.live = false; this.onend?.(); } say(text) { this.onresult?.({ resultIndex: 0, results: [Object.assign([{ transcript: text }], { isFinal: true })] }); } }; return null; })()");
  await make('sr-d', LONG); await ev("localStorage.setItem('wrizo-mode-page-sr-d', 'journal'); null");   // (Dictate stands in Free Write)
  t = await now(); await leave('sr-d'); await sleep(1500); await end(); await type(' so'); await ev("document.querySelector('[data-dictate-button]')?.click(); null"); await sleep(900); const heard = await ev("(() => { if (!window.__rec) return false; window.__rec.say('the tide came in at noon'); return true; })()"); await sleep(700); await ev('window.__rec?.stop(); null'); await sleep(300); await leave(); r = with_(await rows(t));
  ok('S9 one word typed and six said aloud: seven', heard && r.length === 1 && r[0].words === 7, { heard, r });

  // last: the clock is moved on
  t = await now(); await leave('sr-3'); await sleep(700); await end(); await type(' early words'); await ev("(() => { const was = Date.now.bind(Date); window.__was = was; Date.now = () => was() + 31 * 60000; return null; })()"); await type(' later and other words'); await leave(); await ev('Date.now = window.__was; null'); r = with_(await rows(t));
  ok('S6 half an hour without a key: two rows, and neither holds the pause', r.length === 2 && r.map((x) => x.words).sort((a, b) => a - b).join() === '2,4' && r.every((x) => x.sec < 60), r);
});

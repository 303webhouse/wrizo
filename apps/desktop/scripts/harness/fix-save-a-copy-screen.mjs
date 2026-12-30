// SAVE A COPY, THE DRAWING (FIX; Fable's brief and Nick's yes, Dec 26): the fold in the Text menu, the copy beside her Page, Bring This Back, Make It a Page,
// Find or Do, and the places a copy must not be, through the screen. Frames into $RUNNER_TEMP/suite/save-a-copy/.
//   S1  the fold is in the Text menu, in Draft and in Revise, closed as it comes, with its "?"
//   S2  a name and Enter saves it: the top row, lit; an unnamed one is called by its day
//   S3  a press opens the copy beside her Page, in the Back menu's place: her Page gives way and nothing covers it; words no longer in her Page are marked
//   S4  she writes on; the copy stands. At 1366 the Front menu folds away while it stands and comes back when it closes
//   S5  Bring This Back puts the words back with their highlights, and Ctrl + Z puts back what was there
//   S6  Make It a Page: a Page of its own, named for the Page and the copy
//   S7  Escape closes the copy and gives her back her words; delete says "Copy deleted." and Undo brings it back
//   S8  Find or Do opens the fold with the caret in the name's field
//   S9  a word that is only in a copy is in none of Search, Recent or the Shelf
import { mkdirSync, writeFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';

Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const J = JSON.stringify;
const checks = [];
const ok = (name, pass, detail = '') => { checks.push(!!pass); console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || !detail ? '' : '  ' + String(detail).slice(0, 900)}`); };
const OUT = path.join(process.env.RUNNER_TEMP ? path.join(process.env.RUNNER_TEMP, 'suite') : os.tmpdir(), 'save-a-copy');
mkdirSync(OUT, { recursive: true });

const P1 = 'The water had been in the kitchen before it was in the street. Maren had known it would be. She had lived on the quay for thirty years and had moved the flour every one of them.';
const P2 = 'He came down slowly, holding the rail, and looked at the table as if somebody had moved it in the night.';
const P3 = 'Neither of them said good morning.';
const P4 = 'She wrote the second number down, and the lamp went out.';
const ONE = ['# Low Water', P1, P2, P3, P4].join('\n\n');
const TWO = 'The harbor bell began at four.\n\nIt rang the way it rings for fog, slow and without much hope.';
const MARK = { id: 'mk1', q: 'thirty years', pre: 'on the quay for ', post: ' and had moved', c: 2, at: '2026-12-20T10:00:00.000Z' };
const CUT = ' She had lived on the quay for thirty years and had moved the flour every one of them.';

try { await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  const until = (js, ms = 6000) => app.waitFor(js, { timeout: ms, label: js.slice(0, 60) }).then(() => true, () => false);
  const click = async (sel) => { const got = await ev(`(() => { const e = document.querySelector(${J(sel)}); if (!e) return false; e.click(); return true; })()`); await sleep(250); return got; };
  const shot = async (name) => writeFileSync(path.join(OUT, `${name}.png`), Buffer.from((await app.cdp('Page.captureScreenshot', { format: 'png' })).data, 'base64'));
  const keys = async (k, code, vk, modifiers = 0) => { await app.cdp('Input.dispatchKeyEvent', { type: 'rawKeyDown', key: k, code, windowsVirtualKeyCode: vk, modifiers }); await app.cdp('Input.dispatchKeyEvent', { type: 'keyUp', key: k, code, windowsVirtualKeyCode: vk, modifiers }); await sleep(350); };
  const words = () => ev("document.querySelector('.forward-only-editor')?.textContent ?? null");
  const select = (piece) => ev(`(() => { const el = document.querySelector('.forward-only-editor'); el.focus(); const all = el.textContent, at = all.indexOf(${J(piece)}); if (at < 0) return false; const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT); let n, seen = 0, a = null, b = null; while ((n = w.nextNode())) { const to = seen + n.length; if (!a && at < to) a = [n, at - seen]; if (at + ${piece.length} <= to) { b = [n, at + ${piece.length} - seen]; break; } seen = to; } const r = document.createRange(); r.setStart(...a); r.setEnd(...b); const s = getSelection(); s.removeAllRanges(); s.addRange(r); return true; })()`);
  const grey = () => ev("(() => { const h = CSS.highlights.get('wz-copy-gone') || CSS.highlights.get('wz-copy-gone-pale'); return h ? [...h].map((r) => r.toString()).join('|') : ''; })()");
  // how much of the copy she sees: every fade over it, and whose it is
  const seen = () => ev("(() => { let e = document.querySelector('.wz-copy-paper'), all = 1; const by = []; while (e && e.nodeType === 1) { const o = parseFloat(getComputedStyle(e).opacity), f = getComputedStyle(e).filter; if (o < 1 || f !== 'none') by.push(String(e.className).slice(0, 80) + ' ' + o + ' ' + f); all *= o; e = e.parentElement; } return { all: Math.round(all * 100) / 100, by }; })()");
  const rects = () => ev("(() => { const b = (s) => { const e = document.querySelector(s); if (!e) return null; const r = e.getBoundingClientRect(); return { l: Math.round(r.left), r: Math.round(r.right), t: Math.round(r.top), w: Math.round(r.width) }; }; return { page: b('.desk-frame-stage .mode-page'), copy: b('.wz-copy'), front: !!document.querySelector('.wz-sliver-grip[aria-expanded=\"true\"]'), back: !!document.querySelector('.wz-tutor-grip[aria-expanded=\"true\"]') }; })()");
  // the Text menu, opened as Find or Do and a right-click open it (pressing its lit tab again would shut it)
  // SUCCESSOR (FIX; Nick, Dec 30, 7:14: in the Text menu Page Settings, Section Settings and Saved Copies stand under Settings, shut as the menu comes; it is opened first, as she would). The old line, verbatim:
  //> const textMenu = async () => { await ev("window.wrizoOpenMenuAt('text')"); await until("!!document.querySelector('.wz-sliver[data-open=\"true\"] [data-copies]')"); await sleep(500); };
  const underSettings = async () => { await ev("(() => { const b = document.querySelector('[data-text-fold=\"settings\"]'); if (b && b.getAttribute('aria-expanded') !== 'true') b.click(); return null; })()"); await new Promise((r) => setTimeout(r, 300)); };
  const textMenu = async () => { await ev("window.wrizoOpenMenuAt('text')"); await until("!!document.querySelector('.wz-sliver[data-open=\"true\"] [data-copies]')"); await sleep(500); await underSettings(); };
  const fold = async () => { if (await ev("document.querySelector('[data-text-fold=\"copies\"]')?.getAttribute('aria-expanded') !== 'true'")) await click('[data-text-fold="copies"]'); };
  const setName = async (name) => { const there = await ev("(() => { const f = document.querySelector('[data-copy-name]'); f.focus(); return document.activeElement === f; })()"); if (!there) throw new Error('the name field did not take the caret'); await app.cdp('Input.insertText', { text: name }); await sleep(120); };

  const open = async (id, w, h, mode = 'drafting') => {
    await app.emulateDpr(1, w, h);
    await ev(`localStorage.setItem('wrizo-mode-page-${id}', ${J(mode)}); location.hash = '#/'; true`); await sleep(300);
    await ev(`location.hash = '#/page/${id}'; true`);
    await app.waitFor("!!document.querySelector('.forward-only-editor')", { timeout: 20000, label: 'the page' });
    await sleep(900);
  };

  await app.emulateDpr(1, 2560, 1250);
  await app.goto('/');
  await ev("localStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-theme','machina'); true");
  await app.reload();
  await app.waitFor('!!window.wrizoCopies && !!window.wrizoCreateProject', { timeout: 30000, label: 'up' });
  await sleep(600);
  const P = await ev("window.wrizoCreateProject('The Tide Book').id");
  await ev(`window.wrizoCreateJournalPage({ id: 'low', text: ${J(ONE)}, origin: 'project', createdAt: '2026-12-01T10:00:00.000Z' }); window.wrizoCreateJournalPage({ id: 'bell', text: ${J(TWO)}, origin: 'project', createdAt: '2026-12-01T10:00:01.000Z' }); window.wrizoPatchEntry('low', { projectId: ${J(P)}, pageSettings: { name: 'Low Water', marks: [${J(MARK)}] } }); window.wrizoPatchEntry('bell', { projectId: ${J(P)}, pageSettings: { name: 'The Harbor Bell' } }); true`);

  await open('low', 2560, 1250);
  await textMenu();
  const s1 = await ev("(() => { const f = document.querySelector('[data-copies]'); const b = f?.querySelector('button.reorg-foot-row'); if (!b) return null; const more = document.querySelector('[data-text-foot] [data-text-fold=more]'); return { closed: b.getAttribute('aria-expanded'), help: !!f.querySelector('.wz-copies-help button'), word: b.querySelector('.reorg-foot-word').textContent, quiet: b.querySelector('.reorg-foot-quiet')?.textContent ?? '', high: [b.getBoundingClientRect().height, more?.getBoundingClientRect().height], line: getComputedStyle(f.querySelector('.reorg-foot-fold')).borderTopWidth }; })()");
  ok('S1: the Text menu has Saved Copies as a row of its foot, like its neighbours: closed as it comes, nothing quiet while there are none, no line of its own, its "?" inside', !!s1 && s1.closed === 'false' && s1.help && s1.word === 'Saved Copies' && s1.quiet === '' && s1.high[0] === s1.high[1] && parseFloat(s1.line) === 0, J(s1));

  await fold();
  await setName('The draft I sent to Hesper'); await keys('Enter', 'Enter', 13);
  const lit = await ev("(() => { const li = document.querySelector('[data-copy-row]'); return li ? { lit: li.hasAttribute('data-lit'), name: li.querySelector('.wz-copies-title').textContent, meta: li.querySelector('.wz-copies-meta').textContent } : null; })()");
  ok('S2: a name and Enter saves it: the top row, lit, with today, the time and the count', !!lit && lit.lit && lit.name === 'The draft I sent to Hesper' && /^Today, \d{1,2}:\d\d [ap]m · [\d,]+ words$/.test(lit.meta), J(lit));
  await sleep(30);
  await click('[data-copy-save]');
  const two = await ev("[...document.querySelectorAll('[data-copy-row] .wz-copies-title')].map((e) => e.textContent)");
  ok('S2: an unnamed one is called by its day, and reads above the first', two.length === 2 && /^[A-Z][a-z]{2} \d{1,2}$/.test(two[0]), J(two));
  await shot('machina-2560-fold');

  // she cuts a sentence, then opens the named copy
  await select(CUT); await keys('Delete', 'Delete', 46);
  await sleep(500);
  const edited = await words();
  ok('premise: the sentence is out of her Page', !!edited && !edited.includes('thirty years'), J(edited));
  await ev("[...document.querySelectorAll('[data-copy-row]')].at(-1).querySelector('[data-copy-open]').click(); true");
  await until("!!document.querySelector('.wz-copy [data-copy-text]')");
  await sleep(1400);
  const at = await rects();
  ok('S3: the copy stands beside her Page in the Back menu\'s place, and nothing covers her Page', !!at.copy && !!at.page && at.back && at.page.r <= at.copy.l + 1 && at.copy.w >= 320, J(at));
  const head = await ev("({ title: document.querySelector('[data-copy-title]')?.textContent, meta: document.querySelector('.wz-copy-meta')?.textContent, parts: [...document.querySelectorAll('[data-copy-part]')].map((b) => b.textContent), text: document.querySelector('[data-copy-text]')?.textContent })");
  ok('S3: its head says its name, when and how many; its Sections are listed; it reads the words as they were', head.title === 'The draft I sent to Hesper' && /^Today, \d{1,2}:\d\d [ap]m · [\d,]+ words$/.test(head.meta) && J(head.parts) === J(['Low Water', 'The Harbor Bell']) && head.text.includes('thirty years'), J(head));
  const g = await grey();
  ok('S3: the words no longer in her Page are marked, and only those', g.includes('thirty years') && !g.includes(P2), J(g));
  await shot('machina-2560-copy');
  const named = await ev("(() => { const e = document.querySelector('.wz-copy'); return [e.getAttribute('role'), e.getAttribute('aria-label')]; })()");
  ok('S3: a screen reader is told what stands there', named[0] === 'region' && named[1] === 'Saved Copies: The draft I sent to Hesper', J(named));
  const sizes = () => ev("(() => { const q = (s) => { const e = document.querySelector(s); return e ? getComputedStyle(e) : null; }; const meta = document.querySelector('.wz-copy-meta'), words = parseFloat(getComputedStyle(document.querySelector('.wz-copy')).getPropertyValue('--drawn-words')) || parseFloat(q('.wz-copy').fontSize); return { words: parseFloat(q('.wz-copy').fontSize), name: parseFloat(q('.wz-copy-name').fontSize), part: parseFloat(q('.wz-copy-parts button')?.fontSize ?? '0'), oneLine: meta.getBoundingClientRect().height <= parseFloat(getComputedStyle(meta).fontSize) * 1.6 }; })()");
  const sz = await sizes();
  ok('S15: its head is in the menus' + "'" + ' sizes: the name two over its second line, the Sections at the menus' + "'" + ' words, one line under the name', sz.name === sz.words + 2 && sz.part === sz.words && sz.words <= 16 && sz.oneLine, J(sz));
  ok('S2: the fold says how many there are', (await ev("document.querySelector('[data-text-fold=copies] .reorg-foot-quiet')?.textContent")) === '2');
  const x = await ev("(() => { const g = document.querySelector('.wz-tutor-grip'), c = document.querySelector('[data-copy-close]'); if (!c) return null; const r = c.getBoundingClientRect(), top = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return { onTop: c.contains(top), grip: g ? getComputedStyle(g).visibility : 'none', lit: [...document.querySelectorAll('.wz-pgedge--right [aria-pressed=\"true\"], .wz-pgedge--right [aria-selected=\"true\"]')].length }; })()");
  ok('S3: its Close is the one × there, and no Back menu icon is lit', !!x && x.onTop && x.grip !== 'visible' && x.lit === 0, J(x));

  await ev("document.querySelector('.forward-only-editor').focus(); true");
  await select(P4); await keys('ArrowRight', 'ArrowRight', 39);
  await app.typeKeys(' Then nothing.');
  await sleep(400);
  ok('S4: she writes on, and the copy stands', !!(await rects()).copy && (await words()).includes('Then nothing.'));
  await sleep(1600);
  const lit1 = await seen();
  ok('S4: and it stands as bright as before while she writes (it is there to be read)', lit1.all >= 0.99 && !lit1.by.length, J(lit1));

  const before = await words();
  await click('[data-copy-bring]');
  await sleep(600);
  const back = await words();
  const marks = () => ev("JSON.stringify((window.wrizoCopies && (() => { const e = document.querySelector('.forward-only-editor'); return [...e.querySelectorAll('.wz-mk')].map((m) => m.textContent); })()) || [])");
  ok('S5: Bring This Back puts the Section\'s words back as they stood, with the highlight', back.includes('thirty years') && !back.includes('Then nothing.') && (await marks()).includes('thirty years'), J({ back, marks: await marks() }));
  await ev("document.querySelector('.forward-only-editor').focus(); true");
  await keys('z', 'KeyZ', 90, 2);
  await sleep(500);
  ok('S5: one Ctrl + Z puts back what was there', (await words()) === before, J({ now: await words(), before }));

  await click('[data-copy-make]');
  await sleep(500);
  const made = await ev("document.querySelector('.wz-copy-said')?.textContent ?? ''");
  await click('[data-copy-made-open]');
  await sleep(1200);
  const opened = await ev("({ hash: location.hash, text: document.querySelector('.forward-only-editor')?.textContent ?? '', copy: !!document.querySelector('.wz-copy') })");
  ok('S6: Make It a Page says so, and Open goes to a Page of its own with the copy\'s words, named for both', made.includes('The Tide Book · The draft I sent to Hesper') && !opened.hash.includes('/page/low') && opened.text.includes('thirty years') && !opened.copy, J({ made, opened }));

  // 1366: the Front menu folds away while a copy stands
  await open('low', 1366, 768);
  await textMenu(); await fold();
  await ev("[...document.querySelectorAll('[data-copy-row]')].at(-1).querySelector('[data-copy-open]').click(); true");
  await until("!!document.querySelector('.wz-copy [data-copy-text]')");
  await sleep(1400);
  const small = await rects();
  ok('S4: at 1366 the copy stands, the Front menu folded away, her Page given way and uncovered', !!small.copy && !small.front && small.page.r <= small.copy.l + 1 && small.page.l >= 0, J(small));
  await shot('machina-1366-copy');
  await ev("document.querySelector('.wz-copy [data-copy-text]').focus(); true");
  await keys('Escape', 'Escape', 27);
  await sleep(1200);
  const closed = await rects();
  ok('S7: Escape closes it, the Front menu comes back and her caret is in her words', !closed.copy && closed.front && await ev("!!document.activeElement?.closest?.('.forward-only-editor')"), J(closed));

  await fold();
  const n = await ev("document.querySelectorAll('[data-copy-row]').length");
  await ev("document.querySelector('[data-copy-row] [data-copy-delete]').click(); true"); await sleep(300);
  const said = await ev("document.querySelector('.wz-copies-gone')?.textContent ?? ''");
  const fewer = await ev("document.querySelectorAll('[data-copy-row]').length");
  await click('[data-copies-undo]');
  ok('S7: delete says "Copy deleted." and Undo brings it back', said.startsWith('Copy deleted.') && fewer === n - 1 && (await ev("document.querySelectorAll('[data-copy-row]').length")) === n, J({ n, fewer, said }));

  await click('[data-text-fold="copies"]');
  await keys('k', 'KeyK', 75, 2);
  await until("!!document.querySelector('[data-find-q]')");
  await app.cdp('Input.insertText', { text: 'snapshot' }); await sleep(400);
  await keys('Enter', 'Enter', 13);
  await sleep(1200);
  const found = await ev("({ open: document.querySelector('[data-text-fold=\"copies\"]')?.getAttribute('aria-expanded'), caret: document.activeElement?.hasAttribute('data-copy-name') || false })");
  ok('S8: Find or Do ("snapshot") opens the fold with the caret in the name\'s field', found.open === 'true' && found.caret, J(found));

  // S9: a word that is only in a copy
  await ev("window.wrizoCreateJournalPage({ id: 'only', text: 'quillwort in this one', origin: 'loose' }); window.wrizoCopies.save('only', 'quillwort name'); window.wrizoPatchEntry('only', { text: 'nothing of that now' }); true");
  await ev("location.hash = '#/'; true"); await sleep(500);
  await open('low', 1366, 768);
  await keys('k', 'KeyK', 75, 2);
  await until("!!document.querySelector('[data-find-q]')");
  await app.cdp('Input.insertText', { text: 'quillwort' }); await sleep(900);
  const rows = await ev("[...document.querySelectorAll('[data-find-row]')].map((r) => r.textContent).join(' | ')");
  await keys('Escape', 'Escape', 27);
  ok('S9: Find or Do finds nothing of it', !rows.toLowerCase().includes('quillwort'), J(rows));
  await ev("location.hash = '#/shelf-board'; true"); await sleep(1500);
  const shelf = await ev('document.body.innerText');
  ok('S9: nor is it on the Shelf', !shelf.toLowerCase().includes('quillwort'), J(shelf.slice(0, 200)));

  // S10: Revise has the fold too, under Track Changes
  await open('low', 2560, 1250, 'revise');
  await textMenu();
  const order = await ev("(() => { const t = document.querySelector('.wz-sliver [data-track-switch]'), c = document.querySelector('.wz-sliver [data-copies]'); return { track: !!t, copies: !!c, under: !!t && !!c && !!(t.compareDocumentPosition(c) & Node.DOCUMENT_POSITION_FOLLOWING) }; })()");
  ok('S10: in Revise it stands under Track Changes', order.track && order.copies && order.under, J(order));

  // S11: a script reads as a script, and comes back as one step
  const SCRIPT = { v: 1, scenes: [{ id: 'h1', heading: { id: 'h1', t: 'scene', text: 'INT. BOATHOUSE - NIGHT' }, body: [{ id: 'a1', t: 'action', text: 'Hesper counts the oars.' }, { id: 'c1', t: 'character', text: 'HESPER' }, { id: 'd1', t: 'dialogue', text: 'Eleven.' }] }] };
  await ev(`window.wrizoCreateJournalPage({ id: 'scr', text: '', origin: 'loose' }); window.wrizoPatchEntry('scr', { pageType: 'script', script: ${J(SCRIPT)}, pageSettings: { name: 'The boathouse' } }); true`);
  const lines = () => ev("[...document.querySelectorAll('.desk-frame-stage .script-el, .desk-frame-stage .script-el-active')].map((e) => e.textContent).join(' / ')");
  await app.emulateDpr(1, 2560, 1250);
  await ev("location.hash = '#/'; true"); await sleep(300);
  await ev("location.hash = '#/page/scr'; true");
  await until("!!document.querySelector('.script-el, .script-el-active')", 20000);
  await sleep(900);
  await textMenu(); await fold(); await setName('first pass'); await keys('Enter', 'Enter', 13); await sleep(300);
  const foot = await ev("(() => { const f = document.querySelector('.wz-sliver [data-script-foot]'); return f ? [...f.querySelectorAll('.reorg-foot-row .reorg-foot-word')].map((e) => e.textContent) : null; })()");
  ok('S11: in a script it is a row of the foot, beside Tags', !!foot && foot.length === 2 && foot[0] === 'Saved Copies' && foot[1] === 'Tags', J(foot));
  await shot('machina-script-fold');
  await ev("(() => { const e = [...document.querySelectorAll('.script-el, .script-el-active')].find((x) => x.textContent === 'Eleven.'); e.click(); return true; })()"); await sleep(300);
  await keys('End', 'End', 35);
  await app.typeKeys(' Twelve.'); await sleep(2500);
  const typed = await lines();
  await ev("[...document.querySelectorAll('[data-copy-row] [data-copy-open]')].at(-1).click(); true");
  await until("!!document.querySelector('[data-copy-script]')");
  await sleep(1400);
  const sc = await ev("({ lines: [...document.querySelectorAll('.wz-copy-line')].map((l) => [l.dataset.el, l.textContent, l.hasAttribute('data-gone')]) })");
  ok('S11: the copy reads as a script, and the line she changed is marked', typed.includes('Twelve.') && sc.lines.length === 4 && sc.lines[2][0] === 'character' && sc.lines[3][1] === 'Eleven.' && sc.lines[3][2] === true && sc.lines[1][2] === false, J({ typed, sc }));
  // (its drawer fades in: read once it has come)
  await until("(() => { const p = document.querySelector('.wz-tutor-panel'); return !!p && parseFloat(getComputedStyle(p).opacity) > 0.99; })()", 6000);
  const lit2 = await seen();
  await sleep(800);
  await shot('machina-script-2560');
  ok('S11: the script\'s copy is as bright while she writes (its drawer\'s own slow fade-in ends)', lit2.all >= 0.98, J(lit2));
  const meta = await ev("document.querySelector('.wz-copy-meta').textContent");
  ok('S11: its count is of the script\'s words', / · [1-9][0-9]* words$/.test(meta), meta);
  await click('[data-copy-bring]'); await sleep(900);
  const scriptBack = await lines();
  await ev("(() => { const e = [...document.querySelectorAll('.script-el, .script-el-active')].find((x) => x.textContent === 'Eleven.'); e?.click(); return true; })()"); await sleep(300);
  await keys('z', 'KeyZ', 90, 2); await sleep(900);
  const scriptUndone = await lines();
  ok('S11: Bring This Back puts the script back, and Ctrl + Z puts back what was there', !scriptBack.includes('Twelve.') && scriptBack.includes('Eleven.') && scriptUndone.includes('Twelve.'), J({ scriptBack, scriptUndone }));
  await click('[data-copy-close]'); await sleep(700);

  // S12: another Section of the copy: she is taken to it, and it comes back there
  await ev("window.wrizoPatchEntry('bell', { text: 'The bell was silent.' }); true");
  const openNamed = async () => { await textMenu(); await fold(); await ev("[...document.querySelectorAll('[data-copy-row] [data-copy-open]')].at(-1).click(); true"); await until("!!document.querySelector('.wz-copy [data-copy-text]')"); await sleep(900); };
  const bellPart = () => ev("(() => { const b = [...document.querySelectorAll('[data-copy-part]')].find((x) => x.textContent === 'The Harbor Bell'); b.click(); return true; })()");
  await open('low', 2560, 1250);
  await openNamed(); await bellPart(); await sleep(400);
  await click('[data-copy-bring]'); await sleep(2500);
  const there = await ev("({ hash: location.hash, text: document.querySelector('.forward-only-editor')?.textContent ?? '', copy: !!document.querySelector('.wz-copy') })");
  ok('S12: Bring This Back for another Section takes her to it and puts its words there, the copy still standing', there.hash.includes('/page/bell') && there.text === TWO && there.copy, J(there));
  await click('[data-copy-close]'); await sleep(700);

  // S13: a Section she has deleted comes back as a Section; what lies in the Trash is not written over
  await ev("window.wrizoPatchEntry('bell', { text: 'Changed, then deleted.' }); window.wrizoPatchEntry('bell', { deletedAt: new Date().toISOString() }); true");
  await open('low', 2560, 1250);
  await openNamed(); await bellPart(); await sleep(400);
  await click('[data-copy-bring]'); await sleep(2500);
  const again = await ev("({ hash: location.hash, text: document.querySelector('.forward-only-editor')?.textContent ?? '' })");
  const trashed = await ev("(async () => { const db = await new Promise((r) => { const o = indexedDB.open('wrizo-store-v1'); o.onsuccess = () => r(o.result); }); const e = await new Promise((r) => { const q = db.transaction('journalEntries').objectStore('journalEntries').get('bell'); q.onsuccess = () => r(q.result); }); db.close(); return { text: e?.text, deleted: !!e?.deletedAt }; })()");
  ok('S13: a deleted Section comes back with the copy\'s words as a Section of the Page, and the one in the Trash is left as it was', again.hash.includes('/page/') && !again.hash.includes('/page/bell') && !again.hash.includes('/page/low') && again.text === TWO && trashed.deleted && trashed.text === 'Changed, then deleted.', J({ again, trashed }));
  await click('[data-copy-close]'); await sleep(700);

  // S14: a Page with a table, a footnote and a figure comes back exactly (Fable's brief, red-first 2)
  const FIGS = 'The cargo of the spring.[^1]\n\n```figure:table Cargo landed\n{note=Counted%20by%20hand}\n| Port | Tons |\n| --- | --- |\n| Hull | 12 |\n| Leith | 140 |\n```\n\n```figure:chart bars Pay\n1850 | 410\n1860 | 520\n```\n\nAfter the figures, one more line.\n\n[^1]: From the harbour book.';
  await ev(`window.wrizoCreateJournalPage({ id: 'figs', text: ${J(FIGS)}, origin: 'loose' }); true`);
  const stored = () => ev("(async () => { window.wrizoFlushNow(); await new Promise((r) => setTimeout(r, 300)); const db = await new Promise((r) => { const o = indexedDB.open('wrizo-store-v1'); o.onsuccess = () => r(o.result); }); const e = await new Promise((r) => { const q = db.transaction('journalEntries').objectStore('journalEntries').get('figs'); q.onsuccess = () => r(q.result); }); db.close(); return e?.text ?? null; })()");
  await open('figs', 2560, 1250);
  await textMenu(); await fold(); await setName('with figures'); await keys('Enter', 'Enter', 13); await sleep(300);
  await select('After the figures, one more line.'); await keys('Delete', 'Delete', 46); await sleep(2600);
  const cutText = await stored();
  await ev("document.querySelector('[data-copy-row] [data-copy-open]').click(); true");
  await until("!!document.querySelector('.wz-copy [data-copy-text]')"); await sleep(1400);
  await shot('machina-figures-2560');
  const drawn = await ev("(() => { const q = (root, s) => { const e = document.querySelector(root + ' ' + s); if (!e) return null; const r = e.getBoundingClientRect(); return { w: Math.round(r.width), h: Math.round(r.height), d: getComputedStyle(e).display }; }; const own = (s) => q('.wz-copy-text', s), hers = (s) => q('.desk-frame-stage .forward-only-editor', s); return { row: [own('.md-fig-tr'), hers('.md-fig-tr')], art: [own('.md-fig-art'), hers('.md-fig-art')] }; })()");
  const numbers = await ev("[...document.querySelectorAll('.wz-copy-text [data-no]')].map((e) => e.getAttribute('data-no')).join()");
  ok('S14: and numbers them', numbers === '1,1', J(numbers));
  ok('S14: the copy draws the table and the chart as her Page does', !!drawn.row[0] && drawn.row[0].h > 8 && drawn.row[0].d === drawn.row[1]?.d && !!drawn.art[0] && drawn.art[0].h > 20, J(drawn));
  await click('[data-copy-bring]'); await sleep(2600);
  const wholeText = await stored();
  ok('S14: a table, a footnote and a figure come back exactly, letter for letter', cutText !== null && cutText !== FIGS && wholeText === FIGS, J({ cut: cutText && cutText.length, whole: wholeText, want: FIGS }));
  await click('[data-copy-close]'); await sleep(700);

  // S16, S17: Fable's three sizes (Dec 26). At 1920 her Page gives way and the copy has its room, inside the menus' margin; a press on a Back icon leaves the copy for that menu
  const three = async (look, tone, w, h, name) => {
    await ev(`localStorage.setItem('wrizo-theme', ${J(look)}); window.wrizoTheme.set(${J(look)}); window.wrizoThemePrefs.set({ page: ${J(tone)} }); true`);
    await sleep(500);
    await open('low', w, h);
    await ev(`document.documentElement.setAttribute('data-room', ${J(tone)}); true`); await sleep(1500);
    await openNamed(); await sleep(1200);
    if (look === 'nomad') ok(`${name}: it is night in Nomad's room`, (await ev("document.documentElement.getAttribute('data-nomad-room')")) !== 'light');
    const r = await rects();
    const edge = await ev("(() => { const g = document.querySelector('.wz-tutor-grip'); return { right: Math.round(document.documentElement.clientWidth - document.querySelector('.wz-copy').getBoundingClientRect().right), grip: g ? getComputedStyle(g).visibility : 'none', lit: document.querySelectorAll('.wz-pgedge--right [aria-pressed=\\'true\\'], .wz-pgedge--right [aria-selected=\\'true\\']').length }; })()");
    await shot(name);
    ok(`${name}: the copy stands, one × on it, no icon lit, her Page uncovered`, !!r.copy && r.page.r <= r.copy.l + 1 && edge.grip !== 'visible' && edge.lit === 0, J({ r, edge }));
    return { r, edge };
  };
  await ev("window.wrizoPatchEntry('low', { text: " + J(ONE.replace(P3 + '\n\n', '')) + " }); true");
  const wide = await three('plateau', 'light', 1920, 970, 'plateau-1920x970');
  ok('S16: at 1920 the copy has about 560, and keeps a margin at the window' + "'" + 's edge', wide.r.copy.w >= 540 && wide.edge.right >= 24 && !wide.r.front, J(wide));
  // (there are icons to be lit: the check above is not of an empty set)
  const pressed = await ev("(() => { const b = document.querySelectorAll('.wz-pgedge--right button'); if (b.length < 2) return false; b[b.length - 1].click(); return b.length; })()");
  await sleep(900);
  const after = await rects();
  ok('S17: a press on a Back icon leaves the copy and opens that menu', pressed >= 2 && !after.copy && after.back, J({ pressed, after }));
  await three('machina', 'light', 1366, 625, 'machina-1366x625');
  await click('[data-copy-close]'); await sleep(700);
  await three('nomad', 'dark', 2560, 1250, 'nomad-night-2560');
  await click('[data-copy-close]'); await sleep(700);
  await ev("localStorage.setItem('wrizo-theme', 'machina'); window.wrizoTheme.set('machina'); window.wrizoThemePrefs.set({ page: 'light' }); true");
  await sleep(500);

  // frames: each look, by day and by night, 2560 x 1250 with the copy open; Arbor at 1366
  const stand = async (w, h) => {
    await open('low', w, h);
    await textMenu(); await fold();
    await ev("[...document.querySelectorAll('[data-copy-row]')].at(-1)?.querySelector('[data-copy-open]').click(); true");
    await until("!!document.querySelector('.wz-copy [data-copy-text]')");
    await sleep(1400);
  };
  await app.emulateDpr(1, 2560, 1250);
  await ev("window.wrizoPatchEntry('low', { text: " + J(ONE.replace(P3 + '\n\n', '').replace(CUT, '')) + " }); true");
  for (const look of ['machina', 'plateau', 'flux', 'nomad']) for (const tone of ['light', 'dark']) {
    await ev(`localStorage.setItem('wrizo-theme', ${J(look)}); window.wrizoTheme.set(${J(look)}); window.wrizoThemePrefs.set({ page: ${J(tone)} }); true`);
    await sleep(500);
    await stand(2560, 1250);
    const a = await rects();
    ok(`frame ${look} ${tone} 2560: the copy stands and nothing covers her Page`, !!a.copy && !!a.page && a.page.r <= a.copy.l + 1, J(a));
    await shot(`${look}-${tone}-2560`);
    await click('[data-copy-close]'); await sleep(700);
  }
  await ev("localStorage.setItem('wrizo-theme', 'plateau'); window.wrizoTheme.set('plateau'); window.wrizoThemePrefs.set({ page: 'light' }); true");
  await stand(1366, 768); await shot('plateau-1366'); const b = await rects();
  ok('frame plateau 1366: the copy stands and nothing covers her Page', !!b.copy && !!b.page && b.page.r <= b.copy.l + 1, J(b));
  await click('[data-copy-close]'); await sleep(700);
  await stand(1366, 625); await shot('plateau-1366x625'); const c = await rects();
  ok('at 1366 x 625 it stands, with its head in sight', !!c.copy && c.copy.t >= 0, J(c));
}, {}); } catch (e) { ok('the run finished', false, e && e.stack); }

const fails = checks.filter((x) => !x).length;
console.log(`\nFIX-SAVE-A-COPY-SCREEN VERIFY: ${fails ? 'FAIL' : 'PASS'} (${checks.length - fails}/${checks.length})`);
process.exit(fails ? 1 : 0);

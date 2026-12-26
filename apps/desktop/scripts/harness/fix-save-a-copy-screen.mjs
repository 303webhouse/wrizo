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
  const rects = () => ev("(() => { const b = (s) => { const e = document.querySelector(s); if (!e) return null; const r = e.getBoundingClientRect(); return { l: Math.round(r.left), r: Math.round(r.right), t: Math.round(r.top), w: Math.round(r.width) }; }; return { page: b('.desk-frame-stage .mode-page'), copy: b('.wz-copy'), front: !!document.querySelector('.wz-sliver-grip[aria-expanded=\"true\"]'), back: !!document.querySelector('.wz-tutor-grip[aria-expanded=\"true\"]') }; })()");
  // the Text menu, opened as Find or Do and a right-click open it (pressing its lit tab again would shut it)
  const textMenu = async () => { await ev("window.wrizoOpenMenuAt('text')"); await until("!!document.querySelector('.wz-sliver[data-open=\"true\"] [data-copies]')"); await sleep(500); };
  const fold = async () => { if (await ev("document.querySelector('[data-copies-fold]')?.getAttribute('aria-expanded') !== 'true'")) await click('[data-copies-fold]'); };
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
  const s1 = await ev("(() => { const f = document.querySelector('[data-copies]'); return f ? { closed: f.querySelector('[data-copies-fold]').getAttribute('aria-expanded'), help: !!f.querySelector('.reorg-text-fold-aside button'), word: f.querySelector('.reorg-text-fold-word').textContent } : null; })()");
  ok('S1: the Text menu in Draft has Saved Copies, closed as it comes, with its "?"', !!s1 && s1.closed === 'false' && s1.help && s1.word === 'Saved Copies', J(s1));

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
  ok('S3: its head says its name, when and how many; its Sections are listed; it reads the words as they were', head.title === 'The draft I sent to Hesper' && /^Saved Today, .* words$/.test(head.meta) && J(head.parts) === J(['Low Water', 'The Harbor Bell']) && head.text.includes('thirty years'), J(head));
  const g = await grey();
  ok('S3: the words no longer in her Page are marked, and only those', g.includes('thirty years') && !g.includes(P2), J(g));
  await shot('machina-2560-copy');
  const x = await ev("(() => { const g = document.querySelector('.wz-tutor-grip'), c = document.querySelector('[data-copy-close]'); if (!c) return null; const r = c.getBoundingClientRect(), top = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return { onTop: c.contains(top), grip: g ? getComputedStyle(g).visibility : 'none', lit: [...document.querySelectorAll('.wz-edge-right [aria-pressed=\"true\"], .wz-edge-right [aria-selected=\"true\"]')].length }; })()");
  ok('S3: its Close is the one × there, and no Back menu icon is lit', !!x && x.onTop && x.grip !== 'visible' && x.lit === 0, J(x));

  await ev("document.querySelector('.forward-only-editor').focus(); true");
  await select(P4); await keys('ArrowRight', 'ArrowRight', 39);
  await app.typeKeys(' Then nothing.');
  await sleep(400);
  ok('S4: she writes on, and the copy stands', !!(await rects()).copy && (await words()).includes('Then nothing.'));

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

  await click('[data-copies-fold]');
  await keys('k', 'KeyK', 75, 2);
  await until("!!document.querySelector('[data-find-q]')");
  await app.cdp('Input.insertText', { text: 'snapshot' }); await sleep(400);
  await keys('Enter', 'Enter', 13);
  await sleep(1200);
  const found = await ev("({ open: document.querySelector('[data-copies-fold]')?.getAttribute('aria-expanded'), caret: document.activeElement?.hasAttribute('data-copy-name') || false })");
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

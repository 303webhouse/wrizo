// THE NEXT SECTION, FROM HER CARET (Fable, Dec 26; Nick, Dec 25: "is there a reason a writer can't just make every chapter a new section?"; pages/PageEditor.tsx sectionRef, reorg/PartMoves.tsx). No key began one and the last Section's foot said nothing.
//   C1  every look: Ctrl + Enter in the middle of a Section: the words below her caret are the next Section, she is on it with her caret at its start, and what she types is there; not a word is lost or twice
//   C2  Ctrl + Z there before she writes: she is back where she pressed it, the words whole, the made Section gone and nothing of it in the Trash
//   C3  at the end of the last Section: a new one, empty, in Draft, her caret in it, and nothing kept yet; Ctrl + Z goes back to the end of the one before; written in, it is the last Section
//   C4  at the end of a Section with others after it: the new one stands between them
//   C5  the foot of the last Section says New Section, and a press begins it; a story's only Section says it too, a plain Page's does not; Revise says nothing
//   C6  pressed at the very start of a Section, or in Revise: nothing happens
//   C7  the right-click's "New Section From Here" is the same act: she lands on it, and Ctrl + Z brings the words home
//   C8  typed fast: letters, Ctrl + Enter and letters with no pause between: every letter is kept, in its own Section
// Red without the feature: all but C6. Run: node scripts/harness/section-from-caret-dec26.mjs (from apps/desktop; Actions or the box).
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_FLOURISH: '1', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');

const sleep = (ms) => new Promise((r) => setTimeout(r, ms)), J = (v) => JSON.stringify(v), at = (n) => `2026-04-01T00:00:0${n}.000Z`;
let count = 0, fails = 0;
const ok = (name, pass, got) => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || got === undefined ? '' : `  ${J(got).slice(0, 1100)}`}`); };
const ONE = 'The water had been in the kitchen.\nShe counted what was floating.', TWO = 'She had her mother’s hands.\nThe number was the same, and wrong.', LAST = 'It was the first night she did not walk the wall.';
const THEMES = ['machina', 'plateau', 'flux', 'nomad'], EXPECTED = THEMES.length * 2 + 6;

try {
  await withHarness(async (app) => {
    const ev = (js) => app.evalJs(js), soft = async (e, timeout = 9000) => { try { await app.waitFor(e, { label: e.slice(0, 60), timeout }); return true; } catch { return false; } };
    const boot = async (theme) => {
      await app.emulateDpr(1, 1366, 768); await ev("location.hash = '#/'; null"); await sleep(200);
      await ev(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete', '1'); localStorage.setItem('wrizo-splash-hold', '50'); localStorage.setItem('wrizo-tutor-disclosure-seen', '1'); localStorage.setItem('wrizo-tutor-disclosure-seen-2', '1'); localStorage.setItem('wrizo-theme', '${theme}'); null`);
      await app.reload(); await app.waitFor("typeof window.wrizoCreateJournalPage === 'function'", { label: 'the seams', timeout: 20000 });
      await ev(`(() => { const W = window, d = W.wrizoCreateDrawer('The Salt Road'), mk = (n) => { const s = W.wrizoCreateProject(n, 'creative'); W.wrizoSetProjectDrawer(s.id, d.id); return s.id; }, boat = mk('The Ninth Boat'), solo = mk('The Lantern'), plain = mk('A Letter');
        const page = (id, text, set, i, name, type) => { W.wrizoCreateJournalPage({ id, text, createdAt: '2026-04-01T00:00:0' + i + '.000Z', source: 'page', origin: 'project', projectId: set, pageType: 'manuscript', orderIndex: i }); W.wrizoPatchEntry(id, { pageSettings: { ...(name ? { name } : {}), ...(type ? { menuType: type } : {}) } }); localStorage.setItem('wrizo-mode-page-' + id, 'drafting'); };
        page('s1', ${J(ONE)}, boat, 0, 'Low Water', 'story'); page('s2', ${J(TWO)}, boat, 1, 'The Second Count', 'story'); page('s3', ${J(LAST)}, boat, 2, 'The Wall', 'story');
        page('so', 'Nobody had lit it since spring.', solo, 0, '', 'story'); page('le', 'Dear Hesper, the hook is empty.', plain, 0, '', '');
        W.wrizoFlushNow(); return null; })()`);
      await app.reload(); await app.waitFor("typeof window.wrizoCreateJournalPage === 'function'", { label: 'the seams again', timeout: 20000 });
    };
    const open = async (id) => { await ev(`location.hash = '#/page/${id}'; null`); const there = await soft(`location.hash.startsWith('#/page/${id}') && !!document.querySelector('.forward-only-editor') && !document.querySelector('.wz-splash')`, 20000); await sleep(1100); return there; };
    const key = async (k, o = {}) => { const code = k.length === 1 ? `Key${k.toUpperCase()}` : k, n = { Enter: 13, Escape: 27, End: 35, Home: 36 }[k] ?? k.toUpperCase().charCodeAt(0); for (const type of ['rawKeyDown', 'keyUp']) await app.cdp('Input.dispatchKeyEvent', { type, key: k, code, windowsVirtualKeyCode: n, modifiers: o.ctrl ? 2 : 0 }); await sleep(o.wait ?? 900); };
    const type = (words) => app.cdp('Input.insertText', { text: words });
    // her caret before `word` on this Page (none: at its end), as she would press it there
    const caret = (word) => ev(`(() => { const e = document.querySelector('.forward-only-editor'); e.focus(); const w = document.createTreeWalker(e, NodeFilter.SHOW_TEXT), s = getSelection(), r = document.createRange(); let t, last = null; while ((t = w.nextNode())) { last = t; const i = ${J(word ?? '')} ? t.data.indexOf(${J(word ?? '')}) : -1; if (i >= 0) { r.setStart(t, i); r.collapse(true); s.removeAllRanges(); s.addRange(r); return true; } } if (${J(!word)} && last) { r.setStart(last, last.data.length); r.collapse(true); s.removeAllRanges(); s.addRange(r); return true; } return false; })()`);
    const now = () => ev(`(() => { const e = document.querySelector('.forward-only-editor'), s = getSelection(); let at = null; if (e && s.anchorNode && e.contains(s.anchorNode)) { const r = document.createRange(); r.setStart(e, 0); r.setEnd(s.anchorNode, s.anchorOffset); at = r.toString().length; } return { id: location.hash.replace(/^#\\/page\\//, '').replace(/\\?.*/, ''), words: (e?.innerText ?? '').replace(/\\u200b/g, '').replace(/\\n+/g, '\\n').trim(), at, hers: document.activeElement === e, mode: document.querySelector('[data-mode-key][aria-current], .desk-mode-tab.active')?.getAttribute('data-mode-key') ?? null }; })()`);
    const listed = () => ev("[...document.querySelectorAll('[data-part-row]')].map((r) => r.getAttribute('data-part-row'))");
    const list = async () => { if (!(await ev("!!document.querySelector('[data-part-row]')"))) { await ev("document.querySelector('#wz-sliver-tab-parts')?.click(); null"); await soft("!!document.querySelector('[data-part-row]')", 5000); await sleep(500); } return listed(); };

    for (const theme of THEMES) {
      await boot(theme); await open('s2'); await caret('The number'); await sleep(200);
      await key('Enter', { ctrl: true, wait: 1400 }); const made = await now(); await type('Again. '); await sleep(700); const wrote = await now(); await open('s2'); const head = await now();
      ok(`C1 [${theme}] Ctrl + Enter: the words below her caret are the next Section, she is on it at its start, and what she types is there`, made.id !== 's2' && made.words === 'The number was the same, and wrong.' && made.at === 0 && made.hers && wrote.words === 'Again. The number was the same, and wrong.' && head.words === 'She had her mother’s hands.', { made, wrote, head });
      await open('s1'); await caret('She counted'); await sleep(200); const was = await now(); await key('Enter', { ctrl: true, wait: 1400 }); const next = await now(); await key('z', { ctrl: true, wait: 1500 }); const home = await now();
      const trash = await ev(`(() => { window.wrizoFlushNow(); return [...document.querySelectorAll('[data-undo-trash], .wz-trash-said')].map((e) => e.textContent); })()`); await sleep(300); const rows = await list();
      ok(`C2 [${theme}] Ctrl + Z before she writes: back where she pressed it, the words whole, the made Section gone, nothing said of the Trash`, next.id !== 's1' && home.id === 's1' && home.words === ONE && home.hers && home.at === was.at && !trash.length && !rows.includes(next.id) && rows.length === 4, { was, next, home, trash, rows });
    }
    await boot('machina');

    await open('s3'); await caret(); await key('Enter', { ctrl: true, wait: 1300 }); const fresh = await now(); await key('z', { ctrl: true, wait: 1300 }); const again = await now();
    await key('Enter', { ctrl: true, wait: 1300 }); await type('The bell rang.'); await sleep(1500); const born = await now(), order = await list();
    ok('C3 at the end of the last Section: a new one, empty, in Draft, her caret in it; Ctrl + Z goes back to where she was; written in, it is the last', fresh.id === 'new' && fresh.words === '' && fresh.hers && fresh.mode === 'draft' && again.id === 's3' && again.words === LAST && again.at === LAST.length && again.hers && !['new', 's3'].includes(born.id) && born.words === 'The bell rang.' && order.length === 4 && order[3] === born.id, { fresh, again, born, order });

    await open('s1'); await caret(); await key('Enter', { ctrl: true, wait: 1400 }); const mid = await now(), between = await list();
    ok('C4 at the end of a Section with others after it: the new one stands between them', mid.id !== 's1' && mid.words === '' && mid.hers && between.length === 5 && between[1] === mid.id && between[2] === 's2', { mid, between });

    const foot = () => ev("document.querySelector('[data-part-foot]')?.innerText.replace(/\\s+/g, ' ').trim() ?? null");
    await boot('machina'); await open('s3'); const f3 = await foot(); await open('s1'); const f1 = await foot(); await open('so'); const fs = await foot(); await open('le'); const fl = await foot();
    await open('s3'); await ev("document.querySelector('[data-mode-key=revise]')?.click(); null"); await sleep(1400); const fr = await foot(); await ev("document.querySelector('[data-mode-key=draft]')?.click(); null"); await sleep(1400);
    await ev("document.querySelector('[data-part-new]')?.click(); null"); await sleep(1300); const by = await now();
    ok('C5 the last foot says New Section and a press begins it; a story\'s only Section says it too, a plain Page\'s does not, Revise says nothing', /New Section/.test(f3 ?? '') && !/New Section/.test(f1 ?? '') && /^New Section/.test(fs ?? '') && fl === null && !/New Section/.test(fr ?? '') && by.id === 'new' && by.hers, { f3, f1, fs, fl, fr, by });

    await open('s2'); await caret('She had'); await key('Enter', { ctrl: true }); const start = await now(); await ev("document.querySelector('[data-mode-key=revise]')?.click(); null"); await sleep(1400); await caret('The number'); await key('Enter', { ctrl: true }); const rev = await now(); await ev("document.querySelector('[data-mode-key=draft]')?.click(); null"); await sleep(1200);
    ok('C6 at the very start of a Section, or in Revise, nothing happens', start.id === 's2' && start.words === TWO && rev.id === 's2' && rev.words === TWO, { start, rev });

    await open('s2'); await ev(`(() => { const e = document.querySelector('.forward-only-editor'), w = document.createTreeWalker(e, NodeFilter.SHOW_TEXT); let t; while ((t = w.nextNode())) { const i = t.data.indexOf('The number'); if (i < 0) continue; e.focus(); const r = document.createRange(); r.setStart(t, i); r.setEnd(t, i + 10); const s = getSelection(); s.removeAllRanges(); s.addRange(r); const b = r.getBoundingClientRect(); t.parentElement.dispatchEvent(new MouseEvent('contextmenu', { bubbles: true, cancelable: true, clientX: b.left + 6, clientY: b.top + 6, button: 2 })); return true; } return false; })()`); await sleep(600);
    await ev("[...document.querySelectorAll('[role=menuitem], .ctx-item, .context-menu button')].find((b) => /New Section From Here/.test(b.textContent))?.click(); null"); await sleep(1400); const right = await now(); await key('z', { ctrl: true, wait: 1500 }); const whole = await now();
    ok('C7 the right-click\'s New Section From Here is the same act, and Ctrl + Z brings the words home', right.id !== 's2' && right.words === 'The number was the same, and wrong.' && right.hers && whole.id === 's2' && whole.words === TWO, { right, whole });

    // SUPERSEDED (PRESETS-B, Dec 26: Fable, 7:13 pm: one more wait. The address and the caret could both be answered by the OLD editor, so the words went into the old Section.) As it stood:
    //> await open('s3'); await caret(); await type(' One more line'); for (const t of ['rawKeyDown', 'keyUp']) await app.cdp('Input.dispatchKeyEvent', { type: t, key: 'Enter', code: 'Enter', windowsVirtualKeyCode: 13, modifiers: 2 }); await soft("location.hash.startsWith('#/page/new')", 3000); await soft("document.activeElement?.classList.contains('forward-only-editor')", 3000); await type('And the next'); await sleep(2600); const quick = await now(); await open('s3'); const kept = await now();
    await open('s3'); await caret(); await type(' One more line'); for (const t of ['rawKeyDown', 'keyUp']) await app.cdp('Input.dispatchKeyEvent', { type: t, key: 'Enter', code: 'Enter', windowsVirtualKeyCode: 13, modifiers: 2 }); await soft("location.hash.startsWith('#/page/new')", 3000); await soft("document.activeElement?.classList.contains('forward-only-editor')", 3000); await soft(`!document.querySelector('.forward-only-editor')?.innerText.includes(${J(LAST)})`, 3000); await type('And the next'); await sleep(2600); const quick = await now(); await open('s3'); const kept = await now();
    ok('C8 typed fast: every letter is kept, in its own Section', kept.words === `${LAST} One more line` && quick.words === 'And the next' && quick.id !== 'new', { quick, kept });
  }, { needsMultiTouch: false });
} catch (e) { console.log(`FAIL  the run: ${String(e?.stack || e).slice(0, 400)}`); fails += 1; }
const pass = !fails && count === EXPECTED;
console.log(`\nSECTION-FROM-CARET-DEC26 VERIFY: ${pass ? `PASS (${count} checks)` : `FAIL - ${fails}/${count} failed (expected ${EXPECTED} checks)`}`);
process.exit(pass ? 0 : 1);

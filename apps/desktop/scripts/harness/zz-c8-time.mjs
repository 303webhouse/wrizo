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

    await boot('machina'); const took = [], shown = [];
    for (let i = 0; i < 8; i += 1) {
      await open('s3'); await caret(); await type(' x'); await sleep(900);
      await ev(`(() => { const t0 = performance.now(); window.__hash = null; window.__dt = null; const tick = () => { const e = document.querySelector('.forward-only-editor'), now = performance.now() - t0; if (window.__hash === null && location.hash.startsWith('#/page/new')) window.__hash = now; if (window.__hash !== null && e && !e.innerText.includes('did not walk')) { window.__dt = now; return; } if (now < 8000) setTimeout(tick, 1); }; setTimeout(tick, 0); return null; })()`);
      for (const t of ['rawKeyDown', 'keyUp']) await app.cdp('Input.dispatchKeyEvent', { type: t, key: 'Enter', code: 'Enter', windowsVirtualKeyCode: 13, modifiers: 2 });
      await soft('window.__dt !== null', 8000);
      took.push(Math.round(await ev('window.__dt ?? -1'))); shown.push(Math.round(await ev('window.__hash ?? -1')));
    }
    console.log('TIMES the new Section stands after', JSON.stringify(took), 'ms; the address changes after', JSON.stringify(shown)); fails += 1;
  }, { needsMultiTouch: false });
} catch (e) { console.log(`FAIL  the run: ${String(e?.stack || e).slice(0, 400)}`); fails += 1; }
const pass = !fails && count === EXPECTED;
console.log(`\nSECTION-FROM-CARET-DEC26 VERIFY: ${pass ? `PASS (${count} checks)` : `FAIL - ${fails}/${count} failed (expected ${EXPECTED} checks)`}`);
process.exit(pass ? 0 : 1);

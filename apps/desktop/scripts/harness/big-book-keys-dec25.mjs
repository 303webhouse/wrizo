// WHAT ONE KEY COSTS IN A LONG BOOK (Fable, Dec 25). In a book of sixty Sections every key set each Section's page settings beside every other Section's (300,000 comparisons a key), read the marks of every Section's words
// again, and in one paragraph of ten thousand words looked for the start of all its lines (6,300 places a key). Counted, not timed: the same on any machine.
//   K1  a book of 60 Sections, the menus shut: a key compares nothing of the other Sections' settings (300,000 comparisons a key before)
//   K2  and the other Sections' words are not read for their marks at every key: the chapter in the book costs what the same chapter costs alone
//   K3  one paragraph of ten thousand words: its lines are not looked for at every key
//   K4  what she typed is there, letter for letter, in all of them
//   K5  a shut menu stands still while she types, and is never behind when she opens it: the bars away, Names opened by the keyboard, shut by it, a second person named, opened again: both are counted
// Run: node scripts/harness/big-book-keys-dec25.mjs (from apps/desktop; Actions or the box).
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_FLOURISH: '1', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const J = (v) => JSON.stringify(v);
let count = 0, fails = 0;
const ok = (name, pass, got) => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || got === undefined ? '' : `  ${J(got).slice(0, 500)}`}`); };
const TYPED = 'and she waited there while the tide';

try {
  await withHarness(async (app) => {
    const ev = (js) => app.evalJs(js);
    const soft = async (expr, timeout = 12000) => { try { await app.waitFor(expr, { label: expr.slice(0, 60), timeout }); return true; } catch { return false; } };
    for (const [theme, name] of [['machina', 'Machina'], ['plateau', 'Arbor']]) {
      const tag = `[${name}]`;
      await app.emulateDpr(1, 1366, 768);
      await ev("location.hash = '#/'; true"); await sleep(300);
      await ev(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete', '1'); localStorage.setItem('wrizo-splash-hold', '50'); localStorage.setItem('wrizo-tutor-disclosure-seen', '1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version', '9'); localStorage.setItem('wrizo-intake', '0'); localStorage.setItem('wrizo-theme', ${J(theme)}); true`);
      await app.reload();
      await app.waitFor("typeof window.wrizoCreateJournalPage === 'function'", { label: 'the seams', timeout: 20000 });
      await ev(`(() => { const W = window, now = '2026-04-02T00:00:00.000Z', w = 'The harbor was empty before the bell and nobody in the street would say so. ';
        const dr = W.wrizoCreateDrawer('The Long Book'), s = W.wrizoCreateProject('The Long Book', 'creative'); W.wrizoSetProjectDrawer(s.id, dr.id);
        for (let i = 0; i < 60; i++) { W.wrizoCreateJournalPage({ id: 'bk' + i, text: 'Chapter ' + (i + 1) + '\\n\\n' + Array.from({ length: 5 }, () => w.repeat(8)).join('\\n\\n'), createdAt: now, source: 'page', origin: 'project', projectId: s.id, orderIndex: i, pageType: 'manuscript' });
          W.wrizoPatchEntry('bk' + i, { pageSettings: { menuType: 'story', name: 'Chapter ' + (i + 1), lineSpacing: i % 3 === 0 ? 1 : 2 } }); localStorage.setItem('wrizo-mode-page-bk' + i, 'drafting'); }
        W.wrizoCreateJournalPage({ id: 'bk-alone', text: 'Chapter 8\\n\\n' + Array.from({ length: 5 }, () => w.repeat(8)).join('\\n\\n'), createdAt: now, source: 'page', origin: 'loose', pageType: 'manuscript' }); W.wrizoPatchEntry('bk-alone', { pageSettings: { menuType: 'story', name: 'Chapter 8', lineSpacing: 2 } }); localStorage.setItem('wrizo-mode-page-bk-alone', 'drafting');
        W.wrizoCreateJournalPage({ id: 'bk-one', text: 'One paragraph\\n\\n' + w.repeat(700).trim(), createdAt: now, source: 'page', origin: 'loose' }); localStorage.setItem('wrizo-mode-page-bk-one', 'drafting'); W.wrizoCreateJournalPage({ id: 'bk-people', text: 'People', pageType: 'board', createdAt: now, source: 'page', origin: 'project', projectId: s.id, boxes: ['Odile Marsh', 'Benoit Kerr'].map((n, i) => ({ id: 'bkp' + i, kind: 'text', x: .05 + .3 * i, y: .05, w: .2, h: .1, z: 1, seq: i, text: n + '\\nSomeone from the harbor.', updatedAt: now, cardKind: 'person' })) }); W.wrizoFlushNow(); return true; })()`);
      const keys = async (id) => {
        await ev(`location.hash = '#/page/${id}'; true`);
        await soft("!!document.querySelector('.forward-only-editor')", 20000); await soft("!document.querySelector('.wz-splash')"); await sleep(3500);
        await ev("(() => { const ed = document.querySelector('.forward-only-editor'); ed.focus({ preventScroll: true }); const r = document.createRange(); r.selectNodeContents(ed); r.collapse(false); const g = getSelection(); g.removeAllRanges(); g.addRange(r); return true; })()");
        await app.type(' x'); await sleep(900);
        await ev(`(() => { const W = window; W.__n = { said: 0, looked: 0, read: 0 }; if (W.__on) return true; W.__on = 1; const s = JSON.stringify; JSON.stringify = function (...a) { W.__n.said += 1; return s.apply(JSON, a); }; const g = Range.prototype.getClientRects; Range.prototype.getClientRects = function () { W.__n.looked += 1; return g.call(this); }; const x = RegExp.prototype.exec; RegExp.prototype.exec = function (a) { W.__n.read += 1; return x.call(this, a); }; return true; })()`);
        for (const ch of TYPED) { await app.type(ch); await sleep(25); }
        const n = await ev("({ ...window.__n })");
        await sleep(1500);
        const text = await ev(`(window.wrizoFlushNow(), document.querySelector('.forward-only-editor').innerText.replace(/\\u200b/g, '').trimEnd().slice(-${TYPED.length + 1}))`);
        return { said: Math.round(n.said / TYPED.length), looked: Math.round(n.looked / TYPED.length), read: Math.round(n.read / TYPED.length), text };
      };
      const book = await keys('bk7');
      ok(`${tag} K1 a book of 60 Sections, the menus shut: a key compares nothing of the other Sections' settings`, book.said <= 200, book);
      const alone = await keys('bk-alone');
      ok(`${tag} K2 her words are not read for their marks at every key: a chapter in the book reads no more than the same chapter alone, and a little`, book.read <= alone.read * 1.25 + 100, { book, alone });
      const one = await keys('bk-one');
      ok(`${tag} K3 one paragraph of ten thousand words: its lines are not looked for at every key`, one.looked <= 200, one);
      ok(`${tag} K4 what she typed is there, letter for letter`, book.text.endsWith(TYPED) && one.text.endsWith(TYPED), { book: book.text, one: one.text });
      // K5: every step by the keyboard, so the bars stay away from the first key to the last
      await ev("location.hash = '#/page/bk7'; true"); await sleep(1500);
      await ev("(() => { const ed = document.querySelector('.forward-only-editor'); ed.focus({ preventScroll: true }); const r = document.createRange(); r.selectNodeContents(ed); r.collapse(false); const g = getSelection(); g.removeAllRanges(); g.addRange(r); return true; })()");
      const menu = async (want) => { await ev("document.activeElement.dispatchEvent(new KeyboardEvent('keydown', { key: '[', code: 'BracketLeft', ctrlKey: true, bubbles: true, cancelable: true })); true"); return soft(`document.querySelector('.wz-sliver-panel')?.dataset.open === '${want}'`, 4000); };
      const named = (who) => `[...document.querySelectorAll('.wz-sliver-panel [data-cast-here] , .wz-sliver-panel')].some((e) => /${who}\\s*[^A-Za-z]*1 line here/.test(e.textContent))`;
      await app.type(' Odile Marsh came in.'); await sleep(500);
      const steps = [await menu('true')];
      await ev("document.getElementById('wz-sliver-tab-names')?.click(); true"); await sleep(400);
      if (await ev("document.querySelector('.wz-sliver-panel')?.dataset.open !== 'true'")) steps.push(await menu('true'));
      const first = await soft(named('Odile Marsh'), 5000);
      steps.push(await menu('false'));
      await ev("document.querySelector('.forward-only-editor').focus({ preventScroll: true }); true");
      await app.type(' Benoit Kerr came after.'); await sleep(500);
      const away = await ev("document.documentElement.matches(':has([data-chrome-receded=\"true\"])') || !!document.querySelector('[data-chrome-receded=\"true\"], [data-dissolved=\"true\"], .is-dissolved')");
      steps.push(await menu('true'));
      const second = await soft(named('Benoit Kerr'), 1500);   // at the opening, not two seconds after a key
      ok(`${tag} K5 the menu opened again counts the person she has just named, at once`, steps.every(Boolean) && first && second, { steps, first, second, away, says: await ev("document.querySelector('.wz-sliver-panel')?.textContent.slice(0, 160)") });
    }
  });
} catch (e) {
  fails += 1;
  console.log(`HARNESS ERROR ${e && e.stack ? e.stack : e}`);
}
const EXPECTED = 10;
const pass = count === EXPECTED && fails === 0;
console.log(pass ? `\nBIG-BOOK-KEYS-DEC25 VERIFY: PASS (${count} checks)` : `\nBIG-BOOK-KEYS-DEC25 VERIFY: FAIL - ${fails}/${count} failed${count === EXPECTED ? '' : ` (expected ${EXPECTED} checks)`}`);
process.exit(pass ? 0 : 1);

// REPLACE IS NOT SILENT ABOUT WHAT IT LEAVES (Fable, Dec 27, on the walk of a novel's hundredth day: a name replaced through forty chapters stood on a person's Card and in her Notes, and nothing said so).
//   R1  after a Replace, the line says how many more stand on the Project's Cards and in the notes she made in it, with Rename Everywhere
//   R2  the window has both names filled in and lists those Cards and notes, and not a note made elsewhere
//   R3  one press renames them; the Card and the note carry the new name, in her capitals
//   R4  Undo puts them back, and the line stands again
// Run (from apps/desktop; dist-web built; needs a box turn):  node scripts/harness/replace-left-dec27.mjs
import { withHarness } from '../runtime-verify.mjs';

const checks = [];
const ok = (name, pass, detail) => { checks.push(!!pass); console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || detail === undefined ? '' : `  ${JSON.stringify(detail).slice(0, 500)}`}`); };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
Object.assign(process.env, { WS_REORG: '1' });

try {
  await withHarness(async (app) => {
    const ev = (js) => { return app.evalJs(js); };
    await app.emulateDpr(1, 1366, 768);
    await app.goto('/');
    await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); null");
    await app.reload();
    await app.waitFor("typeof window.wrizoCreateDrawer === 'function' && typeof window.wrizoNotes === 'object'", { label: 'the seams', timeout: 30000 });
    const ids = await ev(`(() => { const W = window, P = W.wrizoParts; const d = W.wrizoCreateDrawer('Tide').id; const set = W.wrizoCreateBinder('Tide', 'book', d).id; const one = P.newPart(set); W.wrizoPatchEntry(one, { text: 'Ilse counted. Ilse waited.' }); const two = P.newPart(set); W.wrizoPatchEntry(two, { text: 'Then Ilse went.' });
      W.wrizoCreateJournalPage({ id: 'rl-people', text: 'People', origin: 'loose', source: 'page' }); W.wrizoPatchEntry('rl-people', { pageType: 'board', projectId: set, boxes: [{ id: 'rl-card', kind: 'text', x: 0.1, y: 0.1, w: 0.2, h: 0.2, z: 1, cardKind: 'person', text: 'ILSE VARRO\\nA warden.' }] });
      W.wrizoNotes.add('Ilse must not see the ledger yet.'); W.wrizoNotes.add('Ilse is a good name for a boat.'); W.wrizoFlushNow();
      const notes = JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]').find((e) => (e.boxes || []).some((b) => b.kind === 'board-meta' && b.systemKind === 'notes'));
      W.wrizoPatchEntry(notes.id, { boxes: notes.boxes.map((b) => (/ledger/.test(b.text || '') ? { ...b, fromPage: one } : b)) }); W.wrizoFlushNow(); return { one, two, notes: notes.id }; })()`);
    await ev(`localStorage.setItem('wrizo-mode-page-${ids.one}', 'drafting'); history.replaceState(null, '', '/?reorg=1#/page/${ids.one}'); null`);
    await app.reload();
    await app.waitFor("!!document.querySelector('.forward-only-editor') && !document.querySelector('.wz-splash')", { label: 'the Page', timeout: 30000 });
    await sleep(1200);
    const held = () => { return ev(`(() => { window.wrizoFlushNow(); const all = JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]'); const box = (id, f) => (all.find((e) => e.id === id)?.boxes || []).find(f)?.text ?? null; return { card: box('rl-people', (b) => b.id === 'rl-card'), mine: box('${ids.notes}', (b) => /ledger/.test(b.text || '')), other: box('${ids.notes}', (b) => /boat/.test(b.text || '')), one: all.find((e) => e.id === '${ids.one}')?.text, two: all.find((e) => e.id === '${ids.two}')?.text }; })()`); };
    await app.cdp('Input.dispatchKeyEvent', { type: 'rawKeyDown', key: 'h', code: 'KeyH', windowsVirtualKeyCode: 72, modifiers: 2 });
    await app.cdp('Input.dispatchKeyEvent', { type: 'keyUp', key: 'h', code: 'KeyH', windowsVirtualKeyCode: 72, modifiers: 2 });
    await sleep(900);
    await ev("document.querySelector('[data-search-reach=\"project\"]')?.click(); document.querySelector('[data-search-q]')?.focus(); null");
    await app.type('Ilse'); await sleep(500);
    await ev("document.querySelector('[data-replace-with]')?.focus(); null");
    await app.type('Isra'); await sleep(400);
    await ev("document.querySelector('[data-replace-all]')?.click(); null"); await sleep(900);
    const said = () => { return ev("({ done: document.querySelector('[data-replace-said]')?.textContent ?? null, left: document.querySelector('[data-replace-left]')?.textContent ?? null })"); };
    const s1 = await said();
    // SUCCESSOR (FIX, Jan 1: L137 calls a Card a Note, so one word covers both). The old line:
    //> ok('R1 it says what still stands on Cards and in notes, with Rename Everywhere', /Replaced 3 /.test(s1.done || '') && s1.left === '2 more on Cards and in Notes. Rename Everywhere', s1);
    ok('R1 it says what still stands in Notes, with Rename Everywhere', /Replaced 3 /.test(s1.done || '') && s1.left === '2 more in Notes. Rename Everywhere', s1);
    await ev("document.querySelector('[data-rename-else]')?.click(); null"); await sleep(700);
    const win = await ev("({ old: document.querySelector('[data-rename-else-old]')?.value ?? null, now: document.querySelector('[data-rename-else-new]')?.value ?? null, places: [...document.querySelectorAll('[data-rename-else-place]')].map((x) => x.textContent) })");
    ok('R2 both names are filled in; her Card and the note made here are listed, not the note made elsewhere', win.old === 'Ilse' && win.now === 'Isra' && win.places.length === 2 && win.places.some((x) => /VARRO/.test(x)) && win.places.some((x) => /ledger/.test(x)) && !win.places.some((x) => /boat/.test(x)), win);
    await ev("document.querySelector('[data-rename-else-go]')?.click(); null"); await sleep(900);
    const after = await held();
    ok('R3 one press renames them, in her capitals; the other note is left', /^ISRA VARRO\n/.test(after.card || '') && /^Isra must/.test(after.mine || '') && /^Ilse is a good name/.test(after.other || '') && /Isra counted\. Isra waited\./.test(after.one || ''), after);
    await ev("document.querySelector('[data-rename-else-undo]')?.click(); null"); await sleep(900);
    const back = await held(), s2 = await said();
    // SUCCESSOR (FIX, Jan 1: L137 calls a Card a Note, so one word covers both). The old line:
    //> ok('R4 Undo puts the Card and the note back, and the line stands again', /^ILSE VARRO\n/.test(back.card || '') && /^Ilse must/.test(back.mine || '') && /Isra counted/.test(back.one || '') && /2 more on Cards/.test(s2.left || ''), { back, s2 });
    ok('R4 Undo puts the Card and the note back, and the line stands again', /^ILSE VARRO\n/.test(back.card || '') && /^Ilse must/.test(back.mine || '') && /Isra counted/.test(back.one || '') && /2 more in Notes/.test(s2.left || ''), { back, s2 });
  }, { room: 'day' });
} catch (e) { console.log('HARNESS ERROR ' + ((e && e.stack) || e)); ok('the walk finished', false, String((e && e.message) || e)); }

const EXPECTED = 4;
const bad = checks.filter((c) => !c).length;
console.log(!bad && checks.length === EXPECTED ? `\nREPLACE-LEFT VERIFY: PASS (${checks.length} checks)` : `\nREPLACE-LEFT VERIFY: FAIL - ${bad}/${checks.length} failed (of ${EXPECTED})`);
process.exit(!bad && checks.length === EXPECTED ? 0 : 1);

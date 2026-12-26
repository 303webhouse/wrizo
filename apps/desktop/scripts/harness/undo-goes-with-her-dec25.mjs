// HER UNDO GOES WITH HER (Fable, Dec 25; store/textUndo.ts, components/script/history.ts). Revise, or a look at another Page and back, made her editor anew with nothing to undo: a paragraph cut by mistake was gone for good once she pressed Revise.
//   U1  she types over a paragraph in Draft and presses Revise: Ctrl + Z brings it back; Ctrl + Shift + Z takes it away again
//   U2  a Board and Back, and another Section and back: the same
//   U3  words changed while she was away: her old history is let go, and Ctrl + Z takes nothing of the new words
//   U4  into Free Write and out with nothing written: her history is there; with words written it begins anew, and Ctrl + Z does not take the sitting away
//   U5  a screenplay, another Page and back
//   U6  each Page has its own
// Run: node scripts/harness/undo-goes-with-her-dec25.mjs (from apps/desktop; Actions or the box).
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_FLOURISH: '1', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const J = (v) => JSON.stringify(v);
let count = 0, fails = 0;
const ok = (name, pass, got) => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || got === undefined ? '' : `  ${J(got).slice(0, 700)}`}`); };
const TEXT = 'Maren counted the hulls.\\n\\nJory held the lamp and said nothing.\\n\\nThe tide came in under the door.';
const CUT = 'Jory held the lamp and said nothing.';

try {
  await withHarness(async (app) => {
    const ev = (js) => app.evalJs(js);
    const soft = async (expr, timeout = 9000) => { try { await app.waitFor(expr, { label: expr.slice(0, 60), timeout }); return true; } catch { return false; } };
    const start = async (theme, W, H) => {
      await app.emulateDpr(1, W, H);
      await ev("location.hash = '#/'; true"); await sleep(200);
      await ev(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete', '1'); localStorage.setItem('wrizo-splash-hold', '50'); localStorage.setItem('wrizo-tutor-disclosure-seen', '1'); localStorage.setItem('wrizo-tutor-disclosure-seen-2', '1'); localStorage.setItem('wrizo-theme', '${theme}'); true`);
      await app.reload();
      await app.waitFor("typeof window.wrizoCreateJournalPage === 'function'", { label: 'the seams', timeout: 20000 });
      await ev(`(() => { const W = window, now = '2026-04-02T00:00:00.000Z', s = W.wrizoCreateProject('Low Water', 'creative'), page = (id, n, text) => { W.wrizoCreateJournalPage({ id, text, createdAt: now, source: 'page', origin: 'project', projectId: s.id, orderIndex: n, pageType: 'manuscript' }); localStorage.setItem('wrizo-mode-page-' + id, 'drafting'); };
        for (const id of ['ua', 'ub', 'uc', 'ud', 'ue']) page(id, ['ua', 'ub', 'uc', 'ud', 'ue'].indexOf(id), '${TEXT}');
        W.wrizoCreateJournalPage({ id: 'uboard', text: 'People', createdAt: now, source: 'page', origin: 'project', projectId: s.id, orderIndex: 9, pageType: 'board', boxes: [{ id: 'k1', kind: 'text', text: 'Maren Oake', x: 80, y: 80, w: 220, h: 120 }] });
        W.wrizoCreateJournalPage({ id: 'us', text: 'INT. HARBOR - NIGHT', createdAt: now, source: 'page', origin: 'loose', pageType: 'script' }); W.wrizoPatchEntry('us', { script: { v: 1, scenes: [{ id: 'us-0', heading: { id: 'us-0', t: 'scene', text: 'INT. HARBOR - NIGHT' }, body: [{ id: 'us-1', t: 'action', text: 'Maren counts the ropes.' }] }] } });
        W.wrizoFlushNow(); return true; })()`);
      await app.reload(); await app.waitFor("typeof window.wrizoCreateJournalPage === 'function'", { label: 'the seams again', timeout: 20000 });
    };
    const settle = async () => { await soft("!!document.querySelector('.forward-only-editor, .script-sheet, .board-canvas') && !document.querySelector('.wz-splash')", 20000); await sleep(1200); };
    const go = async (h) => { await ev(`location.hash = '#/page/${h}'; true`); await settle(); };
    const mode = async (m) => { await ev(`document.querySelector('[data-mode-key="${m}"]')?.click(); true`); await sleep(1100); };
    const words = () => ev("(document.querySelector('.script-sheet') ?? document.querySelector('.forward-only-editor'))?.innerText ?? ''");
    // she chooses the middle paragraph and types over it, by real keys
    const cut = async () => { const at = await ev("(() => { const row = [...document.querySelectorAll('.forward-only-editor .wz-row')].find((r) => r.textContent.startsWith('Jory')), q = row.getBoundingClientRect(); return [Math.round(q.left + 60), Math.round(q.top + q.height / 2)]; })()");
      await app.mouseMove(at[0] - 9, at[1]); await sleep(60); await app.mouseMove(...at); await app.mouseDown(...at); await app.mouseUp(...at); await sleep(300); await app.key('Home'); await app.key('End', { shift: true }); await sleep(150); await app.typeKeys('x'); await sleep(400); return !(await words()).includes(CUT); };
    const undo = async (n = 1) => { for (let i = 0; i < n; i += 1) { await app.keyCombo('z'); await sleep(250); } };
    for (const [theme, name, W, H] of [['machina', 'Machina', 1366, 768], ['nomad', 'Nomad', 2560, 1250]]) {
      try {
        await start(theme, W, H);
        await go('ua'); const c1 = await cut(); await mode('revise'); await undo(); const b1 = (await words()).includes(CUT); await app.keyCombo('z', { shift: true }); await sleep(300); const g1 = !(await words()).includes(CUT); await undo();
        ok(`[${name}] U1 a paragraph typed over in Draft, then Revise: Ctrl + Z brings it back, and Ctrl + Shift + Z takes it away again`, c1 && b1 && g1 && (await words()).includes(CUT), { c1, b1, g1 });
        await go('ub'); const c2 = await cut(); await go('uboard'); await ev('history.back(); true'); await settle(); await undo(); const b2 = (await words()).includes(CUT); const c3 = await cut(); await go('ua'); await go('ub'); await undo(); const b3 = (await words()).includes(CUT);
        ok(`[${name}] U2 a Board and Back, and another Section and back: Ctrl + Z brings it back`, c2 && b2 && c3 && b3, { c2, b2, c3, b3 });
        await go('uc'); const c4 = await cut(); await go('uboard'); await ev("window.wrizoPatchEntry('uc', { text: 'All of it was written over, on the phone.' }); window.wrizoFlushNow(); true"); await go('uc'); await undo(3); const t4 = (await words()).trim();
        ok(`[${name}] U3 words changed while she was away: her old history is let go, and Ctrl + Z takes nothing of the new ones`, c4 && t4 === 'All of it was written over, on the phone.', { c4, t4 });
        await go('ud'); const c5 = await cut(); await mode('freewrite'); await mode('draft'); await undo(); const b5 = (await words()).includes(CUT);
        await mode('freewrite'); await ev("document.querySelector('.forward-only-editor')?.focus(); true"); await app.typeKeys(' And then the lamp went out.'); await sleep(300); await mode('draft'); await undo(3); const t5 = await words();
        ok(`[${name}] U4 Free Write with nothing written keeps her history; with words written, Ctrl + Z does not take the sitting away`, c5 && b5 && t5.includes('And then the lamp went out.'), { c5, b5, t5: t5.slice(-60) });
        await go('us'); const p = await ev("(() => { const l = [...document.querySelectorAll('.script-el')].pop().getBoundingClientRect(); return [Math.round(l.left + 60), Math.round(l.top + 8)]; })()"); await app.mouseMove(...p); await app.mouseDown(...p); await app.mouseUp(...p); await sleep(400);
        await ev("(() => { const el = document.querySelector('.script-el-active'); const s = getSelection(), g = document.createRange(); g.selectNodeContents(el); g.collapse(false); s.removeAllRanges(); s.addRange(g); return true; })()"); await app.typeKeys(' Twelve'); await sleep(1300); const t6 = await words(); await go('ua'); await go('us'); const t7 = await words(); await undo(2); const t8 = await words();
        ok(`[${name}] U5 a screenplay, another Page and back: Ctrl + Z takes back what she typed there`, t6.includes('ropes. Twelve') && t7.includes('ropes. Twelve') && !t8.includes('Twelve') && t8.includes('counts the ropes.'), { t6: t6.slice(0, 60), t7: t7.slice(0, 60), t8: t8.slice(0, 60) });
        await go('ue'); const c9 = await cut(); await go('ua'); await undo(4); const a9 = (await words()).includes(CUT); await go('ue'); const e9 = !(await words()).includes(CUT); await undo(); 
        ok(`[${name}] U6 each Page has its own`, c9 && a9 && e9 && (await words()).includes(CUT), { c9, a9, e9 });
      } catch (e) { ok(`[${name}] ran to its end`, false, String(e).slice(0, 300)); }
    }
  });
} catch (e) {
  fails += 1;
  console.log(`HARNESS ERROR ${e && e.stack ? e.stack : e}`);
}
const EXPECTED = 12;
const pass = count === EXPECTED && fails === 0;
console.log(pass ? `\nUNDO-GOES-WITH-HER-DEC25 VERIFY: PASS (${count} checks)` : `\nUNDO-GOES-WITH-HER-DEC25 VERIFY: FAIL - ${fails}/${count} failed${count === EXPECTED ? '' : ` (expected ${EXPECTED} checks)`}`);
process.exit(pass ? 0 : 1);

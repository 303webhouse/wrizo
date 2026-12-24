// THE SEAM AND HER INK (Fable, Dec 23, 2:27 pm: "a Page with her ink on it draws no seam and no end ... ink that slides off the words it circles looks broken"). Machina and Flux, 1366 x 768.
//   K1  without ink, Revise has a seam at every break (and a word past a break stands lower than in Draft: the check can see a move)
//   K2  with her ink on it, Revise has no seam
//   K3  her ink stands against the same words in Revise as in Draft
//   K4  her last stroke taken back, the seams come back at her pause
//   K5  ink rubbed out only in part keeps them away
//   K6  ink wholly rubbed out counts as none: the seams come back at her pause
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const q = (s) => JSON.stringify(s);
let count = 0, fails = 0;
const ok = (name, pass, got) => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || got === undefined ? '' : `  ${JSON.stringify(got).slice(0, 900)}`}`); };
const PARA = 'The morning light came in low across the table, and she began to write what she had been carrying for weeks: the long walk to the mill, the way the water sounded under the boards, and the one sentence that had refused to come until now';
const TEXT = Array.from({ length: 16 }, (_, i) => `${PARA}. ${PARA.slice(0, PARA.indexOf(' ', 60 + (i % 5) * 23))}.`).join('\n');
const SETUP = { margins: 'normal', lineSpacing: 1.6, pageNumbers: { on: true, placement: 'bottom-center' }, headers: { on: true, text: 'Chapter One' }, footers: { on: true, text: 'Draft 2' } };
// one line of her pen (points are shares of the sheet's width)
const STROKE = { points: [{ x: 0.2, y: 0.4 }, { x: 0.5, y: 0.41 }] };
const AT = TEXT.length - 40;   // a letter past the last break

try {
  await withHarness(async (app) => {
    const ev = (js) => app.evalJs(js);
    await app.emulateDpr(1, 1366, 768);
    const up = async (theme, inked, mode) => {
      await app.goto('/');
      await ev(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); null`);
      await app.reload();
      await app.waitFor("typeof window.wrizoCreateJournalPage === 'function' && !!window.wrizoTheme", { label: 'the seams', timeout: 30000 }).catch(() => {});
      await ev(`(() => { const W = window; W.wrizoTheme.set(${q(theme)});
        const drawer = W.wrizoCreateDrawer('Fiction'); const mill = W.wrizoCreateProject('The Mill'); W.wrizoSetProjectDrawer(mill.id, drawer.id);
        W.wrizoCreateJournalPage({ id: 'pn-a', text: ${q(TEXT)}, createdAt: '2026-04-01T00:00:00.000Z', source: 'page', origin: 'project', projectId: mill.id });
        W.wrizoPatchEntry('pn-a', { pageSettings: ${q(SETUP)}${inked ? `, strokes: [${q(STROKE)}]` : ''} });
        localStorage.setItem('wrizo-mode-page-pn-a', ${q(mode)}); W.wrizoFlushNow(); return true; })()`);
      await ev(`history.replaceState(null, '', '/?reorg=1&plans=1&notes=1#/page/pn-a'); null`);
      await app.reload();
      await app.waitFor("!document.querySelector('.wz-splash') && !!document.querySelector('.forward-only-editor')", { label: 'the page', timeout: 25000 }).catch(() => {});
      await app.waitFor("document.querySelectorAll('.wz-pb-pair').length > 0", { label: 'the breaks', timeout: 20000 }).catch(() => {});
      await sleep(1800);
    };
    // where the letter at AT stands on the sheet her ink is drawn on
    const read = () => ev(`(() => { const ed = document.querySelector('.forward-only-editor'), sheet = document.querySelector('.wz-ink-sheet').getBoundingClientRect();
      const w = document.createTreeWalker(ed, NodeFilter.SHOW_TEXT); let acc = 0, at = null, n;
      while ((n = w.nextNode())) { if (n.parentElement.closest('.md-eof-guard')) continue; if (${AT} < acc + n.data.length) { const r = document.createRange(); r.setStart(n, ${AT} - acc); r.setEnd(n, ${AT} - acc + 1); const b = [...r.getClientRects()].find((x) => x.height >= 4); at = b ? [Math.round(b.left - sheet.left), Math.round(b.top - sheet.top)] : null; break; } acc += n.data.length; }
      return { seams: ed.querySelectorAll('.wz-seam').length, breaks: document.querySelectorAll('.wz-pb-pair').length, at, ink: !!document.querySelector('.wz-ink-sheet canvas') }; })()`);

    for (const theme of ['machina', 'flux']) {
      const T = `[${theme}]`;
      await up(theme, false, 'drafting'); const bareDraft = await read();
      await up(theme, false, 'revise'); const bare = await read();
      ok(`K1 ${T} without ink, Revise has a seam at every break and a word past them stands lower than in Draft`, bare.breaks >= 2 && bare.seams === bare.breaks && !!bare.at && !!bareDraft.at && bare.at[1] - bareDraft.at[1] > 40, { bare, bareDraft });
      await up(theme, true, 'drafting'); const draft = await read();
      await up(theme, true, 'revise'); const inked = await read();
      ok(`K2 ${T} with her ink on it, Revise has no seam`, inked.breaks >= 2 && inked.seams === 0 && inked.ink, inked);
      ok(`K3 ${T} her ink stands against the same words in Revise as in Draft`, !!draft.at && !!inked.at && Math.abs(inked.at[0] - draft.at[0]) <= 2 && Math.abs(inked.at[1] - draft.at[1]) <= 2, { draft: draft.at, revise: inked.at });
      await ev(`(() => { window.wrizoPatchEntry('pn-a', { strokes: [] }); window.wrizoFlushNow(); const ed = document.querySelector('.forward-only-editor'); ed.focus(); const w = document.createTreeWalker(ed, NodeFilter.SHOW_TEXT); const n = w.nextNode(); getSelection().setBaseAndExtent(n, 3, n, 3); return true; })()`);
      await app.typeKeys('a'); await sleep(1800);
      const back = await read();
      ok(`K4 ${T} her last stroke taken back, the seams come back at her pause`, back.seams >= 2 && back.seams === back.breaks, back);
      // a rub is a stroke of its own: the eraser's path over the first half of her line, then over all of it
      const rub = async (points) => { await ev(`(() => { window.wrizoPatchEntry('pn-a', { strokes: ${q([STROKE])}.concat([{ points: ${JSON.stringify(points)}, eraser: true }]) }); window.wrizoFlushNow(); return true; })()`); await app.typeKeys('a'); await sleep(1800); return read(); };
      const part = await rub([STROKE.points[0], { x: 0.3, y: 0.403 }]);
      ok(`K5 ${T} ink rubbed out only in part keeps the seams away`, part.breaks >= 2 && part.seams === 0, part);
      const whole = await rub(STROKE.points);
      ok(`K6 ${T} ink wholly rubbed out counts as none: the seams come back at her pause`, whole.seams >= 2 && whole.seams === whole.breaks, whole);
    }
  });
} catch (e) { console.log('HARNESS ERROR', (e && e.stack) || e); fails += 1; }
console.log(fails === 0 ? `\nPAGE-SEAM-INKED-LIVE-DEC23 VERIFY: PASS (${count} checks)` : `\nPAGE-SEAM-INKED-LIVE-DEC23 VERIFY: FAIL - ${fails}/${count} failed`);
process.exit(fails === 0 ? 0 : 1);

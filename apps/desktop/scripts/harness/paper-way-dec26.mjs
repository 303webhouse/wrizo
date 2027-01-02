// A TERM PAPER'S FIRST MINUTE, WALKED BY HAND (Fable, Dec 26): New Project, Research, Term Paper, MLA, her title. Three things were wrong on that one road.
//   PW1  while the styles' four buttons stand, nothing of the manuscript sheet shows behind them ("Name, address, email" stood over MLA, APA and Chicago); her caret waits at the top left
//   PW2  the manuscript sheet wears her page's own letters: face, size and line (it stood in the desk's face at nearly twice the size)
//   PW3  the title she types becomes the paper's name in the top row: "Term Paper", the name New Project gives it, is the app's word and gives way (store/docName.ts, reorg/presetLabelsHere.ts)
//   PW4  the empty line a style leaves under her title shows no "><" when the caret stands on it, in Revise; one Backspace takes the setting off
//   PW5  (control) a line set to the middle WITH words still shows its mark when the caret is beside it
// Run: node scripts/harness/paper-way-dec26.mjs (from apps/desktop, after the web build)
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');
const J = JSON.stringify, sleep = (ms) => new Promise((r) => setTimeout(r, ms)), EXPECTED = 5;
let count = 0, fails = 0;
const ok = (name, pass, got) => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${got === undefined ? '' : `  ${J(got)?.slice(0, 700)}`}`); };
try {
  await withHarness(async (app) => {
    const ev = (js) => app.evalJs(js);
    const until = async (e, label, timeout = 20000) => { try { await app.waitFor(e, { label, timeout }); return true; } catch { return false; } };
    const click = async (sel, wait = 600) => { const hit = await ev(`(() => { const b = document.querySelector(${J(sel)}); if (!b) return false; b.click(); return true; })()`); await sleep(wait); return hit; };
    await app.emulateDpr(1, 1920, 970);
    await app.goto('/');
    await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); null");
    await app.reload();
    await until("typeof window.wrizoCreateJournalPage === 'function' && !!localStorage.getItem('wz.owner')", 'the seams', 30000);
    await ev("window.wrizoCreateJournalPage({ id: 'pw-1', text: 'A page she is on', createdAt: '2026-04-01T00:00:00.000Z', source: 'page', origin: 'loose' }); window.wrizoTheme.set('machina'); window.wrizoFlushNow(); null");
    await ev("location.hash = '#/page/pw-1'; null"); await app.reload();
    await until("!!document.querySelector('[data-reorg-rail] [data-category=reorg-projects]') && !document.querySelector('.wz-splash')", 'the rail', 30000); await sleep(900);
    if (!(await ev("!!document.querySelector('.wz-reorg-projects')"))) await click('[data-reorg-rail] [data-category=reorg-projects]', 800);
    // SUCCESSOR (Fable, Jan 1: + New in Projects opens the gallery (reorg/newWindow/ProjectNew.tsx), and the Guide is behind its Not Sure?). The old line, verbatim:
    //> await click('[data-new=project]', 900); await click('[data-guide] [data-guide-option=research]'); await click('[data-guide] [data-guide-option=paper]'); await click('[data-guide] [data-guide-start]', 2500);
    await click('[data-new=project]', 900); await click('[data-project-guide]', 600); await click('[data-guide] [data-guide-option=research]'); await click('[data-guide] [data-guide-option=paper]'); await click('[data-guide] [data-guide-start]', 2500);
    await until("!!document.querySelector('[data-template-pick=mla]')", 'the styles');

    const FACE = "(e) => { const c = getComputedStyle(e); return [c.fontFamily, c.fontSize, c.lineHeight].join(' | '); }";
    const bare = await ev(`(() => { const s = document.querySelector('.wz-title-sheet'); if (!s) return null; const ink = (e) => getComputedStyle(e, '::placeholder').color;
      return { offered: s.hasAttribute('data-offered'), hints: [...s.querySelectorAll('.wz-ts-contact, .wz-ts-words')].map(ink), middle: getComputedStyle(s.querySelector('.wz-ts-mid')).visibility, at: document.activeElement?.className ?? null, face: (${FACE})(s) }; })()`);
    ok('PW1 while the buttons stand nothing of the manuscript sheet shows behind them', !!bare && bare.offered && bare.hints.length > 0 && bare.hints.every((c) => /, 0\)$|^transparent$/.test(c)) && bare.middle === 'hidden', bare);

    await click('[data-template-pick=mla]', 900);
    await ev("document.querySelector('.wz-template-sheet [data-field=\"title\"]')?.focus(); null");
    await app.typeKeys('Counting the Dead at Sea');
    const top = () => ev("[...document.querySelectorAll('.reorg-top-names .reorg-top-name')].map((e) => e.textContent.trim())");
    let names = await top();
    for (let i = 0; i < 16 && !names.includes('Counting the Dead at Sea'); i += 1) { await sleep(500); names = await top(); }
    ok('PW3 the title she types becomes the paper\'s name in the top row', names.includes('Counting the Dead at Sea'), names);

    const paper = await ev("/#\\/page\\/([^?/]+)/.exec(location.hash)?.[1] ?? null");
    await click('[data-mode-key="revise"]', 1500); await until("!!document.querySelector('.forward-only-editor')", 'the page in Revise');
    const END = "(() => { const e = document.querySelector('.forward-only-editor'); e.focus(); const s = getSelection(); s.selectAllChildren(e); s.collapseToEnd(); return true; })()";
    const MARKS = "[...document.querySelectorAll('.forward-only-editor .md-mark:not(.md-mark-hidden)')].map((e) => e.textContent)";
    await ev(END); await sleep(300); await app.key('ArrowLeft'); await sleep(150); await app.key('ArrowRight'); await sleep(400);
    const shown = await ev(MARKS), before = await ev(`(() => { window.wrizoFlushNow(); return JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]').find((e) => e.id === ${J(paper)})?.text ?? null; })()`);
    await app.key('Backspace'); await sleep(3000);
    const after = await ev(`(() => { window.wrizoFlushNow(); return JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]').find((e) => e.id === ${J(paper)})?.text ?? null; })()`);
    ok('PW4 the empty line under her title shows no "><", and one Backspace takes the setting off', shown.length === 0 && /\n>< $/.test(before ?? '') && (after ?? '').split('\n').length === before.split('\n').length && !/\n>< $/.test(after ?? ''), { shown, before: before?.slice(-60), after: after?.slice(-60) });

    await app.key('ArrowUp'); await sleep(200); await app.key('Home'); await sleep(500);
    ok('PW5 (control) a line set to the middle with words still shows its mark beside the caret', (await ev(MARKS)).some((m) => m.startsWith('><')), await ev(MARKS));

    // the same sheet as itself: a loose Title Page set to Manuscript, then the same page with words the sheet cannot draw, which the page's own editor takes at the same place and size
    await ev("(() => { const W = window; W.wrizoCreateJournalPage({ id: 'pw-2', text: '', source: 'page', origin: 'loose', createdAt: '2026-04-02T00:00:00.000Z' }); W.wrizoPatchEntry('pw-2', { pageSettings: { name: 'Title Page', template: 'title' } }); localStorage.setItem('wrizo-mode-page-pw-2', 'drafting'); localStorage.setItem('wrizo-mode-page-pw-1', 'drafting'); W.wrizoFlushNow(); location.hash = '#/page/pw-2'; })(); null");
    await until("!!document.querySelector('.wz-title-sheet, [data-template-pick]')", 'the Title Page'); await sleep(900);
    await click('[data-template-pick="manuscript"]', 1200);
    const sheet = await ev(`(() => { const s = document.querySelector('.wz-title-sheet'); if (!s) return null; const t = s.querySelector('[data-field="title"]'); return { sheet: (${FACE})(s), title: getComputedStyle(t).fontFamily + ' | ' + getComputedStyle(t).fontSize }; })()`);
    await ev("location.hash = '#/page/pw-1'; null"); await sleep(900);
    await ev("window.wrizoPatchEntry('pw-2', { text: '>< A Title\\n>< by\\n>< A Name\\nand a line that is no part of a title page' }); window.wrizoFlushNow(); location.hash = '#/page/pw-2'; null");
    await until("!!document.querySelector('.forward-only-editor') && /no part of a title page/.test(document.querySelector('.forward-only-editor').textContent)", 'the same page as words'); await sleep(1200);
    const hers = await ev(`(${FACE})(document.querySelector('.forward-only-editor'))`);
    ok('PW2 the manuscript sheet wears her page\'s own letters', !!sheet && sheet.sheet === hers && sheet.title === hers.split(' | ').slice(0, 2).join(' | '), { hers, ...sheet });
  });
} catch (e) { ok('the run ended', false, String(e?.stack || e).slice(0, 300)); }
console.log(`PAPER-WAY-DEC26 VERIFY: ${fails || count !== EXPECTED ? 'FAIL' : 'PASS'} - ${count - fails} of ${count}, ${EXPECTED} expected`);
process.exitCode = fails || count !== EXPECTED ? 1 : 0;

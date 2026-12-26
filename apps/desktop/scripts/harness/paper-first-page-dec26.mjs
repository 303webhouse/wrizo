// A PAPER'S FIRST PAGE IS ITS STYLE'S (Fable, Dec 26, 10:28 am; TUTOR-B's term-paper walk).
//   F1  an empty Title Page of a paper with no guide offers MLA, APA, Chicago and Custom, MLA first
//   F2  MLA pressed: the Style Guide is MLA, MLA's heading block stands to be filled, and the Section is called Heading Block
//   F3  a Section with a word of hers in it is never touched when the guide changes
//   F4  the guide picked from the menu on an empty one gives that guide's first page, with no button
//   F5  a story's Title Page still offers its own four
// Run (from apps/desktop; dist-web built; needs a box turn):  node scripts/harness/paper-first-page-dec26.mjs
import { withHarness } from '../runtime-verify.mjs';

const checks = [];
const ok = (name, pass, detail = '') => { checks.push({ name: name.slice(0, 30), pass: !!pass, detail: JSON.stringify(detail).slice(0, 300) }); console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || !detail ? '' : `  [${JSON.stringify(detail).slice(0, 500)}]`}`); };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const SEE = `(() => ({ buttons: [...document.querySelectorAll('[data-title-templates] [data-template-pick]')].map((b) => [b.dataset.templatePick, b.textContent.trim()]),
  layout: document.querySelector('.wz-template-sheet')?.getAttribute('data-layout') || null, fields: [...document.querySelectorAll('.wz-template-sheet [data-field]')].map((f) => f.getAttribute('data-field')) }))()`;

await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  process.on('uncaughtException', (e) => { console.log(`\nPAPER-FIRST-PAGE VERIFY: FAIL - stopped: ${String(e && e.message || e).slice(0, 600)}`); process.exit(1); });
  await app.emulateDpr(1, 1366, 768);
  await app.goto('/');
  await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50')");
  await app.reload();
  await app.waitFor("typeof window.wrizoCreateJournalPage === 'function' && !!window.wrizoTheme && !document.querySelector('.wz-splash')", { label: 'the seams', timeout: 30000 });
  await ev(`(() => { const W = window; for (const [id, type] of [['fp-a', 'paper'], ['fp-b', 'paper'], ['fp-s', 'story']]) { W.wrizoCreateJournalPage({ id, text: '', source: 'page', origin: 'loose', createdAt: '2026-04-01T00:00:00.000Z' }); W.wrizoPatchEntry(id, { pageSettings: { menuType: type, name: 'Title Page' } }); } W.wrizoFlushNow(); W.wrizoTheme.set('machina'); })()`);
  const open = async (id) => {
    await ev(`localStorage.setItem('wrizo-mode-page-${id}', 'draft'); history.replaceState(null, '', '/?reorg=1&arbor2=0#/page/${id}')`); await app.reload();
    await app.waitFor("!!document.querySelector('.forward-only-editor, .wz-template-sheet') && !document.querySelector('.wz-splash')", { label: id, timeout: 30000 }).catch(() => {});
    await app.waitFor('!!window.wrizoDocSettings', { label: 'the settings seam', timeout: 20000 });
    await sleep(1200);
    return ev(SEE);
  };
  const guide = (id) => ev(`window.wrizoDocSettings.styleGuideOf('${id}') ?? null`);
  const entry = (id) => ev(`(() => { const e = window.wrizoGetEntry ? window.wrizoGetEntry('${id}') : JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]').find((x) => x.id === '${id}'); return e ? { text: e.text, name: e.pageSettings?.name ?? null } : null; })()`);

  try {
    const a = await open('fp-a');
    ok('F1 an empty paper Title Page offers MLA, APA, Chicago and Custom, MLA first', JSON.stringify(a.buttons.map((b) => b[1])) === JSON.stringify(['MLA', 'APA', 'Chicago', 'Custom']), a);
    await ev("document.querySelector('[data-template-pick=\"mla\"]')?.click()"); await sleep(1500);
    const m = await ev(SEE), mg = await guide('fp-a'), me = await entry('fp-a');
    ok('F2 MLA pressed: the guide is MLA, its heading block stands to be filled, and the Section is Heading Block', mg === 'mla' && m.layout === 'mla' && m.fields.join() === 'name,instructor,course,date,title' && me?.name === 'Heading Block', { m, mg, me });
    await ev("document.querySelector('.wz-template-sheet [data-field=\"name\"]')?.focus()");
    for (const c of 'Ana Aldous') await app.typeKeys(c);
    for (let i = 0; i < 20 && !/Ana Aldous/.test((await entry('fp-a'))?.text ?? ''); i++) { await sleep(500); await ev('window.wrizoFlushNow(); null'); }   // her words are on the record first
    const before = await entry('fp-a');
    await ev("window.wrizoDocSettings.set('fp-a', { styleGuide: 'apa' })"); await sleep(1500); await ev('window.wrizoFlushNow(); null');
    const after = await entry('fp-a');
    ok('F3 a Section with a word of hers in it is never touched when the guide changes', !!before?.text && /Ana Aldous/.test(before.text) && after?.text === before.text && after?.name === before.name, { before, after });
    const b = await open('fp-b');
    await ev("window.wrizoDocSettings.set('fp-b', { styleGuide: 'chicago' })"); await sleep(1500);
    const c = await ev(SEE);
    ok('F4 the guide picked from the menu on an empty one gives that guide\'s first page, with no button', b.buttons.length === 4 && c.layout === 'chicago' && c.buttons.length === 0, { b, c });
    const s = await open('fp-s');
    ok('F5 a story\'s Title Page still offers its own four', JSON.stringify(s.buttons.map((x) => x[0])) === JSON.stringify(['manuscript', 'book', 'report', 'custom']), s);
  } catch (e) { ok('the run reached its end', false, String(e && e.message || e).slice(0, 500)); }
});

const failed = checks.filter((c) => !c.pass).length;
console.log(`\nPAPER-FIRST-PAGE VERIFY: ${failed ? 'FAIL' : 'PASS'} - ${failed ? `${failed}/${checks.length} failed ${JSON.stringify(checks.filter((c) => !c.pass)).slice(0, 900)}` : `(${checks.length} checks)`}`);
process.exit(failed ? 1 : 0);

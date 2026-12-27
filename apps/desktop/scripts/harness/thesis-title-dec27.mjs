// A THESIS OR DISSERTATION'S FRONT PAGES, LIVE (PRESETS-B; Fable, Dec 26, 10:16 pm, out of TUTOR-B's dissertation walk). Machina, 1366 x 768; the Pages are made at the real doors.
//   H1  the preset makes a Table of Contents after its Abstract, and that Section lists what follows it by itself
//   H2  its empty Title Page is offered "Dissertation" first; the sheet asks title, subtitle, university, degree, name, advisor, date
//   H3  what she fills in stands as centered lines in the usual order; after a reload it is a plain page of her words
//   H4  with a style guide chosen, a thesis's empty Title Page stands as the dissertation's own, by itself
//   H5  no other paper is offered it: Academic Research, Abstract and all, keeps its guide's page and its buttons
// Run:  node apps/desktop/scripts/harness/thesis-title-dec27.mjs   (on the runner; a box turn on this machine)
import { withHarness } from '../runtime-verify.mjs';

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const J = JSON.stringify;
const checks = [];
const ok = (name, pass, detail = '') => { checks.push({ name, pass: !!pass }); console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${detail ? `  [${(typeof detail === 'string' ? detail : J(detail)).slice(0, 900)}]` : ''}`); };
process.env.WS_REORG = '1';
process.env.WS_PLACE = '1';
const AT = '2026-04-01T00:00:00.000Z';
const WANT = 5;

await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  const soft = async (expr, timeout = 12000) => { try { await app.waitFor(expr, { label: expr.slice(0, 60), timeout }); return true; } catch { return false; } };
  const press = async (sel, wait = 700) => {
    const at = await ev(`(() => { const e = document.querySelector(${J(sel)}); if (!e) return { why: 'absent' }; e.scrollIntoView({ block: 'nearest' }); const r = e.getBoundingClientRect(); if (!r.width || !r.height) return { why: 'no size' }; const x = Math.round(r.left + r.width / 2), y = Math.round(r.top + r.height / 2); const hit = document.elementFromPoint(x, y); return e === hit || e.contains(hit) ? { x, y } : { why: 'covered' }; })()`);
    if (at.why) { console.log(`  no press on ${sel}: ${at.why}`); return false; }
    await app.mouseMove(at.x, at.y); await app.mouseDown(at.x, at.y); await app.mouseUp(at.x, at.y); await sleep(wait);
    return true;
  };
  const boot = async () => {
    await app.emulateDpr(1, 1366, 768);
    await app.goto('/');
    await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-first-run-done','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','4'); null");
    await app.reload();
    await app.waitFor("typeof window.wrizoCreateJournalPage === 'function'", { label: 'the seams', timeout: 20000 });
    await ev(`window.wrizoCreateJournalPage({ id: 'pg-a', text: 'Her own words.', createdAt: ${J(AT)}, source: 'page', origin: 'loose' }); window.wrizoFlushNow && window.wrizoFlushNow(); null`);
    await ev(`history.replaceState(null, '', '/?reorg=1&arbor2=0&flux3=0&plans=1#/page/pg-a'); null`);
    await app.reload();
    await soft("!!document.querySelector('[data-reorg-rail]')", 20000);
    await ev("window.wrizoTheme && window.wrizoTheme.set('machina'); null");
    await soft("!document.querySelector('.wz-splash')", 15000);
    await sleep(900);
  };
  const fromDoor = async (preset) => {
    if (!(await ev("!!document.querySelector('[data-new-window]')"))) { if (!(await ev("!!document.querySelector('[data-onelist]')"))) await press('[data-reorg-rail] [data-category="reorg-docs"]', 900); await press('[data-onelist] [data-new="window"]', 900); }
    if (!(await ev(`!!document.querySelector('[data-new-preset=${J(preset)}]')`))) await press('[data-new-window] [data-new-more="paper"]', 900);
    const before = await ev('location.hash');
    await press(`[data-new-preset=${J(preset)}]`, 2500);
    await soft(`location.hash !== ${J(before)}`, 8000);
    await sleep(900);
  };
  // the Doc of the Page now open: its id and its Sections, by name, in order
  const doc = () => ev(`(() => { window.wrizoFlushNow && window.wrizoFlushNow(); const id = (/#\\/page\\/([^/?#]+)/.exec(location.hash) || [])[1]; const e = JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]').find((x) => x.id === id);
    if (!e || !e.projectId) return { id: null, parts: [] }; return { id: e.projectId, parts: window.wrizoParts.partsOfDoc(e.projectId).map((p) => ({ id: p.id, name: p.named ? p.name : '' })) }; })()`);
  const idOf = (d, name) => (d.parts.find((p) => p.name === name) || {}).id;
  const open = async (id, ready = '.wz-title-sheet, .forward-only-editor, [data-built-contents]') => {
    await ev(`localStorage.setItem('wrizo-mode-page-${id}', 'drafting'); history.replaceState(null, '', '/?reorg=1&arbor2=0&flux3=0&plans=1#/page/${id}'); null`);
    await app.reload();
    await soft(`!!document.querySelector(${J(ready)})`, 20000);
    await soft("!document.querySelector('.wz-splash')", 15000);
    await sleep(900);
  };
  const STATE = `(() => ({ buttons: [...document.querySelectorAll('[data-title-templates] [data-template-pick]')].map((b) => b.getAttribute('data-template-pick')),
    words: [...document.querySelectorAll('[data-title-templates] [data-template-pick]')].map((b) => b.textContent.trim()),
    layout: document.querySelector('.wz-template-sheet')?.getAttribute('data-layout') || null,
    fields: [...document.querySelectorAll('.wz-template-sheet [data-field]')].map((i) => i.getAttribute('data-field')),
    sheet: !!document.querySelector('.wz-title-sheet'), editor: !!document.querySelector('.forward-only-editor') }))()`;
  const textOf = (id) => ev(`(() => { window.wrizoFlushNow && window.wrizoFlushNow(); return (JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]').find((x) => x.id === ${J(id)}) || {}).text ?? null; })()`);

  await boot();
  await fromDoor('thesis-or-dissertation');
  const d1 = await doc();
  const names = d1.parts.map((p) => p.name);
  const tocId = idOf(d1, 'Table of Contents'), titleId = idOf(d1, 'Title Page');
  let listed = [];
  // a Section with nothing in it is on no page, so the list names only those with words
  await ev(`for (const id of ${J([idOf(d1, 'Abstract'), idOf(d1, 'Chapter 1'), idOf(d1, 'Chapter 5')])}) if (id) window.wrizoPatchEntry(id, { text: 'Words of hers.' }); window.wrizoFlushNow(); null`);
  if (tocId) { await open(tocId, '[data-built-contents]'); listed = await ev("[...document.querySelectorAll('[data-built-contents] [role=\"listitem\"]')].map((e) => e.textContent.trim())"); }
  ok('H1 the preset makes a Table of Contents after its Abstract, and that Section lists what follows it by itself',
    J(names.slice(0, 4)) === J(['Title Page', 'Abstract', 'Table of Contents', 'Chapter 1']) && names.length === 9 && !listed.includes('Abstract') && listed.includes('Chapter 1') && listed.includes('Chapter 5'), { names, listed });

  let s2 = {}, s3 = {}, t3 = null, s3b = {};
  if (titleId) {
    await open(titleId);
    s2 = await ev(STATE);
    // SUPERSEDED (PRESETS-B, Dec 27: a paper is born with its guide, and a guide picked brings its first page; Fable, Dec 27, 5:30). As it stood:
    //> if (await press('[data-template-pick="dissertation"]')) {
    if (await ev("!!document.querySelector('.wz-template-sheet[data-layout=\"dissertation\"]')")) {
      s3 = await ev(STATE);
      for (const [k, v] of [['title', 'The Late Ferry'], ['subtitle', 'A Crossing'], ['university', 'Quay University'], ['degree', 'Doctor of Philosophy'], ['name', 'Ada Marsh'], ['advisor', 'Dr. Vale'], ['date', '2027']]) {
        const sel = `.wz-template-sheet [data-field="${k}"]`;
        if (await ev(`!!document.querySelector(${J(sel)})`)) await app.setText(v, sel);
        await sleep(150);
      }
      await sleep(2800);   // the page's own autosave waits 2 s
      t3 = await textOf(titleId);
      await open(titleId, '.forward-only-editor');
      s3b = await ev(STATE);
    }
  }
  ok('H2 its empty Title Page is offered "Dissertation" first; the sheet asks title, subtitle, university, degree, name, advisor, date',
    // SUPERSEDED (PRESETS-B, Dec 27: a paper is born with its guide, and a guide picked brings its first page; Fable, Dec 27, 5:30). As it stood:
    //> J(s2.buttons) === J(['dissertation', 'mla', 'apa-student', 'chicago', 'custom']) && s2.words?.[0] === 'Dissertation' && s3.layout === 'dissertation'
    J(s2.buttons) === J([]) && s2.layout === 'dissertation' && s3.layout === 'dissertation'
    && J(s3.fields) === J(['title', 'subtitle', 'university', 'degree', 'name', 'advisor', 'date']), { s2, s3 });
  const E = '\n\n\n';
  ok('H3 what she fills in stands as centered lines in the usual order; after a reload it is a plain page of her words',
    t3 === E + '>< The Late Ferry\n>< A Crossing\n' + E + '>< A dissertation submitted to Quay University\n>< Doctor of Philosophy\n' + E + '>< Ada Marsh\n>< Dr. Vale\n' + E + '>< 2027'
    && s3b.editor === true && s3b.sheet === false && (s3b.buttons || []).length === 0, { t3, s3b });

  await boot();
  await fromDoor('thesis-or-dissertation');
  const d4 = await doc(), t4 = idOf(d4, 'Title Page');
  let s4 = {};
  if (t4) { await ev(`window.wrizoDocSettings.set(${J(t4)}, { styleGuide: 'chicago' }); window.wrizoFlushNow(); null`); await open(t4, '.wz-template-sheet'); s4 = await ev(STATE); }
  ok('H4 with a style guide chosen, a thesis\'s empty Title Page stands as the dissertation\'s own, by itself', s4.layout === 'dissertation' && (s4.buttons || []).length === 0, { s4 });

  await boot();
  await fromDoor('academic-research');
  const d5 = await doc(), t5 = idOf(d5, 'Title Page');
  let s5 = {}, s5b = {};
  if (t5) {
    await open(t5);
    s5 = await ev(STATE);
    await ev(`window.wrizoDocSettings.set(${J(t5)}, { styleGuide: 'chicago' }); window.wrizoFlushNow(); null`);
    await open(t5, '.wz-template-sheet');
    s5b = await ev(STATE);
  }
  // SUPERSEDED (PRESETS-B, Dec 27: a paper is born with its guide, and a guide picked brings its first page; Fable, Dec 27, 5:30). As it stood:
  //> ok('H5 no other paper is offered it: Academic Research, Abstract and all, keeps its guide\'s page and its buttons', J(s5.buttons) === J(['mla', 'apa-student', 'chicago', 'custom']) && s5b.layout === 'chicago', { s5, s5b });
  ok('H5 no other paper is offered it: Academic Research, Abstract and all, keeps its guide\'s page and its buttons', J(s5.buttons) === J([]) && s5.layout === 'apa-student' && s5b.layout === 'chicago', { s5, s5b });
});

const failed = checks.filter((c) => !c.pass).length;
const short = checks.length !== WANT;
console.log(`THESIS-TITLE-DEC27 VERIFY: ${failed || short ? `FAIL - ${failed} failed, ${checks.length}/${WANT} ran` : `PASS (${checks.length} checks)`}`);
process.exit(failed || short ? 1 : 0);

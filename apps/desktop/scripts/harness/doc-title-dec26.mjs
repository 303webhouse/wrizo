// DOC-TITLE-DEC26 (Fable, Dec 26, from TUTOR-B's walk with a term paper). A document she has not named is called by the title she typed on its first page: a paper was called by the first line of its heading block (her own
// name), and a Project's paper went to her teacher headed "Academic Research", the preset's word. Nothing is written for it (store/docName.ts).
//   DT1  a paper with a heading block is called by its title, not by her name: in the top row, in the Pages list and to the Export window
//   DT2  a Project's "Academic Research" with a title typed on its Title Page is called by that title in the same three places
//   DT3  with no title typed it stays "Academic Research" in the lists, and its file is headed by nothing
//   DT4  (control) a name she gave stays hers over any typed title; a story with no first page goes by its first words
//   DT5  a title typed on the page itself is in the top row once it is saved, with nothing pressed
// Run: node scripts/harness/doc-title-dec26.mjs   (from apps/desktop, built)
const { withHarness } = await import('../runtime-verify.mjs');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms)), J = JSON.stringify;
let count = 0, fails = 0;
const ok = (name, pass, got) => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${got === undefined ? '' : `  ${J(got)?.slice(0, 700)}`}`); };
const MLA = ['Mira Aldous', 'Professor Quill', 'English 204', '26 December 2026', '>< The Harbour Wall', '>< '].join('\n');
const APA = ['', '', '', '>< **Who Pays for the Wall**', '>< ', '>< Mira Aldous', '>< Eastbank College'].join('\n');
const BODY = 'A flood wall is a promise that outlives the people who made it.';
const DOCS = [
  ['mla', 'Untitled', [['Heading Block', MLA], ['Introduction', BODY]]],
  ['apa', 'Academic Research', [['Title Page', APA], ['Introduction', BODY]]],
  ['bare', 'Academic Research', [['Title Page', ''], ['Introduction', BODY]]],
  ['hers', 'Walls and Rivers', [['Title Page', APA], ['Introduction', BODY]]],
  ['tale', 'Untitled', [['Part 1', 'The water had been in the kitchen before it was in the street.'], ['Part 2', '']]],
];

try {
  await withHarness(async (app) => {
    const ev = (js) => app.evalJs(js);
    const until = async (e, label) => { try { await app.waitFor(e, { label, timeout: 20000 }); return true; } catch { return false; } };
    await app.emulateDpr(1, 1920, 970);
    await app.goto('/');
    await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-first-run-done','1'); localStorage.setItem('wrizo-splash-hold','50'); null");
    await app.reload();
    await until("typeof window.wrizoCreateJournalPage === 'function'", 'the seams');
    await ev(`(() => { const W = window, d = W.wrizoCreateDrawer('Coursework'); ${J(DOCS)}.forEach(([key, title, parts], n) => { const p = W.wrizoCreateProject(title); W.wrizoSetProjectDrawer(p.id, d.id);
      parts.forEach(([name, text], i) => { const id = key + '-' + i; W.wrizoCreateJournalPage({ id, text, pageType: 'manuscript', createdAt: '2026-04-0' + (n + 1) + 'T00:00:0' + i + '.000Z', source: 'page', origin: 'project', projectId: p.id, orderIndex: i });
        W.wrizoPatchEntry(id, { pageSettings: { name, ...(name === 'Title Page' ? { template: 'title' } : {}) } }); localStorage.setItem('wrizo-mode-page-' + id, 'drafting'); }); });
      W.wrizoFlushNow(); return true; })()`);
    const open = async (id) => { await ev(`history.replaceState(null, '', '/?reorg=1&plans=1#/page/${id}'); window.wrizoTheme.set('machina'); null`); await app.reload(); await until("!document.querySelector('.wz-splash') && !!document.querySelector('.reorg-top-names')", 'the page'); await sleep(1500); };
    const top = () => ev("document.querySelector('.reorg-top-names [data-top-name=\"doc\"], .reorg-top-names .reorg-top-name[data-name=\"doc\"]')?.textContent.trim() ?? [...document.querySelectorAll('.reorg-top-names .reorg-top-name')].map((e) => e.textContent.trim())[1] ?? null");
    const file = (id) => ev(`(() => { const d = window.wrizoPublish.read(${J(id)}); return { title: d.title, name: d.name }; })()`);
    const list = async () => { if (!(await ev("!!document.querySelector('[data-reorg-page], [data-one-row], .wz-one-row')"))) { await ev("document.querySelector('[data-reorg-rail] [data-category=\"reorg-docs\"]')?.click(); null"); await sleep(1200); } return ev("document.querySelector('.desk-frame-cascade, .wz-cascade-panel')?.innerText ?? document.querySelector('[data-reorg-panel]')?.innerText ?? ''"); };

    const seen = {};
    for (const [key] of DOCS) { await open(`${key}-1`); seen[key] = { top: await top(), file: await file(`${key}-1`) }; }
    const rows = await list();
    const inList = (words) => rows.includes(words);
    ok('DT1 a paper with a heading block is called by its title, not by her name', seen.mla.top === 'The Harbour Wall' && seen.mla.file.name === 'The Harbour Wall' && inList('The Harbour Wall') && !/^Mira Aldous$/m.test(rows), { ...seen.mla, rows: rows.slice(0, 400) });
    ok('DT2 a Project\'s "Academic Research" with a title typed on its Title Page is called by that title', seen.apa.top === 'Who Pays for the Wall' && seen.apa.file.name === 'Who Pays for the Wall' && seen.apa.file.title === 'Who Pays for the Wall' && inList('Who Pays for the Wall'), seen.apa);
    ok('DT3 with no title typed it stays "Academic Research" in the lists, and its file is headed by nothing', seen.bare.top === 'Academic Research' && inList('Academic Research') && seen.bare.file.title === null, seen.bare);
    ok('DT4 (control) a name she gave stays hers; a story goes by its first words', seen.hers.top === 'Walls and Rivers' && seen.hers.file.title === 'Walls and Rivers' && /^The water had been in the kitchen/.test(seen.tale.top ?? '') && seen.tale.file.title === null, { hers: seen.hers, tale: seen.tale });

    await open('bare-0');
    await ev("document.querySelector('[data-template-pick=\"manuscript\"]')?.click(); null"); await sleep(600);
    await ev("document.querySelector('.wz-title-sheet [data-field=\"title\"]')?.focus(); null");
    await app.typeKeys('What the Tide Left');
    let now = await top();
    for (let i = 0; i < 16 && now !== 'What the Tide Left'; i += 1) { await sleep(500); now = await top(); }
    ok('DT5 a title typed on the page itself is in the top row once it is saved, with nothing pressed', now === 'What the Tide Left', { now, text: await ev("window.wrizoPublish.read('bare-0').parts[0]?.text ?? null") });
  });
} catch (e) { console.log('HARNESS ERROR', (e && e.stack) || e); fails += 1; }
console.log(fails === 0 ? `\nDOC-TITLE-DEC26 VERIFY: PASS (${count} checks)` : `\nDOC-TITLE-DEC26 VERIFY: FAIL - ${fails}/${count} failed`);

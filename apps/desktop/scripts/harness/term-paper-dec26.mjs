// A TERM PAPER AND A RESEARCH STUDY, LIVE (PRESETS-B; Fable, Dec 26, 10:28 and 11:25 am: under New Project, Research, "For What?", "Term Paper" makes a term paper - a Class Essay's Sections behind a Title Page,
// where a paper's style makes its own first page - and "Research Study" stands beside it, the one with Methods and Results).
//   R1  Research asks "For What?": "Term Paper" and "Research Study" are both there, and "Paper" alone is not
//   R2  Term Paper: a Project of that name, opened on its Title Page, then the Class Essay's Sections; Narrow My Question beside it
//   R3  Research Study: a Project of that name, with Methods and Results
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const checks = [];
const ok = (name, pass, detail) => checks.push({ name, pass: !!pass, detail: detail === undefined ? '' : JSON.stringify(detail) });

await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  const click = async (sel, wait = 500) => { const hit = await ev(`(() => { const b = document.querySelector(${JSON.stringify(sel)}); if (!b) return false; b.click(); return true; })()`); await sleep(wait); return hit; };
  const open = async () => {
    await ev("location.hash = '#/page/tp-1'; null"); await sleep(1200);
    if (!(await ev("!!document.querySelector('.wz-reorg-projects')"))) await click('[data-reorg-rail] [data-category=reorg-projects]', 800);
    // SUCCESSOR (Fable, Jan 1: + New in Projects opens the gallery (reorg/newWindow/ProjectNew.tsx), and the Guide is behind its Not Sure?). The old line, verbatim:
    //> await click('[data-new=project]', 900);
    await click('[data-new=project]', 900); await click('[data-project-guide]', 600);
  };
  const answer = (id) => click(`[data-guide] [data-guide-option=${id}]`, 600);
  const tiles = () => ev("[...document.querySelectorAll('[data-guide][data-guide-kind-of=projects] [data-guide-option]')].map((b) => b.textContent.trim().replace(/^[0-9]+/, '').trim())");
  /** The newest Project of that name: its Sections in order, its Boards, and the Section she is on. */
  const made = (name) => ev(`(() => { window.wrizoFlushNow(); const d = JSON.parse(localStorage.getItem('writer-studio-drawers') || '[]').filter((x) => !x.deletedAt && x.name === ${JSON.stringify(name)}).pop(); if (!d) return null;
    const sets = JSON.parse(localStorage.getItem('writer-studio-projects') || '[]').filter((p) => !p.deletedAt && p.drawerId === d.id); const all = JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]').filter((e) => !e.deletedAt);
    const of = (set) => all.filter((e) => e.projectId === set.id); const pages = sets.flatMap((s) => of(s).filter((e) => e.pageType !== 'board').sort((a, b) => (a.orderIndex ?? 0) - (b.orderIndex ?? 0)).map((e) => e.pageSettings?.name ?? null));
    const boards = sets.flatMap((s) => of(s).filter((e) => e.pageType === 'board').map((b) => (b.text || '').split('\\n')[0]));
    const at = all.find((e) => e.id === /#\\/page\\/([^?/]+)/.exec(location.hash)?.[1]);
    return { sets: sets.map((s) => s.title), pages, boards, at: at?.pageSettings?.name ?? null }; })()`);

  await app.emulateDpr(1, 1920, 1080);
  await app.goto('/');
  await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); null");
  await app.reload();
  await app.waitFor("typeof window.wrizoCreateJournalPage === 'function' && !!localStorage.getItem('wz.owner')", { label: 'the seams', timeout: 30000 });
  await ev("window.wrizoCreateJournalPage({ id: 'tp-1', text: 'A page she is on', createdAt: '2026-04-01T00:00:00.000Z', source: 'page', origin: 'loose' }); window.wrizoTheme.set('machina'); window.wrizoFlushNow(); null");
  await ev("location.hash = '#/page/tp-1'; null"); await app.reload();
  await app.waitFor("!!document.querySelector('[data-reorg-rail] [data-category=reorg-projects]') && !document.querySelector('.wz-splash')", { label: 'the rail', timeout: 30000 });
  await sleep(900);

  await open(); await answer('research');
  const asked = await tiles();
  ok('R1 Research asks "For What?": "Term Paper" and "Research Study" are both there, and "Paper" alone is not', asked.some((x) => x.startsWith('Term Paper')) && asked.some((x) => x.startsWith('Research Study')) && !asked.includes('Paper'), asked);
  await answer('paper'); await click('[data-guide] [data-guide-start]', 2500);
  const term = await made('Term Paper');
  ok('R2 Term Paper: a Project of that name, opened on its Title Page, then the Class Essay\'s Sections; Narrow My Question beside it', !!term && JSON.stringify(term.pages) === JSON.stringify(['Title Page', 'Introduction', 'Body 1', 'Body 2', 'Body 3', 'Conclusion', 'Sources']) && term.at === 'Title Page' && term.boards.includes('Narrow My Question'), term);
  await open(); await answer('research'); await answer('study'); await click('[data-guide] [data-guide-start]', 2500);
  const study = await made('Research Study');
  ok('R3 Research Study: a Project of that name, with Methods and Results', !!study && study.pages.includes('Methods') && study.pages.includes('Results') && study.boards.includes('Literature Map'), study);
});

for (const c of checks) console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}${c.pass ? '' : `  [${String(c.detail).slice(0, 900)}]`}`);
const passed = checks.filter((c) => c.pass).length;
const all = checks.length === 3 && passed === checks.length;
console.log(all ? `TERM-PAPER-DEC26 LIVE VERIFY: PASS (${checks.length} checks)` : `TERM-PAPER-DEC26 LIVE VERIFY: FAIL - ${checks.length - passed}/${checks.length} failed`);
process.exit(all ? 0 : 1);

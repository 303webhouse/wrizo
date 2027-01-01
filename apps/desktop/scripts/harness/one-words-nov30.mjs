// ONE SET OF WORDS, AND WORKSHOP (POLISH; Nick, Nov 30 2:05 and 2:15 pm; claude/nov30-review-plan.md sections 1.1 and 2; Fable's order of Nov 30 2:15 pm).
// Read live in each theme (Arbor, Flux, Machina) on the redesign as it ships (?reorg=1), at 1366 x 768, on the second Section of a two-Section Page.
//
//   RAIL   the rail's places read, top to bottom, Projects · Pages · Boards · Journal · Shelf · Trash, and its foot Themes · Settings
//   MODES  the writing modes read Free Write · Draft · Revise · Workshop · Publish, then the Boards switch last
//   CRUMB  the breadcrumb reads Project / Page / Section n of N
//   FRONT  the Front menu's tabs read Text · Ink · Sections (Draft has its Ink tab). Read from the menu's anchor: Arbor draws its folder tabs there, outside the drawer's box
//   BACK   the Back menu's tabs read The Plan · Sources · Feedback
//   WS1    pressing Workshop: the right side stands with "Readers open here soon", Workshop is the one selected tab, the page keeps its size and top
//   WS2    its X closes the side alone: she stays in Workshop (still selected), the page is exactly where it was, and the Back menu's grip is hers again
//   WS3    Workshop pressed again opens the side; Draft pressed leaves Workshop, side and selection both
//   WS4    none of it writes a word: every stored page's text is what it was
//   RULED  (Fable, Nov 30 3:00 pm) the first Project's born-with name reads "My Project" in all three; Flux's splash and board lines that named a mode or a surface use the one set
//   FIT    at 1536 x 706 every rail box, the foot's included, stands whole inside the window and no two overlap
//   HEAD   (Nick, Nov 30 7:51 pm) the Themes panel's heading reads Themes in plain type, with no lettering drawn over it, in all three
//   NAMES  at 1366 and at 1536 x 706 the Project's and the Page's names are not cut short by the modes
//
// Run (repo root; the Actions harness, or a box turn):  node apps/desktop/scripts/harness/one-words-nov30.mjs
// READS BOTH ROOMS (Fable, Dec 4: the harness pins Arbor's and Machina's room to night; this file runs whole by night, then whole by day, each read back).
import { bothRooms } from './helpers/both-rooms.mjs';
await bothRooms(import.meta.url);
import { withHarness } from '../runtime-verify.mjs';

const checks = [];
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail: typeof detail === 'string' ? detail : JSON.stringify(detail) });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const THEMES = [['plateau', 'Arbor'], ['flux', 'Flux'], ['machina', 'Machina']];

// PARKED (Nick, Dec 4: the rail reads Projects, Pages, Boards, a break, Journal, Shelf, Trash in every theme; Fable, 7:42 pm). The line, verbatim:
//  const RAIL = ['Pages', 'Projects', 'Boards', 'Journal', 'Shelf', 'Trash'];
// PARKED 2026-12-17 (TRUST, Notes slice 1: Notes replaced the Journal). The check as it stood, verbatim; live successor below:
//> const RAIL = ['Projects', 'Pages', 'Boards', 'Journal', 'Shelf', 'Trash'];
const RAIL = ['Projects', 'Pages', 'Boards', 'Notes', 'Shelf', 'Trash'];   // Notes where the Journal stood
const FOOT = ['Themes', 'Settings'];
const MODES = ['Free Write', 'Draft', 'Revise', 'Workshop', 'Publish'];

const words = (sel) => `[...document.querySelectorAll(${JSON.stringify(sel)})].map((e) => (e.textContent || '').replace(/\\s+/g, ' ').trim())`;
const TEXTS = "(JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]')).map((e) => [e.id, e.text]).sort()";
// the live page, never the page breaks' measuring copy in <body>
const PAGE = "(() => { const p = document.querySelector('.desk-frame-stage .mode-page'); if (!p) return null; const r = p.getBoundingClientRect(); return { left: Math.round(r.left), top: Math.round(r.top), width: Math.round(r.width), height: Math.round(r.height) }; })()";
const MODE_STATE = `(() => ({
  selected: [...document.querySelectorAll('.reorg-top .desk-mode-tab[aria-selected="true"]')].map((b) => b.getAttribute('data-mode-key')),
  side: !!document.querySelector('[data-workshop-side]'),
  soon: (document.querySelector('[data-workshop-soon]')?.textContent || '').trim(),
  split: document.querySelector('.desk-frame-stage')?.getAttribute('data-split') || null,
  backGrip: (() => { const g = document.querySelector('.desk-frame-host .wz-tutor-grip'); return g ? getComputedStyle(g).visibility : null; })(),
}))()`;
// the Project's and the Doc's names whose words do not fit their own boxes
const CUT = "[...document.querySelectorAll('.reorg-top [data-top-name=project], .reorg-top [data-top-name=doc]')].flatMap((n) => [n, ...n.querySelectorAll('*')]).filter((e) => e.scrollWidth > e.clientWidth + 1 && getComputedStyle(e).textOverflow === 'ellipsis').map((e) => (e.textContent || '').trim())";
const press = (app, sel) => app.evalJs(`(() => { const b = document.querySelector(${JSON.stringify(sel)}); if (!b) return false; b.click(); return true; })()`);

await withHarness(async (app) => {
  await app.emulateDpr(1, 1366, 768);
  await app.goto('/');
  await app.evalJs("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); null");
  await app.reload();
  await app.waitFor("!!document.querySelector('.wz-arrival')", { label: 'Desk' });
  await app.evalJs(`(() => {
    const W = window;
    const grants = W.wrizoCreateDrawer('Grants');
    const budget = W.wrizoCreateProject('Budget'); W.wrizoSetProjectDrawer(budget.id, grants.id);
    const page = (id, text, n) => W.wrizoCreateJournalPage({ id, text, createdAt: '2026-04-0' + (n + 1) + 'T00:00:00.000Z', source: 'page', origin: 'project', projectId: budget.id, orderIndex: n });
    page('ow-1', 'Budget one\\nThe first words.', 0);
    page('ow-2', 'Budget two\\nThe second words.', 1);
    W.wrizoFlushNow();
    return true;
  })()`);

  // PARKED 2026-12-02 (POLISH, D12, the Workshop gate: the tab stands only on a device that opened ?workshop=1, Nick's yes Dec 1; store/workshopGate.ts). The line as it stood, verbatim; live successor below:
  // await app.evalJs("history.replaceState(null, '', '/?reorg=1#/'); null");
  await app.evalJs("history.replaceState(null, '', '/?reorg=1&workshop=1#/'); null");
  await app.reload();
  await app.waitFor("!!window.wrizoDeskLexicon", { label: 'the lexicon seam' });
  const ruled = await app.evalJs("({ root: ['plateau', 'flux', 'machina'].map((th) => window.wrizoDeskLexicon.t('placeRootName', th)), splash: window.wrizoDeskLexicon.t('splashLoading4', 'flux') })");
  ok('RULED: "My Project" in all three themes, and Flux\'s last loading line names no old mode', same(ruled.root, ['My Project', 'My Project', 'My Project']) && ruled.splash === 'Loading the Pages…', ruled);

  for (const [theme, name] of THEMES) {
    await app.evalJs(`window.wrizoTheme.set('${theme}'); localStorage.setItem('wrizo-mode-page-ow-2', 'drafting'); history.replaceState(null, '', '/?reorg=1#/page/ow-2'); null`);
    await app.reload();
    await app.waitFor("!!document.querySelector('.reorg-top') && !!document.querySelector('.wz-reorg-rail')", { label: `${name}: the page`, timeout: 20000 }).catch(() => {});
    await sleep(1200);
    const before = await app.evalJs(TEXTS);

    const rail = await app.evalJs(words('.wz-reorg-rail .wz-reorg-doors .wz-strip-label'));
    const foot = await app.evalJs(words('.wz-reorg-rail .wz-strip-foot .wz-strip-label'));
    // PARKED (Nick approved the diamond rail, Nov 30; Fable, Dec 3, 9:25 pm; Nick's yes to the parking, Dec 3). The line, verbatim:
    //  ok(`RAIL [${name}]: the places read ${RAIL.join(' · ')}, the foot ${FOOT.join(' · ')}`, same(rail, RAIL) && same(foot, FOOT), { rail, foot });
    // Arbor's diamonds put Trash first at the foot, above Themes and Settings
    // PARKED Dec 15 (Nick, 1:40 pm: "Put trash as a lone icon a space above the other three", in every theme). Was, verbatim:
    //> const [places, ends] = theme === 'plateau' ? [RAIL.slice(0, -1), [RAIL[RAIL.length - 1], ...FOOT]] : [RAIL, FOOT];
    const [places, ends] = [RAIL.slice(0, -1), [RAIL[RAIL.length - 1], ...FOOT]];
    ok(`RAIL [successor] [${name}]: the places read ${places.join(' · ')}, the foot ${ends.join(' · ')}`, same(rail, places) && same(foot, ends), { rail, foot });

    const modes = await app.evalJs(words('.reorg-top .desk-mode-tab[data-mode-key]'));
    const door = await app.evalJs(words('.reorg-top .page-plan-door:not([data-top-strut])'));
    const last = await app.evalJs("(() => { const s = document.querySelector('.reorg-top .desk-mode-strip'); return s && s.lastElementChild ? s.lastElementChild.hasAttribute('data-page-plan-door') : false; })()");
    ok(`MODES [${name}]: ${MODES.join(' · ')}, then the Boards switch last`, same(modes, MODES) && door.length === 1 && /^Boards\b/.test(door[0]) && last === true, { modes, door, last });

    const crumb = await app.evalJs(words('.reorg-top-names'));
    // SUPERSEDED for Flux (Nick's Dec 2 notes, A4: Flux's crumb counts short, "Sec 1/4"; Arbor and Machina keep the sentence): the original, verbatim:
    // ok(`CRUMB [${name}]: Project / Page / Section n of N`, /^Grants\s*\/\s*Budget\s*\/\s*Section 2 of 2\b/.test(crumb[0] || ''), { crumb });
    // SUCCESSOR (Fable, Dec 31; Nick, 5:41 pm: "the top rail in all themes could be condensed, truncated, abbreviated (as in the case of Section or Page numbers)"). The old line, verbatim:
    //> const part = name === 'Flux' ? 'Sec 2/2' : 'Section 2 of 2';
    const part = 'Sec 2/2';
    ok(`CRUMB [${name}] [successor]: Project / Page / ${part}`, new RegExp(`^Grants\\s*/\\s*Budget\\s*/\\s*${part}(?![\\d/])`).test(crumb[0] || ''), { crumb });

    await press(app, '.wz-sliver[data-open="false"] .wz-sliver-grip');
    await sleep(700);
    const front = await app.evalJs(words('.desk-frame-sliver-anchor .wz-drawer-tabs [role="tab"]'));
    ok(`FRONT [${name}]: the Front menu's tabs read Text · Ink · Sections`, same(front, ['Text', 'Ink', 'Sections']), { front });
    await press(app, '.wz-sliver[data-open="true"] .wz-sliver-grip');
    await sleep(500);

    await press(app, '.desk-frame-host .wz-tutor-grip');
    await sleep(700);
    const back = await app.evalJs(words('.desk-frame-host .wz-drawer-tabs [role="tab"][id$="-tab-plan"], .desk-frame-host .wz-drawer-tabs [role="tab"][id$="-tab-links"], .desk-frame-host .wz-drawer-tabs [role="tab"][id$="-tab-tutor"]'));
    // SUPERSEDED (Dec 9, Nick at 4:28 pm: the tab reads "Plan"): as it stood, verbatim:
    // ok(`BACK [${name}]: the Back menu's tabs read The Plan · Sources · Feedback`, same(back, ['The Plan', 'Sources', 'Feedback']), { back });
    // PARKED 2026-12-17 (TRUST, Notes slice 3: the Back menu middle tab is Notes; Fable, Dec 17, 1:51 pm). The check as it stood, verbatim; live successor below:
    //> ok(`BACK [${name}]: the Back menu's tabs read Plan · Sources · Feedback`, same(back, ['Plan', 'Sources', 'Feedback']), { back });
    ok(`BACK [${name}] [successor 2]: the Back menu's tabs read Plan · Notes · Feedback`, same(back, ['Plan', 'Notes', 'Feedback']), { back });
    await press(app, '.desk-frame-host .wz-tutor-grip');
    await sleep(700);

    const at0 = await app.evalJs(PAGE);
    const had = await press(app, '.reorg-top [data-mode-key="workshop"]');
    await sleep(800);
    const s1 = await app.evalJs(MODE_STATE);
    const at1 = await app.evalJs(PAGE);
    ok(`WS1 [${name}]: Workshop opens the right side with its one line, is the one selected tab, and the page keeps its size and top`,
      had && s1.side && s1.soon === 'Readers open here soon' && same(s1.selected, ['workshop']) && s1.split === 'true' && !!at0 && !!at1 && at1.width === at0.width && at1.height === at0.height && at1.top === at0.top && at1.left <= at0.left, { had, s1, at0, at1 });

    await press(app, '[data-workshop-close]');
    await sleep(600);
    const s2 = await app.evalJs(MODE_STATE);
    const at2 = await app.evalJs(PAGE);
    ok(`WS2 [${name}]: the X closes the side alone: she stays in Workshop, the page is exactly where it was, the Back menu is hers`,
      !s2.side && same(s2.selected, ['workshop']) && s2.split === null && same(at2, at0) && s2.backGrip !== 'hidden', { s2, at0, at2 });

    await press(app, '.reorg-top [data-mode-key="workshop"]');
    await sleep(700);
    const s3 = await app.evalJs(MODE_STATE);
    await press(app, '.reorg-top [data-mode-key="draft"]');
    await sleep(700);
    const s4 = await app.evalJs(MODE_STATE);
    ok(`WS3 [${name}]: pressed again the side is back; Draft leaves Workshop`, s3.side && !s4.side && same(s4.selected, ['draft']) && s4.split === null, { s3, s4 });

    const after = await app.evalJs(TEXTS);
    ok(`WS4 [${name}]: not a word of any stored page changed`, same(before, after) && before.length >= 2, { n: before.length });

    await press(app, '.wz-reorg-rail [data-category="theme"]');
    await sleep(900);
    const head = await app.evalJs("(() => { const t = document.querySelector('.wz-cascade-panel:has(.wz-theme-picker) .wz-cascade-panel-title'); if (!t) return null; return { words: t.textContent.trim(), size: parseFloat(getComputedStyle(t).fontSize), drawn: getComputedStyle(t, '::before').content }; })()");
    ok(`HEAD [${name}]: the Themes panel's heading reads Themes in plain type, with no lettering`, !!head && head.words === 'Themes' && head.size >= 9 && head.drawn === 'none', { head });
    await press(app, '.wz-reorg-rail [data-category="theme"]');
    await sleep(700);

    const names1366 = await app.evalJs(CUT);
    await app.emulateDpr(1, 1536, 706);
    await app.reload();
    await app.waitFor("!!document.querySelector('.reorg-top') && !!document.querySelector('.wz-reorg-rail')", { label: `${name}: the short window`, timeout: 20000 }).catch(() => {});
    await sleep(1200);
    const boxes = await app.evalJs("[...document.querySelectorAll('.wz-reorg-rail .wz-strip-item')].map((b) => { const r = b.getBoundingClientRect(); return { id: b.getAttribute('data-category') || 'where', top: Math.round(r.top), bottom: Math.round(r.bottom), cx: r.left + r.width / 2, cy: r.top + r.height / 2, w: r.width, h: r.height, wood: !!b.closest('[data-pergola]') }; })");
    const over = boxes.filter((b, i) => b.bottom > 706 || (i > 0 && b.top < boxes[i - 1].bottom - 1));
    // PARKED (Nick approved the diamond rail, Nov 30; Fable, Dec 3, 9:25 pm; Nick's yes to the parking, Dec 3). The line, verbatim:
    //  ok(`FIT [${name}]: at 1536 x 706 every rail box stands whole inside the window, none over another`, boxes.length >= 9 && over.length === 0, { n: boxes.length, over });
    // a diamond's face is what lies within half its width of its centre, across and down together: two faces meet only where the centres are nearer than that
    const faces = boxes.filter((b, i) => b.bottom > 706 || boxes.slice(0, i).some((o) => Math.abs(b.cx - o.cx) + Math.abs(b.cy - o.cy) < (b.w + o.w) / 2 - 1));
    const stands = theme === 'plateau' ? boxes.every((b) => b.wood && Math.abs(b.w - b.h) <= 1.5) && faces.length === 0 : over.length === 0;
    ok(`FIT [successor] [${name}]: at 1536 x 706 every rail box stands whole inside the window, none over another (Arbor: no diamond over another's face)`, boxes.length >= 9 && stands, { n: boxes.length, over: theme === 'plateau' ? faces : over });
    const names706 = await app.evalJs(CUT);
    ok(`NAMES [${name}]: the Project's and the Page's names are whole at 1366 and at 1536 x 706`, names1366.length === 0 && names706.length === 0, { names1366, names706 });
    await app.emulateDpr(1, 1366, 768);
  }
});

let bad = 0;
for (const c of checks) { console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}${c.pass ? '' : `  -- ${c.detail.slice(0, 500)}`}`); if (!c.pass) bad += 1; }
console.log(bad ? `\nONE-WORDS-NOV30 VERIFY: FAIL - ${bad}/${checks.length} failed` : `\nONE-WORDS-NOV30 VERIFY: PASS (${checks.length} checks)`);
process.exit(bad || !checks.length ? 1 : 0);

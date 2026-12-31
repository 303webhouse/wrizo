// FLUX'S RAIL IN A SHORT WINDOW KEEPS THE TRASH'S SPACE (VISUAL-B; Fable, Dec 16, 9:06 am: "If the pins' own spacing can give up those 8 px instead, so Trash keeps its full space under it on short windows too,
// put that in your next tip"). Read live on the redesign as it ships (?reorg=1), Flux, her pins standing, the rail's names on: 1366 x 768 first, then 1536 x 706.
//
//   S1  at both sizes the rail does not scroll, and the foot is on the screen
//   S2  the space between the Trash and the group of three is 9 px or more at both sizes, and the same at both
//   S3  at both sizes the first pin's box is whole inside the pins' run, and a real pointer reaches it
//   M1  (mutant, asserted landed) the pins' min-height put back to 44 px and their lower margin to 3 px at 706: S1 goes red
//
// Run (repo root; the Actions harness, or a box turn):  node apps/desktop/scripts/harness/flux-short-rail-dec16.mjs
import { withHarness } from '../runtime-verify.mjs';

const checks = [];
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail: typeof detail === 'string' ? detail : JSON.stringify(detail) });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const READ = `(() => { const rail = document.querySelector('[data-reorg-rail]'); if (!rail) return null;
  const q = (n) => Math.round(n * 10) / 10;
  const group = rail.querySelector('.wz-strip-foot > .wz-rail-foot-group');
  const trash = group && group.previousElementSibling;
  const run = rail.querySelector(':scope > .wz-reorg-pins');
  const box = run && run.querySelector('.wz-reorg-box--pin');
  if (!group || !trash || !run || !box) return { missing: { group: !group, trash: !trash, run: !run, box: !box } };
  run.scrollTop = 0;
  const g = group.getBoundingClientRect(), t = trash.getBoundingClientRect(), p = run.getBoundingClientRect(), b = box.getBoundingClientRect(), cs = getComputedStyle(run);
  const h = document.elementFromPoint(b.left + b.width / 2, b.top + b.height / 2);
  return { theme: document.documentElement.getAttribute('data-theme'), flux3: document.documentElement.hasAttribute('data-flux3'), inner: innerHeight,
    pins: rail.querySelectorAll('[data-reorg-pin]').length, over: rail.scrollHeight - rail.clientHeight,
    foot: q(group.getBoundingClientRect().bottom), space: q(g.top - t.bottom), trash: (trash.className || '') + '',
    run: [q(p.top), q(p.bottom), q(p.height), cs.minHeight, cs.paddingTop, cs.paddingBottom, cs.marginBottom, cs.boxSizing], box: [q(b.top), q(b.bottom)],
    whole: b.top >= p.top - 0.5 && b.bottom <= p.top + run.clientHeight + 0.5, reached: !!h && run.contains(h) }; })()`;

await withHarness(async (app) => {
  await app.emulateDpr(1, 1366, 768);
  await app.goto('/');
  await app.evalJs("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); null");
  await app.reload();
  await app.waitFor("!!document.querySelector('.wz-arrival')", { label: 'Desk' });
  await app.evalJs(`(() => {
    const W = window;
    const d = W.wrizoCreateDrawer('Grants');
    const p = W.wrizoCreateProject('Budget'); W.wrizoSetProjectDrawer(p.id, d.id);
    ['fs-a', 'fs-b', 'fs-c'].forEach((id, i) => W.wrizoCreateJournalPage({ id, text: 'Page ' + id, createdAt: '2026-04-0' + (i + 1) + 'T00:00:00.000Z', source: 'page', origin: 'project', projectId: p.id, orderIndex: i }));
    // THE TALLEST RAIL (MOBILE-B, Dec 25): a box with nothing to count wears no number now, so the rail above was shorter than the one this file reads for and M1
    // could not go red. Something in each counted place (a Board, a Note, a page on the Shelf) gives every box its number back
    W.wrizoCreateJournalPage({ id: 'fs-board', pageType: 'board', text: 'People', boxes: [], createdAt: '2026-04-04T00:00:00.000Z', source: 'page', origin: 'project', projectId: p.id });
    W.wrizoCreateJournalPage({ id: 'fs-loose', text: 'A loose page', createdAt: '2026-04-05T00:00:00.000Z', source: 'page', origin: 'project' });
    W.wrizoNotes.add('A note');
    W.wrizoFlushNow();
    return true;
  })()`);
  await app.waitFor("typeof window.wrizoTheme === 'object' && !!window.wrizoTheme", { label: 'the theme seam', timeout: 20000 });
  await app.evalJs("window.wrizoTheme.set('flux'); history.replaceState(null, '', '/?reorg=1#/page/fs-a'); null");
  await app.reload();
  await app.waitFor("!!document.querySelector('[data-reorg-rail] [data-category]')", { label: 'the rail', timeout: 20000 }).catch(() => {});
  await sleep(900);
  await app.evalJs("window.wrizoPrefs.set('railNames', { on: true }); null");
  await sleep(700);
  for (let i = 0; i < 3; i += 1) {
    if ((await app.evalJs("document.querySelectorAll('[data-reorg-rail] [data-reorg-pin]').length")) >= 3) break;
    await app.evalJs("document.querySelector('[data-reorg-rail] [data-category=\"reorg-docs\"]')?.click(); null"); await sleep(700);
    await app.evalJs("document.querySelector('.wz-cascade-panel .wz-reorg-row-pin[aria-pressed=\"false\"]')?.click(); null"); await sleep(500);
    await app.evalJs("document.querySelector('[data-reorg-rail] [data-category=\"reorg-docs\"]')?.click(); null"); await sleep(500);
  }
  const at = {};
  for (const [w, h] of [[1366, 768], [1536, 706]]) {
    await app.emulateDpr(1, w, h);
    await app.mouseMove(w - 6, h - 6);
    await sleep(900);
    const s = (at[h] = await app.evalJs(READ));
    const tag = `[Flux ${w}x${h}]`;
    ok(`S1 ${tag}: the rail does not scroll with her pins standing, and the foot is on the screen`, !!s && !s.missing && s.theme === 'flux' && s.flux3 && s.pins >= 1 && s.over <= 1 && s.foot <= s.inner, s);
    ok(`S2 ${tag}: the Trash keeps its space over the group of three, 9 px or more`, !!s && s.space >= 9, s);
    ok(`S3 ${tag}: the first pin's box is whole in the pins' run, and a real pointer reaches it`, !!s && s.whole && s.reached, s);
  }
  ok('S2 [Flux] the space under the Trash is the same at 706 as at 768', !!at[768] && !!at[706] && Math.abs(at[768].space - at[706].space) <= 1, at);
  // SUPERSEDED (Fable, Dec 26: under 800 px a name in the rail stands without its count, so the rail has 10 px more in every counted box and the pins' 8 px alone no longer tip it), verbatim:
  //> await app.evalJs(`(() => { const e = document.querySelector('[data-reorg-rail] > .wz-reorg-pins'); e.style.setProperty('min-height', '44px', 'important'); e.style.setProperty('margin-bottom', '3px', 'important'); })(); null`);
  // PARKED 2026-12-30 (Nick's list of 6:49 that morning, L131: a pinned Project in the rail keeps no controls of its own, so the counts and the 8 px together no longer tip it), verbatim; its successor below:
  //> await app.evalJs(`(() => { const e = document.querySelector('[data-reorg-rail] > .wz-reorg-pins'); e.style.setProperty('min-height', '44px', 'important'); e.style.setProperty('margin-bottom', '3px', 'important'); const s = document.createElement('style'); s.textContent = '[data-reorg-rail] .wz-strip-item > .wz-strip-readout{ display:block !important; }'; document.head.append(s); })(); null`);
  const taller = (px) => app.evalJs(`(() => { const e = document.querySelector('[data-reorg-rail] > .wz-reorg-pins'); e.style.setProperty('min-height', '${px}px', 'important'); return 1; })()`);
  await taller(400);
  await sleep(500);
  const m = await app.evalJs(READ);
  //> ok('M1 [Flux 1536x706]: (mutant) the pins given back their 44 px and their lower margin: the rail scrolls, so those are what make the room', !!m && !m.missing && m.over > 1, m);
  //> ok('M1 [successor] [Flux 1536x706]: (mutant) the counts given back beside the names, and the pins their 44 px and lower margin: the rail scrolls, so those are what make the room', !!m && !m.missing && m.over > 1, m);
  ok('M1 [successor 2] [Flux 1536x706]: (mutant) pins that take 400 px whatever the window: the rail scrolls and S1 would be red, so it reads what it says', !!m && !m.missing && m.over > 1, m);
});

for (const c of checks) console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}${c.pass ? '' : `  -- ${c.detail.slice(0, 700)}`}`);
if (process.env.HARNESS_PARKED === '1') console.log('\nFLUX-SHORT-RAIL-DEC16 PARKED: PASS (0 records) - a new file; it parks nothing of its own');
const EXPECTED = 8;
const pass = checks.length === EXPECTED && checks.every((c) => c.pass);
console.log(pass ? `\nFLUX-SHORT-RAIL-DEC16 VERIFY: PASS (${checks.length} checks)` : `\nFLUX-SHORT-RAIL-DEC16 VERIFY: FAIL - ${checks.filter((c) => !c.pass).length}/${checks.length} failed${checks.length === EXPECTED ? '' : ` (expected ${EXPECTED} checks)`}`);
process.exit(pass ? 0 : 1);

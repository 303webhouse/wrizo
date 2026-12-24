// "SECTION n OF m" IS A LABEL, NOT THE BROWSER'S 16 PX (Fable, Dec 4 3:31 am: measure it in Arbor and Flux; if it is 16 px there too, give it the bar's own
// label size in each theme). Machina's own: machina-one-size-dec4.mjs.
//
// Arbor (theme id plateau) and Flux as they are live (the reorg), seams only: a set "The Mill" in a Drawer with three Sections, her first open in Draft,
// at 1366x768 and 2560x1440. Read: every word of the top bar's names and mode tabs, as drawn (computed size x zoom, family, case, spacing, weight).
//
// P0  each theme is worn and the count was read at both sizes
// N-<theme>-<w>  the count ("Section n of m", Flux "Sec n/m") is its theme's label size (11 px) and no larger than the Section's name beside it
// F-<theme>-<w>  it is drawn in the face of the bar's labels: Arbor the chrome face of the Section's name beside it; Flux the label face of the Project's
//               name and the mode tabs (Rajdhani). Flux's count was 11 px already on main, so its lines guard it; Arbor's went red there.
// L-Arbor  the count's figures are lining figures (Alegreya Sans draws old-style ones, and its "1" read as a small letter; Fable, Dec 4 4:36 am)
// MUT   the count read at 16 px turns N red
// INFO  every reading
//
// Run: node apps/desktop/scripts/harness/section-count-dec4.mjs   (Actions, or a box turn)
// READS BOTH ROOMS (Fable, Dec 4: the harness pins Arbor's and Machina's room to night; this file runs whole by night, then whole by day, each read back).
import { bothRooms } from './helpers/both-rooms.mjs';
await bothRooms(import.meta.url);
process.env.WS_MACHINA2 = 'default';
process.env.WS_ARBOR2 = 'default';
process.env.WS_FLUX3 = 'default';
process.env.WS_REORG = '1';
process.env.WS_PLACE = '1';
const { withHarness } = await import('../runtime-verify.mjs');

const checks = [];
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail: typeof detail === 'string' ? detail : JSON.stringify(detail) });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const SIZES = [[1366, 768], [2560, 1440]];
const THEMES = [['plateau', 'Arbor'], ['flux', 'Flux']];
const READ = `(() => {
  const one = (e) => { if (!e) return null; const cs = getComputedStyle(e); const r = e.getBoundingClientRect(); if (!r.width) return null;
    return { text: (e.textContent || '').trim().slice(0, 30), px: Math.round(parseFloat(cs.fontSize) * (e.currentCSSZoom || 1) * 100) / 100, face: cs.fontFamily.split(',')[0].replace(/["']/g, ''), tt: cs.textTransform, ls: cs.letterSpacing, wt: cs.fontWeight, nums: cs.fontVariantNumeric, h: Math.round(r.height * 10) / 10 }; };
  const bar = document.querySelector('.chrome-top.sprint-nav');
  const q = (s) => one(document.querySelector('.reorg-top ' + s) || document.querySelector('.chrome-top ' + s));
  return { theme: document.documentElement.getAttribute('data-theme'), count: q('.reorg-top-part-count'), project: q('[data-top-name="project"]'), doc: q('[data-top-name="doc"]'), part: q('[data-top-name="part"]'),
    mode: q('.desk-mode-tab.active'), bar: bar ? Math.round(bar.getBoundingClientRect().height * 10) / 10 : null };
})()`;

const read = {};
try {
  await withHarness(async (app) => {
    await app.emulateDpr(1, 1366, 768);
    await app.goto('/');
    await app.evalJs("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','4'); null");
    await app.reload();
    await app.waitFor('!!window.wrizoCreateJournalPage && !!window.wrizoCreateProject && !!window.wrizoTheme', { label: 'the seams', timeout: 20000 });
    await app.evalJs(`(() => { const W = window; const drawer = W.wrizoCreateDrawer('Fiction'); const mill = W.wrizoCreateProject('The Mill'); W.wrizoSetProjectDrawer(mill.id, drawer.id);
      ['Chapter One', 'Chapter Two', 'Chapter Three'].forEach((t, i) => W.wrizoCreateJournalPage({ id: 'sc-' + i, text: t + '\\nThe rain had not stopped for three days.', createdAt: '2026-04-01T00:00:00.000Z', source: 'page', origin: 'project', projectId: mill.id, orderIndex: i }));
      W.wrizoFlushNow(); localStorage.setItem('wrizo-mode-page-sc-0', 'drafting'); return true; })()`);
    for (const [theme] of THEMES) {
      for (const [w, h] of SIZES) {
        await app.emulateDpr(1, w, h);
        await app.evalJs(`window.wrizoTheme.set('${theme}'); localStorage.setItem('wrizo-theme', '${theme}'); history.replaceState(null, '', '/?reorg=1#/page/sc-0'); null`);
        await app.reload();
        await app.waitFor("!!document.querySelector('.forward-only-editor') && !!document.querySelector('.reorg-top-part-count') && !document.querySelector('.wz-splash')", { label: `${theme} at ${w}`, timeout: 20000 }).catch(() => {});
        await app.evalJs('document.fonts && document.fonts.ready.then(() => true)');
        await sleep(1500);
        read[`${theme}-${w}`] = await app.evalJs(READ);
        console.log(`INFO  ${theme} ${w} ${JSON.stringify(read[`${theme}-${w}`])}`);
      }
    }
  });
} catch (err) { ok('the run reached its end', false, String((err && err.stack) || err).split('\n').slice(0, 3).join(' | ')); }

// SUPERSEDED (VISUAL-B, Dec 23; Fable's 1:11 pm, row 18: the count is 13 px at 2560 and 11 at 1366, on the size table's curve). The line as it stood, verbatim:
//> const sizeOk = (r) => !!r && !!r.count && !!r.part && r.count.px >= 10.95 && r.count.px <= 11.05 && r.count.px <= r.part.px + 0.05;
const countSize = (w) => Math.round(2 * (11 + 2 * Math.min(1, Math.max(0, (w - 1366) / 1194)))) / 2;
const sizeOk = (r, w) => !!r && !!r.count && !!r.part && Math.abs(r.count.px - countSize(w)) <= 0.3 && r.count.px <= r.part.px + 0.05;
const beside = (theme, r) => (theme === 'plateau' ? r?.part : r?.project);
const faceOk = (theme, r) => !!r && !!r.count && !!beside(theme, r) && r.count.face === beside(theme, r).face;
const all = Object.entries(read);
ok(`P0 each theme is worn and the count was read at both sizes (${all.filter(([, r]) => r && r.count).length}/4)`, all.length === 4 && all.every(([k, r]) => r && r.theme === k.split('-')[0] && r.count && /\d/.test(r.count.text)), all.map(([k, r]) => [k, r && r.theme, r && r.count && r.count.text]));
for (const [theme, name] of THEMES) {
  for (const [w] of SIZES) {
    const r = read[`${theme}-${w}`];
    // SUPERSEDED (VISUAL-B, Dec 23; Fable's 1:11 pm, row 18: the count is 13 px at 2560 and 11 at 1366, on the size table's curve). The line as it stood, verbatim:
    //> ok(`N-${name}-${w} the count (${r?.count?.px} px) is the 11 px label size, no larger than the Section's name (${r?.part?.px} px)`, sizeOk(r), r && { count: r.count, part: r.part });
    ok(`N-${name}-${w} the count (${r?.count?.px} px) is its size for this width (${countSize(w)} px), no larger than the Section's name (${r?.part?.px} px)`, sizeOk(r, w), r && { count: r.count, part: r.part });
    ok(`F-${name}-${w} the count (${r?.count?.face}) is drawn in the face of the bar's labels (${beside(theme, r)?.face})`, faceOk(theme, r), r && { count: r.count, label: beside(theme, r) });
  }
}
ok('L-Arbor the count is drawn in lining figures, at 1366 and 2560', SIZES.every(([w]) => /lining-nums/.test(read[`plateau-${w}`]?.count?.nums || '')), SIZES.map(([w]) => [w, read[`plateau-${w}`]?.count?.nums]));
{
  const r = read['plateau-1366'];
  // SUPERSEDED (VISUAL-B, Dec 23; Fable's 1:11 pm, row 18: the count is 13 px at 2560 and 11 at 1366, on the size table's curve). The line as it stood, verbatim:
  //> ok('MUT the count read at 16 px turns N red', !!r && !!r.count && !!r.part && !sizeOk({ ...r, count: { ...r.count, px: 16 } }) && sizeOk({ ...r, count: { ...r.count, px: 11 }, part: { ...r.part, px: 12 } }), r && r.count);
  ok('MUT the count read at 16 px turns N red', !!r && !!r.count && !!r.part && !sizeOk({ ...r, count: { ...r.count, px: 16 } }, 1366) && sizeOk({ ...r, count: { ...r.count, px: 11 }, part: { ...r.part, px: 12 } }, 1366), r && r.count);
}

for (const c of checks) console.log(`${c.pass ? 'PASS' : 'FAIL'} ${c.name}${c.pass ? '' : '\n     ' + String(c.detail).slice(0, 900)}`);
const EXPECTED = 11;
const pass = checks.length === EXPECTED && checks.every((c) => c.pass);
console.log(pass ? `\nSECTION-COUNT-DEC4 VERIFY: PASS (${checks.length} checks)` : `\nSECTION-COUNT-DEC4 VERIFY: FAIL - ${checks.filter((c) => !c.pass).length}/${checks.length} failed${checks.length === EXPECTED ? '' : ` (expected ${EXPECTED} checks)`}`);
process.exit(pass ? 0 : 1);

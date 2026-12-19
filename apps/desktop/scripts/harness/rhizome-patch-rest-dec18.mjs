// TRUST (Fable, Dec 18, 5:01 pm): THE STALE PATCH ON THE FIRST-RUN SCREEN. "Test what you said you had not: real keystrokes, one at a time, to 60 words, then hands off, on main and on the bars tip, by night; write the patch and the first visible line for each. Check first, red on the bars tip."
// The soft patch (RhizomeField) hides the vines behind her writing column + a pad, and follows the lines that SHOW: the first-run screen slides her older lines up under its heading while she types. If the patch is read before the slide comes to rest it stays where the column
// was and her first visible lines stand outside it, under vines at full strength. rhizome-d4-intake finds this with one insertText of 60 words; this check finds it the way a writer makes it: a key at a time, then hands off.
//   P0  the field is on screen at night with the soft patch (data-soft)
//   P1  60 words typed key by key (a short pause between words), then hands off for 4 s: the patch's top edge stands at least 20 px above the visible column's top and its bottom edge at least 20 px below the column's bottom, and the first visible line of her text is inside the patch
//   (three runs, each from a fresh boot; every run logs the patch, the visible column and the first visible line, whatever the verdict)
// Run: node apps/desktop/scripts/harness/rhizome-patch-rest-dec18.mjs   (Actions, or a box turn)
process.env.WS_ANON = '1';
const { withHarness } = await import('../runtime-verify.mjs');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const J = (v) => JSON.stringify(v);
const words = (n) => Array.from({ length: n }, (_, i) => ['light', 'kettle', 'street', 'table', 'question', 'morning', 'dog', 'answer'][i % 8]);
const checks = [];
const ok = (name, pass, detail = '') => { checks.push({ name, pass: !!pass, detail }); console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}  ${detail}`); };
const SEED_AT = 1790000000000;
const HOLD = `(() => { const real = Date.now; Date.now = () => ${SEED_AT}; addEventListener('DOMContentLoaded', () => { Date.now = real; }, { once: true }); })();`;
const READ = `(() => {
  const f = document.querySelector('.wz-rhizome-field'); const ed = document.querySelector('.forward-only-editor');
  if (!f || !ed) return null;
  const er = ed.getBoundingClientRect(); let vis = [er.left, er.top, er.right, er.bottom];
  for (let a = ed.parentElement; a && a !== document.documentElement; a = a.parentElement) { const o = getComputedStyle(a); if (o.overflowY !== 'visible' || o.overflowX !== 'visible') { const q = a.getBoundingClientRect(); vis = [Math.max(vis[0], q.left), Math.max(vis[1], q.top), Math.min(vis[2], q.right), Math.min(vis[3], q.bottom)]; } }
  let firstTop = null;
  const w = document.createTreeWalker(ed, NodeFilter.SHOW_TEXT); for (let n = w.nextNode(); n; n = w.nextNode()) { const r = document.createRange(); r.selectNodeContents(n); for (const q of r.getClientRects()) { if (q.height > 0 && q.bottom > vis[1] + 1 && q.top < vis[3]) { if (firstTop === null || q.top < firstTop) firstTop = q.top; } } }
  const patch = (f.getAttribute('data-patch') || '').split(',').map(Number);
  return { soft: f.getAttribute('data-soft'), patch, vis: vis.map(Math.round), firstLineTop: firstTop === null ? null : Math.round(firstTop), edge: [Math.round(er.top), Math.round(er.bottom)], writing: document.documentElement.getAttribute('data-wz-writing') };
})()`;

try {
  await withHarness(async (app) => {
    const ev = (js) => app.evalJs(js);
    const soft = async (expr, timeout = 20000) => { try { await app.waitFor(expr, { label: expr.slice(0, 60), timeout }); return true; } catch { return false; } };
    await app.emulateDpr(1, 1366, 768);
    await app.cdp('Page.addScriptToEvaluateOnNewDocument', { source: HOLD });
    for (let run = 1; run <= 3; run++) {
      await app.goto('/');
      await ev(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','5'); history.replaceState(null, '', '/?intake=1&arbor2room=night#/intake'); null`);
      await app.reload(); await soft("!document.querySelector('.wz-splash')", 25000); await soft("!!document.querySelector('.wz-intake .forward-only-editor')", 25000); await sleep(1200);
      await ev("document.querySelector('.wz-intake .forward-only-editor').focus(); null");
      for (const w of words(60)) { await app.typeKeys(w + ' '); await sleep(90); }
      await sleep(4000);
      const s = await ev(READ);
      if (!s) { ok(`P0 [run ${run}]: the field and the column are on screen`, false, 'null'); continue; }
      ok(`P0 [run ${run}]: the soft patch is on (data-soft)`, s.soft === 'true', J(s));
      const [pl, pt, pr, pb] = s.patch; const [vl, vt, vr, vb] = s.vis;
      const holds = s.soft === 'true' && Number.isFinite(pt) && pt <= vt - 20 && pb >= vb + 20 && s.firstLineTop !== null && s.firstLineTop >= pt;
      ok(`P1 [run ${run}]: 60 words key by key, hands off 4 s: the patch holds the visible column (top 20 px above, bottom 20 px below) and her first visible line is inside it`, holds, J({ patch: s.patch, visible: s.vis, firstLineTop: s.firstLineTop, editorEdge: s.edge, writing: s.writing }));
    }
  });
} catch (e) { checks.push({ name: 'HARNESS', pass: false, detail: String(e && e.stack || e) }); console.log('HARNESS ERROR ' + (e && e.stack || e)); }
const EXPECTED = 6;
const bad = checks.filter((c) => !c.pass);
const pass = checks.length === EXPECTED && bad.length === 0;
console.log(pass ? `\nRHIZOME-PATCH-REST-DEC18 VERIFY: PASS (${checks.length} checks)` : `\nRHIZOME-PATCH-REST-DEC18 VERIFY: FAIL - ${bad.length}/${checks.length} failed${checks.length === EXPECTED ? '' : ` (expected ${EXPECTED} checks)`}`);
process.exit(pass ? 0 : 1);

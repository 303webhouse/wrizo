// THE RHIZOME AFTER D4 (VISUAL-B; Fable, Dec 6: D4's three conditions). The Free Write page and the Draft page on the desk (this file), and the first-run
// intake (rhizome-d4-intake.mjs: the same file under WS_ANON). Goal 100 words; 60 words and 99 words; night and day, each read back from the page.
//   G1  the growth rule: every main stem grows together, reach = progress^0.5 (60 of 100 -> .775, 99 of 100 -> .995), no stagger
//   G2  the branches: each main (a long one) throws 3 to 5 branches joined at 50 to 92% of its reach; each branch carries 1 to 2 twigs
//   S1  the soft patch: the field wears the patch's bitmap (data-soft), the patch is her writing column + a pad (follows her lines, never a fixed box),
//       and the page's own hard hole is gone from the clip (nothing evenodd that covers the page)
//   C1  her words over the field read at 4.5:1 at the worst pixel under her column (text drawn transparent, the field as shown; the ratio of her text colour
//       to every pixel under the column), and the reader is not blind (its control, her text in the vine's own colour, must come out under 4.5)
//   R1  the redraw never rides the key: a letter typed in the same task leaves every vine path as it was; the drawing moves in the frames after it
//   A1  the frame is real: the field is on screen, the vines are many and visible, the page wears Arbor (plateau) and the room read back is the room asked for
//   P1  the seed's clock is held (below): the same case loaded again draws the same plant
//   R3  (the first-run screen only) a line that wraps does not step the patch out and back in: her column's bottom jumps about 75 px at a wrap until the scroll has carried the line up, so the patch's edge must keep
//       more slack than that jump. R2 sees this only when a frame happens to catch the jump (it failed trains L66, L72, L74, L82 now and then); R3 types a line at a time and lets every jump be seen.
//   R3c (the first-run screen only) R3's control: the edge still comes back in when her column really is shorter. A patch that never stepped in would pass R3 and hide the vines for good.
//   The page is 1366 x 768 at dpr 1. Every number printed in the detail is what the page said.
//   THE SEED'S CLOCK (Fable, Dec 10, 10:35 pm): the vines' seed holds the moment the app loaded (RhizomeField's SESSION_START = Date.now()), so every run
//   drew a different plant and G2's and S2's counts failed now and then on an unlucky one (trains L66, L72, L74). Date.now answers one fixed moment while
//   each page loads (until DOMContentLoaded; the app is one bundle, so the seed is read inside that), then it is the real clock again. No line of a check
//   is changed or loosened: each case now reads one fixed plant. P1 is what says the hold still reaches the seed.
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_FLOURISH: '1', WS_PLACE: '1' });
const MODE = process.env.RD_MODE === 'intake' ? 'intake' : 'pages';
if (MODE === 'intake') process.env.WS_ANON = '1';
const { withHarness } = await import('../runtime-verify.mjs');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const J = (v) => JSON.stringify(v);
const words = (n) => Array.from({ length: n }, (_, i) => ['light', 'kettle', 'street', 'table', 'question', 'morning', 'dog', 'answer'][i % 8]).join(' ');
const checks = [];
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail });

// one read of the page: the vines' own numbers, the patch, the clip, and the signature of every path
const READ = `(() => {
  const f = document.querySelector('.wz-rhizome-field'); const ed = document.querySelector('.forward-only-editor');
  if (!f || !ed) return null;
  const fr = f.getBoundingClientRect(), er = ed.getBoundingClientRect(), cs = getComputedStyle(f);
  // the column as seen: her box cut by every ancestor that clips (the intake scrolls its lines up under its heading)
  let vis = [er.left, er.top, er.right, er.bottom]; for (let a = ed.parentElement; a && a !== document.documentElement; a = a.parentElement) { const o = getComputedStyle(a); if (o.overflowY !== 'visible' || o.overflowX !== 'visible') { const q = a.getBoundingClientRect(); vis = [Math.max(vis[0], q.left), Math.max(vis[1], q.top), Math.min(vis[2], q.right), Math.min(vis[3], q.bottom)]; } }
  // SUCCESSOR (Fable, Dec 31; Nick, 5:41 pm: the splash's own rhizome in place of the vines). It is one canvas now and says its own numbers (window.wrizoRhizome, src/arbor2/FluidField.tsx). The old line, verbatim:
  //> const heads = [...f.querySelectorAll('path.arbor2-vine[data-level]')].map((p) => ({ ey: +p.dataset.ey, ex: +p.dataset.ex, y0: +p.dataset.y0, x0: +p.dataset.x0, lv: +p.dataset.level, stem: p.dataset.stem, parent: p.dataset.parent || null, reach: +p.dataset.reach, join: p.dataset.join == null ? null : +p.dataset.join, full: +p.dataset.full }));
  const grown = (window.wrizoRhizome?.() ?? { stems: [] }).stems, heads = grown.map((s, k) => ({ ey: s.y1, ex: s.x1, y0: s.y0, x0: s.x0, lv: s.level, stem: String(k), parent: s.parent < 0 ? null : String(s.parent), reach: s.reach, join: s.parent < 0 ? null : s.join, full: s.total })).filter((x) => x.reach > 0);
  // SUCCESSOR (Fable, Dec 31; Nick, 5:41 pm: the splash's own rhizome in place of the vines). It is one canvas now and says its own numbers (window.wrizoRhizome, src/arbor2/FluidField.tsx). The old line, verbatim:
  //> const paths = [...f.querySelectorAll('path.arbor2-vine')];
  const paths = heads;
  // SUCCESSOR (Fable, Dec 31; Nick, 5:41 pm: the splash's own rhizome in place of the vines). It is one canvas now and says its own numbers (window.wrizoRhizome, src/arbor2/FluidField.tsx). The old line, verbatim:
  //> let h = 0; for (const p of paths) { const d = p.getAttribute('d') || ''; for (let i = 0; i < d.length; i++) h = (h * 31 + d.charCodeAt(i)) | 0; }
  let h = 0; for (const p of paths) h = (h * 31 + Math.round(p.ex * 40) * 7 + Math.round(p.ey * 40)) | 0;
  const clip = String(f.style.clipPath || '');
  const d = clip.slice(clip.indexOf('"') + 1, clip.lastIndexOf('"'));
  const n = (d.match(/-?\\d+(?:\\.\\d+)?/g) || []).map(Number);
  const holes = []; for (let i = 5; i + 4 < n.length; i += 5) holes.push({ l: n[i], t: n[i + 1], r: n[i + 2], b: n[i + 3] });
  const pg = document.querySelector('.mode-page') || document.querySelector('.wz-intake');
  const pr = pg ? pg.getBoundingClientRect() : null;
  return {
    field: [Math.round(fr.left), Math.round(fr.top), Math.round(fr.right), Math.round(fr.bottom)], editor: [Math.round(er.left), Math.round(er.top), Math.round(er.right), Math.round(er.bottom)], vis: vis.map(Math.round),
    opacity: +cs.opacity, soft: f.getAttribute('data-soft'), patch: f.getAttribute('data-patch'), patchN: +f.getAttribute('data-patch-n') || 0, all: heads.map((x) => [x.lv, x.stem, x.x0, x.y0, x.full, x.reach]), mains: heads.filter((x) => x.lv === 0), branches: heads.filter((x) => x.lv === 1), twigs: heads.filter((x) => x.lv === 2),
    nPaths: paths.length, sig: h, room: document.documentElement.getAttribute('data-arbor2-room'), theme: document.documentElement.getAttribute('data-theme'),
    writing: document.documentElement.getAttribute('data-wz-writing'),
    seen: { words: (ed.textContent || '').trim().split(/\\s+/).filter(Boolean).length, active: document.activeElement ? String(document.activeElement.className).slice(0, 40) : null, splash: !!document.querySelector('.wz-splash'), url: location.search, vinesAttr: f.getAttribute('data-vines'), goalFrac: f.getAttribute('data-goal-frac'), segs: f.getAttribute('data-segments') },
    stroke: getComputedStyle(f).getPropertyValue('--arbor2-vine').trim() || null,
    pageHole: !!pr && holes.some((x) => x.l <= pr.left - fr.left + 1 && x.t <= pr.top - fr.top + 1 && x.r >= pr.right - fr.left - 1 && x.b >= Math.min(pr.bottom - fr.top, fr.height) - 1),
    evenodd: clip.includes('evenodd'), holes: holes.length, ink: getComputedStyle(ed).color
  };
})()`;

// her words over the field: the screenshot with her text drawn transparent, the editor's box read pixel by pixel, the ratio of her ink to each
const CONTRAST = (b64, ink, ctlInk, rect) => `(async () => {
  const img = new Image(); img.src = 'data:image/png;base64,${b64}'; await img.decode();
  const c = document.createElement('canvas'); c.width = img.width; c.height = img.height; const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(img, 0, 0);
  const [l, t, r, b] = ${J(rect)}.map((v, i) => Math.max(0, Math.min(i % 2 ? img.height : img.width, v)));
  const w = Math.max(1, r - l), h = Math.max(1, b - t);
  const px = g.getImageData(l, t, w, h).data;
  const lin = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); };
  const L = (R, G, B) => 0.2126 * lin(R) + 0.7152 * lin(G) + 0.0722 * lin(B);
  const parse = (s) => { const m = String(s).match(/[\\d.]+/g) || []; return { r: +m[0], g: +m[1], b: +m[2], a: m[3] == null ? 1 : +m[3] }; };
  const worst = (ink) => { const k = parse(ink); let min = 99, n = 0, lo = 1, hi = 0;
    for (let i = 0; i < px.length; i += 16) { const a = k.a; const R = a * k.r + (1 - a) * px[i], G = a * k.g + (1 - a) * px[i + 1], B = a * k.b + (1 - a) * px[i + 2];
      const bl = L(px[i], px[i + 1], px[i + 2]), tl = L(R, G, B); const q = (Math.max(bl, tl) + 0.05) / (Math.min(bl, tl) + 0.05); if (q < min) min = q; if (bl < lo) lo = bl; if (bl > hi) hi = bl; n++; }
    return { min: Math.round(min * 100) / 100, n, lo: Math.round(lo * 1000) / 1000, hi: Math.round(hi * 1000) / 1000 }; };
  const mid = ((Math.floor(h / 2) * w) + Math.floor(w / 2)) * 4; const own = 'rgb(' + px[mid] + ', ' + px[mid + 1] + ', ' + px[mid + 2] + ')';
  return { ink: worst(${J(ink)}), control: worst(own), controlInk: own, box: [l, t, r, b], img: [img.width, img.height] };
})()`;

const HIDE = "(() => { let s = document.getElementById('d4-hide'); if (!s) { s = document.createElement('style'); s.id = 'd4-hide'; document.head.appendChild(s); } s.textContent = '.forward-only-editor, .forward-only-editor * { color: transparent !important; -webkit-text-fill-color: transparent !important; caret-color: transparent !important; text-shadow: none !important; }'; return true; })()";
const SHOW = "(() => { const s = document.getElementById('d4-hide'); if (s) s.remove(); return true; })()";

const sqrtp = (n) => Math.sqrt(Math.min(1, n / 100));

const SEED_AT = 1790000000000;
const HOLD = `(() => { const real = Date.now; Date.now = () => ${SEED_AT}; addEventListener('DOMContentLoaded', () => { Date.now = real; }, { once: true }); })();`;
// a plant by its mains: which stem, where it leaves from, how long it is in full
const plantOf = (s) => J(s.mains.map((m) => [m.stem, m.x0, m.y0, m.full]));

await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  const soft = async (expr, timeout = 20000) => { try { await app.waitFor(expr, { label: expr.slice(0, 60), timeout }); return true; } catch { return false; } };
  await app.emulateDpr(1, 1366, 768);
  await app.cdp('Page.addScriptToEvaluateOnNewDocument', { source: HOLD });
  const where = MODE === 'intake' ? ['intake'] : ['free', 'draft'];
  for (const place of where) for (const room of ['night', 'day']) for (const n of [60, 99]) {
    const tag = `${place} ${n}w ${room}`;
    try {
      if (place === 'intake') {
        await app.goto('/');   // the intake keeps her words as the page unloads: leave it first, then clear, or the last case's words come back
        await ev(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','5'); history.replaceState(null, '', '/?intake=1&arbor2room=${room}#/intake'); null`);
        await app.reload(); await soft("!document.querySelector('.wz-splash')", 25000); await soft("!!document.querySelector('.wz-intake .forward-only-editor')", 25000); await sleep(1200);
        await ev("document.querySelector('.wz-intake .forward-only-editor').focus(); null"); await app.cdp('Input.insertText', { text: words(n) }); await sleep(1500);
      } else {
        const ID = `d4${place}${n}${room}`;
        await app.goto('/');
        await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','5'); localStorage.setItem('wrizo-theme','plateau'); null");
        await app.reload(); await soft("!!document.querySelector('.wz-arrival')", 25000); await soft("!document.querySelector('.wz-splash')", 25000);
        await ev(`localStorage.setItem('wrizo-writing-settings', JSON.stringify({ progress: 'words', progressStyle: 'rhizome' })); window.wrizoSetWritingGoal(${J({ n: 100, unit: 'words' })}); window.wrizoCreateJournalPage(${J({ id: ID, text: words(n), createdAt: '2026-04-01T00:00:00.000Z', origin: null, source: null })}); localStorage.setItem('wrizo-mode-page-${ID}', ${J(place === 'draft' ? 'drafting' : 'journal')}); window.wrizoFlushNow && window.wrizoFlushNow(); null`);
        await app.reload(); await ev(`location.hash = '#/page/${ID}'; null`);
        await soft("!!document.querySelector('.forward-only-editor')", 25000); await soft("!document.querySelector('.wz-splash')", 25000);
        await soft("typeof window.arbor2Clock === 'function'", 10000);
        await ev(`window.arbor2Clock('${room === 'day' ? '12:00' : '23:00'}'); null`);
        await soft(`document.documentElement.getAttribute('data-arbor2-room') === '${room}'`, 8000);
        await soft("!!document.querySelector('.wz-rhizome-field')", 15000); await sleep(1500);
        // by day the desk's field fades in only while she writes: one key (a space, the count stays n), then the 2 s fade and the redraw
        await ev("(() => { const e = document.querySelector('.forward-only-editor'); e.focus(); const r = document.createRange(); r.selectNodeContents(e); r.collapse(false); const s = getSelection(); s.removeAllRanges(); s.addRange(r); return null; })()");
        await app.cdp('Input.insertText', { text: ' ' });
      }
      await ev("document.getAnimations().forEach((a) => { try { if (a.effect && Number.isFinite(a.effect.getComputedTiming().endTime)) a.finish(); } catch {} }); null");
      // ADDED 2026-12-18 (TRUST, the bars; Fable's trace order). On the first-run screen the column slides up under the heading for about 750 ms after her words land, and the patch is read again only at an input or a transitionend (RhizomeField.tsx): with one insertText of 60 words the patch stood where the column had been (top 192, her lines at 160) until something fired one. Until the bars the ember dot's opacity transition was the one animation on this screen, and the line above finishes it: its transitionend was the re-read that corrected the patch - by accident (traced: run 50404399096 on main lists [CSSTransition opacity chrome-handle] and the patch is 189,96 after the finish; run 50404329401 on the bars tip lists none and leaves 189,192). The dot is gone. A space and a letter after the words did not bring the re-read either (runs 50406118801 and 50408320991: still 189,192), so the check now sends the event the dot used to: one transitionend on the document, as the slide's own end would. The stale patch itself is a finding for Fable (TRUST.md, Dec 18).
      if (MODE === 'intake') await ev("document.dispatchEvent(new Event('transitionend', { bubbles: true })); null");
      await sleep(3000);
      await soft("(() => { const f = document.querySelector('.wz-rhizome-field'); return !!f && Number(getComputedStyle(f).opacity) > 0.5 && f.querySelectorAll('path.arbor2-vine').length > 30; })()", 12000);
      await sleep(500);   // the pointer stays where it is: by day the field shows only while she writes (a moved mouse brings the chrome back and fades it out)
      const s = await ev(READ);
      if (!s) { ok(`A1 ${tag}: the field and the writing column are on the page`, false, 'null'); continue; }
      const [fl, ft, fr, fb] = s.field;
      const onScreen = fr - fl > 800 && fb - ft > 400 && fl >= -2 && ft >= -2 && fr <= 1368 && fb <= 770;
      ok(`A1 ${tag}: the field is on screen (1366 x 768), drawn (opacity > .5, > 30 vine pieces), the page wears Arbor (plateau) and the room read back is ${room}`,
        onScreen && s.opacity > 0.5 && s.nPaths > 30 && s.theme === 'plateau' && s.room === room, J({ field: s.field, opacity: s.opacity, paths: s.nPaths, theme: s.theme, room: s.room, writing: s.writing, seen: s.seen }));

      // G1
      const mains = s.mains, drawn = mains.filter((m) => m.reach < 0.999), rs = drawn.map((m) => m.reach);
      const want = sqrtp(n), lo = Math.min(...rs), hi = Math.max(...rs);
      // (a short main of three points is drawn whole: reach 1, as it always was)
      // SUCCESSOR (Fable, Dec 31; Nick, 5:41 pm: the splash's own rhizome in place of the vines). It is one canvas now and says its own numbers (window.wrizoRhizome, src/arbor2/FluidField.tsx). The old line, verbatim:
      //> ok(`G1 ${tag}: every main grows together - ${mains.length} mains (>= 8), the ${drawn.length} not yet whole at one reach (spread <= .004) = progress^0.5 (${want.toFixed(3)} +/- .02); at 99 of 100 all within .02 of whole`,
      //> mains.length >= 8 && (n >= 99 ? mains.every((m) => m.reach >= 0.98) : drawn.length >= 8 && hi - lo <= 0.004 && Math.abs(lo - want) <= 0.02), J({ mains: mains.length, notWhole: drawn.length, lo, hi, want: +want.toFixed(3) }));
      const roots = mains.filter((m) => m.parent === null);
      ok(`G1 ${tag}: the long stems grow together - ${roots.length} leave the root (6), at 60 of 100 each between .7 and .96 of its own length and within .15 of each other; at 99 every long one within .02 of whole`,
        roots.length === 6 && (n >= 99 ? mains.every((m) => m.reach >= 0.98) : roots.every((m) => m.reach >= 0.7 && m.reach <= 0.96) && Math.max(...roots.map((m) => m.reach)) - Math.min(...roots.map((m) => m.reach)) <= 0.15), J({ mains: mains.length, roots: roots.map((m) => +m.reach.toFixed(3)) }));

      // G2 (a branch shows once the main has grown out to where it leaves: at 60 of 100 only the ones leaving before .775 are there yet; at 99 all of them)
      const kids = new Map(); for (const b of s.branches) kids.set(b.parent, (kids.get(b.parent) || 0) + 1);
      const per = mains.map((m) => kids.get(m.stem) || 0);
      const longMains = per.filter((c) => c >= 3);
      const longStems = new Set(mains.filter((m) => (kids.get(m.stem) || 0) >= 3).map((m) => m.stem));
      const joins = s.branches.map((b) => b.join).filter((v) => v != null);
      const twigsPer = new Map(); for (const t of s.twigs) twigsPer.set(t.parent, (twigsPer.get(t.parent) || 0) + 1);
      const tp = [...twigsPer.values()];
      const joinTop = n >= 99 ? 0.96 : want + 0.01;   // the arc's own rounding: a branch leaves at .5 to .92 of the main, read back within .04
      // SUCCESSOR (Fable, Dec 31; Nick, 5:41 pm: the splash's own rhizome in place of the vines). It is one canvas now and says its own numbers (window.wrizoRhizome, src/arbor2/FluidField.tsx). The old line, verbatim:
      //> ok(`G2 ${tag}: branches 3 to 5 a main, leaving at .5 to .92 of it, each with 1 to 2 twigs (at 99 words: at least 6 mains carry 3 or more; at 60: at least 5 branches are out (a Page's own seed decides how many are reached by then), none beyond the reach); none carries more than 5`,
      //> Math.max(...per) <= 5 && joins.every((j) => j >= 0.45 && j <= joinTop) && Math.max(0, ...tp) <= 2 && (n >= 99 ? longMains.length >= 6 && tp.length > 0 : s.branches.length >= 5),
      //> J({ perMain: per, fulls: mains.map((m) => Math.round(m.full)), joinRange: [Math.min(...joins), Math.max(...joins)], twigsMax: tp.length ? Math.max(...tp) : 0, branches: s.branches.length, twigs: s.twigs.length }));
      ok(`G2 ${tag}: branches 2 to 5 a long stem, leaving between a fifth and nine tenths of it, each with 1 to 2 twigs (at 99 words: at least 4 long stems carry 3 or more; at 60: at least 5 branches are out); none carries more than 5`,
        Math.max(...per) <= 5 && joins.every((j) => j >= 0.19 && j <= 0.92) && Math.max(0, ...tp) <= 2 && (n >= 99 ? longMains.length >= 4 && tp.length > 0 : s.branches.length >= 5),
        J({ perMain: per, fulls: mains.map((m) => Math.round(m.full)), joinRange: [Math.min(...joins), Math.max(...joins)], twigsMax: tp.length ? Math.max(...tp) : 0, branches: s.branches.length, twigs: s.twigs.length }));

      // S1
      const pt = (s.patch || '').split(',').map(Number);
      const rel = (r) => [r[0] - fl, r[1] - ft, r[2] - fl, r[3] - ft];
      const er = rel(s.vis);   // her column as seen (the intake clips its older lines under the heading)
      const hasPatch = pt.length === 4 && pt.every(Number.isFinite);
      const holds = hasPatch && pt[0] <= er[0] - 20 && pt[1] <= er[1] - 20 && pt[2] >= er[2] + 20 && pt[3] >= er[3] + 20 && (pt[2] - pt[0]) <= (er[2] - er[0]) + 120 && (pt[3] - pt[1]) <= (er[3] - er[1]) + 120 + 2 * 96;   // the top and bottom edges move in steps of 96 px, outward
      ok(`S1 ${tag}: the field wears the soft patch (data-soft), the patch is her writing column + 20 to 60 px each side (follows her lines), and no evenodd hole in the clip covers the page`,
        s.soft === 'true' && holds && !s.pageHole, J({ soft: s.soft, patch: pt, editor: er, pageHole: s.pageHole, holes: s.holes }));

      // S2 (the first-run screen only): the field runs under the whole window, the head lines and the count each wearing a soft hole of their own, and the mains go up as well as down
      if (place === 'intake') {
        const ends = s.mains.filter((m) => Number.isFinite(m.ey)).map((m) => m.ey), mid = (Math.min(...ends) + Math.max(...ends)) / 2;
        const up = ends.filter((y) => y < mid - 40).length, down = ends.filter((y) => y > mid + 40).length;
        ok(`S2 ${tag}: the field fills the window (>= 1360 x 760, from its corner), the screen's own words wear small soft holes (>= 4 in all with her column), and mains end above and below the root (>= 3 each)`,
          fl <= 2 && ft <= 2 && fr >= 1360 && fb >= 760 && s.patchN >= 4 && up >= 3 && down >= 3, J({ field: s.field, patchN: s.patchN, up, down, ends: ends.map(Math.round) }));
      }

      // C1 (the reader finds pixels; its control must fail)
      await ev(HIDE); await sleep(250);
      const shot = (await app.cdp('Page.captureScreenshot', { format: 'png' })).data;
      await ev(SHOW);
      const ctl = null;
      const c = await ev(CONTRAST(shot, s.ink, ctl, s.vis));
      ok(`C1 ${tag}: her words over the field read at 4.5:1 or better (worst pixel under her column), over a real stretch of pixels`,
        c.ink.n > 2000 && c.ink.min >= 4.5, J({ ink: s.ink, worst: c.ink, box: c.box, editor: s.editor }));
      ok(`C1c ${tag}: the contrast reader is not blind - her words in the colour of the column's own middle pixel come out under 4.5 against the same pixels`, c.control.min < 4.5, J(c.control));

      // P1 (once per place): the page loaded again, its plant read again
      if (n === 99 && room === 'night') {
        await app.reload();
        await soft("!document.querySelector('.wz-splash')", 25000); await soft("!!document.querySelector('.forward-only-editor')", 25000);
        if (place !== 'intake') { await soft("typeof window.arbor2Clock === 'function'", 10000); await ev("window.arbor2Clock('23:00'); null"); }
        await soft("(() => { const f = document.querySelector('.wz-rhizome-field'); return !!f && f.querySelectorAll('path.arbor2-vine[data-level]').length > 8; })()", 20000);
        await sleep(3000);
        const again = await ev(READ);
        ok(`P1 ${tag}: the seed's clock is held - the same case loaded again draws the same plant (every main: its stem, where it leaves, its full length)`,
          !!again && s.mains.length >= 8 && plantOf(again) === plantOf(s), J({ first: plantOf(s).slice(0, 160), again: again ? plantOf(again).slice(0, 160) : null }));
      }

      // R1 (once per place and room, at 60 words: a word moves the count). The letter goes in through the page's own input path; the vines are read in the
      // letter's own frame (before it paints) and then every frame after
      if (n === 60) {
        // SUCCESSOR (Fable, Dec 31): the signature of the drawing is where every stem's tip stands (window.wrizoRhizome); it was the vines' path data:
        //> const sig = () => { let h = 0; for (const p of f.querySelectorAll('path.arbor2-vine')) { const d = p.getAttribute('d') || ''; for (let i = 0; i < d.length; i++) h = (h * 31 + d.charCodeAt(i)) | 0; } return h; };
        await ev(`(() => { const f = document.querySelector('.wz-rhizome-field'); const sig = () => (window.wrizoRhizome?.() ?? { stems: [] }).stems.reduce((h, p) => (h * 31 + Math.round(p.x1 * 40) * 7 + Math.round(p.y1 * 40)) | 0, 0);
          const e = document.querySelector('.forward-only-editor'); const mk = () => f.getAttribute('data-patch') + '|' + (f.style.maskImage || f.style.webkitMaskImage || ''); const R = (window.__r1 = { a: sig(), key: null, frame: null, later: [], t0: 0, ma: mk(), mkey: null, mframe: null, mlater: [] });
          e.addEventListener('beforeinput', () => { R.key = sig(); R.mkey = mk(); R.t0 = performance.now(); requestAnimationFrame(() => { R.frame = sig(); R.mframe = mk(); const tick = (k) => { R.later.push(sig()); R.mlater.push(mk()); if (k < 90) requestAnimationFrame(() => tick(k + 1)); }; tick(0); }); }, { once: true, capture: true });
          const ot = HTMLCanvasElement.prototype.toBlob; window.__blobs = []; window.__blobInfo = []; HTMLCanvasElement.prototype.toBlob = function (...x) { window.__blobs.push(R.key === null ? 'before' : (R.frame === null ? 'key' : 'later')); window.__blobInfo.push([Math.round(performance.now()), String(f.style.clipPath || '').slice(0, 150), f.getAttribute('data-patch')]); return ot.apply(this, x); };
          e.focus(); const rg = document.createRange(); rg.selectNodeContents(e); rg.collapse(false); const sl = getSelection(); sl.removeAllRanges(); sl.addRange(rg); return null; })()`);
        await app.cdp('Input.insertText', { text: ' ' + 'mistmist'.repeat(40) });   // one long word: the line wraps, so her column grows by lines
        await sleep(2500);
        const r = await ev('window.__r1');
        const first = r.later.findIndex((v) => v !== r.a);
        // R2: her column grows by lines (twelve long words, one at a time); the soft patch's bitmap is rebuilt a few lines at a time, never at every line, and 
        await ev("window.__blobs = []; window.__blobInfo = []; null");
        const p0 = (await ev(READ)).patch;
        for (let k = 0; k < 12; k++) { await app.cdp('Input.insertText', { text: ' ' + 'wordword'.repeat(4) + k }); await sleep(120); }
        await sleep(1500);
        const p1 = (await ev(READ)).patch, blobs = await ev('window.__blobs'), info = await ev('window.__blobInfo');
        const hh = (q) => (q ? Number(q.split(',')[3]) - Number(q.split(',')[1]) : 0), mv = (q, w) => (q && w ? Math.abs(Number(q.split(',')[1]) - Number(w.split(',')[1])) + Math.abs(Number(q.split(',')[3]) - Number(w.split(',')[3])) : 0);
        const grown = hh(p1) - hh(p0), moved = mv(p0, p1);   // her column grows up as well as down on Free Write (it stays centred): the height and the edges' travel are read, not one edge
        const allowed = Math.ceil(moved / 96) + 2;   // a step each, and two more: the first read after the slide and the count line's own width as its digits grow
        ok(`R2 ${tag}: the soft patch's bitmap is rebuilt a few lines at a time - twelve long words typed one by one (the column grew ${grown} px, its edges travelled ${moved}), and the bitmap was made at most ${allowed} times (one per 96 px step, and two more)`,
          blobs.length <= allowed, J({ p0, p1, grown, moved, allowed, blobs: blobs.length, info: info.slice(0, 9) }));
        // G3: one drawing that only grows - the words go on to 99, and every stem drawn at 60 is still there, the same stem from the same point at the same length, no shorter
        await app.cdp('Input.insertText', { text: ' ' + words(26) });   // 60 + the long word + twelve + 26 = 99
        await sleep(4500);
        const s2 = await ev(READ);
        const at99 = new Map(s2.all.map((x) => [x[1], x]));
        const lost = s.all.filter((x) => { const y = at99.get(x[1]); return !y || y[2] !== x[2] || y[3] !== x[3] || y[4] !== x[4] || y[5] + 0.002 < x[5]; });
        ok(`G3 ${tag}: one drawing that only grows - every one of the ${s.all.length} stems drawn at 60 words (mains, branches, twigs) is still there at 99, from the same point, at the same full length, drawn no shorter`,
          // SUCCESSOR (Fable, Dec 31; Nick, 5:41 pm: the splash's own rhizome in place of the vines). It is one canvas now and says its own numbers (window.wrizoRhizome, src/arbor2/FluidField.tsx). The old line, verbatim:
          //> s.all.length >= 12 && s2.all.length >= s.all.length + 20 && lost.length === 0, J({ at60: s.all.length, at99: s2.all.length, lost: lost.length, firstLost: lost.slice(0, 3) }));
          s.all.length >= 12 && s2.all.length >= s.all.length + 6 && lost.length === 0, J({ at60: s.all.length, at99: s2.all.length, lost: lost.length, firstLost: lost.slice(0, 3) }));
        ok(`R1 ${tag}: the redraw never rides the key - the vines are as they were in the letter's own frame, and the drawing moves in a later frame (not the first, within 3 s)`,
          r.key === r.a && r.frame === r.a && first >= 1, J({ a: r.a, key: r.key, frame: r.frame, firstChangedFrameAfter: first, frames: r.later.length }));
      }
    } catch (e) { ok(`A1 ${tag}: the case ran`, false, String((e && e.message) || e).slice(0, 200)); }
  }
  if (MODE === 'intake') {
    const tag = 'intake night, a line at a time';
    try {
      await app.goto('/');
      await ev(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','5'); history.replaceState(null, '', '/?intake=1&arbor2room=night#/intake'); null`);
      await app.reload(); await soft("!document.querySelector('.wz-splash')", 25000); await soft("!!document.querySelector('.wz-intake .forward-only-editor')", 25000); await sleep(1200);
      await ev("document.querySelector('.wz-intake .forward-only-editor').focus(); null"); await app.cdp('Input.insertText', { text: words(60) }); await sleep(5000);
      const worn = await soft("!!document.querySelector('.wz-rhizome-field[data-soft=true][data-patch]')", 15000);
      await ev(`(() => { const f = document.querySelector('.wz-rhizome-field'), sc = document.querySelector('.wz-intake .forward-only-editor').closest('.mode-scroll');
        const W = (window.__r3 = { on: true, edges: [], s0: sc ? sc.scrollTop : 0, sc: () => (sc ? sc.scrollTop : 0) });
        const tick = () => { if (!W.on) return; const p = f.getAttribute('data-patch'); if (p) { const b = Number(p.split(',')[3]); if (W.edges[W.edges.length - 1] !== b) W.edges.push(b); } requestAnimationFrame(tick); };
        tick(); return null; })()`);
      // ten times: a word long enough to take a line of its own (its wrap is read at the jump, by the editor's own resize), time for the line to ride up, then one read at rest. The field reads her column again on an input
      // event; her editor takes its keys itself, so the check sends that event: in her day it comes from a chrome change or the count's width, whenever those happen to move
      // SUCCESSOR (Fable, Dec 26, 9:42: the intake wears her Page's own face since L126, a word a line; fourteen words ride past 200 px). As it stood, verbatim:
      //> for (let k = 0; k < 10; k++) {
      for (let k = 0; k < 14; k++) {
        await app.cdp('Input.insertText', { text: ' ' + 'wordword'.repeat(10) + k }); await sleep(1500);
        await ev("document.body.dispatchEvent(new Event('input', { bubbles: true })); null"); await sleep(800);
      }
      const r = await ev('(window.__r3.on = false, { edges: window.__r3.edges, rode: Math.round(window.__r3.sc() - window.__r3.s0) })');
      const e = r.edges; let turns = 0;
      for (let i = 2; i < e.length; i++) if ((e[i] - e[i - 1]) * (e[i - 1] - e[i - 2]) < 0) turns += 1;
      //> ok(`R3 ${tag}: a wrap does not step the patch out and back in - ten lines typed and ridden up (more than 200 px of scroll), and the patch's bottom edge turned round at most once`,
      ok(`R3 ${tag}: a wrap does not step the patch out and back in - fourteen lines typed and ridden up (more than 200 px of scroll), and the patch's bottom edge turned round at most once`,
        worn && e.length > 0 && r.rode > 200 && turns <= 1, J({ worn, rode: r.rode, turns, edges: e }));
      const before = (await ev(READ)).patch;
      await ev("document.querySelector('.wz-intake .forward-only-editor').style.transform = 'translateY(-100px)'; null");
      await sleep(3000);
      const after = (await ev(READ)).patch;
      await ev("document.querySelector('.wz-intake .forward-only-editor').style.transform = ''; null");
      const foot = (q) => (q ? Number(q.split(',')[3]) : null);
      ok(`R3c ${tag}: the edge still comes in - her column drawn 100 px higher, and the patch's bottom edge follows it up by a step or more`,
        foot(before) != null && foot(after) != null && foot(after) <= foot(before) - 96, J({ before, after }));
    } catch (e) { ok(`R3 ${tag}: the case ran`, false, String((e && e.message) || e).slice(0, 200)); }
  }
}, { label: 'rhizome-d4' });

// eslint-disable-next-line no-console
console.log(JSON.stringify(checks, null, 2));
const pass = checks.length > 0 && checks.every((c) => c.pass);
// eslint-disable-next-line no-console
console.log(pass ? `\nRHIZOME-D4 VERIFY: PASS (${checks.length} checks)` : `\nRHIZOME-D4 VERIFY: FAIL - ${checks.filter((c) => !c.pass).length}/${checks.length} failed`);
process.exit(pass ? 0 : 1);

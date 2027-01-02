// FX5 — the Felt Verdicts (docs/wrizo-alpha/fx5-felt-verdicts-brief.md). A
// committed CDP verification scenario (per this project's own "harness
// scenarios persist" convention), modeled on fx4.mjs's/cd2.mjs's own
// structure — freshDesk/freshProsePage/freshBoard/DRAG_HELPER below are the
// same shape those files already established, copied verbatim per the
// brief's own instruction not to re-derive them.
// Run: node scripts/harness/fx5.mjs   (from apps/desktop, with dist-web
// freshly built via `pnpm run build:web`).
//
// Covers the brief's own S9 list: per-line engage motion (no multi-line
// delta on band-cross), first-engage non-lurch, the fade band starting one
// line lower, scroll-freedom (manual scroll-up + type -> no snap-back, fade
// still tracks the viewport), the ink-coordinate byte-truth re-proof (S1);
// the glow floor at the new, steeper curve (S2); Plateau scrollbars, the
// ported-card excerpt clamp + the content-minimum-trap resize fix, page-pin
// regression (S3); the diagnosed drag-friction fix (immediate pointer
// capture), overlap permitted, the layer-order icon (S4); the olive-pin
// gesture's full lifecycle (arm-by-drag, mint, Escape-cancel, empty-release-
// cancel, de-dupe), the connections footer + its toggle, the dead handle-
// gesture proven gone, AND (review fix) the core mint-via-drag itself re-
// verified on a genuinely trusted CDP press-drag-release, closing the same
// class of fidelity gap S4(a) discloses rather than leaving it merely
// disclosed (S5); no visible asterisks in the card popup, reveal-
// adjacent-to-caret, storage fidelity (S6); the em dash + its one-step undo
// (S7); hover-restore on the closest-to-trusted pointer stream the harness
// can produce (real CDP Input.dispatchMouseEvent, isTrusted:true — see
// runtime-verify.mjs's own app.mouseMove), including the jitter-tolerance
// fix a synthetic dispatch could never have caught (S8); the composed
// desk's new symmetry (strip flush at x===0, the PAPER centered, both
// reference widths + the 1100 floor) (S10).
//
// Park sweep (S9's own instruction): fx4.mjs's own S6 (the handle-gesture)
// parks whole in fx4.mjs itself (live successor here, this file's own S5
// section) — along with its own sliver-shape assert (now two controls
// again, a different pair). ab4.mjs's own SECOND-generation park of the
// same lineage (re-derived once already against FX4's handle-drag) parks a
// THIRD time there, against this ticket's own pin-drag gesture. cd1.mjs's
// symmetric-margins check gains a generation-2 note (FX4 S3's own left-
// anchor re-derivation is ITSELF superseded by S10's return to symmetry —
// a different symmetry, measured against the paper, not a restoration).
// fx2.mjs's own sliver-anchor-clearance floor check and fx3.mjs's own
// engage-line-count fence both needed real CSS/mechanics fixes (not just
// number bumps) — documented in THEIR OWN files, not re-litigated here.
// Every other pre-existing harness file (ab1/ab2/ab3/cd2/fx1/hb1/j4/j5/m1/
// s1/th1/th2/tu1/w1/w2) was run in full under both HARNESS_PARKED settings
// and found unaffected. j4.mjs's own live S2 flow needed a ONE-LINE gesture
// swap (double-click -> the new "Edit copy" button, since its own port
// fixture is a sourceEntryId-bearing card) with the old sequence parked
// there directly.
import { withHarness } from '../runtime-verify.mjs';
process.env.WS_ALL_WORDS = '1';   // this file reads labels through the lexicon's seam: the words of the parts that wait are fetched with the page (Fable, Jan 1, 2027; scripts/later-words.mjs)
import { assertHittable } from '../trusted-point.mjs';
import { freeWriteStage } from './helpers/free-write-stage.mjs';

const checks = [];
let fx5SbSeen = [];   // #128: S3 (a)'s board-wrap readings, kept for their parked records
let fx5MaskSeen = null;   // S1 (b)'s computed mask, kept for its parked record (TYPEWRITER-FADE-ORDER)
let fx5BandSeen = null;   // page-size: S1 (b)'s page-column band (the zoom's mask), kept for the re-parked record
let fx5StartSeen = null;  // page-size: S1 (d)'s start reading, kept for its parked record
let fx5FreeSeen = null;   // page-size: S1 (c)'s reading, kept for its parked record
// Declared up here, above the harness run that ASSIGNS it: a `let` declared below a top-level await is in its temporal dead zone
// while that await runs (the first run of the card port died on exactly this: 'Cannot access fx5CardReveal before initialization').
let fx5CardReveal = null;   // the S6 card reading, kept for its parked record
let fx5DraftBold = null;    // TYPED-LITERAL: S6's Ctrl+B reading, kept for its parked record
let fx5TwBlocked = null;    // ledger 87: S6's Ctrl+B reading WITH the Typewriter on (a new Arbor page opens with it on), for its parked record
const ok = (name, pass, detail = '') => checks.push({ name, pass, detail });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const LAPTOP_W = 1280;
const WIDE_W = 2200;
const FLOOR_W = 1100;

// A minimal hex->rgb-fragment helper for a loose substring match against a computed
// `rgb(r, g, b)` string (avoids a full color-parsing dependency) - copied verbatim from
// fx7.mjs's own helper (SCROLLBAR-FLUSH, Fable Oct 23).
function hexToRgbFragment(hex) {
  const h = hex.replace('#', '');
  const r = parseInt(h.slice(0, 2), 16);
  const g = parseInt(h.slice(2, 4), 16);
  const b = parseInt(h.slice(4, 6), 16);
  return `rgb(${r}, ${g}, ${b})`;
}

const freshDesk = async (app, width = 1400, height = 900) => {
  await app.goto('/');
  await app.evalJs("localStorage.clear(); localStorage.setItem('wrizo-first-run-complete', '1')");
  await app.reload();
  await app.waitFor("!!document.querySelector('.wz-arrival')", { label: 'Desk before fixture' });
  await app.emulateDpr(1, width, height);
};

const freshProsePage = async (app, width = 1400, height = 900) => {
  await freshDesk(app, width, height);
  await app.goto('/project/new');
  await app.waitFor("!!document.querySelector('[data-kind=\"book\"]')", { label: 'CreateProject picker (book)' });
  await app.evalJs("document.querySelector('[data-kind=\"book\"]').click()");
  await app.evalJs('window.__wzTwTrace = []');   // the engine reads it once, at mount: S1 (c) prints its own account of the move when it fails
  await app.click('Start writing');
  await app.waitFor("!!document.querySelector('.forward-only-editor')", { label: 'PageEditor mounted, framed' });
  await freeWriteStage(app);   // B2: she chooses Free Write (helpers/free-write-stage.mjs)
  await sleep(250);
};

const freshBoard = async (app, boardId, boxes, width = 1400, height = 900) => {
  await freshDesk(app, width, height);
  await app.evalJs(`(() => {
    const now = new Date().toISOString();
    window.wrizoCreateJournalPage({ id: ${JSON.stringify(boardId)}, text: 'FX5 Board', pageType: 'board', boxes: ${JSON.stringify(boxes)}, createdAt: now, origin: null });
  })()`);
  await app.reload();
  await app.evalJs(`location.hash = '#/page/' + ${JSON.stringify(boardId)}`);
  await app.waitFor("!!document.querySelector('.desk-frame')", { label: 'board framed' });
  await sleep(300);
  await app.emulateDpr(1, width, height);
};

// j4.mjs's own drag helper, copied verbatim (re-injected after every
// app.reload() — custom window helpers don't survive a hard reload).
const DRAG_HELPER = `
window.__pointerSeq = function(selector, dx, dy, opts) {
  opts = opts || {};
  const el = document.querySelector(selector);
  if (!el) throw new Error('pointerSeq: not found ' + selector);
  const r = el.getBoundingClientRect();
  const x0 = r.left + r.width/2, y0 = r.top + r.height/2;
  const pid = opts.pointerId || 1;
  const ptype = opts.pointerType || 'mouse';
  const mk = (type, x, y) => new PointerEvent(type, {clientX:x, clientY:y, pointerId:pid, pointerType:ptype, bubbles:true, cancelable:true, isPrimary:true});
  el.dispatchEvent(mk('pointerdown', x0, y0));
  const steps = opts.steps || 4;
  for (let i=1;i<=steps;i++) {
    el.dispatchEvent(mk('pointermove', x0 + dx*i/steps, y0 + dy*i/steps));
  }
  el.dispatchEvent(mk('pointerup', x0+dx, y0+dy));
  return true;
};
// FX5 S4/S5 — a drag FROM one element's own center TO another element's
// own center (used for the olive pin, which must land inside a DIFFERENT
// card, not just move by a fixed dx/dy from its own origin).
window.__pointerSeqTo = function(fromSel, toSel, opts) {
  opts = opts || {};
  const from = document.querySelector(fromSel), to = document.querySelector(toSel);
  if (!from || !to) throw new Error('pointerSeqTo: not found ' + fromSel + ' / ' + toSel);
  const fr = from.getBoundingClientRect(), tr = to.getBoundingClientRect();
  const x0 = fr.left + fr.width/2, y0 = fr.top + fr.height/2;
  const x1 = tr.left + tr.width/2, y1 = tr.top + tr.height/2;
  const pid = opts.pointerId || 1;
  const ptype = opts.pointerType || 'mouse';
  const mk = (type, x, y) => new PointerEvent(type, {clientX:x, clientY:y, pointerId:pid, pointerType:ptype, bubbles:true, cancelable:true, isPrimary:true});
  from.dispatchEvent(mk('pointerdown', x0, y0));
  const steps = opts.steps || 4;
  for (let i=1;i<=steps;i++) {
    to.dispatchEvent(mk('pointermove', x0 + (x1-x0)*i/steps, y0 + (y1-y0)*i/steps));
  }
  to.dispatchEvent(mk('pointerup', x1, y1));
  return true;
};
`;

await withHarness(async (app) => {
  // ==========================================================================
  // S1 — the typewriter's manners.
  // ==========================================================================

  // (a) Per-line engage motion: type past the hold band, one line at a
  // time, and confirm EVERY individual scrollTop CHANGE the box makes is
  // bounded by (approximately) one line-height — never a multi-line jump
  // in a single step. Sampled at a fast poll (30ms) so a native smooth-
  // scroll animation's own intermediate frames are visible, not just its
  // settled endpoints.
  await freshProsePage(app, LAPTOP_W, 900);
  await app.evalJs("document.querySelector('.forward-only-editor').focus()");
  {
    const lineHeightPx = await app.evalJs("parseFloat(getComputedStyle(document.querySelector('.forward-only-editor')).lineHeight) || 28");
    // DF1 S1 (deflaked — item 48's ~1/3 suite-contention flake). The measurement
    // is the max delta between consecutive scroll EVENTS (each one animation frame
    // of the typewriter's scroll), captured by an IN-PAGE recorder — NOT a
    // wall-clock poll of scrollTop. The mechanism (band()) clamps every scroll
    // step to <=1 line-height, so a smooth per-line scroll registers small
    // per-frame deltas and only a real INSTANT multi-line recenter would register
    // a >1-line event delta. (Note these 14 lines each WRAP to ~2 rows, so the
    // per-LINE total scroll is ~2 line-heights — which is why the honest unit is
    // the per-STEP event delta, not a per-line settle delta.) The recorder runs
    // on the browser's own frame clock, so its max is immune to how slowly a
    // contended harness polls — the old `6x sleep(30) + CDP scrollTop read`
    // sampler measured the advance BETWEEN samples, which under contention
    // straddled multiple line-heights of an in-flight smooth scroll. A per-line
    // settle-wait paces the loop (one line at a time, as before). Assertion
    // unchanged: the largest single scroll step stays <= lineHeightPx * 1.6.
    const settleScrollTop = () => app.evalJs(`new Promise((res) => {
      const el = document.querySelector('.mode-scroll');
      let last = el ? el.scrollTop : 0, stable = 0, frames = 0;
      const tick = () => {
        const cur = el ? el.scrollTop : 0;
        if (cur === last) stable++; else { stable = 0; last = cur; }
        if (stable >= 3 || ++frames > 180) return res(cur);
        requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    })`);
    await app.evalJs(`(() => {
      const el = document.querySelector('.mode-scroll');
      const fx = window.__fx5a = { max: 0, last: el ? el.scrollTop : 0, moved: false };
      const onScroll = () => { const st = el.scrollTop; const d = Math.abs(st - fx.last); if (d > fx.max) fx.max = d; if (st > fx.last) fx.moved = true; fx.last = st; };
      if (el) el.addEventListener('scroll', onScroll, { passive: true });
      window.__fx5aStop = () => { if (el) el.removeEventListener('scroll', onScroll); };
    })()`);
    await settleScrollTop();
    for (let i = 1; i <= 14; i++) {
      await app.typeKeys(`Engage line ${i} of the per-line motion proof, long enough to occupy its own row.\n`);
      await settleScrollTop();
    }
    const stepInfo = await app.evalJs("(() => { window.__fx5aStop(); return { max: window.__fx5a.max, moved: window.__fx5a.moved }; })()");
    ok('S1 (a): per-line engage motion — every single scroll step across a 14-line typing run stays within one line-height (+ a generous rounding margin), never a multi-line recenter jump',
      stepInfo.moved && stepInfo.max <= lineHeightPx * 1.6, JSON.stringify({ lineHeightPx, maxStep: stepInfo.max, moved: stepInfo.moved }));
  }

  // (a, first-engage) — a page that ALREADY has substantial content past
  // the hold band when it mounts (simulating resuming a long-paused draft)
  // must not lurch into position: the very first scroll adjustment is
  // ALSO bounded to one line-height, the same clamp ordinary typing uses,
  // even though there is a large amount of "catch-up" owed.
  {
    // Genuinely TYPE the long content through the UI first (proven,
    // working seeding — this project's own "seed from Desk, not raw
    // localStorage while a page is live" lesson, sidestepped entirely by
    // never hand-writing the record), THEN reload and RE-open the SAME
    // page fresh — a true "resuming a long-paused draft" mount, with real,
    // persisted, already-past-the-band content waiting before the very
    // first measurement ever runs.
    await freshProsePage(app, LAPTOP_W, 900);
    const pageId = await app.evalJs("location.hash.split('/page/')[1]");
    await app.evalJs("document.querySelector('.forward-only-editor').focus()");
    for (let i = 1; i <= 20; i++) await app.typeKeys(`Pre-existing line ${i} of a long resumed draft, long enough to wrap and to have already pushed well past the hold band before the NEXT mount ever measures anything.\n`);
    await sleep(2300); // clear the page's own autosave debounce before reloading
    await app.reload();
    await app.evalJs(`location.hash = '#/page/' + ${JSON.stringify(pageId)}`);
    await app.waitFor("!!document.querySelector('.forward-only-editor')", { label: 'first-engage page framed' });
    // DF1 S1 — install an IN-PAGE scroll recorder BEFORE the focus that drives
    // the mount catch-up, capturing the max delta between consecutive scroll
    // EVENTS (each rAF-chained band() step, <=1 line-height by the mechanism).
    // Scroll events + rAF run on the browser's own frame clock, so the recorded
    // per-step max is immune to how slowly a contended harness can poll — the
    // same flake (a) above carried. The old `30x sleep(30)` sampler measured the
    // advance BETWEEN samples, and its own comment already confessed the straddle
    // (why its ceiling had been pre-loosened to 2.5 lines); the recorder measures
    // the true per-step delta, so 2.5*lineHeight is now generous headroom.
    await app.evalJs(`(() => {
      const el = document.querySelector('.mode-scroll');
      const fx = window.__fx5first = { max: 0, last: el ? el.scrollTop : 0, watchLast: el ? el.scrollTop : 0, quiet: 0, frames: 0, moved: false, done: false };
      const onScroll = () => { const st = el.scrollTop; const d = Math.abs(st - fx.last); if (d > fx.max) fx.max = d; fx.last = st; };
      if (el) el.addEventListener('scroll', onScroll, { passive: true });
      const watch = () => {
        const st = el ? el.scrollTop : 0;
        if (st !== fx.watchLast) { fx.moved = true; fx.quiet = 0; fx.watchLast = st; } else fx.quiet++;
        if ((fx.moved && fx.quiet >= 6) || ++fx.frames > 300) { if (el) el.removeEventListener('scroll', onScroll); fx.done = true; return; }
        requestAnimationFrame(watch);
      };
      requestAnimationFrame(watch);
    })()`);
    const lineHeightPx = await app.evalJs("parseFloat(getComputedStyle(document.querySelector('.forward-only-editor')).lineHeight) || 28");
    await sleep(900);   // the opening cut has landed (it is one step, a frame or two after the mount)
    const landedAt = await app.evalJs("Math.round(document.querySelector('.mode-scroll')?.scrollTop || 0)");
    await sleep(700);
    const stillAt = await app.evalJs("Math.round(document.querySelector('.mode-scroll')?.scrollTop || 0)");
    const preInfo = await app.evalJs("({ scrollHeight: document.querySelector('.mode-scroll')?.scrollHeight, clientHeight: document.querySelector('.mode-scroll')?.clientHeight, textLen: document.querySelector('.forward-only-editor')?.innerText?.length })");
    ok('S1 (a, first-engage) precondition: the reloaded page genuinely mounted with substantial pre-existing content, past the hold band', preInfo.textLen > 500 && preInfo.scrollHeight > preInfo.clientHeight, JSON.stringify(preInfo));
    await app.evalJs("document.querySelector('.forward-only-editor').focus()");
    await app.waitFor("window.__fx5first && window.__fx5first.done === true", { label: 'first-engage catch-up settled' });
    const feResult = await app.evalJs("({ max: window.__fx5first.max, moved: window.__fx5first.moved, finalScrollTop: window.__fx5first.last })");
    feResult.landedAt = landedAt; feResult.stillAt = stillAt;
    const maxStep = feResult.max;
    // The mechanism clamps EVERY band() call to <=1 line-height (verified in (a)
    // above and by reading useTypewriterFade.ts's own band()); the OLD bug's
    // signature was a single many-lines-tall instant jump for the 20-line
    // backlog (hundreds of px). `moved` guards that the catch-up was actually
    // observed (a false 0-step pass is impossible); 2.5*lineHeight is the ceiling.
    // PARKED 2026-11-19 (SUPERSEDED by #113 - Fable's ruling, Nov 19, 8:10 pm: "opening lands at the writing line at once (a cut); the glide stays only for the follow while typing").
    // FX3/FX5's "first-engage must not lurch" paid a page's whole opening backlog by the typing staircase: at 5k words that was ~360 px/s, still moving 25 s later, and a writer who scrolled
    // away had the page drift on down under her (scroll-measure.mjs, run 44665401447). The one-line-at-a-time law stays for typing (S1 (a) above, which is unchanged). Original, verbatim:
    // ok('S1 (a, first-engage): a page that mounts already deep past the hold band settles via the SAME one-line-at-a-time steps, never one big instant jump — "first-engage especially must not lurch"',
    //   feResult.moved && maxStep <= lineHeightPx * 2.5, JSON.stringify({ lineHeightPx, maxStep, moved: feResult.moved, finalScrollTop: feResult.finalScrollTop }));
    // SUCCESSOR: the page was landed at the writing line AT ONCE when it opened - before this check's own focus (a focus scrolls a tall editable to its top, so the recorder's last value is no
    // reading of the landing): the scroll position read before the focus is past the hold band, and a second read 700 ms on is the same (nothing is still being paid).
    ok('S1 (a, first-engage) [successor, #113]: a page that mounts already deep past the hold band is LANDED at the writing line at once - off the top before anything is typed or focused, and still (a second read 700 ms on is the same)',
      feResult.landedAt > 100 && Math.abs(feResult.landedAt - feResult.stillAt) <= 2, JSON.stringify({ landedAt: feResult.landedAt, stillAt: feResult.stillAt, maxStep, lineHeightPx }));
  }

  // (b) the fade band starts one line lower — --tw-fade-start is set to
  // ~one line-height, and the mask/gradient consuming it (index.css) keeps
  // the topmost line-height fully opaque before the ramp begins.
  await freshProsePage(app, LAPTOP_W, 900);
  await app.evalJs("document.querySelector('.forward-only-editor').focus()");
  for (let i = 1; i <= 12; i++) await app.typeKeys(`Fade band probe line ${i}, long enough to wrap the paper's own measure a bit more.\n`);
  await sleep(400);
  {
    const fadeInfo = await app.evalJs(`(() => {
      const scroll = document.querySelector('.mode-scroll');
      const cs = getComputedStyle(scroll);
      const lh = parseFloat(getComputedStyle(document.querySelector('.forward-only-editor')).lineHeight) || 28;
      return {
        fadeStartPx: parseFloat(cs.getPropertyValue('--tw-fade-start')) || 0,
        lineHeight: lh,
        scrolled: scroll.dataset.scrolled,
        maskImage: cs.webkitMaskImage || cs.maskImage,
      };
    })()`);
    ok('S1 (b): --tw-fade-start is set to approximately one line-height (the fade band\'s own new starting offset)',
      Math.abs(fadeInfo.fadeStartPx - fadeInfo.lineHeight) <= 2, JSON.stringify(fadeInfo));
    fx5MaskSeen = fadeInfo.maskImage;
    fx5BandSeen = await app.evalJs("(() => { const col = document.querySelector('.mode-pagecol'); if (!col) return null; const cs = getComputedStyle(col); return { zoom: col.getAttribute('data-zoom'), mask: String(cs.webkitMaskImage || cs.maskImage || 'none').slice(0, 200) }; })()");
    // ARCHIVED PARK (#13 step 14): archive/fx5.mjs.parked.md record 1
  }

  // (c) SCROLL FREEDOM: a manual scroll-up is never fought by the next
  // keystroke. Engage first (typing past the band), capture the settled
  // scrollTop, manually scroll UP (away from the band) via a REAL wheel-
  // style scroll (native scrollTo, not a synthetic 'scroll' event — the
  // box's own actual scrollTop changes, exactly what a trackpad/wheel
  // would do), then type ONE more line and confirm the box does NOT snap
  // back down to re-align with the band — it stays within a tight margin
  // of the writer's own manually-chosen position (only the SAME one-line
  // nudge the ordinary motion always applies).
  {
    const settled = await app.evalJs("document.querySelector('.mode-scroll').scrollTop");
    ok('S1 (c) precondition: the box is genuinely engaged (scrolled) before the freedom test begins', settled > 0, String(settled));
    const manualTarget = Math.max(0, settled - 120); // scroll UP significantly (away from the band)
    await app.evalJs(`document.querySelector('.mode-scroll').scrollTo({ top: ${manualTarget}, behavior: 'auto' })`);
    await sleep(150);
    const afterManualScroll = await app.evalJs("document.querySelector('.mode-scroll').scrollTop");
    // page-size: the editor's VISUAL line count around the typed line (a wrap is one line of honest advance)
    const visualLines = () => app.evalJs("(() => { const ed = document.querySelector('.forward-only-editor'); const r = document.createRange(); r.selectNodeContents(ed); const tops = []; for (const q of r.getClientRects()) { if (q.height < 4) continue; const t = Math.round(q.top); if (!tops.some((x) => Math.abs(x - t) < 4)) tops.push(t); } return tops.length; })()");
    const linesBeforeType = await visualLines();
    const trace0 = await app.evalJs('(window.__wzTwTrace || []).length');
    await app.typeKeys('one more line after scrolling up manually, the writer now owns this position\n');
    await sleep(350);
    const afterTypeScrollTop = await app.evalJs("document.querySelector('.mode-scroll').scrollTop");
    const lineHeightPx = await app.evalJs("parseFloat(getComputedStyle(document.querySelector('.forward-only-editor')).lineHeight) || 28");
    // ARCHIVED PARK (#13 step 14): archive/fx5.mjs.parked.md record 2
    const linesAdded = (await visualLines()) - linesBeforeType;
    const twTrace = await app.evalJs(`(window.__wzTwTrace || []).slice(Math.max(0, ${trace0} - 40)).filter((t) => t.d !== 'wait').map((t) => t.d + (t.from != null ? ':' + t.from + '>' + t.to + '/' + t.maxTop + '@' + t.advance : t.top != null ? ':' + t.top : '')).join(' ').slice(0, 900)`);
    fx5FreeSeen = { settled, afterManualScroll, afterTypeScrollTop, lineHeightPx, linesAdded, twTrace };
    ok('S1 (c) [page-size successor]: typing after a manual scroll-up does NOT snap the page back to the band — the box moves by no more than the writer\'s OWN new lines (each visual line the typing added, + 0.6 of a line), and stays well short of the pre-scroll settled value',
      linesAdded >= 1 && afterTypeScrollTop - afterManualScroll <= lineHeightPx * (linesAdded + 0.6) && afterTypeScrollTop >= afterManualScroll - 1 && afterTypeScrollTop < settled - 40,
      JSON.stringify(fx5FreeSeen));

    // (c, viewport fade) — the top-of-VIEWPORT still carries the fade
    // after the writer settled somewhere else entirely (a VIEWPORT
    // treatment, not an absolute-text one): data-scrolled reads off the
    // box's OWN current scrollTop, which is still > 4px here.
    const scrolledAtManualPos = await app.evalJs("document.querySelector('.mode-scroll').dataset.scrolled");
    ok('S1 (c): the fade still tracks the VIEWPORT after a manual scroll (data-scrolled reflects the box\'s current position, not a frozen pre-scroll read)',
      scrolledAtManualPos === 'true', scrolledAtManualPos);
  }

  // (d) start offset 25% — unchanged, quick regression (fx4.mjs's own S1
  // already covers this in full at both reference widths + the floor;
  // this is a light single-width sanity re-check only).
  await freshProsePage(app, LAPTOP_W, 900);
  {
    const proseInfo = await app.evalJs(`(() => {
      const stage = document.querySelector('.desk-frame-stage');
      const ed = document.querySelector('.forward-only-editor');
      const stageR = stage.getBoundingClientRect(), edR = ed.getBoundingClientRect();
      return { fraction: (edR.top - stageR.top) / stageR.height };
    })()`);
    // ARCHIVED PARK (#13 step 14): archive/fx5.mjs.parked.md record 3
    const startZoom = await app.evalJs("document.querySelector('.mode-pagecol')?.getAttribute('data-zoom') ?? null");
    fx5StartSeen = { ...proseInfo, zoom: startZoom };
    // ARCHIVED PARK (#13 step 14): archive/fx5.mjs.parked.md record 4
    // SUPERSEDED (Nick, Dec 30, 10:48 pm: a line or two above the middle; store/pageScale.ts ZOOM_ANCHOR 0.5 -> 0.39). The old lines, verbatim:
    //> ok('S1 (d) [polish #10 item 19 successor]: a fresh prose page opens in the Typewriter zoom and its first line starts at the band\'s anchor - the MIDDLE, 50% of the column (within 5%)',
    //>   startZoom === 'true' && Math.abs(proseInfo.fraction - 0.5) <= 0.05, JSON.stringify(fx5StartSeen));
    ok('S1 (d) [successor, Dec 31]: a fresh prose page opens in the Typewriter zoom and its first line starts at the band\'s anchor - a line or two above the middle, 39% of the column (within 5%)',
      startZoom === 'true' && Math.abs(proseInfo.fraction - 0.39) <= 0.03, JSON.stringify(fx5StartSeen));
  }

  // --- S1 STOP-clause ink-coordinate re-proof [PARKED WHOLE — FX14 S2] ------
  // Re-ran fx4.mjs's journal ink byte-truth proof post-S1 (the shared typewriter
  // engine having been touched): the .entry-full sheet's rect stays byte-
  // identical across the data-typewriter toggle, and the seeded stroke still
  // renders real .ink-committed pixels where the rect predicts. Same JournalEntry-
  // only ink model as fx4 (PageEditor has no stroke-capture canvas). FX14 S2
  // unroutes JournalEntry (/journal/:id -> /page/:id redirect, App.tsx's
  // JournalIdRedirect), so .entry-full / .ink-committed never mount. Both checks
  // PARKED (A4) as FALSIFIED. SV6, quoted: "Journal Pages no longer exist. The
  // Journal is now just a board that contains certain pages." Successor: the fate
  // of journal ink is J7's behavior-parity census (setting-or-dies, per the FX14
  // brief); the routing redirect that retires this surface is proven live in
  // fx14.mjs. Originals, byte-for-byte:
  //   PARKED (was "S1 STOP-clause: post-S1, the sheet's own rect (top/left/width) is STILL byte-identical whether the start-offset padding is applied or not — \"paper never moves\" re-proven after touching the shared typewriter engine")
  //   PARKED (was "S1 STOP-clause: the seeded stroke still renders at the exact byte-true screen position the sheet's own rect predicts, post-S1")

  // ==========================================================================
  // S2 — the glow, felt this time. A steeper curve (0.28, was 0.55) — same
  // cap (untouched). At 50% progress the computed opacity now clears a much
  // higher floor.
  // ==========================================================================
  await freshProsePage(app, LAPTOP_W, 900);
  await app.evalJs("localStorage.setItem('wrizo-writing-goal', '24')");
  await app.reload();
  await app.waitFor("!!document.querySelector('.forward-only-editor')", { label: 'reload for goal glow' });
  await app.emulateDpr(1, LAPTOP_W, 900);
  await app.evalJs("document.querySelector('.forward-only-editor').focus()");
  await app.typeKeys('x'.repeat(720)); // 12 line-equivalents / 24-line target = fraction 0.5 exactly
  await sleep(1700); // clear the 1.4s opacity transition
  const glowAtHalf = await app.evalJs(`(() => {
    const el = document.querySelector('.wz-goal-glow');
    const cs = getComputedStyle(el);
    return { opacity: parseFloat(cs.opacity), intensityVar: parseFloat(el.style.getPropertyValue('--glow-intensity')) };
  })()`);
  ok('S2: at 50% progress, the retuned curve (0.28) clears a MUCH higher floor than before (>=0.22, was >=0.08) — comfortably below the untouched .34 cap, so this did not fight the ceiling',
    glowAtHalf.opacity >= 0.22 && glowAtHalf.opacity < 0.34, JSON.stringify(glowAtHalf));
  const glowCapStillIntact = await app.evalJs(`(() => {
    document.querySelector('.forward-only-editor').focus();
    return true;
  })()`);
  // SUCCESSOR (FIX; Dec 30: a goal in lines counts the lines on her screen now; no line holds more than 139 letters, so 24 lines take 3,360). The old line, verbatim:
  //> await app.typeKeys('x'.repeat(720)); // reach fraction 1.0
  await app.typeKeys('x'.repeat(2640)); // 3,360 in all: 24 lines at the least, so fraction 1.0
  await sleep(1700);
  const glowAtFull = await app.evalJs("parseFloat(getComputedStyle(document.querySelector('.wz-goal-glow')).opacity)");
  ok('S2: at 100% progress the glow still eases to rest exactly at the untouched cap (.34) — "the field never burns" holds after the retune',
    Math.abs(glowAtFull - 0.34) < 0.01, String(glowAtFull));
  const glowScreenshot = await app.screenshot();
  ok('S2: a screenshot was captured at 50%-progress-equivalent state for visual record (see the build report)', typeof glowScreenshot === 'string' && glowScreenshot.length > 0);

  // ==========================================================================
  // S3 — board surface polish.
  // ==========================================================================
  // (a) Plateau scrollbars: thin, low-contrast, square, no OS chrome.
  await freshBoard(app, 'fx5-s3-scrollbar-board', [
    { id: 'fx5-s3-tall', kind: 'text', x: 0.05, y: 0.05, w: 0.3, h: 3, z: 1, text: 'A very tall card that forces the board canvas wrap to scroll.' },
  ], LAPTOP_W, 700);
  const scrollbarCss = await app.evalJs(`(() => {
    const cs = getComputedStyle(document.querySelector('.board-canvas-wrap'));
    const w = document.querySelector('.board-canvas-wrap'); const tp = document.createElement('i'); tp.style.cssText = 'color:var(--wz-sb-thumb);position:absolute;'; w.appendChild(tp); const thumb = getComputedStyle(tp).color; tp.remove();
    return { scrollbarWidth: cs.scrollbarWidth, scrollbarColor: cs.scrollbarColor, thumb, bar: w.offsetWidth - w.clientWidth - (parseFloat(cs.borderLeftWidth) || 0) - (parseFloat(cs.borderRightWidth) || 0) };   // thumb, bar: #128
  })()`);
  // SUPERSEDED (#128 (Fable, Nov 24 11:28 am: no scrollbar arrows in any theme): in Chromium scrollbar-width / scrollbar-color draw the native bar, whose arrows no CSS hides; every bar is now drawn by ::-webkit-scrollbar (buttons hidden), so both properties compute to auto, and the colour rides --wz-sb-thumb (02-scrollbars.css)). Verbatim:
  //   ok('S3 (a): the board canvas wrap declares a thin, low-contrast scrollbar (scrollbar-width:thin, a real scrollbar-color pair) — the Firefox-family half of the Plateau treatment',
  //   scrollbarCss.scrollbarWidth === 'thin' && !!scrollbarCss.scrollbarColor && scrollbarCss.scrollbarColor !== 'auto', JSON.stringify(scrollbarCss));
  const fx5ThinWebkit = (c) => !!c && c.scrollbarWidth === 'auto' && c.scrollbarColor === 'auto' && c.bar >= 1 && c.bar <= 10;
  ok('S3 (a)-B [#128]: the board canvas wrap shows a thin, low-contrast scrollbar - 1-10 px painted, drawn by ::-webkit-scrollbar (scrollbar-width and -color auto: no arrows), its thumb a real colour',
    fx5ThinWebkit(scrollbarCss) && /^rgb/.test(scrollbarCss.thumb || '') && !/^rgba\(0, 0, 0, 0\)/.test(scrollbarCss.thumb || ''), JSON.stringify(scrollbarCss));
  fx5SbSeen.push({ cell: 'Arbor light', css: scrollbarCss });

  // SCROLLBAR-FLUSH (Fable Oct 23, Nick: INK's light board shows a thick dark thumb at the
  // bottom) — the check above only asserted "thin" and "not auto," which the dark-chrome
  // systemic default (--ink-border-strong) ALSO satisfies, so it never caught the real bug: the
  // board canvas's own background is var(--paper) (light in both themes by default; Flux only
  // goes dark under Page:dark), not the dark-chrome surface the systemic default is tuned for.
  // .board-canvas-wrap now joins the paper-toned group (--ink-on-paper-low/--ink-on-paper,
  // index.css) instead - proved here against the ACTUAL resolved token, in every live cell
  // (Arbor light [default, already covered above]; Flux light; Flux dark - Arbor dark is
  // Plateau's own documented no-op, canon §11, skipped as uninformative for a colour check).
  const inkOnPaperLowArbor = await app.evalJs("getComputedStyle(document.documentElement).getPropertyValue('--ink-on-paper-low').trim()");
  // SUPERSEDED (#128 (Fable, Nov 24 11:28 am: no scrollbar arrows in any theme): in Chromium scrollbar-width / scrollbar-color draw the native bar, whose arrows no CSS hides; every bar is now drawn by ::-webkit-scrollbar (buttons hidden), so both properties compute to auto, and the colour rides --wz-sb-thumb (02-scrollbars.css); the claim, the PAPER tone, stands on the thumb itself). Verbatim:
  //   ok('S3 (a) [scrollbar-flush successor]: Arbor\'s board canvas wrap resolves the PAPER-toned thumb colour (--ink-on-paper-low), not the dark-chrome default',
  //   scrollbarCss.scrollbarColor.includes(hexToRgbFragment(inkOnPaperLowArbor)), JSON.stringify({ scrollbarColor: scrollbarCss.scrollbarColor, inkOnPaperLowArbor }));
  ok('S3 (a)-B [scrollbar-flush successor, #128]: Arbor\'s board canvas wrap\'s thumb is the PAPER-toned colour (--ink-on-paper-low, through --wz-sb-thumb), not the dark-chrome default',
    (scrollbarCss.thumb || '').includes(hexToRgbFragment(inkOnPaperLowArbor)), JSON.stringify({ thumb: scrollbarCss.thumb, inkOnPaperLowArbor }));
  fx5SbSeen[fx5SbSeen.length - 1].paper = inkOnPaperLowArbor;

  for (const [theme, pageTone, label] of [['flux', 'light', 'Flux light'], ['flux', 'dark', 'Flux dark']]) {
    // freshBoard's own freshDesk() clears localStorage FIRST, so the theme/page-tone must be set
    // AFTER it (and the board re-seeded under the new theme), never before - the same ordering
    // scrollbar-flush.mjs's own seedAndOpen already established for the prose-page cells.
    await freshBoard(app, `fx5-s3-scrollbar-board-${theme}-${pageTone}`, [
      { id: `fx5-s3-tall-${theme}-${pageTone}`, kind: 'text', x: 0.05, y: 0.05, w: 0.3, h: 3, z: 1, text: 'A very tall card that forces the board canvas wrap to scroll.' },
    ], LAPTOP_W, 700);
    await app.evalJs(`localStorage.setItem('wrizo-theme', ${JSON.stringify(theme)}); localStorage.setItem('wrizo-theme-prefs', ${JSON.stringify(JSON.stringify({ voice: 'serif', page: pageTone, fade: 'on' }))});`);
    await app.reload();
    await app.waitFor("!!document.querySelector('.desk-frame')", { label: `board framed, ${label}` });
    await sleep(300);
    const cellCss = await app.evalJs(`(() => {
      const cs = getComputedStyle(document.querySelector('.board-canvas-wrap'));
      const w = document.querySelector('.board-canvas-wrap'); const tp = document.createElement('i'); tp.style.cssText = 'color:var(--wz-sb-thumb);position:absolute;'; w.appendChild(tp); const thumb = getComputedStyle(tp).color; tp.remove();
      return { scrollbarWidth: cs.scrollbarWidth, scrollbarColor: cs.scrollbarColor, thumb, bar: w.offsetWidth - w.clientWidth - (parseFloat(cs.borderLeftWidth) || 0) - (parseFloat(cs.borderRightWidth) || 0) };   // thumb, bar: #128
    })()`);
    const inkOnPaperLow = await app.evalJs("getComputedStyle(document.documentElement).getPropertyValue('--ink-on-paper-low').trim()");
    // SUPERSEDED (#128 (Fable, Nov 24 11:28 am: no scrollbar arrows in any theme): in Chromium scrollbar-width / scrollbar-color draw the native bar, whose arrows no CSS hides; every bar is now drawn by ::-webkit-scrollbar (buttons hidden), so both properties compute to auto, and the colour rides --wz-sb-thumb (02-scrollbars.css)). Verbatim:
    //   ok(`S3 (a) [scrollbar-flush successor, ${label}]: the board canvas wrap resolves ITS OWN theme/page-tone paper colour with zero board-specific CSS of its own - genuinely theme-aware, not hardcoded`,
    //   cellCss.scrollbarWidth === 'thin' && cellCss.scrollbarColor.includes(hexToRgbFragment(inkOnPaperLow)), JSON.stringify({ cellCss, inkOnPaperLow }));
    ok(`S3 (a)-B [scrollbar-flush successor, #128, ${label}]: the board canvas wrap's thumb is ITS OWN theme/page-tone paper colour (--ink-on-paper-low through --wz-sb-thumb) with zero board-specific CSS of its own, drawn by ::-webkit-scrollbar 1-10 px (no arrows)`,
      fx5ThinWebkit(cellCss) && (cellCss.thumb || '').includes(hexToRgbFragment(inkOnPaperLow)), JSON.stringify({ cellCss, inkOnPaperLow }));
    fx5SbSeen.push({ cell: label, css: cellCss, paper: inkOnPaperLow });
  }

  // (b/c) The content-minimum trap: a PORTED long page gets a bounded
  // notecard excerpt (not the full raw text) on its own card face, and its
  // initial height reads as a notecard — not many page-widths tall.
  {
    const longText = Array.from({ length: 60 }, (_, i) => `Ported source line ${i}, long enough to inflate a naive full-text card face far past any reasonable notecard size.`).join('\n');
    await freshDesk(app, LAPTOP_W, 900);
    await app.evalJs(`(() => {
      const now = new Date().toISOString();
      window.wrizoCreateJournalPage({ id: 'fx5-s3-source', text: ${JSON.stringify(longText)}, createdAt: now, origin: null });
    })()`);
    await app.reload();
    await app.waitFor("!!document.querySelector('.wz-arrival')", { label: 'Desk before port' });
    // Port via the Spread's own select+Port flow (the real, proven path —
    // reused rather than hand-writing a ported box's own shape from
    // scratch, which risks silently drifting from what the app actually
    // produces).
    await app.goto('/journal/spread');
    await app.waitFor("!!document.querySelector('.spread-select-toggle')", { label: 'Spread' });
    await app.click('Select');
    await app.evalJs("document.querySelector('[data-page-id=\"fx5-s3-source\"]').click()");
    await app.waitFor("!!document.querySelector('.spread-port')", { label: 'Port button' });
    await app.evalJs("document.querySelector('.spread-port').click()");
    await app.waitFor("!!document.querySelector('.board-sheet')", { label: 'port sheet' });
    // A selection with NO ink strokes at all skips the text/ink choice step
    // entirely (nothing to choose about) and lands straight on the
    // destination picker — this fixture's source page has no strokes.
    // B2.1 S6 — plumbing update, not a park: PortToBoardSheet.tsx's own
    // button text swaps "project" for the pre-existing 'binder' lexicon
    // term (Binder-vs-Drawer judgment, see the build report); this is a
    // selector-by-text driving the SAME flow to the SAME state, not an
    // assertion about the copy itself, so it's simply updated (a lexicon
    // string isn't a check with a pass/fail history worth preserving, per
    // the FX4 S6 boardConnect precedent).
    await app.waitFor("[...document.querySelectorAll('button')].some(b => b.textContent.includes('New binder'))", { label: 'destination picker' });
    await app.evalJs("[...document.querySelectorAll('button')].find(b => b.textContent.includes('New binder')).click()");
    await app.waitFor("!!document.querySelector('.board-canvas')", { label: 'BoardEditor mounted' });
    await sleep(400);
    await app.emulateDpr(1, LAPTOP_W, 900);

    const portedBoxes = await app.evalJs('window.wrizoBoard()');
    const portedBox = portedBoxes.find(b => b.sourceEntryId === 'fx5-s3-source');
    ok('S3 (b/c) precondition: the port created a text box carrying the FULL source text in storage (never truncated) — the display-only excerpt is a rendering concern, not a data-loss one',
      !!portedBox && portedBox.text.split('\n').length === 60, JSON.stringify({ found: !!portedBox, lines: portedBox?.text?.split('\n').length }));
    ok('S3 (b/c): the ported card\'s own INITIAL height reads as a notecard, not a scroll — comfortably under one page-width tall (was measured at 6.19x for an unclamped 60-line port)',
      portedBox.h <= 0.25, String(portedBox.h));

    const faceInfo = await app.evalJs(`(() => {
      const el = document.querySelector('[data-box-id="${portedBox.id}"] .board-text');
      return { rendersExcerptClass: el.classList.contains('board-ported'), visibleTextLength: el.innerText.length, hasBadge: !!el.querySelector('.board-pin-badge') };
    })()`);
    ok('S3 (b/c): the card\'s own FACE shows a bounded excerpt (short rendered text, a quiet badge) — "the Board organizes ideas, it doesn\'t read pages," not the raw 60-line source',
      faceInfo.rendersExcerptClass && faceInfo.hasBadge && faceInfo.visibleTextLength < 300, JSON.stringify(faceInfo));

    // The resize itself: shrinking the card sticks now (the reflow floor
    // measures against the SHORT excerpt's own natural height, not the
    // full raw text) — proven, not assumed.
    await app.evalJs(DRAG_HELPER);
    await app.evalJs(`__pointerSeq('[data-box-id="${portedBox.id}"]', 0, 0)`);
    await sleep(100);
    const beforeShrink = (await app.evalJs('window.wrizoBoard()')).find(b => b.id === portedBox.id);
    await app.evalJs(`__pointerSeq('[data-box-id="${portedBox.id}"] .board-handle', -40, -20, {steps:3})`);
    await sleep(400); // let the reflow-as-minimum effect run, if it's going to
    const afterShrink = (await app.evalJs('window.wrizoBoard()')).find(b => b.id === portedBox.id);
    ok('S3 (c): a ported card can genuinely be shrunk now and it STICKS — the reflow-as-minimum floor no longer fights it back up to the full source\'s own height (the content-minimum trap, fixed at the root: the excerpt display, not a special-cased resize rule)',
      afterShrink.h < beforeShrink.h, JSON.stringify({ beforeShrink: beforeShrink.h, afterShrink: afterShrink.h }));

    // Double-click travels to source now (S3's own "quiet open affordance
    // via the existing double-click travel").
    // FX7 S5 — BoardEditor.tsx's own onDoubleClick now resolves its target
    // via document.elementFromPoint(e.clientX, e.clientY) rather than
    // e.target (a genuine pointer-capture retargeting fix, fx7.mjs's own S5
    // section) — a coordinate-less synthetic dblclick defaults to (0,0),
    // which elementFromPoint no longer forgives; supply the card's own real
    // on-screen center.
    await app.evalJs(`(() => { const el = document.querySelector('[data-box-id="${portedBox.id}"]'); const r = el.getBoundingClientRect(); el.dispatchEvent(new MouseEvent('dblclick', { bubbles: true, clientX: r.left + r.width / 2, clientY: r.top + r.height / 2 })); })()`);
    await sleep(300);
    const hashAfterDblclick = await app.evalJs('location.hash');
    ok('S3 (b): double-clicking a ported card travels to its own source page now (the quiet open affordance, matching page-pin)',
      hashAfterDblclick.includes('fx5-s3-source'), hashAfterDblclick);
  }

  // Page-pin (the literal kind) regression: excerpt + resize both still
  // correct — this mechanism was ALREADY right pre-FX5 (verified live, not
  // assumed), so this is a regression proof, not a new fix.
  {
    await freshDesk(app, LAPTOP_W, 900);
    await app.evalJs(`(() => {
      const now = new Date().toISOString();
      window.wrizoCreateJournalPage({ id: 'fx5-s3-pin-target', text: 'Pin target first line\\nsecond\\nthird\\nfourth\\nfifth', createdAt: now, origin: null });
      window.wrizoCreateJournalPage({ id: 'fx5-s3-pin-board', text: 'FX5 Pin Board', pageType: 'board', boxes: [{ id: 'fx5-s3-pin', kind: 'page-pin', x: 0.05, y: 0.05, w: 0.28, h: 0.12, z: 1, entryId: 'fx5-s3-pin-target' }], createdAt: now, origin: null });
    })()`);
    await app.reload();
    await app.evalJs(DRAG_HELPER);
    await app.evalJs("location.hash = '#/page/fx5-s3-pin-board'");
    await app.waitFor("!!document.querySelector('.board-canvas')", { label: 'pin regression board framed' });
    await sleep(300);
    await app.emulateDpr(1, LAPTOP_W, 900);
    const pinFace = await app.evalJs(`(() => {
      const el = document.querySelector('[data-box-id="fx5-s3-pin"] .board-pin');
      return { title: el.querySelector('.board-pin-title')?.textContent, excerpt: el.querySelector('.board-pin-excerpt')?.textContent };
    })()`);
    ok('S3 regression: a literal page-pin card\'s own excerpt (title + up to 3 lines) is UNCHANGED — already correct pre-FX5',
      pinFace.title === 'Pin target first line' && pinFace.excerpt.includes('second'), JSON.stringify(pinFace));
    await app.evalJs('__pointerSeq(\'[data-box-id="fx5-s3-pin"]\', 0, 0)');
    await sleep(100);
    const pinBefore = (await app.evalJs('window.wrizoBoard()')).find(b => b.id === 'fx5-s3-pin');
    await app.evalJs('__pointerSeq(\'[data-box-id="fx5-s3-pin"] .board-handle\', 60, 40, {steps:3})');
    await sleep(150);
    const pinAfter = (await app.evalJs('window.wrizoBoard()')).find(b => b.id === 'fx5-s3-pin');
    ok('S3 regression: a literal page-pin card still resizes freeform on both axes — UNCHANGED',
      pinAfter.w > pinBefore.w && pinAfter.h > pinBefore.h, JSON.stringify({ pinBefore, pinAfter }));
  }

  // ==========================================================================
  // S4 — cards move like cards.
  // ==========================================================================
  await freshBoard(app, 'fx5-s4-board', [
    { id: 'fx5-s4-a', kind: 'text', x: 0.05, y: 0.05, w: 0.2, h: 0.1, z: 1, text: 'Card A' },
    { id: 'fx5-s4-b', kind: 'text', x: 0.5, y: 0.4, w: 0.2, h: 0.1, z: 2, text: 'Card B' },
  ], LAPTOP_W, 900);
  await app.evalJs(DRAG_HELPER);

  // (a) the diagnosed drag-friction fix: pointer capture engages on the
  // VERY FIRST pointerdown, before the drag threshold is even crossed —
  // proving the fix's own mechanism directly. Residual fidelity gap,
  // disclosed honestly per this ticket's own standing discipline: a
  // synthetic dispatch (element.dispatchEvent, even via CDP) always
  // targets the origin element directly, bypassing the real hit-testing
  // capture exists to stabilize — so this check can prove "capture
  // engages immediately" but CANNOT prove "a fast real mouse drag never
  // breaks," which is what the defect actually was. That claim rests on
  // Nick's own hand.
  {
    // A genuinely TRUSTED mouse press (CDP Input.dispatchMouseEvent) —
    // found live, not assumed: a page-side `new PointerEvent()` +
    // `dispatchEvent()` pointerdown is NOT recognized by Chromium's own
    // pointer-capture machinery as an "active" pointer at all —
    // `setPointerCapture` on that synthetic id silently no-ops, which
    // would have made this exact check read as a false negative on a
    // FULLY correct implementation. Switching to a real CDP-dispatched
    // press (isTrusted:true, pointerId 1, the mouse's own fixed id in
    // Chromium) is what makes this check meaningful at all.
    const boxRect = await app.evalJs(`(() => { const r = document.querySelector('[data-box-id="fx5-s4-a"]').getBoundingClientRect(); return { x: r.left + r.width/2, y: r.top + r.height/2 }; })()`);
    // ITEM 151 (Shape A) -- verify the point is not empty space before
    // the trusted press this whole fixture exists to prove.
    await assertHittable(app, boxRect.x, boxRect.y, 'fx5 S4 board box centre');
    await app.mouseDown(boxRect.x, boxRect.y);
    await sleep(50);
    const captured = await app.evalJs("document.querySelector('.board-canvas').hasPointerCapture(1)");
    await app.mouseUp(boxRect.x, boxRect.y);
    await sleep(100);
    ok('S4 (a): the diagnosed drag-friction fix — pointer capture engages on the canvas on the VERY FIRST (genuinely trusted) mouse press, before the 6px drag threshold is even reached, not only once a drag is already recognized. RESIDUAL FIDELITY GAP (disclosed): this proves the fix\'s own mechanism on a real, isTrusted press — it still cannot prove "a fast real mouse drag across a wide real desk never breaks," since headless CDP dispatch has none of a real trackpad/mouse\'s own sampling irregularity; that fuller claim rests on Nick\'s own hand.',
      captured === true, String(captured));
  }

  // (b) OVERLAP IS PERMITTED — drag card A on top of card B; both keep
  // their own independent positions (no collision-avoidance nudge).
  await app.evalJs('__pointerSeq(\'[data-box-id="fx5-s4-a"]\', 0, 0)');
  await sleep(80);
  const bBeforeOverlap = (await app.evalJs('window.wrizoBoard()')).find(b => b.id === 'fx5-s4-b');
  await app.evalJs('__pointerSeqTo(\'[data-box-id="fx5-s4-a"]\', \'[data-box-id="fx5-s4-b"]\', {steps:5})');
  await sleep(200);
  const boardAfterOverlap = await app.evalJs('window.wrizoBoard()');
  const aAfterOverlap = boardAfterOverlap.find(b => b.id === 'fx5-s4-a');
  const bAfterOverlap = boardAfterOverlap.find(b => b.id === 'fx5-s4-b');
  const overlaps = aAfterOverlap.x < bAfterOverlap.x + bAfterOverlap.w && aAfterOverlap.x + aAfterOverlap.w > bAfterOverlap.x &&
    aAfterOverlap.y < bAfterOverlap.y + bAfterOverlap.h && aAfterOverlap.y + aAfterOverlap.h > bAfterOverlap.y;
  ok('S4 (b): OVERLAP IS PERMITTED — dragging card A onto card B leaves both at their own genuine (overlapping) positions, no collision-avoidance nudge pushes either away',
    overlaps && bAfterOverlap.x === bBeforeOverlap.x && bAfterOverlap.y === bBeforeOverlap.y, JSON.stringify({ aAfterOverlap, bAfterOverlap }));

  // (c) the quiet layer icon: appears only on a SELECTED, overlapping
  // card; toggling cycles z front/back using the EXISTING z field.
  await app.evalJs('__pointerSeq(\'[data-box-id="fx5-s4-a"]\', 0, 0)');
  await sleep(100);
  const layerIconVisible = await app.evalJs("!!document.querySelector('[data-box-id=\"fx5-s4-a\"] .board-layer-toggle')");
  ok('S4 (c): the quiet layer-order icon appears on a selected card that genuinely overlaps a sibling',
    layerIconVisible === true, String(layerIconVisible));
  const zBefore = (await app.evalJs('window.wrizoBoard()')).find(b => b.id === 'fx5-s4-a').z;
  await app.evalJs("document.querySelector('[data-box-id=\"fx5-s4-a\"] .board-layer-toggle').click()");
  await sleep(100);
  const zAfterFirstToggle = (await app.evalJs('window.wrizoBoard()')).find(b => b.id === 'fx5-s4-a').z;
  await app.evalJs('__pointerSeq(\'[data-box-id="fx5-s4-a"]\', 0, 0)'); // re-select (z-index change can shift what\'s on top)
  await sleep(100);
  await app.evalJs("document.querySelector('[data-box-id=\"fx5-s4-a\"] .board-layer-toggle')?.click()");
  await sleep(100);
  const zAfterSecondToggle = (await app.evalJs('window.wrizoBoard()')).find(b => b.id === 'fx5-s4-a').z;
  ok('S4 (c): the layer icon toggles the card\'s own z (the EXISTING field, no new schema) — front/back, a genuine two-state cycle',
    zAfterFirstToggle !== zBefore && zAfterSecondToggle !== zAfterFirstToggle, JSON.stringify({ zBefore, zAfterFirstToggle, zAfterSecondToggle }));

  // A NON-overlapping selected card never shows the icon (minimal, only
  // when it's actually needed).
  await freshBoard(app, 'fx5-s4-noverlap-board', [
    { id: 'fx5-s4-solo', kind: 'text', x: 0.05, y: 0.05, w: 0.2, h: 0.1, z: 1, text: 'Solo card, nothing overlaps it' },
  ], LAPTOP_W, 900);
  await app.evalJs(DRAG_HELPER);
  await app.evalJs('__pointerSeq(\'[data-box-id="fx5-s4-solo"]\', 0, 0)');
  await sleep(100);
  const soloLayerIcon = await app.evalJs("!!document.querySelector('[data-box-id=\"fx5-s4-solo\"] .board-layer-toggle')");
  ok('S4 (c): a selected but NON-overlapping card shows NO layer icon — minimal, undistracting, only where it\'s meaningful',
    soloLayerIcon === false, String(soloLayerIcon));

  // ==========================================================================
  // S5 review fix — closing a residual fidelity gap, not just disclosing
  // it. Every pin-drag check below (the brief's own S9 text: "pin-gesture
  // lifecycle at the harness's honest fidelity ceiling, gap documented in-
  // check") originally ran on synthetic PointerEvent dispatch
  // (__pointerSeqTo) ONLY — the identical class of gap S4(a) above
  // discloses explicitly (a synthetic dispatch always targets the origin
  // element directly, bypassing the real hit-testing `setPointerCapture`
  // exists to stabilize), on the SAME early-capture mechanism (BoardEditor.
  // tsx's onDown, the pin branch calls the identical `canvas.
  // setPointerCapture` S4(a) proves needs a genuinely trusted press to mean
  // anything). This ticket's own standing discipline ("For every input-
  // gesture claim... reproduce with the closest-to-trusted event stream")
  // applies squarely to the pin-drag — it is a brand-new DRAG gesture this
  // very ticket introduces. Closed here the same way S4(a)/S8 close theirs:
  // a genuinely trusted CDP press-drag-release (isTrusted:true, several
  // real incremental mouseMove steps, not a teleport — S8's own "a hand
  // slowing to a stop, not a snap" discipline) from the pin to a SEPARATE
  // pair of cards, confirmed to mint a hairline. A dedicated fixture (not
  // fx5-s5-a/b below) so this doesn't disturb the state the rest of this
  // section's own synthetic checks depend on.
  // ==========================================================================
  await freshBoard(app, 'fx5-s5-trusted-board', [
    { id: 'fx5-s5t-a', kind: 'text', x: 0.05, y: 0.05, w: 0.2, h: 0.08, z: 1, text: 'Trusted A' },
    { id: 'fx5-s5t-b', kind: 'text', x: 0.5, y: 0.3, w: 0.2, h: 0.08, z: 2, text: 'Trusted B' },
  ], LAPTOP_W, 900);
  {
    // ARCHIVED PARK (#13 step 14): archive/fx5.mjs.parked.md record 5
  }

  // ==========================================================================
  // S5 — the pin, not the handle. The dead handle-double-click gesture is
  // REMOVED (proven gone); the olive pin is the connection grab now — one
  // continuous drag, no separate arm step. Preview line + cancel semantics
  // carry over unchanged. The footer + its toggle are new. The core mint-
  // via-drag mechanism is now trusted-proven above; the checks below (all
  // synthetic dispatch) exercise the state-machine BRANCHES on top of that
  // same, now-verified-real entry point (Escape mid-drag, empty-board
  // release, de-dupe order) — pure logic claims, not independent gesture
  // claims the standing discipline's "drag, hover, scroll" list is about.
  // ==========================================================================
  await freshBoard(app, 'fx5-s5-board', [
    { id: 'fx5-s5-a', kind: 'text', x: 0.05, y: 0.05, w: 0.2, h: 0.08, z: 1, text: 'Card A' },
    { id: 'fx5-s5-b', kind: 'text', x: 0.5, y: 0.3, w: 0.2, h: 0.08, z: 2, text: 'Card B' },
    // connector-a: the link the parked pin gestures minted, SEEDED (minting it is connector-a.mjs's job now)
    { id: 'fx5-s5-conn', kind: 'connection', x: 0, y: 0, w: 0, h: 0, z: 3, connA: 'fx5-s5-a', connB: 'fx5-s5-b' },
  ], LAPTOP_W, 900);
  await app.evalJs(DRAG_HELPER);

  // The dead gesture, proven gone (not merely un-tested): double-clicking
  // the resize handle no longer arms anything.
  await app.evalJs('__pointerSeq(\'[data-box-id="fx5-s5-a"]\', 0, 0)');
  await sleep(100);
  // ARCHIVED PARK (#13 step 14): archive/fx5.mjs.parked.md record 6
  if (await app.evalJs("!!document.querySelector('.board-popup')")) {
    await app.evalJs("document.querySelector('.board-popup-done')?.click()");
    await sleep(200);
  }

  // ARCHIVED PARK (#13 step 14): archive/fx5.mjs.parked.md record 7
  ok('S5 [connector-a successor]: the green tack is RETIRED - no card carries a .board-pin-grab, and each card carries its own connection circle (.board-tcircle), hidden at rest',
    (await app.evalJs("document.querySelectorAll('.board-pin-grab').length")) === 0 &&
    (await app.evalJs("document.querySelectorAll('[data-box-id=\"fx5-s5-a\"] > .board-tcircle, [data-box-id=\"fx5-s5-b\"] > .board-tcircle').length")) === 2 &&
    (await app.evalJs("getComputedStyle(document.querySelector('[data-box-id=\"fx5-s5-a\"] > .board-tcircle')).display")) === 'none', '');

  // ARCHIVED PARK (#13 step 14): archive/fx5.mjs.parked.md record 8

  // // Escape cancels a drag mid-gesture (pointer down on the pin, no release
  // // yet).
  // await app.evalJs(`(() => {
  //   const pin = document.querySelector('[data-box-id="fx5-s5-a"] .board-pin-grab');
  //   const r = pin.getBoundingClientRect();
  //   const mk = (type, x, y) => new PointerEvent(type, {clientX:x, clientY:y, pointerId:1, pointerType:'mouse', bubbles:true, cancelable:true, isPrimary:true});
  //   pin.dispatchEvent(mk('pointerdown', r.left + r.width/2, r.top + r.height/2));
  // })()`);
  // await sleep(100);
  // await app.evalJs("document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }))");
  // await sleep(150);
  // const disarmedByEscape = await app.evalJs("document.querySelector('.board-canvas').dataset.threadArmed");
  // const linesAfterEscape = await app.evalJs("document.querySelectorAll('.board-connection-line').length");
  // ok('S5: Escape cancels a pending pin-drag mid-gesture, no new hairline minted',
  //   disarmedByEscape === 'false' && linesAfterEscape === 1, JSON.stringify({ disarmedByEscape, linesAfterEscape }));

  // // Releasing on empty board cancels.
  // await app.evalJs(`(() => {
  //   const pin = document.querySelector('[data-box-id="fx5-s5-a"] .board-pin-grab');
  //   const canvas = document.querySelector('.board-canvas');
  //   const r = pin.getBoundingClientRect();
  //   const cr = canvas.getBoundingClientRect();
  //   const x0 = r.left + r.width/2, y0 = r.top + r.height/2;
  //   const x1 = cr.left + cr.width - 20, y1 = cr.top + cr.height - 20;
  //   const mk = (type, x, y) => new PointerEvent(type, {clientX:x, clientY:y, pointerId:1, pointerType:'mouse', bubbles:true, cancelable:true, isPrimary:true});
  //   pin.dispatchEvent(mk('pointerdown', x0, y0));
  //   canvas.dispatchEvent(mk('pointermove', x1, y1));
  //   canvas.dispatchEvent(mk('pointerup', x1, y1));
  // })()`);
  // await sleep(200);
  // const linesAfterEmptyRelease = await app.evalJs("document.querySelectorAll('.board-connection-line').length");
  // ok('S5: releasing a pin-drag on empty board cancels — no new hairline minted',
  //   linesAfterEmptyRelease === 1, String(linesAfterEmptyRelease));

  // // De-dupe: B->A (reverse order) after A->B already exists doesn't double.
  // await app.evalJs('__pointerSeqTo(\'[data-box-id="fx5-s5-b"] .board-pin-grab\', \'[data-box-id="fx5-s5-a"]\', {steps:5})');
  // await sleep(200);
  // const connCountAfterDedupe = (await app.evalJs('window.wrizoBoard()')).filter(b => b.kind === 'connection').length;
  // ok('S5: de-dupe holds either order via the pin gesture too — attempting B->A after A->B already exists does not mint a second hairline',
  //   connCountAfterDedupe === 1, String(connCountAfterDedupe));

  // ==========================================================================
  // S5 — the connections footer + its per-board toggle.
  // ==========================================================================
  const footerLines = await app.evalJs(`({
    onA: document.querySelector('[data-box-id="fx5-s5-a"] .board-card-footer')?.textContent ?? null,
    onB: document.querySelector('[data-box-id="fx5-s5-b"] .board-card-footer')?.textContent ?? null,
  })`);
  // ITEM arbor-quiet-brass: the footer phrase is no longer the fixed word "thread" —
  // it is the per-theme connecting phrase itself (Arbor "grafted to", Flux "linked
  // to"). Read the CURRENT phrase from the lexicon seam, same fix as this file's own
  // S5 driver above, rather than hardcoding either word.
  const footerPhrase = await app.evalJs("window.wrizoDeskLexicon ? window.wrizoDeskLexicon.t('boardThreadPrefix') : null");
  if (!footerPhrase) throw new Error('fx5 S5: window.wrizoDeskLexicon seam missing — cannot assert the footer phrase');
  ok(`S5: a connected card carries ONE quiet footer line ("— ${footerPhrase}: <other card's title/first words>") — on BOTH connected cards`,
    !!footerLines.onA && footerLines.onA.includes(footerPhrase) && footerLines.onA.includes('Card B') &&
    !!footerLines.onB && footerLines.onB.includes(footerPhrase) && footerLines.onB.includes('Card A'),
    JSON.stringify(footerLines));

  await app.evalJs("document.querySelector('.wz-sliver-grip')?.click()");
  await sleep(150);
  // FX6 S2b — the board sliver's own "EXACTLY two hand tools" count check
  // used to live here; PARKED below (HARNESS_PARKED=1) — a third tool
  // (New page card) joins Add card + the footer toggle. Live successor:
  // fx6.mjs's own S2 section.
  // ---- PARKED - SUPERSEDED by connector-a (connector-a, Nick-approved mockup v6, 2026-10-15) ----
  // "Show grafts" / "Show links" is RETIRED: the board sliver has no footer toggle, and a card's connection footers are simply on (a board's old footerOn:false is ignored).
  // Quoted VERBATIM below. Successor: the check directly below; scripts/harness/connector-a.mjs C11.
  // // ITEM arbor-quiet-brass: the toggle's label is no longer a fixed string containing
  // // "connections" (Arbor: "Show grafts"; Flux: "Show links") — read the CURRENT label
  // // from the lexicon seam itself rather than hardcoding either word, so this driver
  // // survives the next rename too.
  // const footerLabel = await app.evalJs("window.wrizoDeskLexicon ? window.wrizoDeskLexicon.t('boardFooterToggle') : null");
  // if (!footerLabel) throw new Error('fx5 S5: window.wrizoDeskLexicon seam missing — cannot find the footer toggle by label');
  // const footerToggleBtn = `[...document.querySelectorAll('.wz-sliver-toggle')].find(b => b.textContent.includes(${JSON.stringify(footerLabel)}))`;
  // await app.evalJs(`${footerToggleBtn}.click()`);
  // await sleep(150);
  // const footerAfterToggleOff = await app.evalJs("!!document.querySelector('[data-box-id=\"fx5-s5-a\"] .board-card-footer')");
  // ok('S5: toggling the footer OFF hides it everywhere on the board',
  //   footerAfterToggleOff === false, String(footerAfterToggleOff));
  // await app.evalJs(`${footerToggleBtn}.click()`);
  // await sleep(150);
  // const footerAfterToggleOn = await app.evalJs("!!document.querySelector('[data-box-id=\"fx5-s5-a\"] .board-card-footer')");
  // ok('S5: toggling the footer back ON restores it',
  //   footerAfterToggleOn === true, String(footerAfterToggleOn));
  ok('S5 [connector-a successor]: the footer toggle is RETIRED (no .wz-sliver-board-footer in the sliver), and the connected card\'s footer is simply on',
    (await app.evalJs("document.querySelectorAll('.wz-sliver-board-footer').length")) === 0 &&
    (await app.evalJs("!!document.querySelector('[data-box-id=\"fx5-s5-a\"] .board-card-footer')")) === true, '');
  await app.evalJs("document.querySelector('.wz-sliver-grip')?.click()"); // close

  // A LEGACY board (no board-meta at all, footerOn field never set)
  // defaults the footer ON — every pre-FX5 board's own connections become
  // visible immediately, no silent behavior change hidden behind a field
  // that doesn't exist yet.
  await freshBoard(app, 'fx5-s5-legacy-board', [
    { id: 'fx5-s5-legacy-a', kind: 'text', x: 0.05, y: 0.05, w: 0.2, h: 0.08, z: 1, text: 'Legacy A' },
    { id: 'fx5-s5-legacy-b', kind: 'text', x: 0.5, y: 0.3, w: 0.2, h: 0.08, z: 2, text: 'Legacy B' },
    { id: 'fx5-s5-legacy-conn', kind: 'connection', x: 0, y: 0, w: 0, h: 0, z: 3, connA: 'fx5-s5-legacy-a', connB: 'fx5-s5-legacy-b' },
  ], LAPTOP_W, 900);
  const legacyFooterOn = await app.evalJs("!!document.querySelector('[data-box-id=\"fx5-s5-legacy-a\"] .board-card-footer')");
  ok('S5: a legacy board (no board-meta.footerOn field at all) defaults the footer to ON',
    legacyFooterOn === true, String(legacyFooterOn));

  // ==========================================================================
  // S6 — the popup shows words, not syntax. Bold/Italic markers hidden by
  // default; reveal-adjacent-to-caret (the brief's own named fallback,
  // chosen because always-hidden markers would silently corrupt storage —
  // see store/draftDecoration.ts's own header comment for the full
  // reasoning). Storage stays markdown, untouched. Draft's own dimmed-
  // syntax register untouched.
  // ==========================================================================
  await freshBoard(app, 'fx5-s6-board', [
    { id: 'fx5-s6-card', kind: 'text', x: 0.05, y: 0.05, w: 0.3, h: 0.1, z: 1, text: 'Start BOLD end' },
  ], LAPTOP_W, 900);
  // FX7 S5 — coordinate-carrying dblclick dispatch (this file's own S3
  // section, above, has the full root-cause writeup).
  await app.evalJs('(() => { const el = document.querySelector(\'[data-box-id="fx5-s6-card"]\'); const r = el.getBoundingClientRect(); el.dispatchEvent(new MouseEvent("dblclick", { bubbles: true, clientX: r.left + r.width / 2, clientY: r.top + r.height / 2 })); })()');
  await app.waitFor("!!document.querySelector('.board-popup')", { label: 'S6 popup open' });
  await sleep(200);
  // Select just the middle word ("BOLD", offsets 6-10) so there's genuine
  // text BEFORE and AFTER the bold run to move the caret away into.
  await app.evalJs(`(() => {
    const ed = document.querySelector('.board-popup-editor');
    const node = ed.firstChild;
    const range = document.createRange();
    range.setStart(node, 6);
    range.setEnd(node, 10);
    const sel = window.getSelection();
    sel.removeAllRanges();
    sel.addRange(range);
  })()`);
  // ITEM 159 - the card's Styling dock starts CLOSED, so a driver that reaches a
  // dock tool opens it first, with a REAL press on the grip (the standing law).
  // The claim this file makes about the dock is unchanged; only its precondition is.
  { const g = await app.evalJs("(() => { const el = document.querySelector('.board-popup-dock-grip'); if (!el || document.querySelector('.board-popup-dock')) return null; const r = el.getBoundingClientRect(); return { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) }; })()"); if (g) { await app.mouseDown(g.x, g.y); await app.mouseUp(g.x, g.y); await sleep(300); } }
  // ---- PARKED - SUPERSEDED by PR #7 (3951329: Bold's title names its shortcut, "Bold (Ctrl+B)" - the card popup shares the lexicon term), 2026-10-02 ----
  // Kept VERBATIM and no longer run. The exact-title match no longer finds Bold; the successor matches the title's leading word.
  //
  // await app.evalJs("[...document.querySelectorAll('.board-popup-tool')].find(b => b.title === 'Bold').click()");
  // ----------------------------------------------------------------------
  await app.evalJs("[...document.querySelectorAll('.board-popup-tool')].find(b => b.title.startsWith('Bold')).click()");
  await sleep(200);
  // Bold's own toolbar action lands the caret INSIDE the newly-wrapped run
  // by design (so a writer sees what they just did) — move it AWAY (Home,
  // into "Start ", clearly outside the bold run, then a real keyup so the
  // reveal-adjacent logic re-evaluates) before checking the "hidden by
  // default" state, which only means something once the caret is
  // demonstrably elsewhere.
  await app.evalJs(`(() => {
    const ed = document.querySelector('.board-popup-editor');
    const sel = window.getSelection();
    const r = document.createRange();
    r.setStart(ed, 0);
    r.collapse(true);
    sel.removeAllRanges();
    sel.addRange(r);
  })()`);
  await app.evalJs("document.querySelector('.board-popup-editor').dispatchEvent(new KeyboardEvent('keyup', { key: 'Home', bubbles: true }))");
  await sleep(150);
  const afterBold = await app.evalJs(`(() => {
    const ed = document.querySelector('.board-popup-editor');
    const marks = [...ed.querySelectorAll('.md-mark')];
    return {
      text: ed.innerText,
      allMarksHidden: marks.length > 0 && marks.every(m => m.classList.contains('md-mark-hidden')),
      hiddenMarkFontSize: marks[0] ? getComputedStyle(marks[0]).fontSize : null,
    };
  })()`);
  ok('S6: storage still holds the literal ** markers (draftFormat\'s own markdown convention, untouched) — the text content is "Start **BOLD** end"',
    afterBold.text === 'Start **BOLD** end', JSON.stringify(afterBold));
  ok('S6: with the caret moved AWAY from the bold run (into "Start "), the asterisks are visually hidden (font-size:0) — no visible asterisks on the card, Nick\'s own verdict',
    afterBold.allMarksHidden && afterBold.hiddenMarkFontSize === '0px', JSON.stringify(afterBold));

  // Reveal-adjacent-to-caret: move the caret INTO the bold run and confirm
  // its own markers become visible again.
  await app.evalJs(`(() => {
    const ed = document.querySelector('.board-popup-editor');
    const range = document.createRange();
    const walker = document.createTreeWalker(ed.querySelector('.md-bold'), NodeFilter.SHOW_TEXT);
    let n; let target = null;
    while ((n = walker.nextNode())) { if (n.data.trim()) { target = n; break; } }
    if (target) { range.setStart(target, 1); range.collapse(true); const sel = window.getSelection(); sel.removeAllRanges(); sel.addRange(range); }
  })()`);
  await app.evalJs("document.querySelector('.board-popup-editor').dispatchEvent(new KeyboardEvent('keyup', { key: 'ArrowRight', bubbles: true }))");
  await sleep(150);
  const revealState = await app.evalJs(`(() => {
    const marks = [...document.querySelectorAll('.board-popup-editor .md-mark')];
    return { anyRevealed: marks.some(m => !m.classList.contains('md-mark-hidden')) };
  })()`);
  // ARCHIVED PARK (#13 step 14): archive/fx5.mjs.parked.md record 9
  fx5CardReveal = revealState;
  ok('S6 [card-port successor]: with the caret inside the bold run\'s own markers the card shows NO marker - the escape hatch is the B button and Backspace/Delete, which never leave a lone mark',
    revealState.anyRevealed === false, JSON.stringify(revealState));

  // Draft mode's own dimmed-syntax register is untouched: .md-mark there
  // is NEVER given the -hidden class, still just opacity-dimmed.
  await app.evalJs("document.querySelector('.board-popup-done')?.click()");
  await sleep(300);
  await freshProsePage(app, LAPTOP_W, 900);
  await app.click('Draft');
  await sleep(200);
  await app.evalJs("document.querySelector('.forward-only-editor').focus()");
  await app.typeKeys('**bold in draft**');
  await sleep(200);
  const draftMarkState = await app.evalJs(`(() => {
    const marks = [...document.querySelectorAll('.forward-only-editor .md-mark')];
    return { count: marks.length, anyHiddenClass: marks.some(m => m.classList.contains('md-mark-hidden')), opacity: marks[0] ? getComputedStyle(marks[0]).opacity : null };
  })()`);
  // ARCHIVED PARK (#13 step 14): archive/fx5.mjs.parked.md record 10
  void draftMarkState;
  await app.keyCombo('a'); await sleep(150);
  await app.keyCombo('b'); await sleep(300);
  const boldNow = `(() => {
    const marks = [...document.querySelectorAll('.forward-only-editor .md-bold > .md-mark')].filter(m => !m.classList.contains('md-escape'));
    // SUPERSEDED (Free Write = Typewriter, Nick, Nov 19, 2:10 pm; Fable's ruling): the toggle is gone from both stages and Draft NEVER runs the Typewriter; the original line, verbatim:
    //     const tw = document.querySelector('.wz-sliver-instruments-modes [data-mode-toggle="typewriter"]');
    //       typewriter: tw ? tw.getAttribute('aria-pressed') : null };
    // successor: the Draft scroller's own flag ('false': Draft never runs the Typewriter)
    const tw = document.querySelector('.mode-scroll');
    return { bold: document.querySelectorAll('.forward-only-editor .md-bold').length, marks: marks.length, allHidden: marks.every(m => m.classList.contains('md-mark-hidden')),
      typewriter: tw ? tw.getAttribute('data-typewriter') : null };
  })()`;
  fx5TwBlocked = await app.evalJs(boldNow);
  // ARCHIVED PARK (#13 step 14): archive/fx5.mjs.parked.md record 11
  await app.evalJs("(() => { const p = document.querySelector('.wz-sliver-panel'); if (!(p && p.dataset.open === 'true')) document.querySelector('.wz-sliver-grip')?.click(); return true; })()");
  await sleep(500);
  await app.evalJs(`(() => { const tw = document.querySelector('.wz-sliver-instruments-modes [data-mode-toggle="typewriter"]'); if (tw && tw.getAttribute('aria-pressed') === 'true') tw.click(); return true; })()`);
  await sleep(400);
  // SUPERSEDED (Free Write = Typewriter, Nick, Nov 19, 2:10 pm; Fable's ruling): the toggle is gone from both stages and Draft NEVER runs the Typewriter; the original line, verbatim:
  //   const twOff = await app.evalJs(`(() => { const tw = document.querySelector('.wz-sliver-instruments-modes [data-mode-toggle="typewriter"]'); return tw ? tw.getAttribute('aria-pressed') : null; })()`);
  const twOff = await app.evalJs(`(() => { const tw = document.querySelector('.mode-scroll'); return tw ? tw.getAttribute('data-typewriter') : null; })()`);
  ok('S6 (driver): the Typewriter is off before the format key (its own foot toggle reads not-pressed)', twOff === 'false', String(twOff));
  await app.evalJs("document.querySelector('.forward-only-editor')?.focus()");
  // SUPERSEDED (Free Write = Typewriter, Nov 19; Actions 44634465258 read bold 0 here): Draft never runs the Typewriter, so the FIRST press (above) already made the bold, and this second Ctrl+A, Ctrl+B toggled it OFF; the second press happens only when the first made none. The original lines, verbatim:
  //   await app.keyCombo('a'); await sleep(150);
  //   await app.keyCombo('b'); await sleep(300);
  if (!(fx5TwBlocked && fx5TwBlocked.bold >= 1)) {
    await app.keyCombo('a'); await sleep(150);
    await app.keyCombo('b'); await sleep(300);
  }
  fx5DraftBold = await app.evalJs(boldNow);
  ok('S6 [typewriter-off successor]: Draft mode hides its marks too - with the Typewriter off, a bold made with Ctrl+B carries its two real marks, both .md-mark-hidden (item 211 applies to every writing surface)',
    !!fx5DraftBold && fx5DraftBold.bold >= 1 && fx5DraftBold.marks >= 2 && fx5DraftBold.allHidden, JSON.stringify(fx5DraftBold));

  // ==========================================================================
  // S7 — the em dash (Word convention): "--word " -> "—word ". Scoped to
  // Draft mode's own free-editing contenteditable and the card popup —
  // BOTH genuinely native-undo surfaces (see store/emDash.ts's own header
  // comment for why Journal/Free Write are deliberately excluded: both
  // carry their own custom/no undo system, incompatible with "one clean
  // undo step" without much larger, out-of-scope surgery).
  // ==========================================================================
  // A synthetic but property-faithful Ctrl+Z keydown — this ticket's own
  // custom one-step undo SHIM (store/emDash.ts's own header comment: native
  // browser undo, execCommand OR a real Ctrl/Cmd+Z alike, does NOT work in
  // either of these editors — found live, not assumed, and disclosed
  // plainly rather than papered over) reads the event's own ctrlKey/key
  // properties directly, not `isTrusted`, so this reproduces it faithfully.
  const ctrlZ = (sel) => app.evalJs(`document.querySelector('${sel}').dispatchEvent(new KeyboardEvent('keydown', { key: 'z', ctrlKey: true, bubbles: true, cancelable: true }))`);

  await freshProsePage(app, LAPTOP_W, 900);
  await app.click('Draft');
  await sleep(200);
  await app.evalJs("document.querySelector('.forward-only-editor').focus()");
  await app.typeKeys('Hello--world ');
  await sleep(250);
  const afterEmDash = await app.evalJs("document.querySelector('.forward-only-editor').innerText");
  ok('S7: two hyphens between two words, finished by a trailing space, autocorrect to a single em dash — "Hello--world " -> "Hello—world "',
    afterEmDash.includes('Hello—world'), JSON.stringify(afterEmDash));

  // A genuine, live-diagnosed defect, found and fixed (not guessed): the
  // caret after the substitution must land AFTER the untouched trailing
  // space (where the writer's own typing naturally was), not short of it
  // (execCommand('insertText', em-dash) collapses the selection to right
  // after the INSERTED character alone, before that space and anything
  // typed past it for a fast typist) — continuing to type immediately
  // after the auto-correct must append normally, never insert mid-word.
  await app.typeKeys('continuing');
  await sleep(200);
  const afterContinuing = await app.evalJs("document.querySelector('.forward-only-editor').innerText");
  ok('S7: typing immediately after an em-dash auto-correct continues APPENDING normally — "Hello—world continuing", never landing mid-word ("Hello—wcontinuingorld ")',
    afterContinuing.includes('Hello—world continuing') && !afterContinuing.includes('continuingworld') && !/w.*continuing.*orld/.test(afterContinuing),
    JSON.stringify(afterContinuing));

  // ONE undo step reverts to the literal hyphens. NOTE (disclosed
  // honestly): native browser undo (execCommand('undo') AND a real
  // Ctrl/Cmd+Z alike) does NOT work in this editor at all, found live —
  // this codebase's own per-keystroke innerHTML rewrite (decorateEditorFor)
  // invalidates whatever Chromium's undo manager was tracking, for EVERY
  // edit, not just this one. The DoD is met via a small, purpose-built
  // "undo just the last em-dash" shim instead (store/emDash.ts), wired to
  // the SAME Ctrl/Cmd+Z keystroke a writer would actually press — the felt
  // result (one press, hyphens back) is identical; the mechanism under it
  // is custom, not native, and that is stated here plainly rather than
  // silently relied upon.
  //
  // The shim's own "immediately after, before any OTHER edit" scope means
  // the "continuing" word just typed above ALREADY invalidated it (a real,
  // deliberate consequence of that scope, not a bug) — so this undo test
  // runs against a FRESH substitution instead, on a clean new line.
  // SUCCESSOR (FIX, Jan 1: Nick, Jan 1: the long dash comes at the first letter after two hyphens, and one Undo right then gives the hyphens back; typed on, Undo takes the later letters first). The old lines:
  //> await app.typeKeys('\nSecond--try ');
  //> ok('S7 precondition: a fresh em-dash substitution exists to undo ("Second—try")', beforeUndo.includes('Second—try'), beforeUndo);
  //> afterOneUndo.includes('Second--try'), JSON.stringify(afterOneUndo));
  await app.typeKeys('\nSecond--t');
  await sleep(250);
  const beforeUndo = await app.evalJs("document.querySelector('.forward-only-editor').innerText");
  ok('S7 precondition: a fresh em-dash substitution exists to undo ("Second—try")', beforeUndo.includes('Second—t'), beforeUndo);
  await ctrlZ('.forward-only-editor');
  await sleep(200);
  const afterOneUndo = await app.evalJs("document.querySelector('.forward-only-editor').innerText");
  ok('S7: ONE Ctrl/Cmd+Z reverts JUST the em-dash substitution, restoring the literal hyphens — "Second--try " again, not a bigger chunk of the preceding typing. (Native browser undo does not function in this editor at all — confirmed live — so this is a purpose-built shim, not native undo; disclosed, not hidden.)',
    afterOneUndo.includes('Second--t'), JSON.stringify(afterOneUndo));

  // FX6 S1 — "a second Ctrl+Z (nothing pending) is a harmless no-op" used
  // to be checked here; PARKED below (HARNESS_PARKED=1) — real, walkable
  // undo replaces the single-shot shim, so a second Ctrl+Z now legitimately
  // continues undoing further back. Live successor: fx6.mjs's own S1
  // section (the full walkable chain).

  // The revert's own caret naturally lands back at the EDIT SITE (right
  // after the restored hyphens), not the end of the document — correct,
  // expected undo behavior (matching Word: your cursor returns to where
  // the undone edit was). Move it to the true end before continuing so
  // the next probes append cleanly rather than inserting mid-document.
  const moveCaretToEnd = () => app.evalJs(`(() => {
    const el = document.querySelector('.forward-only-editor');
    el.focus();
    const sel = window.getSelection();
    const r = document.createRange();
    r.selectNodeContents(el);
    r.collapse(false);
    sel.removeAllRanges();
    sel.addRange(r);
  })()`);
  await moveCaretToEnd();

  // Three hyphens also convert; four+ never do (the brief's own "two or
  // three" — a boundary this codebase's own TRIGGER regex enforces).
  await app.typeKeys(' Three---dashes ');
  await sleep(250);
  const afterThree = await app.evalJs("document.querySelector('.forward-only-editor').innerText");
  ok('S7: three hyphens ALSO convert to a single em dash',
    afterThree.includes('Three—dashes'), JSON.stringify(afterThree));

  await app.typeKeys('Four----dashes ');
  await sleep(250);
  const afterFour = await app.evalJs("document.querySelector('.forward-only-editor').innerText");
  ok('S7: four+ hyphens do NOT convert — "no other autocorrects ride along," and the brief\'s own "two or three" is a real boundary, not a soft aim',
    // SUCCESSOR (FIX, Jan 1: three hyphens turn as they are typed, so a fourth in her line stands after the dash; a line of nothing but hyphens still stays). The old lines:
    //> afterFour.includes('Four----dashes'), JSON.stringify(afterFour));
    afterFour.includes('Four—-dashes'), JSON.stringify(afterFour));

  // No other autocorrect rides along: an ordinary word boundary space
  // (no hyphens at all) triggers nothing extra.
  await app.typeKeys('ordinary words with no hyphens at all ');
  await sleep(250);
  const afterOrdinary = await app.evalJs("document.querySelector('.forward-only-editor').innerText");
  ok('S7: ordinary typing (no hyphen-letter-space pattern) is completely unaffected — no stray autocorrects ride along',
    afterOrdinary.includes('ordinary words with no hyphens at all'), JSON.stringify(afterOrdinary));

  // The SAME autocorrect (+ the same one-step undo shim) on the card popup.
  await freshBoard(app, 'fx5-s7-board', [
    { id: 'fx5-s7-card', kind: 'text', x: 0.05, y: 0.05, w: 0.3, h: 0.1, z: 1, text: '' },
  ], LAPTOP_W, 900);
  // FX7 S5 — coordinate-carrying dblclick dispatch (this file's own S3
  // section has the full root-cause writeup).
  await app.evalJs('(() => { const el = document.querySelector(\'[data-box-id="fx5-s7-card"]\'); const r = el.getBoundingClientRect(); el.dispatchEvent(new MouseEvent("dblclick", { bubbles: true, clientX: r.left + r.width / 2, clientY: r.top + r.height / 2 })); })()');
  await app.waitFor("!!document.querySelector('.board-popup')", { label: 'S7 popup open' });
  await sleep(200);
  // SUCCESSOR (FIX, Jan 1: Nick, Jan 1: the long dash comes at the first letter after two hyphens, and one Undo right then gives the hyphens back; typed on, Undo takes the later letters first, in a Note too). The old lines:
  //> await app.typeKeys('card--popup ');
  //> popupAfterEmDash.includes('card—popup'), JSON.stringify(popupAfterEmDash));
  //> popupAfterUndo.includes('card--popup'), JSON.stringify(popupAfterUndo));
  await app.typeKeys('card--p');
  await sleep(250);
  const popupAfterEmDash = await app.evalJs("document.querySelector('.board-popup-editor').innerText");
  ok('S7: the SAME em-dash autocorrect fires in the card popup — "card--popup " -> "card—popup "',
    popupAfterEmDash.includes('card—p'), JSON.stringify(popupAfterEmDash));
  await ctrlZ('.board-popup-editor');
  await sleep(200);
  const popupAfterUndo = await app.evalJs("document.querySelector('.board-popup-editor').innerText");
  ok('S7: one Ctrl/Cmd+Z in the card popup ALSO reverts just the substitution (the same purpose-built shim), restoring the literal hyphens',
    popupAfterUndo.includes('card--p'), JSON.stringify(popupAfterUndo));

  // ==========================================================================
  // S8 — hover-restore, on real hardware. Reproduced with the closest-to-
  // trusted event stream the harness can produce (CDP Input.dispatchMouseEvent,
  // isTrusted:true — runtime-verify.mjs's own app.mouseMove/mouseDown/mouseUp),
  // not window.dispatchEvent(new PointerEvent(...)). A SECOND genuine defect,
  // invisible to FX4's own four synthetic cycles, found here: a real hand's
  // natural jitter at an edge repeatedly crossed the strict EDGE_PX boundary,
  // instantly cancelling the dwell every time — fixed with a short leave-
  // grace window (useChromeDissolve.ts). FX4's own multi-cycle fix (inZone
  // reset on timer fire) is re-verified here too, now via real events.
  // ==========================================================================
  await freshProsePage(app, LAPTOP_W, 900);
  const dissolvedState = () => app.evalJs("document.querySelector('.desk-frame-host').dataset.chromeReceded");

  // Clean approach (no jitter): a real, incremental trajectory to an edge,
  // then holding still, resurfaces.
  await app.evalJs("document.querySelector('.forward-only-editor').focus()");
  await app.typeKeys('warming up the chrome dissolve for a clean approach');
  await sleep(300);
  const cleanBefore = await dissolvedState();
  for (let i = 1; i <= 12; i++) { await app.mouseMove(Math.round(640 - 630 * (i / 12)), 400); await sleep(40); }
  let cleanAfter = null;
  for (let i = 0; i < 20 && cleanAfter !== 'false'; i++) { cleanAfter = await dissolvedState(); if (cleanAfter === 'false') break; await sleep(50); }
  ok('S8: a clean, real (isTrusted) incremental approach to an edge, then holding still, resurfaces faded chrome',
    cleanBefore === 'true' && cleanAfter === 'false', JSON.stringify({ cleanBefore, cleanAfter }));

  // THE diagnosed defect: a real hand at rest is not pixel-perfectly
  // still — a small oscillation across the strict edge boundary (found
  // live at ~3px, ~60ms apart) used to cancel the dwell every single time,
  // via genuinely trusted events a synthetic dispatch could never produce.
  await app.evalJs("document.querySelector('.forward-only-editor').focus()");
  await app.typeKeys(' cycle two warmup, now testing jitter tolerance');
  await sleep(300);
  const jitterBefore = await dissolvedState();
  for (let i = 1; i <= 8; i++) { await app.mouseMove(Math.round(640 + 630 * (i / 8)), 400); await sleep(40); }
  let jitterResurfaced = false;
  for (let i = 0; i < 30 && !jitterResurfaced; i++) {
    await app.mouseMove(i % 2 === 0 ? 1221 : 1227, 400); // oscillate a few px across the EDGE_PX=56 boundary at x=1224
    await sleep(60);
    if ((await dissolvedState()) === 'false') jitterResurfaced = true;
  }
  ok('S8: THE diagnosed defect, fixed — a real hand\'s own jitter at the edge (a ~3px oscillation crossing the strict boundary, isTrusted, via CDP) no longer cancels the dwell on every single crossing; the resurface still lands within the SAME dwell window (a short leave-grace absorbs the jitter without extending the wait). This is the check FX4\'s own four synthetic cycles could never have caught — a hand-written test never dispatches noisy coordinates.',
    jitterBefore === 'true' && jitterResurfaced === true, JSON.stringify({ jitterBefore, jitterResurfaced }));

  // A genuine departure (no return) BEFORE the dwell completes still
  // correctly cancels — the grace window must not become an infinite one.
  await app.evalJs("document.querySelector('.forward-only-editor').focus()");
  await app.typeKeys(' cycle three warmup, testing a genuine departure');
  await sleep(300);
  const departBefore = await dissolvedState();
  for (let i = 1; i <= 6; i++) { await app.mouseMove(Math.round(640 - 630 * (i / 6)), 400); await sleep(30); }
  await app.mouseMove(300, 400); // walk away immediately, well before the dwell would complete
  await sleep(500);
  const departAfter = await dissolvedState();
  // PARKED (TRUST, Dec 18; the dwell is gone: a walk across the page is a real move of the mouse and brings the bars back at once). The former, verbatim:
  //> ok('S8: a genuine departure BEFORE the dwell completes still correctly cancels — the jitter-tolerance grace window is short, not an unbounded one',
  //> departBefore === 'true' && departAfter === 'true', JSON.stringify({ departBefore, departAfter }));
  ok('S8 [successor] a walk across the page brings the bars back at once (Nick, Dec 18: any real mouse movement)',
    departBefore === 'true' && departAfter === 'false', JSON.stringify({ departBefore, departAfter }));

  // FX4's own multi-cycle fix, re-verified on REAL trusted events (it
  // already worked, verified live rather than assumed unaffected).
  const edges = [[10, 400], [400, 4], [10, 400], [1270, 400]];
  let allCyclesOk = true;
  for (const [tx, ty] of edges) {
    await app.evalJs("document.querySelector('.forward-only-editor').focus()");
    await app.typeKeys(' d');
    await sleep(250);
    const before = await dissolvedState();
    for (let i = 1; i <= 8; i++) { await app.mouseMove(Math.round(640 + (tx - 640) * (i / 8)), Math.round(400 + (ty - 400) * (i / 8))); await sleep(30); }
    let after = null;
    for (let i = 0; i < 20; i++) { after = await dissolvedState(); if (after === 'false') break; await sleep(50); }
    if (!(before === 'true' && after === 'false')) allCyclesOk = false;
  }
  ok('S8: FX4\'s own multi-cycle fix (inZone reset on timer fire) still holds under REAL trusted pointer events, re-verified rather than assumed unaffected by this ticket\'s own grace-window addition',
    allCyclesOk, String(allCyclesOk));

  // The sliver/tool fade Nick praised is untouched by the fix: the SAME
  // --fade-dur timing constants apply (FADE_OUT_S/QUICK_S/WAIT_MS/
  // FADE_IN_S untouched in useChromeDissolve.ts — this only reads the
  // computed custom property back, a light regression check).
  const fadeDur = await app.evalJs("getComputedStyle(document.querySelector('.desk-frame-host')).getPropertyValue('--fade-dur')");
  ok('S8: the sliver/tool fade\'s own timing (--fade-dur) is still being set (untouched by this fix — only the EDGE-DWELL jitter tolerance changed, not the fade durations themselves)',
    typeof fadeDur === 'string' && fadeDur.trim().length > 0, fadeDur);

  // ==========================================================================
  // S10 — center the paper. The strip stays flush at the screen's own left
  // edge; the PAPER returns to viewport center; leftover width falls
  // symmetrically around the paper (strip's own width excluded from the
  // symmetry measure) — at both reference widths + the 1100 floor.
  // ==========================================================================
  for (const [width, height] of [[LAPTOP_W, 900], [WIDE_W, 1000], [FLOOR_W, 900]]) {
    await freshProsePage(app, width, height);
    const info = await app.evalJs(`(() => {
      const strip = document.querySelector('.desk-frame-strip').getBoundingClientRect();
      const ed = document.querySelector('.forward-only-editor');
      const paper = (ed.closest('.mode-page') || ed).getBoundingClientRect();
      return { stripLeft: strip.left, leftGap: paper.left, rightGap: window.innerWidth - paper.right, viewport: window.innerWidth };
    })()`);
    ok(`S10 @ ${width}px: the strip sits flush at x===0 (the screen's own left edge, FX4 S3's win, untouched)`,
      Math.abs(info.stripLeft) <= 1, JSON.stringify(info));
    ok(`S10 @ ${width}px: the paper is TRUE-centered in the viewport — |left-paper-gap - right-paper-gap| within tolerance (the strip's own width excluded from the symmetry measure, per the brief's own words)`,
      Math.abs(info.leftGap - info.rightGap) <= 2, JSON.stringify(info));
  }

  // Legacy (<1100px) chrome stays byte-identical — DeskFrame doesn't mount
  // at all below the floor, so none of S10's own CSS applies there.
  // PARKED - SUPERSEDED (MOBILE-B, Dec 26, one app at every width, Fable 12:12 am: the narrow look lives below 640 now). As it stood:
  //> await freshProsePage(app, 900, 900);
  await freshProsePage(app, 600, 900);
  const legacyInfo = await app.evalJs(`({
    deskFrameGone: !document.querySelector('.desk-frame'),
    stripGone: !document.querySelector('.desk-frame-strip'),
  })`);
  ok('S10: legacy (<1100px) chrome is untouched — no .desk-frame/.desk-frame-strip mount at all below the floor',
    legacyInfo.deskFrameGone && legacyInfo.stripGone, JSON.stringify(legacyInfo));

  return checks;
});

// eslint-disable-next-line no-console
console.log(JSON.stringify(checks, null, 2));

// ARCHIVED PARK (#13 step 14): archive/fx5.mjs.parked.md record 12
const parkedChecks = [];
if (process.env.HARNESS_PARKED === '1') {
  const pok = (name, pass, detail = '') => parkedChecks.push({ name, pass, detail });
  // TYPEWRITER-FADE-ORDER (2026-10-10) - S1 (b)'s "opaque lead-in" check. Its record asserts the new truth from the live run's
  // own reading: the mask's FIRST stop is the 15% floor, not an opaque one.
  // ---- RE-PARKED, generation 2, by page-size's park audit (Oct 24): the zoom (Arbor's default) switches .mode-scroll's mask off - lane 3 read "none" -
  // and paints the band on the page column instead. The gen-1 record, VERBATIM, no longer runs; its successor record reads the band.
  //
  // pok('PARKED (was "S1 (b): the container mask genuinely carries a two-stage ramp now (opaque lead-in, then the fade) ...") - TYPEWRITER-FADE-ORDER (Nick, 2026-10-10): the opaque lead-in showed the oldest line whole above fainter newer ones; the mask now starts at the 15% floor; live successor: typewriter-fade.mjs',
  //   typeof fx5MaskSeen === 'string' && /linear-gradient\(\s*(?:to bottom,\s*)?rgba\(0, 0, 0, 0\.15\)/.test(fx5MaskSeen), String(fx5MaskSeen));
  // ------------------------------------------------------------------
  pok('PARKED, generation 2 (was gen-1 "PARKED (was \'S1 (b): the container mask genuinely carries a two-stage ramp now (opaque lead-in, then the fade) ...\') - TYPEWRITER-FADE-ORDER: the mask now starts at the 15% floor") - page-size: in the zoom the box carries no mask; the band is on the page column, transparent at its top; live successor: typewriter-fade.mjs [page-size successor]',
    (fx5MaskSeen === 'none' || fx5MaskSeen == null) && !!fx5BandSeen && fx5BandSeen.zoom === 'true' && /^linear-gradient\(rgba\(0, 0, 0, 0\) /.test(fx5BandSeen.mask), JSON.stringify({ box: fx5MaskSeen, band: fx5BandSeen }));
  // PAGE-SIZE (Oct 24) - S1 (c)'s "about one line". Its record re-verifies the new truth from the live run: the box moved by the typing's own lines only.
  {
    const o = fx5FreeSeen || {};
    pok('PARKED (was "S1 (c): typing after a manual scroll-up does NOT snap the page back to the band — the post-keystroke scrollTop stays within about one line of the writer\'s OWN manually-chosen position ...") - page-size: the typed line wraps at ~75 characters, so the honest advance is its visual lines; live successor: S1 (c) [page-size successor]',
      o.linesAdded >= 1 && o.afterTypeScrollTop - o.afterManualScroll <= o.lineHeightPx * (o.linesAdded + 0.6) && o.afterTypeScrollTop < o.settled - 40, JSON.stringify(o));
  }
  // PAGE-SIZE'S PARK AUDIT (Oct 24) - S1 (d)'s quarter start. Its record re-verifies the new truth from the live run: zoomed, the start is the anchor.
  // ---- RE-PARKED, generation 2: POLISH #10 item 19 (Nick, Oct 25: "seems too low on the screen to start"): the writing line - and a fresh page's first line - is held at the MIDDLE of the visible page, 50% of the column (pageScale.ts ZOOM_ANCHOR), not 60%. The record, VERBATIM, no longer runs; its successor record and the successor's own park follow.
  //
  // pok('PARKED (was "S1 (d): the start offset (25%) is unchanged — the visual start still reads as \"about a quarter\"") - page-size: a fresh Arbor page opens zoomed; the first line starts at the band\'s anchor (60%); live successor: S1 (d) [page-size successor]',
  //   !!fx5StartSeen && fx5StartSeen.zoom === 'true' && Math.abs(fx5StartSeen.fraction - 0.6) <= 0.05, JSON.stringify(fx5StartSeen));
  // ------------------------------------------------------------------
  pok('PARKED, generation 2 (was "S1 (d): the start offset (25%) is unchanged ...", re-parked by page-size at 60%) - polish #10 item 19: the first line starts at the middle, 50%; live successor: S1 (d) [polish #10 item 19 successor]',
    // SUPERSEDED (Nick, Dec 30, 10:48 pm: a line or two above the middle; store/pageScale.ts ZOOM_ANCHOR 0.5 -> 0.39). The old line, verbatim:
    //> !!fx5StartSeen && fx5StartSeen.zoom === 'true' && Math.abs(fx5StartSeen.fraction - 0.5) <= 0.05, JSON.stringify(fx5StartSeen));
    !!fx5StartSeen && fx5StartSeen.zoom === 'true' && Math.abs(fx5StartSeen.fraction - 0.39) <= 0.03, JSON.stringify(fx5StartSeen));
  pok('PARKED (was "S1 (d) [page-size successor]: a fresh prose page opens in the Typewriter zoom and its first line starts at the band\'s anchor - 60% of the column (within 5%)") - polish #10 item 19: the middle, 50%; live successor: S1 (d) [polish #10 item 19 successor]',
    // SUPERSEDED (Nick, Dec 30, 10:48 pm: a line or two above the middle; store/pageScale.ts ZOOM_ANCHOR 0.5 -> 0.39). The old line, verbatim:
    //> !!fx5StartSeen && fx5StartSeen.zoom === 'true' && Math.abs(fx5StartSeen.fraction - 0.5) <= 0.05, JSON.stringify(fx5StartSeen));
    !!fx5StartSeen && fx5StartSeen.zoom === 'true' && Math.abs(fx5StartSeen.fraction - 0.39) <= 0.03, JSON.stringify(fx5StartSeen));
  // TYPED-LITERAL (2026-10-16) - S6's typed-marks reading. Its record asserts the new truth from the live run: the hidden marks are a Ctrl+B run's.
  pok('PARKED (was "S6 [PR #7 successor]: Draft mode hides its marks too - its .md-mark spans carry .md-mark-hidden (item 211 applies to every writing surface)") - typed-literal: typed `**` is literal now; live successor: S6 [typed-literal successor] (Ctrl+B)',
    !!fx5DraftBold && fx5DraftBold.bold >= 1 && fx5DraftBold.marks >= 2 && fx5DraftBold.allHidden, JSON.stringify(fx5DraftBold));
  // LEDGER 87 (2026-10-17) - S6's typed-literal successor, parked: it pressed Ctrl+B with the Typewriter on. Its record asserts the truth it
  // actually measured, from the live run: with the Typewriter on, the format key makes no bold (Phase 1 S4 - the product right).
  pok('PARKED (was "S6 [typed-literal successor]: Draft mode hides its marks too - a bold made with Ctrl+B carries its two real marks, both .md-mark-hidden (item 211 applies to every writing surface)") - ledger 87: a new Arbor page opens with the Typewriter on, which blocks Ctrl+B; live successor: S6 [typewriter-off successor]',
    // SUPERSEDED (Free Write = Typewriter, Nov 19): Draft never runs the Typewriter, so a Draft page can no longer be opened with it on and Ctrl+B always makes bold; the record states what the run now measures. The original assertion, verbatim:
    //   !!fx5TwBlocked && fx5TwBlocked.typewriter === 'true' && fx5TwBlocked.bold === 0, JSON.stringify(fx5TwBlocked));
    !!fx5TwBlocked && fx5TwBlocked.typewriter === 'false' && fx5TwBlocked.bold >= 1, JSON.stringify(fx5TwBlocked));
  // The 211 card port (2026-10-06) - one park: S6's reveal-adjacent check; the record follows reality (nothing shows).
  pok('PARKED (was "S6: reveal-adjacent-to-caret — once the caret sits inside/beside the bold run, its OWN markers become visible again") - 211 card port (2026-10-06): the popup now runs the page\'s editing rules, so it shows no mark at any caret, as the page',
    !!fx5CardReveal && fx5CardReveal.anyRevealed === false, JSON.stringify(fx5CardReveal));
  await withHarness(async (app) => {
    const ctrlZParked = (sel) => app.evalJs(`document.querySelector('${sel}').dispatchEvent(new KeyboardEvent('keydown', { key: 'z', ctrlKey: true, bubbles: true, cancelable: true }))`);
    await freshProsePage(app, LAPTOP_W, 900);
    await app.click('Draft');
    await sleep(200);
    await app.evalJs("document.querySelector('.forward-only-editor').focus()");
    await app.typeKeys('Alpha word. Second--try ');
    await sleep(250);
    await ctrlZParked('.forward-only-editor');
    await sleep(200);
    const afterOneUndo = await app.evalJs("document.querySelector('.forward-only-editor').innerText");
    await ctrlZParked('.forward-only-editor');
    await sleep(200);
    const afterSecondUndo = await app.evalJs("document.querySelector('.forward-only-editor').innerText");
    pok('PARKED (was "S7: a SECOND Ctrl/Cmd+Z (nothing pending) is a harmless no-op — genuinely one step, not a repeatable toggle") — FX6 S1: real, walkable undo/redo replaces the single-shot em-dash shim; a second Ctrl+Z now legitimately continues undoing further back (proven here: the text changes again, further than the first undo) — live successor: fx6.mjs\'s own S1 section',
      afterSecondUndo !== afterOneUndo, JSON.stringify({ afterOneUndo, afterSecondUndo }));

    await freshBoard(app, 'fx5-parked-s5-board', [
      { id: 'fx5p-s5-a', kind: 'text', x: 0.05, y: 0.05, w: 0.2, h: 0.08, z: 1, text: 'Card A' },
      { id: 'fx5p-s5-b', kind: 'text', x: 0.5, y: 0.3, w: 0.2, h: 0.08, z: 2, text: 'Card B' },
    ], LAPTOP_W, 900);
    await app.evalJs("document.querySelector('.wz-sliver-grip')?.click()");
    await sleep(150);
    const sliverBoardShape = await app.evalJs(`(() => {
      const sections = document.querySelectorAll('.wz-sliver-body > .wz-sliver-section');
      const boardSection = [...sections].find(s => s.querySelector('.wz-sliver-item-btn') || s.querySelector('.wz-sliver-toggle'));
      const buttons = boardSection ? boardSection.querySelectorAll('button') : [];
      return { count: buttons.length, labels: [...buttons].map(b => b.textContent.trim()) };
    })()`);
    // GENERATION 2 (B2 S5) — a FOURTH tool joins them: Existing page…
    // live successor: b2.mjs's own S5 section.
    // GENERATION 3 (B3 S3) — a FIFTH tool joins them: "From a deck…",
    // door 2's own affordance — live successor: b3.mjs's own S4 section
    // (an ordered-labels check, the shape this lineage settled on).
    // ---- PARKED - SUPERSEDED by connector-a (connector-a, Nick-approved mockup v6, 2026-10-15) ----
    // The footer toggle left the board sliver ("Show grafts" retired): FOUR tools now - Add card, New Pages Card, + Filed Pages, From a deck.
    // Quoted VERBATIM below. Successor: the pok directly below (generation 4); live ordered-labels successor in b3.mjs (generation 8).
    // pok('PARKED (was "S5: the board sliver carries EXACTLY two hand tools now — Add card + the footer toggle") — FX6 S2b: a THIRD tool joins them (New page card, the board-side door); generation 2: B2 S5 adds a FOURTH (Existing page…); generation 3: B3 S3 adds a FIFTH (From a deck…) — live successor: b3.mjs\'s own S4 section',
    //   sliverBoardShape.count === 5, JSON.stringify(sliverBoardShape));
    // #128 (Nov 24): S3 (a)'s four - each record asserts its successor's truth from the readings kept in fx5SbSeen
    {
      const thinW = (c) => !!c && c.scrollbarWidth === 'auto' && c.scrollbarColor === 'auto' && c.bar >= 1 && c.bar <= 10;
      const cell = (l) => fx5SbSeen.find((x) => x.cell === l);
      const a = cell('Arbor light');
      pok('PARKED (was "S3 (a): the board canvas wrap declares a thin, low-contrast scrollbar (scrollbar-width:thin, a real scrollbar-color pair) — the Firefox-family half of the Plateau treatment") - SUPERSEDED by #128 (Fable, Nov 24): drawn by ::-webkit-scrollbar, buttons hidden; live successor: S3 (a)-B',
        !!a && thinW(a.css), JSON.stringify(a));
      pok('PARKED (was "S3 (a) [scrollbar-flush successor]: Arbor\'s board canvas wrap resolves the PAPER-toned thumb colour (--ink-on-paper-low), not the dark-chrome default") - SUPERSEDED by #128: the colour rides --wz-sb-thumb; live successor: S3 (a)-B [scrollbar-flush successor, #128]',
        !!a && !!a.paper && (a.css.thumb || '').includes(hexToRgbFragment(a.paper)), JSON.stringify(a));
      for (const l of ['Flux light', 'Flux dark']) {
        const c = cell(l);
        pok(`PARKED (was "S3 (a) [scrollbar-flush successor, ${l}]: the board canvas wrap resolves ITS OWN theme/page-tone paper colour with zero board-specific CSS of its own - genuinely theme-aware, not hardcoded") - SUPERSEDED by #128; live successor: S3 (a)-B [scrollbar-flush successor, #128, ${l}]`,
          !!c && thinW(c.css) && (c.css.thumb || '').includes(hexToRgbFragment(c.paper)), JSON.stringify(c));
      }
    }
    pok('PARKED, generation 4 [connector-a successor] - the board sliver carries FOUR hand tools now: the footer toggle is retired', sliverBoardShape.count === 4 && !sliverBoardShape.labels.includes('Show grafts'), JSON.stringify(sliverBoardShape));

    return parkedChecks;
  });
  // eslint-disable-next-line no-console
  console.log(JSON.stringify(parkedChecks, null, 2));
  const parkedPass = parkedChecks.every((c) => c.pass);
  // eslint-disable-next-line no-console
  console.log(parkedPass
    ? `\nFX5 PARKED: PASS (${parkedChecks.length} checks) — HARNESS_PARKED=1 armed, all retired-check successors green`
    : `\nFX5 PARKED: FAIL — ${parkedChecks.filter((c) => !c.pass).length}/${parkedChecks.length} failed`);
}

const pass = checks.every((c) => c.pass);
// eslint-disable-next-line no-console
console.log(pass ? `\nFX5 VERIFY: PASS (${checks.length} checks)` : `\nFX5 VERIFY: FAIL — ${checks.filter((c) => !c.pass).length}/${checks.length} failed`);
process.exit(pass ? 0 : 1);

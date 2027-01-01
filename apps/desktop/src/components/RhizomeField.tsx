import { useEffect, useRef, useState, useCallback, useMemo } from 'react';
import { useWritingSettings } from '../store/writingSettings';
import { useWritingGoal, goalCount, type WritingGoal } from '../store/writingGoal';
import { useTheme } from '../store/theme';
import { lapPlan, segmentsFor, geometryKey, pickSurvivor, hashSeed, type GrowthGeometry, type GrowthSegment, type LapPlan, type Rect } from '../store/rhizomeGrowth';
import { variationOn, pacedFrac, shootClass } from '../arbor2/shoots';   // ARBOR v2 mockup, item 7: drawn only under ?arbor2=1
import { isArbor2 } from '../arbor2/flag';
import { lifeOf, effective, tipOf, segKey, setCurrentRhizome, subscribeLife } from '../arbor2/rhizomeLife';   // ARBOR v2 mockup, r5 §8b: only under ?arbor2=1
import { FluidField, branchesFor, type Strips } from '../arbor2/FluidField';   // Arbor's rhizome, drawn as the splash draws it (Nick, Dec 31)
import { liveQueryAll, registerLiveSite } from '../store/liveDom';
import { useFlourish } from '../store/flourish';

// the goal rhizome: shoots grow out of existing stems, flash brass at the goal and leave a seed; drawn behind the page and clipped from the rail, strip, header and open menus; ambient, framed stage only [RhizomeField §1]
const SESSION_START = Date.now(); // the pattern is session-scoped (M2 S2)

const FLASH_MS = 1200;   // the brass reward
// after the hold the brass network fades over FADE_MS; under reduced motion the hold stays and the lap clears at its end [RhizomeField §2]
const FADE_MS = 2200;
const reducedMotion = () => typeof window !== 'undefined' && !!window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const PAGE_CLEAR = 0;    // no clear band: roots grow behind the page, right up to its edge, never over it
const DRAW_MS = 360;     // one segment drawing itself on
const STAGGER_TOTAL_MS = 700; // a burst of new segments (a pasted paragraph) grows over at most this long
const ANIMATE_MAX = 160; // beyond this many new segments at once, the oldest of the burst simply appear

const STABLE_CHROME = ['.desk-rail', '.desk-frame-strip', '.sprint-nav', '.gh-corner-glyph'];
const LIVE_CHROME = [
  '.gh-corner-menu',
  '.wz-cascade-panel',
  '.wz-sliver-panel[data-open="true"]',
  '.wz-sliver-grip',
  '.mode-settings',
  '.desk-frame-corkboard',
];

// THE LIVE PAGE, NEVER ITS MEASURING COPY (Fable, Nov 20; store/liveDom.ts): page breaks keep a hidden copy of the page column in <body>, so
// the chrome it keeps clear of is always the live chrome
registerLiveSite('rhizome.rects', () => [...STABLE_CHROME, ...LIVE_CHROME].flatMap((sel) => liveQueryAll(sel)));

function isShown(el: Element): boolean {
  let node: Element | null = el;
  while (node && node !== document.documentElement) {
    const cs = getComputedStyle(node);
    if (cs.display === 'none' || cs.visibility === 'hidden') return false;
    const op = Number.parseFloat(cs.opacity);
    if (Number.isFinite(op) && op < 0.04) return false;
    node = node.parentElement;
  }
  const r = el.getBoundingClientRect();
  return r.width >= 8 && r.height >= 8;
}

function rectsInStage(selectors: string[], stage: DOMRect): Rect[] {
  const out: Rect[] = [];
  for (const sel of selectors) {
    for (const el of liveQueryAll(sel)) {
      if (el.closest('.brand-mark')) continue;
      if (!isShown(el)) continue;
      const r = el.getBoundingClientRect();
      const rect = { left: r.left - stage.left, top: r.top - stage.top, right: r.right - stage.left, bottom: r.bottom - stage.top };
      if (rect.right <= 1 || rect.bottom <= 1 || rect.left >= stage.width - 1 || rect.top >= stage.height - 1) continue;
      out.push(rect);
    }
  }
  return out;
}

// HER WORDS' PLACE (Nick, Jan 1, 1:32 pm: shapes of it flashed in and out as he wrote, and what ran under his lines drew his eye off them): a hole as wide as her lines and as tall as the desk. Nothing of the rhizome stands over, under or between them, in any mode. It is two gradients, numbers alone: the
// picture it was made of until then had to be made anew whenever her column changed, and for the moment before the new one was ready the whole rhizome showed through.
const HOLE_PAD = 14, HOLE_FADE = 72;
// the vines' root stands at ROOT_AT of the page's height from its top (TOUR roots at the middle of her lines, y 300 of 768, above the page's middle): a fixed place on the page, so it never moves as she types
const ROOT_AT = 0.34;
// the first-run screen's own words (its head lines, count and sign-in line, and the close mark) each get a small soft hole of their own, so the field can run under the whole window (Fable, Dec 6 6:55 am, item 2)
const PATCH_EXTRA = ['.wz-intake-line', '.wz-intake-sub', '.wz-intake-count', '.wz-intake-account', '.wz-intake-x'];
const EXTRA_PAD = 12;
/** `lines`: her lines' two edges, from the field's left. `strips`: where the rhizome grows, from the rail to `pl` and from `pr` on (the page at rest, the wider of Draft's sheet and Free Write's lines, so that no mode covers what another shows). */
interface Measured { geo: GrowthGeometry; holes: Rect[]; hard: Rect[]; lines: { left: number; right: number }; extra: Rect[]; strips: Strips; root: { x: number; y: number } }
// the page as it stands at rest in a window of this size: a menu that makes it give way, a second page or a mode never moves the rhizome. (Kept outside the component: a mode mounts it anew.)
const atRest = new Map<string, Strips>();

function measure(svg: SVGSVGElement, paper: HTMLElement): Measured | null {
  const stage = svg.getBoundingClientRect();
  const p = paper.getBoundingClientRect();
  if (stage.width <= 0 || stage.height <= 0 || p.width <= 0) return null;
  const kept = {
    left: p.left - stage.left - PAGE_CLEAR,
    top: p.top - stage.top - PAGE_CLEAR,
    right: p.right - stage.left + PAGE_CLEAR,
    bottom: p.bottom - stage.top + PAGE_CLEAR,
  };
  const stable = rectsInStage(STABLE_CHROME, stage);
  const edEl = paper.querySelector('.forward-only-editor');
  // her column AS SEEN: the intake scrolls her older lines up out of a clipped window, so the patch follows the lines that show (the same drawing at 60 words and at 99)
  let ed = edEl ? edEl.getBoundingClientRect() : null;
  if (edEl && ed) {
    let l = ed.left, t = ed.top, r = ed.right, b = ed.bottom;
    for (let a = edEl.parentElement; a && a !== document.documentElement; a = a.parentElement) {
      const o = getComputedStyle(a);
      if (o.overflowY !== 'visible' || o.overflowX !== 'visible') { const q = a.getBoundingClientRect(); l = Math.max(l, q.left); t = Math.max(t, q.top); r = Math.min(r, q.right); b = Math.min(b, q.bottom); }
    }
    ed = new DOMRect(l, t, Math.max(0, r - l), Math.max(0, b - t));
  }
  const lines = ed && ed.width >= 40 ? { left: ed.left - stage.left, right: ed.right - stage.left } : { left: kept.left, right: kept.right };
  // the strips beside the page at rest
  const frame = paper.closest('.desk-frame-stage'), zoomed = !!paper.closest("[data-zoom='true']"), zoom = Number.parseFloat(getComputedStyle(paper).getPropertyValue('--wz-zoom')) || 1, z = zoomed ? zoom : 1;
  const sheet = Math.round(p.width / z / 2), half = Math.max(sheet, Math.round(edEl ? (edEl.getBoundingClientRect().width / z) * zoom / 2 + 30 : 0)), key = `${window.innerWidth}x${window.innerHeight}`, was = atRest.get(key);
  let strips = was;
  if (!was || (Math.abs((was.pr - was.pl) / 2 - half) > 24 && !['data-yield', 'data-over', 'data-split', 'data-split-lent'].some((a) => frame?.hasAttribute(a)))) {
    const rail = liveQueryAll('[data-reorg-rail], .desk-rail')[0]?.getBoundingClientRect(), mid = stage.width / 2;
    strips = { rail: Math.round(rail && rail.width > 0 && rail.right < mid / 2 ? rail.right - stage.left : 8), pl: Math.round(mid) - half, pr: Math.round(mid) + half, sl: Math.round(mid) - sheet, sr: Math.round(mid) + sheet };
    if (atRest.size > 30) atRest.clear();
    atRest.set(key, strips);
  }
  const extra: Rect[] = [];
  for (const sel of PATCH_EXTRA) {
    for (const el of liveQueryAll(sel)) {
      if (!isShown(el)) continue;
      const rg = document.createRange(); rg.selectNodeContents(el);
      const q = el.tagName === 'BUTTON' ? el.getBoundingClientRect() : rg.getBoundingClientRect();
      if (q.width < 4 || q.height < 4) continue;
      extra.push({ left: q.left - stage.left - EXTRA_PAD, top: q.top - stage.top - EXTRA_PAD, right: q.right - stage.left + EXTRA_PAD, bottom: q.bottom - stage.top + EXTRA_PAD });
    }
  }
  return {
    lines, extra, strips: strips as Strips,
    root: { x: (p.left + p.right) / 2 - stage.left, y: p.top - stage.top + (p.bottom - p.top) * ROOT_AT },
    hard: [...stable, ...rectsInStage(LIVE_CHROME, stage)],
    // Growth geometry: only the sheet band and STABLE chrome. Opening a menu must never re-seed the drawing.
    geo: {
      width: stage.width,
      height: stage.height,
      hidden: [kept, ...stable],
      origin: { x: (p.left + p.right) / 2 - stage.left, y: (p.top + p.bottom) / 2 - stage.top },
    },
    // Paint holes: the same, plus whatever menu is open right now.
    holes: [kept, ...stable, ...rectsInStage(LIVE_CHROME, stage)],
  };
}

function groundClipPath(w: number, h: number, holes: Rect[]): string {
  const n = (v: number) => Math.round(v * 10) / 10;
  let d = `M0 0H${n(w)}V${n(h)}H0Z`;
  for (const r of holes) {
    if (r.right - r.left < 1 || r.bottom - r.top < 1) continue;
    d += `M${n(r.left)} ${n(r.top)}H${n(r.right)}V${n(r.bottom)}H${n(r.left)}Z`;
  }
  return d;
}

function sameRects(a: Rect[], b: Rect[]): boolean {
  if (a.length !== b.length) return false;
  for (let i = 0; i < a.length; i++) {
    if (Math.abs(a[i].left - b[i].left) > 1 || Math.abs(a[i].top - b[i].top) > 1
      || Math.abs(a[i].right - b[i].right) > 1 || Math.abs(a[i].bottom - b[i].bottom) > 1) return false;
  }
  return true;
}

/** Many settled segments as ONE path per weight: thousands of <line>s re-rendered on every keystroke would be wasteful. */
function pathOf(segs: GrowthSegment[], thick: boolean): string {
  let d = '';
  for (const s of segs) {
    if (s.thick !== thick) continue;
    d += `M${s.x1.toFixed(1)} ${s.y1.toFixed(1)}L${s.x2.toFixed(1)} ${s.y2.toFixed(1)}`;
  }
  return d;
}

export function RhizomeField({ text, seedKey, paperRef, goalOverride }: {
  text: string;
  seedKey: string;
  paperRef: React.RefObject<HTMLElement | null>;
  goalOverride?: WritingGoal;   // the intake's 100 words (pages/Intake.tsx): drawn whatever her settings say, and never saved
}) {
  const settings = useWritingSettings();
  const savedGoal = useWritingGoal();
  const goal = goalOverride ?? savedGoal;
  // the rhizome is Arbor's only: under any other theme this field draws nothing [RhizomeField §3]
  const theme = useTheme();
  // on until she turns Arbor's flourish off (store/flourish.ts; Nick, Nov 26)
  const wanted = useFlourish('plateau');
  const active = (goalOverride != null || (settings.progress === 'words' && wanted)) && goal != null && goal.n > 0 && theme === 'plateau';
  const count = goal ? goalCount(text, goal) : 0;
  const n = goal?.n ?? 0;
  const lap = n > 0 ? Math.floor(count / n) : 0;
  const frac = n > 0 ? (count % n) / n : 0;
  const goalKey = goal ? `${goal.n}:${goal.unit}` : 'none';
  const pageSeed = `${seedKey}:${SESSION_START}:${goalKey}`;
  // The goal already in progress when this page is opened is drawn as the centred spread. Goals reached after that
  // open branch from the one root segment the last one left behind. Navigating to another page starts its own centred spread.
  const openKey = `${seedKey}|${goalKey}`;
  const opened = useRef<{ key: string; lap: number }>({ key: '', lap: 0 });
  if (opened.current.key !== openKey) opened.current = { key: openKey, lap };
  // ARBOR v2 mockup (r5, spec §8b - the rhizome's life): under the flag the finished laps STAY (drawn at .4 by day; by night only in the flash),
  // the next lap grows from the TIP of the last one, and the history is held IN-SESSION per page (src/arbor2/rhizomeLife.ts: nothing stored),
  // with Clear Rhizome / Undo in the mockup bar. Off the flag: life is null and every line below is today's.
  const life = active && isArbor2() ? lifeOf(openKey, lap) : null;
  const [, setLifeTick] = useState(0);
  useEffect(() => (life ? subscribeLife(() => setLifeTick((x) => x + 1)) : undefined), [life]);
  useEffect(() => { if (life) setCurrentRhizome(openKey, count, lap, frac); }, [life, openKey, count, lap, frac]);
  useEffect(() => () => setCurrentRhizome(null), []);
  const eff = life ? effective(life, lap, frac) : null;
  const lifeSeed = eff ? `${pageSeed}${eff.suffix}` : pageSeed;

  const svgRef = useRef<SVGSVGElement>(null);
  const [m, setM] = useState<Measured | null>(null);
  const [flashLap, setFlashLap] = useState<number | null>(null); // while set, the finished lap is shown whole, in brass
  const [flashFading, setFlashFading] = useState(false);           // the hold is over: the brass lap is fading out
  const flashTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const prevCount = useRef<{ key: string; count: number } | null>(null);

  const sync = useCallback(() => {
    const svg = svgRef.current, paper = paperRef.current;
    if (!svg || !paper) return;
    const next = measure(svg, paper);
    if (!next) return;
    setM(prev => (prev && geometryKey(prev.geo) === geometryKey(next.geo) && sameRects(prev.holes, next.holes) && Math.abs(prev.lines.left - next.lines.left) <= 1 && Math.abs(prev.lines.right - next.lines.right) <= 1 && prev.strips === next.strips && sameRects(prev.extra, next.extra) ? prev : next));
  }, [paperRef]);

  // Re-measure whenever the stage, the paper or the chrome moves (menus open, chrome recedes, the window resizes).
  useEffect(() => {
    if (!active) return;
    const svg = svgRef.current, paper = paperRef.current;
    if (!svg || !paper) return;
    let raf = 0;
    const schedule = () => { if (!raf) raf = requestAnimationFrame(() => { raf = 0; sync(); }); };
    schedule();
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(schedule) : null;
    ro?.observe(svg); ro?.observe(paper);
    const editor = paper.querySelector('.forward-only-editor'); if (editor) ro?.observe(editor);   // the hole follows her column's width
    for (const sel of PATCH_EXTRA) for (const el of liveQueryAll(sel)) ro?.observe(el);   // ... and the first-run screen's own words
    const mo = new MutationObserver(schedule);
    mo.observe(document.documentElement, { subtree: true, attributes: true, attributeFilter: ['class', 'style', 'data-open', 'hidden', 'aria-expanded', 'data-writing'] });
    // a pause in her typing re-reads the column, and the late-mounted words are watched too
    let later = 0;
    const onInput = () => { clearTimeout(later); later = window.setTimeout(schedule, 220); };
    document.addEventListener('input', onInput, true);
    document.addEventListener('transitionend', onInput, true);   // the intake slides her lines up for about a second: the column is read again where it comes to rest
    const settle = setTimeout(() => {
      const e2 = paper.querySelector('.forward-only-editor'); if (e2) ro?.observe(e2);
      for (const sel of PATCH_EXTRA) for (const el of liveQueryAll(sel)) ro?.observe(el);
      schedule();
    }, 600);
    return () => { if (raf) cancelAnimationFrame(raf); clearTimeout(settle); clearTimeout(later); document.removeEventListener('input', onInput, true); document.removeEventListener('transitionend', onInput, true); ro?.disconnect(); mo.disconnect(); };
  }, [active, paperRef, sync, seedKey]);

  // Crossing the goal: hold the finished lap whole and brass for FLASH_MS, then fade that plant out. The seed root
  // stays on screen through the fade; the next lap is that same segment.
  const countKey = `${seedKey}|${goalKey}`;
  useEffect(() => {
    const prev = prevCount.current;
    prevCount.current = { key: countKey, count };
    if (!active || n <= 0 || !prev || prev.key !== countKey) return;
    if (count > prev.count && Math.floor(count / n) > Math.floor(prev.count / n)) {
      setFlashLap(Math.floor(count / n) - 1);
      setFlashFading(false);
      if (flashTimer.current) clearTimeout(flashTimer.current);
      // hold FLASH_MS, then fade FADE_MS (not a cut) and clear; reduced motion: no fade, the lap clears at the hold's end
      flashTimer.current = setTimeout(() => {
        if (reducedMotion()) { setFlashLap(null); return; }
        setFlashFading(true);
        flashTimer.current = setTimeout(() => { setFlashLap(null); setFlashFading(false); }, FADE_MS);
      }, FLASH_MS);
    }
  }, [active, count, n, countKey]);
  useEffect(() => {
    if (flashTimer.current) clearTimeout(flashTimer.current);
    setFlashLap(null); setFlashFading(false);
  }, [seedKey, goalKey]);
  useEffect(() => () => { if (flashTimer.current) clearTimeout(flashTimer.current); }, []);

  // What to draw. During the flash: the finished lap, whole. Otherwise: the current lap up to the goal fraction.
  const shownLap = flashLap ?? lap;
  const shownVisit = Math.max(0, shownLap - (eff ? eff.baseLap : opened.current.lap));
  const lifeOn = !!eff;
  // (Arbor's own, arbor2/fluid.ts, has a shape of its own: none of the plans below is made for it)
  const plan = useMemo(() => (lifeOn ? null : m ? lapPlan(m.geo, pageSeed, shownVisit) : null), [m, pageSeed, lifeOn, shownVisit]);
  // ARBOR v2 mockup (item 7): under the flag each lap keeps its own pace and shoot widths (src/arbor2/shoots.ts). Off the flag: unchanged.
  const variation = variationOn();
  const drawFrac = eff ? eff.frac : frac;
  const k = plan ? (flashLap != null ? plan.segments.length : segmentsFor(plan, variation ? pacedFrac(pageSeed, shownLap, drawFrac) : drawFrac)) : 0;
  // r5 §8b: the laps before this one (from the base lap), whole - the kept history, and where this lap's first segment came from (the tip)
  const pastPlans = useMemo<LapPlan[]>(() => [], []);
  const baseLap = eff ? eff.baseLap : 0;
  const pastPaths = useMemo(() => {
    const out: { key: string; thick: boolean; w?: number; d: string }[] = [];
    if (!pastPlans.length) return out;
    if (variation) {
      for (const c of [0, 1, 2, 3] as const) for (const thick of [false, true]) {
        const d = pastPlans.map((pl, v) => pathOf(pl.segments.filter((s) => shootClass(pageSeed, baseLap + v, s) === c), thick)).join('');
        if (d) out.push({ key: `${c}${thick}`, thick, w: c, d });
      }
    } else {
      for (const thick of [false, true]) { const d = pastPlans.map((pl) => pathOf(pl.segments, thick)).join(''); if (d) out.push({ key: String(thick), thick, d }); }
    }
    return out;
  }, [pastPlans, variation, pageSeed, baseLap]);
  const tipKey = lifeOn && shownVisit > 0 && pastPlans.length ? segKey(tipOf(pastPlans[pastPlans.length - 1])) : undefined;
  const startKey = lifeOn && shownVisit > 0 && plan ? segKey(plan.segments[0]) : undefined;

  // Which segments are still GROWING. A segment that appears gets its own start time (staggered within its burst) and stays
  // a separate <line> until its draw-on has finished, so typing the next word never cuts the last word's growth short.
  // Anything that changes the drawing as a whole (another page, another lap, a new geometry, the flash) starts a fresh
  // record with nothing growing, so a reload or a resize never replays the growth.
  const growing = useRef<{ key: string; k: number; born: Map<number, { delay: number; until: number }> }>({ key: '', k: 0, born: new Map() });
  const drawKey = plan && m ? `${lifeSeed}#${shownLap}#${geometryKey(m.geo)}#${flashLap != null ? 'flash' : 'grow'}` : '';
  const segs = plan ? plan.segments.slice(0, k) : [];
  const now = Date.now();
  const g = growing.current;
  if (g.key !== drawKey) {
    growing.current = { key: drawKey, k, born: new Map() };
  } else if (k > g.k) {
    const batch = segs.slice(Math.max(g.k, k - ANIMATE_MAX), k);
    const step = batch.length > 1 ? Math.min(60, STAGGER_TOTAL_MS / batch.length) : 0;
    batch.forEach((s, i) => {
      if (!g.born.has(s.id)) g.born.set(s.id, { delay: Math.round(i * step), until: now + Math.round(i * step) + DRAW_MS + 40 });
    });
    g.k = k;
  } else {
    g.k = k;
  }
  const born = growing.current.born;
  for (const [id, b] of born) if (b.until < now) born.delete(id);
  const animated = segs.filter(s => born.has(s.id));
  const settled = animated.length ? segs.filter(s => !born.has(s.id)) : segs;
  // While the finished plant fades, the one root the next lap will grow from stays put. It is the same segment
  // lapPlan will draw first on the following visit, so the handoff does not cut.
  const seedRoot = !lifeOn && flashFading && plan ? pickSurvivor(plan, hashSeed(`${pageSeed}:survivor:${shownVisit}`)) : null;   // r5: under the flag no survivor - the next lap grows from the tip
  const isSeed = (s: GrowthSegment) => !!seedRoot && seedRoot.some(r => r.x1 === s.x1 && r.y1 === s.y1 && r.x2 === s.x2 && r.y2 === s.y2);
  const fadingSettled = seedRoot ? settled.filter(s => !isSeed(s)) : settled;
  const seedSettled = seedRoot ? settled.filter(isSeed) : [];

  // what her words have earned of this lap (the flash shows the finished one whole). It is grown in time, and never on her key, by FluidField
  const wantP = flashLap != null ? 1 : Math.max(0, Math.min(1, drawFrac));
  const more = branchesFor(n);

  if (!active) return null;

  const w = m?.geo.width ?? 0, h = m?.geo.height ?? 0;
  // ARBOR v2 mockup r19 (spec draft 35 §18.1 F; Fable: Arbor's own presentation behind this seam): under the flag the same plan, the same k and
  // Arbor's own rhizome is the splash's, grown by src/arbor2/FluidField.tsx (Nick, Dec 31). Off the flag (lifeOn false) nothing below changes.
  const vines = lifeOn && !!m;
  const clipD = m ? groundClipPath(w, h, vines ? [...m.hard, ...m.extra] : m.holes) : '';
  const flashState = flashLap != null ? (flashFading ? 'fading' as const : 'true' as const) : null;
  // (a window so narrow that the page fills it leaves the two edges of the hole past the field: it is all hole, and nothing shows)
  const hole = m ? `linear-gradient(to right, #000 calc(var(--rz-l) - ${HOLE_FADE}px), transparent var(--rz-l), transparent var(--rz-r), #000 calc(var(--rz-r) + ${HOLE_FADE}px)), linear-gradient(to bottom, transparent, #000 24px, #000 calc(100% - 24px), transparent)` : undefined;
  const over = { clipPath: clipD ? `path(evenodd, "${clipD}")` : undefined, maskImage: hole, WebkitMaskImage: hole, maskComposite: 'intersect', WebkitMaskComposite: 'source-in',
    '--rz-l': `${Math.round((m?.lines.left ?? 0) - HOLE_PAD)}px`, '--rz-r': `${Math.round((m?.lines.right ?? 0) + HOLE_PAD)}px` } as React.CSSProperties;

  return (
    <>
    <svg
      ref={svgRef}
      className="wz-rhizome-field"
      aria-hidden="true"
      focusable="false"
      data-flash={flashLap != null ? (flashFading ? 'fading' : 'true') : 'false'}
      data-lap={shownLap}
      data-segments={segs.length}
      data-goal-frac={frac.toFixed(3)}
      data-tip={tipKey}
      data-start={startKey}
      data-vines={vines ? 'true' : undefined}
      viewBox={w > 0 ? `0 0 ${w} ${h}` : undefined}
      preserveAspectRatio="none"
      style={{ pointerEvents: 'none', clipPath: clipD ? `path(evenodd, "${clipD}")` : undefined }}
      data-lines={vines && m ? `${Math.round(m.lines.left)},${Math.round(m.lines.right)}` : undefined}
    >
      {m && (
        <>
          <clipPath id="wz-rhizome-ground" clipPathUnits="userSpaceOnUse">
            <path clipRule="evenodd" fillRule="evenodd" d={clipD} />
          </clipPath>
          <mask id="wz-rhizome-mask" maskUnits="userSpaceOnUse" maskContentUnits="userSpaceOnUse" x="0" y="0" width={w} height={h}>
            <rect x="0" y="0" width={w} height={h} fill="#fff" />
            {m.holes.map((r, i) => (
              <rect key={i} x={r.left} y={r.top} width={Math.max(0, r.right - r.left)} height={Math.max(0, r.bottom - r.top)} fill="#000" />
            ))}
          </mask>
        </>
      )}
      <g clipPath={m ? 'url(#wz-rhizome-ground)' : undefined} mask={m ? 'url(#wz-rhizome-mask)' : undefined}>
        {vines ? null : (<>
        {pastPaths.length > 0 && (
          <g className="wz-rhizome-past">
            {pastPaths.map((p) => <path key={p.key} className="wz-rhizome-old" data-thick={p.thick ? 'true' : undefined} data-w={p.w} d={p.d} />)}
          </g>
        )}
        {variation ? ([0, 1, 2, 3] as const).flatMap((c) => [false, true].map((thick) => (
          <path key={`${c}${thick}`} className="wz-rhizome-seg" data-thick={thick ? 'true' : undefined} data-w={c}
            d={pathOf(fadingSettled.filter((s) => shootClass(pageSeed, shownLap, s) === c), thick)} />
        ))) : (
          <>
            <path className="wz-rhizome-seg" d={pathOf(fadingSettled, false)} />
            <path className="wz-rhizome-seg" data-thick="true" d={pathOf(fadingSettled, true)} />
          </>
        )}
        {seedSettled.length > 0 && <path className="wz-rhizome-seg" data-thick="true" data-seed="true" d={pathOf(seedSettled, true)} />}
        {animated.map(s => (
          <line
            key={`${drawKey}:${s.id}`}
            className="wz-rhizome-seg wz-rhizome-new"
            data-thick={s.thick ? 'true' : undefined}
            data-w={variation ? shootClass(pageSeed, shownLap, s) : undefined}
            pathLength={1}
            style={{ animationDelay: `${born.get(s.id)!.delay}ms` }}
            x1={s.x1} y1={s.y1} x2={s.x2} y2={s.y2}
          />
        ))}
        </>)}
      </g>
    </svg>
    {/* while the brass goes, the lap under it is already the next one: the piece left behind, and what her newest words have grown from it */}
    {vines && <FluidField seed={lifeSeed} visit={shownVisit + (flashFading ? 1 : 0)} p={flashFading ? Math.max(0, Math.min(1, lap > shownLap ? frac : 0)) : wantP} more={more} flash={flashState ? { state: flashState, visit: shownVisit } : null} style={over} at={m.strips} />}
    </>
  );
}

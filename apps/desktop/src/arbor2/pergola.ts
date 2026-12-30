// ARBOR v2 MOCKUP, r19 - THE DAY ROOM'S PERGOLA SHADOW (spec draft 35 §18.1; handoff-FABLE-arbor-r19.md md5 65ac1b8e; Fable's rulings, Nov 4).
// The Wrizors' painted texture (pergola-shadow.svg: arbor-pergola-shadow.svg md5 1ae1d048 - two beams, ten rafters, a post, ~115 leaf clusters
// on the timber; shade #3F4D22 at 20%, blur 2.8) is drawn twice, from the one file, in the one place on the screen:
//   .arbor2-pergola   the room: fixed under everything (z -1), the SVG fitted to the window;
//   .arbor2-pagesh    the page: inside .mode-page, beneath the words, the same SVG at the same screen position (so the shade runs on across
//                     the paper), its group at 4% (§18.1: "drawn on the paper beneath the words"). At rest only: never while writing, never on
//                     the zoomed page, never in print (styles/arbor-v2.css); aria-hidden, no pointer, no selection, outside the editable text,
//                     so it never enters a copy or an export.
// THE BREEZE AND THE DRIFT are the file's own CSS animations, moved into arbor-v2.css (scoped; the file's <style> is dropped): every leaf
// cluster shivers once every 16 s, staggered left to right over ~2.6 s (each cluster's own delay and pivot are in the file; SINCE NOV 18 THE LIVE
// LAYERS GUST - one delay for every leaf, GUST_DELAY below), and the drift
// (12 px over 20 s) moves a wrapper outside the blur, so it is composited and never re-blurs the shade. The page copy's animations are given
// the room's start times, so the breeze crosses both together. Reduced motion: still (the CSS).
// NO DRIFT (Nick, Nov 7, via Fable): the wrapper no longer moves (arbor-v2.css); it stays for the swap, the sleep and the copies' placement.
// AT REST BETWEEN GUSTS (Fable, Dec 4): a leaf is animated only for its 1.4 s shiver in each 16 s - gust(), below, marks the layers; between, nothing runs.
// data-flat and a bitmap copy's start-time sync below are now inert (nothing animates on a bitmap copy), kept as the tested build had them.
// REST <-> WRITING rides the existing recede hook (<html data-wz-writing>, useChromeDissolve): opacity transitions on these two layers and the
// rhizome's, nothing else (arbor-v2.css). Nothing is stored.
import svgText from './pergola-shadow.svg?raw';
import { liveQueryAll, registerLiveSite } from '../store/liveDom';

// r21 LATENCY FIX (Fable's ruling, Nov 5: the attribution turn put the r21 day room's typing at 62 ms a key against r20's 25, and 25 again with the
// shade off): the copies r21 added - the top bar, the rail, the open drawers, the rail's pop-outs, the Mood menu - each held the whole live drawing
// (its blur and ~115 animated leaf clusters). They now draw ONE bitmap, rendered once from the same file at full strength and shared: no live blur,
// breeze or flutter in them (at the page's 3.4% none of it read). Each moves only by the drift's compositor transform, its animation started at
// the room's own start time, so it stands where the room's drawing stands. THE PAGE'S COPY AND THE ROOM ARE r20's, live, unchanged.
// GUSTS (NICK RULED, Nov 18, 10:06 am, via Fable 10:12 am, after bug #104's measurement: the staggered breeze kept some leaf moving at every
// moment, so the room's live drawing repainted every frame at rest and a first key landed on a full pipeline): the leaves flutter TOGETHER,
// on one gust clock - every leaf cluster in every live layer takes the same breeze delay, so all of them shiver over the same ~1.4 s of each
// 16 s and the drawing is still for the rest. The file keeps its own (staggered) delays; the live layers are given the one delay here, and
// the page's copy takes the room's start times (sync, below), so the room and the page gust as one. They still stop at her first key and
// return with the room after the pause (Nick's ruling B, unchanged).
const GUST_DELAY = '0s';
const gusting = (svg: string) => svg.replace(/animation-delay:\s*[\d.]+s/g, `animation-delay:${GUST_DELAY}`);

// THE SHADE IS KEPT (Fable, Dec 27): drawn once for a window's size and this drawing, and kept in this browser; nothing about the writer is in it. A browser with no such
// store (the desktop's own file pages among them) draws it at every load, as before.
const KEPT = 'wz-arbor-shade';
const stamp = (): string => { let h = 5381; for (let i = 0; i < svgText.length; i += 1) h = ((h << 5) + h + svgText.charCodeAt(i)) | 0; return (h >>> 0).toString(36); };
const keptShade = async (key: string): Promise<Blob | null> => { try { const hit = await (await caches.open(KEPT)).match(key); return hit ? await hit.blob() : null; } catch { return null; } };
const keepShade = async (key: string, b: Blob): Promise<void> => { try { const store = await caches.open(KEPT); const old = await store.keys(); for (const k of old.slice(0, Math.max(0, old.length - 3))) await store.delete(k); await store.put(key, new Response(b, { headers: { 'content-type': 'image/png' } })); } catch { /* no room, or no store: drawn again next time */ } };
let bitmap: string | null = null;
const bitmapWait: ((url: string) => void)[] = [];
function withBitmap(use: (url: string) => void): void {
  if (bitmap) { use(bitmap); return; }
  bitmapWait.push(use);
  if (bitmapWait.length > 1) return;
  const vb = /viewBox="0 0 (\d+(?:\.\d+)?) (\d+(?:\.\d+)?)"/.exec(svgText), vw = vb ? Number(vb[1]) : 1400, vh = vb ? Number(vb[2]) : 900;
  // once, at the size the window's covering fit asks (device pixels; capped): a later, larger window stretches a blurred shade a little
  const k = Math.min(4096 / vw, Math.max((innerWidth + 32) / vw, (innerHeight + 32) / vh) * (window.devicePixelRatio || 1));
  const W = Math.max(1, Math.round(vw * k)), H = Math.max(1, Math.round(vh * k));
  const key = `./__shade/${W}x${H}-${stamp()}`;
  const give = (b: Blob): void => { bitmap = URL.createObjectURL(b); bitmapWait.splice(0).forEach((f) => f(bitmap!)); };
  const draw = (): void => {
    // full strength (the group's own 20% goes; each copy's element carries the page's alpha, so the bitmap keeps its 8-bit precision)
    const src = svgText.replace(/<style>[\s\S]*?<\/style>/, '').replace(/ width="[^"]*" height="[^"]*"/, ` width="${W}" height="${H}"`).replace(/(<g filter="[^"]*") opacity="[^"]*"/, '$1 opacity="1"');
    const img = new Image();
    const url = URL.createObjectURL(new Blob([src], { type: 'image/svg+xml' }));
    img.onload = () => {
      const c = document.createElement('canvas'); c.width = W; c.height = H;
      c.getContext('2d')?.drawImage(img, 0, 0, W, H);
      URL.revokeObjectURL(url);
      c.toBlob((b) => { if (!b) return; give(b); void keepShade(key, b); }, 'image/png');
    };
    img.src = url;
  };
  void keptShade(key).then((b) => { if (b) give(b); else draw(); });
}

// the shade across the paper. §18.1 asks 4% ("the page's text holds 14.1:1"); on this page (paper #F3EDE1, ink #241A10) 4% measured 13.78:1
// at the darkest overlap (run 41903778893), under Fable's 13.9 floor - 3.4% is the strongest that holds it (13.91). HANDED UP to Fable.
const PAGE_ALPHA = '0.034';   // (since Nov 10 the panels' and bars' share only; the page has its own, below)
// FABLE, Nov 10, 2:15 pm, item 7 (the Wrizors' B1 on r23): under the 1.5x shade the page's paper draws #EDE7DA and its ink reads 13.85:1, under the
// 13.9 floor; the PAGE's share goes to 2.8% (#EEE9DC, 14.08:1), measured as drawn at 14.0 or better (frames/arbor2-r23.mjs r23-page-shade). The
// room keeps its 20% and the panels their 3.4%.
// FABLE RULED (Nov 10, 3:45 pm): 2.5%, the bar staying 14.0 as drawn - at 2.8% the overlap drew (237,232,218), 13.95:1 (frames 42905730226). Was '0.028'.
// FABLE RULED (Nov 10, 4:50 pm): 2.0% - at 2.5% the overlap drew (238,232,219), 13.98:1 (frames 42917675987); "if 2.0% still draws under 14.0, go to
// 1.5% without asking". Was '0.025'.
const PAGE_SHADE_ALPHA = '0.020';

/** A copy that draws the shared bitmap: the layer, its drift wrapper (the bitmap covers it, centred - the room's own xMidYMid slice) */
function makeBitmapLayer(alpha: string): { layer: HTMLDivElement; drift: HTMLDivElement } {
  const layer = document.createElement('div');
  layer.className = 'arbor2-pagesh';
  layer.setAttribute('data-bitmap', 'true');
  layer.setAttribute('aria-hidden', 'true');
  const drift = document.createElement('div');
  drift.className = 'arbor2-pergola-drift';
  drift.style.opacity = alpha;
  withBitmap((u) => { drift.style.backgroundImage = `url("${u}")`; });
  layer.appendChild(drift);
  return { layer, drift };
}

// THE LAST FRAME (Fable, Nov 6, after the day x3 turn: the 200 ms cross-fade kept the live drawing in style work for ~5 keys of every burst):
// a live layer's leaves, each with its own breeze delay, and the breeze's 16 s clock - enough to know, with no style read, which leaves are
// mid-shiver at a given moment and at what angle, and so to draw the still picture AT THE LIVE POSE.
type LiveParts = { layer: HTMLDivElement; live: HTMLDivElement; still: HTMLDivElement; leaves: number[]; start: number | null; pose: string | null };
const liveOf = new WeakMap<HTMLElement, LiveParts>();
const BREEZE = 16000;
// arbor2-breeze's keyframes (arbor-v2.css): offset, degrees; each step eased ease-in-out
const KF: [number, number][] = [[0, 0], [0.0156, 8], [0.0344, -6], [0.0531, 3.5], [0.0719, -1.5], [0.0875, 0], [1, 0]];
const MOVING = KF[5][0] * BREEZE;   // a leaf moves over the first 1.4 s of its cycle
function easeInOut(x: number): number {   // cubic-bezier(.42, 0, .58, 1), solved for its x by bisection
  const bx = (t: number) => 3 * (1 - t) * (1 - t) * t * 0.42 + 3 * (1 - t) * t * t * 0.58 + t * t * t, by = (t: number) => 3 * (1 - t) * t * t + t * t * t;
  let lo = 0, hi = 1; for (let i = 0; i < 24; i++) { const m = (lo + hi) / 2; if (bx(m) < x) lo = m; else hi = m; } return by((lo + hi) / 2);
}
function angleAt(ms: number): number {
  const p = ms / BREEZE;
  for (let i = 1; i < KF.length; i++) if (p <= KF[i][0]) { const [a, va] = KF[i - 1], [b, vb] = KF[i]; return va + (vb - va) * easeInOut((p - a) / (b - a)); }
  return 0;
}
// the drawing at a pose: the moving leaves (by their order in the file) turned to their angles; full strength, as the shared bitmap is
function poseUrl(turned: Map<number, number>): string {
  let k = -1;
  const src = svgText.replace(/<style>[\s\S]*?<\/style>/, '').replace(/(<g filter="[^"]*") opacity="[^"]*"/, '$1 opacity="1"')
    .replace(/<g class="wz-leaf" style="/g, (m) => { k += 1; const a = turned.get(k); return a == null ? m : `${m}transform:rotate(${a.toFixed(3)}deg);`; });
  return URL.createObjectURL(new Blob([src], { type: 'image/svg+xml' }));
}

// NICK'S RULING B (via Fable, Nov 6: "the leaves shiver only when she's not typing. On the first key the shade swaps to the still picture; it goes
// live again on the same signal that brings the chrome back. The drift keeps moving throughout"): a live layer (the room, the page's copy)
// holds the live drawing (.arbor2-live: the blur, the breeze) AND the still picture (.arbor2-still: the shared bitmap at the layer's own
// strength), side by side inside the one drift wrapper. The swap is the stylesheet's, on <html data-wz-writing> - the chrome's own recede and
// return - so it lands in the same frame as the recede; the drift wrapper is never touched, so the drift runs on. (arbor-v2.css)
function makeLayer(cls: string, alpha: string | null): { layer: HTMLDivElement; drift: HTMLDivElement } {
  const layer = document.createElement('div');
  layer.className = cls;
  layer.setAttribute('aria-hidden', 'true');
  const drift = document.createElement('div');
  drift.className = 'arbor2-pergola-drift';
  const live = document.createElement('div');
  live.className = 'arbor2-live';
  live.innerHTML = gusting(svgText.replace(/<style>[\s\S]*?<\/style>/, ''));   // one gust clock (Nick, Nov 18)
  const still = document.createElement('div');
  still.className = 'arbor2-still';
  // the still picture at the layer's own strength: the page copy's 3.4%, the room's own 20% (the file's group opacity)
  // (Fable's ruling (c), Nov 6: the still picture fades in over 200 ms, so its strength is the stylesheet's target, carried here as a variable)
  still.style.setProperty('--arbor2-still-a', alpha ?? ((/<g filter="[^"]*" opacity="([^"]*)"/.exec(svgText) || [])[1] || '0.2'));
  withBitmap((u) => { still.style.backgroundImage = `url("${u}")`; });
  drift.appendChild(live); drift.appendChild(still);
  liveOf.set(layer, { layer, live, still, start: null, pose: null,
    leaves: [...live.querySelectorAll('.wz-leaf')].map((g) => (parseFloat((/animation-delay:\s*([\d.]+)s/.exec(g.getAttribute('style') || '') || [])[1] || '0') || 0) * 1000) });
  const svg = live.querySelector('svg');
  if (svg) {
    svg.removeAttribute('width'); svg.removeAttribute('height');
    svg.setAttribute('preserveAspectRatio', 'xMidYMid slice');
    svg.setAttribute('focusable', 'false');
    if (alpha) svg.querySelector('g[filter]')?.setAttribute('opacity', alpha);
  }
  layer.appendChild(drift);
  return { layer, drift };
}

/** The room's layer, appended to <body>; and the page's, kept inside whichever .mode-page is on screen. */
export function mountPergola(): void {
  const room = makeLayer('arbor2-pergola', null);
  document.body.appendChild(room.layer);

  // r21 (spec §18.6, Nick: "the pergola shade crosses any overlapping open menu, at the PAGE's subtle strength"): a copy at the page's strength in
  // every surface that stands over the day room - the page, the open drawers, the rail's pop-outs, the Mood menu, the top bar and the rail -
  // each beneath its own words, each placed where the room's drawing stands on the screen, so it reads as one shadow over everything.
  const HOSTS = [".desk-frame-stage .mode-page",".wz-sliver-panel[data-open='true'] > .wz-drawer-slide",".wz-tutor-panel[data-open='true'] > .wz-drawer-slide",".wz-cascade-panel",".chrome-top.sprint-nav",".desk-frame-strip",".arbor2-bar"];
  // THE LIVE PAGE, NEVER ITS MEASURING COPY (Fable's ruling, Nov 20; store/liveDom.ts): page breaks' hidden copy in <body> carries a
  // .desk-frame-stage .mode-page, so a document-wide look gave it a live copy whose breeze ran out of step with the room's (Chat 1's pair
  // 44852661502 on train C 9eb8cdbe: arbor-gusts G1b/G2b/G4b, a phase spread of 550 ms). The hosts are looked up outside it.
  const liveHosts = (): HTMLElement[] => HOSTS.flatMap((sel) => liveQueryAll<HTMLElement>(sel));
  registerLiveSite('arbor2.hosts', liveHosts);
  const copies = new Map<HTMLElement, { layer: HTMLDivElement; drift: HTMLDivElement }>();
  // a layer's breeze, while it has one (a finished one-shot is not listed): running, or paused by her writing
  const leafAnim = (l: HTMLElement) => l.querySelector('.wz-leaf')?.getAnimations()[0];
  const ro = new ResizeObserver(() => placeAll());
  // a copy's drawing stands where the room's does: offset by its host's own position, in the host's own units (a host may be scaled)
  const place = (host: HTMLElement, c: { drift: HTMLDivElement }) => {
    const r = host.getBoundingClientRect();
    const k = host.offsetWidth > 0 ? r.width / host.offsetWidth : 1;
    const d = c.drift.style;
    const set = (name: string, v: string) => { if (d.getPropertyValue(name) !== v) d.setProperty(name, v); };
    set('--arbor2-pk', String(k));
    // (a bitmap copy in an unscaled host drifts on literal pixels - arbor2-pergola-drift-px - so its animation runs on the compositor)
    if (c.drift.parentElement?.hasAttribute('data-bitmap')) { const flat = Math.abs(k - 1) < 0.005 ? 'true' : 'false'; const L = c.drift.parentElement; if (L.getAttribute('data-flat') !== flat) { L.setAttribute('data-flat', flat); requestAnimationFrame(() => sync(L)); } }
    set('left', `${(-r.left - 16) / k - host.clientLeft}px`);
    set('top', `${(-r.top - 16) / k - host.clientTop}px`);
    set('width', `${(innerWidth + 32) / k}px`);
    set('height', `${(innerHeight + 32) / k}px`);
  };
  const placeAll = () => copies.forEach((c, h) => place(h, c));
  // the breeze and the drift cross every layer together: each copy's animations take the room's start times
  const sync = (layer: HTMLElement) => {
    const of = (root: HTMLElement) => document.getAnimations().filter((x) => { const t = (x.effect as KeyframeEffect | null)?.target as Element | null; return !!t && root.contains(t); });
    const a = of(room.layer), b = of(layer);
    // a bitmap copy has one animation, the drift: it takes the start time of the room's drift (its wrapper's own animation)
    if (layer.hasAttribute('data-bitmap')) {
      const rd = a.find((x) => ((x.effect as KeyframeEffect | null)?.target as Element | null) === room.drift);
      b.forEach((x) => { if (rd && rd.startTime != null) x.startTime = rd.startTime; });
      return;
    }
    if (a.length !== b.length) return;
    b.forEach((x, i) => { if (a[i].startTime != null) x.startTime = a[i].startTime; });
  };
  const attach = () => {
    const now = new Set<HTMLElement>();
    liveHosts().forEach((h) => { if (h.getBoundingClientRect().width > 0) now.add(h); });
    for (const [h, c] of copies) if (!now.has(h) || !h.contains(c.layer)) { c.layer.remove(); ro.unobserve(h); copies.delete(h); }
    for (const h of now) {
      if (copies.has(h)) continue;
      // the page keeps r20's live copy; every other surface draws the shared bitmap
      const c = h.matches(HOSTS[0]) ? makeLayer('arbor2-pagesh', PAGE_SHADE_ALPHA) : makeBitmapLayer(PAGE_ALPHA);
      if (room.layer.hasAttribute('data-asleep')) c.layer.setAttribute('data-asleep', 'true');
      { const p = liveOf.get(c.layer); if (p) requestAnimationFrame(() => requestAnimationFrame(() => requestAnimationFrame(() => { if (writing()) cut(p); else clock(p); }))); else if (room.layer.hasAttribute('data-live-off')) c.layer.setAttribute('data-live-off', 'true'); }
      if (leafAnim(room.layer)) c.layer.setAttribute('data-gust', 'true');   // a copy made in the middle of a gust shivers with it (sync, below, gives it the room's clock)
      h.appendChild(c.layer); copies.set(h, c); ro.observe(h); place(h, c);
      requestAnimationFrame(() => requestAnimationFrame(() => sync(c.layer)));
    }
  };
  // surfaces come and go with routes, drawers and menus: one look per frame at most on a batch of changes
  let looking = false;
  new MutationObserver(() => { if (looking) return; looking = true; requestAnimationFrame(() => { looking = false; attach(); }); }).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['data-open'] });
  // one placement per frame at most (a scroll while typing never forces extra layout); a sliding drawer or a lifted bar is followed as it lands
  let queued = false;
  const later = () => { if (queued) return; queued = true; requestAnimationFrame(() => { queued = false; placeAll(); }); };
  addEventListener('resize', later);
  addEventListener('scroll', later, true);
  addEventListener('transitionend', later, true);
  addEventListener('animationend', later, true);
  window.setInterval(() => { if (copies.size) placeAll(); }, 500);
  // r21 latency fix, part 2 (Fable's ruling, Nov 5: "take the faded drawing out of style work until it returns"): once the writing fade has
  // run its course the drawing in every shade layer sleeps (data-asleep: content-visibility hidden on its drift wrapper, arbor-v2.css), and it
  // wakes the moment writing ends, before the fade back in. Nothing visible changes - it sleeps only at opacity 0.
  const root = document.documentElement;
  const writing = () => root.getAttribute('data-wz-writing') === 'true';
  // #120 (ARBOR, Nov 24): Nick's ruling B ("the leaves shiver only when she is not typing") on a Board too. Typing in a card's pop-up never sets
  // <html data-wz-writing> (ModeStage, the page's recede, alone sets it), so the live drawing breezed on under the board and every key waited for the
  // blurred shade's repaint (Event Timing ~170-280 ms a key by day against 24-32 by night). Her first key in a card makes the same cut a page makes (the
  // still picture, nothing visible changes; no fade, the shade stays), and the breeze is back once the card's editor no longer holds the focus.
  let carding = false;
  const stilled = () => writing() || carding;
  const layers = () => [room.layer, ...[...copies.values()].map((c) => c.layer)];
  const sleep = (on: boolean) => layers().forEach((l) => { if (on) l.setAttribute('data-asleep', 'true'); else l.removeAttribute('data-asleep'); });
  // Nick's ruling B with Fable's (c): once the 200 ms cross-fade to the still picture has run (and 20 ms to spare), the live drawing leaves style
  // work (data-live-off: content-visibility hidden on .arbor2-live); it is back the moment writing ends, before the cross-fade home
  // THE LAST FRAME (Fable, Nov 6): the cut. The breeze's clock is read only at rest, in a frame after the return (a read flushes style);
  // at the key the pose is worked out from that clock, so the key itself reads nothing.
  const clock = (p: LiveParts) => { const g = p.live.querySelector('.wz-leaf'); const a = g ? g.getAnimations()[0] : null; p.start = a && a.startTime != null && a.playState === 'running' ? Number(a.startTime) : null; };
  const clockAll = () => layers().forEach((l) => { const p = liveOf.get(l); if (p) clock(p); });
  const cut = (p: LiveParts) => {
    if (!bitmap) return;   // no still picture yet: the live drawing stays
    const now = Number(document.timeline.currentTime ?? 0);
    const turned = new Map<number, number>();
    // (a leaf whose delay has not yet run out stands at rest)
    if (p.start != null) p.leaves.forEach((d, i) => { if (now - p.start! < d) return; const ph = now - p.start! - d; if (ph > 0 && ph < MOVING) turned.set(i, angleAt(ph)); });
    if (!turned.size) { p.still.style.backgroundImage = `url("${bitmap}")`; p.layer.setAttribute('data-live-off', 'true'); return; }
    const url = poseUrl(turned); p.pose = url;
    p.still.style.backgroundImage = `url("${url}")`;
    const img = new Image(); img.src = url;
    img.decode().catch(() => {}).then(() => { if (stilled() && p.pose === url) p.layer.setAttribute('data-live-off', 'true'); });
  };
  const uncut = (p: LiveParts) => {
    p.layer.removeAttribute('data-live-off');
    if (p.pose) { const u = p.pose; p.pose = null; window.setTimeout(() => URL.revokeObjectURL(u), 1000); }
    if (bitmap) p.still.style.backgroundImage = `url("${bitmap}")`;
  };
  const liveOff = (on: boolean) => layers().forEach((l) => { const p = liveOf.get(l); if (p) { if (on) cut(p); else uncut(p); } else if (on) l.setAttribute('data-live-off', 'true'); else l.removeAttribute('data-live-off'); });
  let sleepT = 0;
  const onWriting = () => {
    window.clearTimeout(sleepT);
    if (!writing()) { if (!carding) liveOff(false); sleep(false); if (!carding) requestAnimationFrame(() => requestAnimationFrame(clockAll)); return; }
    liveOff(true);
    // the fade's own length, as the stylesheet sets it while writing (6 s; reduced motion: none), and a quarter second to spare.
    // bug #80: read two frames AFTER the keystroke that starts writing, never inside it - a getComputedStyle here ran in the key's own task, right after
    // the writing flip, and forced the restyle that flip had queued (turn 6: 20-38 ms of forced style and layout in the beforeinput handler).
    // Two frames later the style is already worked out, so the read costs nothing; the sleep starts at most ~33 ms later than it did.
    requestAnimationFrame(() => requestAnimationFrame(() => {
      if (!writing()) return;
      const d = getComputedStyle(room.layer).transitionDuration.split(',')[0].trim();
      const ms = (parseFloat(d) || 0) * (d.endsWith('ms') ? 1 : 1000);
      window.clearTimeout(sleepT);
      sleepT = window.setTimeout(() => { if (writing()) sleep(true); }, ms + 250);
    }));
  };
  new MutationObserver(onWriting).observe(root, { attributes: true, attributeFilter: ['data-wz-writing'] });
  // #120: the card's first key cuts (in its input event: no style read, as bug #80 asks); a quarter-second look at the focus (no style read either)
  // brings the breeze back when she leaves the card (a closed pop-up takes its focused editor away without a reliable focusout)
  let cardT = 0;
  document.addEventListener('input', (e) => {
    if (carding || !(e.target instanceof Element) || !e.target.closest('.board-popup-editor')) return;
    carding = true; liveOff(true);
    window.clearInterval(cardT);
    cardT = window.setInterval(() => {
      if (document.activeElement?.closest('.board-popup-editor')) return;
      window.clearInterval(cardT); carding = false;
      if (!writing()) { liveOff(false); requestAnimationFrame(() => requestAnimationFrame(clockAll)); }
    }, 250);
  }, true);
  // THE GUST (Fable, Dec 4: "the leaves' animation runs only for its 1.4 s shiver in each 16 s and is at rest between (not merely holding the same frame while still counted as running)"): once in 16 s every
  // layer is marked together - never while she writes or is in a card, nor by night, and not until the last gust has finished (one her key paused finishes first). Unmarking a finished gust changes nothing she
  // sees; the style flush between lets the same name start again. The clock for the cut is read two frames on, as after her return.
  const gust = () => {
    if (stilled() || document.hidden || root.getAttribute('data-arbor2-room') !== 'day' || leafAnim(room.layer)) return;
    layers().forEach((l) => l.removeAttribute('data-gust'));
    void document.getAnimations();
    layers().forEach((l) => l.setAttribute('data-gust', 'true'));
    requestAnimationFrame(() => requestAnimationFrame(clockAll));
  };
  // the first gust as the shade appears (at boot, and as Arbor's day room arrives), then one every 16 s from it
  let beat = 0, shown = false;
  const onShown = () => {
    const now = root.getAttribute('data-theme') === 'plateau' && root.getAttribute('data-arbor2-room') === 'day';
    if (now === shown) return;
    shown = now;
    window.clearInterval(beat);
    if (!now) { layers().forEach((l) => l.removeAttribute('data-gust')); return; }
    gust();
    beat = window.setInterval(gust, BREEZE);
  };
  new MutationObserver(onShown).observe(root, { attributes: true, attributeFilter: ['data-theme', 'data-arbor2-room'] });
  attach();
  onWriting();
  onShown();
  requestAnimationFrame(() => requestAnimationFrame(clockAll));
}

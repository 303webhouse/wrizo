// THE MENUS ARE SAND (Nick, Dec 30, 10:48 pm: "I would like an effect added to the menus that makes it look like the menus are sand blowing in or sand blowing out when they are opened/closed. That goes for the Rails with popouts as well as the Front/Back menu
// tabs (the main menu icon won't blow in or away, however, since it always needs to be present as the touchstone for more features)"; and 10:51: "The sand blowing in/out effect should be one of the features that gets ignored when the User opts into 'Minimalist Mode.'").
// One wind, from the left. A menu that opens is swept in behind a front (the style sheet's mask, styles/nomad-sand.css) while its own letters come flying as grains and settle where they are read; one that shuts goes to pieces from the left, letter by letter, and is carried off.
// The grains ARE its letters: the menu's words are drawn once on a small canvas, unseen, and each grain starts from a point of that ink. Everything else is the browser's own: no library, nothing kept, and nothing at all happens while she types.
// It is heard, never asked for: a menu that is to be sand has `animation-name: nomad-sand-in` in the sheet, and its start is the signal; so Minimal and a computer that asks for less motion switch it off in the sheet alone. What a menu does never waits for it: it can be pressed at once.
import { NEW_LAND } from './newLand';
import '../styles/nomad-sand.css';

const IN_MS = 430, OUT_MS = 680;
const MOST = 3400;   // grains in one breath: about two milliseconds of drawing a frame
/** What blows, and where one of them is a piece of a larger whole. */
export const SANDS = '.wz-cascade-panel, .wz-sliver-panel, .wz-tutor-panel, .nomad-one-arc, .nomad-pins, [data-rail-more-menu] > .wz-dots, .reorg-top-drop';

/** The Front and the Back menu are one menu to her (Nick, Jan 1, 2027, 5:43 pm: "Once any Front/Back menu is opened with the main icon, clicking around the tabs should just swap out the menu screen with no animation. Only use the sand animation when the menus are first opened or closed"). */
const MENUS = '.wz-sliver-panel, .wz-tutor-panel';
const openMenus = (): HTMLElement[] => [...document.querySelectorAll<HTMLElement>(MENUS)].filter((e) => e.dataset.open === 'true');
/** no fade of its own for this one moment: one menu is there, the other is not */
const atOnce = (el: HTMLElement): void => { el.style.transition = 'none'; window.setTimeout(() => el.style.removeProperty('transition'), 140); };

interface Grain { x: number; y: number; c: number; s: number; d: number; v: number; w: number; p: number }
interface Heap { l: number; t: number; w: number; h: number; grains: Grain[] }
const TINTS = { night: ['#F4E4CB', '#E9C99B', '#D3A06A', '#B9763F'], day: ['#2B2418', '#6B4C2A', '#946B3C', '#B98C54'] } as const;
const root = document.documentElement;
const night = (): boolean => root.getAttribute('data-nomad-room') !== 'light';
const still = (): boolean => root.hasAttribute('data-distraction-free') || root.getAttribute('data-theme') !== 'nomad' || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches === true;

/** The ink of a menu as it stands: its words where they are read, its signs as small heaps, its ground thinly. */
function heapOf(el: HTMLElement): Heap | null {
  const vw = window.innerWidth, vh = window.innerHeight, rects = (el.matches('.nomad-one-arc, .nomad-pins') ? [...el.querySelectorAll<HTMLElement>('button')] : [el]).map((e) => e.getBoundingClientRect()).filter((r) => r.width > 4 && r.height > 4 && r.right > 0 && r.left < vw && r.bottom > 0 && r.top < vh);
  if (!rects.length) return null;
  const l = Math.max(0, Math.min(...rects.map((r) => r.left))), t = Math.max(0, Math.min(...rects.map((r) => r.top))), w = Math.min(vw, Math.max(...rects.map((r) => r.right))) - l, h = Math.min(vh, Math.max(...rects.map((r) => r.bottom))) - t;
  if (w < 6 || h < 6) return null;
  const c = document.createElement('canvas'); c.width = Math.ceil(w); c.height = Math.ceil(h);
  const x = c.getContext('2d', { willReadFrequently: true }); if (!x) return null;
  x.fillStyle = '#fff'; x.textBaseline = 'alphabetic';
  // her words, line by line: at most four hundred pieces, those that are seen
  const walk = document.createTreeWalker(el, NodeFilter.SHOW_TEXT), range = document.createRange(); let n = 0;
  for (let q = walk.nextNode(); q && n < 400; q = walk.nextNode()) {
    const text = q.nodeValue?.replace(/\s+/g, ' ').trim(), host = q.parentElement; if (!text || !host) continue;
    range.selectNodeContents(q); const r = range.getBoundingClientRect(); if (r.width < 2 || r.bottom < t || r.top > t + h || r.right < l || r.left > l + w) continue;
    const s = getComputedStyle(host); if (s.visibility === 'hidden' || Number(s.opacity) === 0) continue;
    x.font = `${s.fontWeight} ${s.fontSize} ${s.fontFamily}`; const size = parseFloat(s.fontSize) || 14, said = s.textTransform === 'uppercase' ? text.toUpperCase() : text;
    x.fillText(said, r.left - l, r.top - t + Math.min(r.height, size * 1.6) / 2 + size * 0.34, Math.max(4, r.width)); n += 1;
  }
  const ink = x.getImageData(0, 0, c.width, c.height).data, found: number[] = [];
  for (let i = 3, k = 0; i < ink.length; i += 4, k += 1) if (ink[i]! > 110) found.push(k);
  const grains: Grain[] = [], add = (gx: number, gy: number, tint: number, size: number): void => { const far = gx / w; grains.push({ x: gx, y: gy, c: tint, s: size, d: far * 0.5 + Math.random() * 0.24, v: 0.62 + Math.random() * 0.76, w: (Math.random() - 0.5) * 2, p: Math.random() * 6.28 }); };
  const letters = Math.min(found.length, Math.round(MOST * 0.62)); for (let i = 0; i < letters; i += 1) { const k = found[Math.floor(((i + Math.random()) * found.length) / letters)]!; add(k % c.width + Math.random(), Math.floor(k / c.width) + Math.random(), Math.random() < 0.66 ? 0 : 1, 1.35); }
  // its signs (drawn by a mask, so they cannot be read off): a small heap for each
  for (const e of el.querySelectorAll<HTMLElement>('svg, i, .wz-strip-glyph, .wz-one-icon, .nomad-one-of')) { const r = e.getBoundingClientRect(); if (r.width < 6 || r.width > 60 || r.height < 6 || r.top < t - 4 || r.bottom > t + h + 4 || grains.length > MOST * 0.8) continue; const many = Math.round(Math.min(60, r.width * 1.5)); for (let i = 0; i < many; i += 1) { const a = Math.random() * 6.28, q = Math.sqrt(Math.random()) * 0.42; add(r.left - l + r.width * (0.5 + Math.cos(a) * q), r.top - t + r.height * (0.5 + Math.sin(a) * q), i % 3 ? 0 : 1, 1.3); } }
  // its ground, thin: a menu with a ground of its own is not letters alone
  if (!el.matches('.nomad-one-arc, .nomad-pins')) { const thin = Math.min(MOST - grains.length, Math.round((w * h) / 170)); for (let i = 0; i < thin; i += 1) add(Math.random() * w, Math.random() * h, 2 + (i % 2), 1.15); }
  return grains.length > 12 ? { l, t, w, h, grains } : null;
}

let sheet: HTMLCanvasElement | null = null, raf = 0;
interface Gust { heap: Heap; way: 'in' | 'out'; from: number; tints: readonly string[] }
let gusts: Gust[] = [];
/** One breath of it. Every grain is worked out from the time alone, so a slow frame loses nothing. */
function frame(now: number): void {
  const c = sheet, x = c?.getContext('2d'); if (!c || !x) { gusts = []; return; }
  x.clearRect(0, 0, c.width, c.height);
  gusts = gusts.filter((g) => now - g.from < (g.way === 'in' ? IN_MS : OUT_MS));
  if (!gusts.length) { c.remove(); sheet = null; raf = 0; return; }
  const k = c.width / window.innerWidth;
  for (const g of gusts) {
    const t = (now - g.from) / (g.way === 'in' ? IN_MS : OUT_MS), { l, t: top, grains } = g.heap;
    for (let i = 0; i < grains.length; i += 1) {
      const q = grains[i]!; let dx = 0, dy = 0, a = 1;
      if (g.way === 'out') {
        // it lies still until the front reaches it, then it is carried off: faster and faster, a little up, and thinner
        const u = Math.max(0, t - q.d * 0.62) / (1 - q.d * 0.62); if (u > 0) { const go = u * u * q.v; dx = go * 300; dy = -go * 46 * q.v + Math.sin(q.p + u * 7) * 7 * u + q.w * 26 * u * u; a = Math.max(0, 1 - u ** 1.35 * 1.12); }
      } else {
        // it comes from the left, low and fast, slows, and lies where it is read; then the menu itself is there and it is gone
        const u = Math.min(1, Math.max(0, t - q.d * 0.42) / 0.5), rest = (1 - u) ** 2.4; dx = -rest * 190 * q.v; dy = rest * (26 * q.w - 18) + Math.sin(q.p + u * 6) * 6 * (1 - u); a = Math.min(1, u * 2.6) * (t > 0.8 ? Math.max(0, 1 - (t - 0.8) * 5) : 1);
      }
      if (a < 0.03) continue;
      x.globalAlpha = a * (q.c > 1 ? 0.62 : 0.94); x.fillStyle = g.tints[q.c]!; const s = q.s * k; x.fillRect((l + q.x + dx) * k, (top + q.y + dy) * k, s, s);
    }
  }
  x.globalAlpha = 1; raf = requestAnimationFrame(frame);
}
function blow(heap: Heap | null, way: 'in' | 'out'): void {
  if (!heap || still()) return;
  if (!sheet) {
    const k = Math.min(1.5, Math.max(1, window.devicePixelRatio || 1)); sheet = document.createElement('canvas'); sheet.className = 'nomad-sand'; sheet.setAttribute('aria-hidden', 'true');
    sheet.width = Math.round(window.innerWidth * k); sheet.height = Math.round(window.innerHeight * k); document.body.appendChild(sheet);
  }
  gusts.push({ heap, way, from: performance.now(), tints: night() ? TINTS.night : TINTS.day });
  if (!raf) raf = requestAnimationFrame(frame);
}

/** A menu that stands: what it looked like last, for the moment it goes; one that leaves the page at once is gone before anybody can read it. */
interface Kept { heap: Heap | null; ear: MutationObserver }
const standing = new Map<HTMLElement, Kept>();
const gone = (el: HTMLElement): boolean => !el.isConnected || el.dataset.open === 'false' || el.dataset.leaving === 'true';
function look(): void { for (const [el, k] of standing) if (!gone(el)) k.heap = heapOf(el) ?? k.heap; }
function check(): void {
  // another side of the menus opens while one stands: it takes its place at once, and is known from then on as one that stands (heard in the same breath as it opens, before it is drawn)
  const menus = openMenus(); for (const el of menus) if (!standing.has(el) && [...standing.keys()].some((o) => o.matches(MENUS))) { el.dataset.sand = 'stood'; atOnce(el); root.setAttribute('data-nomad-menus-turned', ''); stand(el); requestAnimationFrame(() => { const k = standing.get(el); if (k && !gone(el)) k.heap = heapOf(el); }); }
  for (const [el, k] of standing) {
    if (!gone(el)) continue;
    k.ear.disconnect(); standing.delete(el);
    if (el.matches(MENUS)) { delete el.dataset.sand; if (menus.length) { atOnce(el); continue; } root.removeAttribute('data-nomad-menus-turned'); }
    // another of the same kind took its place at once (one tab for another, one list for the next): the menu has not gone, only turned
    const heap = k.heap; window.setTimeout(() => { if (![...standing.keys()].some((o) => o !== el && o.className === el.className && !gone(o))) blow(heap, 'out'); }, 0);
  }
}
function stand(el: HTMLElement): void {
  if (standing.has(el)) return;
  const ear = new MutationObserver(check), what = { attributes: true, attributeFilter: ['data-open', 'data-leaving'] }; ear.observe(el, what); if (el.matches(MENUS)) document.querySelectorAll(MENUS).forEach((e) => ear.observe(e, what));
  for (let up = el.parentElement, i = 0; up && i < 4; up = up.parentElement, i += 1) ear.observe(up, { childList: true });
  standing.set(el, { heap: null, ear });
}
function begin(el: HTMLElement): void {
  if (still()) return;
  if (el.dataset.sand === 'stood') return;
  stand(el);
  requestAnimationFrame(() => { if (gone(el)) return; const heap = heapOf(el); const k = standing.get(el); if (k) k.heap = heap; blow(heap, 'in'); });
}

/** Heard once, for as long as the app is open; outside Nomad no menu has the sheet's animation, so nothing is ever heard. */
export function initSand(): void {
  if (!NEW_LAND) return;
  document.addEventListener('animationstart', (e) => { if ((e.animationName === 'nomad-sand-in' || e.animationName === 'nomad-sand-stir') && e.target instanceof HTMLElement && e.target.matches(SANDS)) begin(e.target); }, true);
  // just before a press that may shut it, it is looked at once more; and a moment after a press or a scroll in it (a fold opened, a list run down), so that one a key shuts goes as it stood. No key is listened for: nothing of Nomad's stands where she types (nomad-s1 P2)
  let late = 0;
  const last = (): void => { if (standing.size) look(); }, soon = (e: Event): void => { if (standing.size && e.target instanceof Node && [...standing.keys()].some((el) => el.contains(e.target as Node))) { window.clearTimeout(late); late = window.setTimeout(last, 420); } };
  document.addEventListener('pointerdown', last, { capture: true, passive: true });
  document.addEventListener('pointerup', soon, { capture: true, passive: true });
  document.addEventListener('scroll', soon, { capture: true, passive: true });
}

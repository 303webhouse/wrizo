// WHERE SHE WAS ON A BOARD WHEN SHE LEFT IT, kept in memory only (nothing saved), and put back when that Board is next shown. It was kept for a chip's trip alone; now for every way out (Fable, Dec 25): a Card's Page and Back left a wide Board at its top left corner.
const left = new Map<string, [number, number][]>();
const chain = (el: HTMLElement): HTMLElement[] => { const out: HTMLElement[] = []; for (let n: HTMLElement | null = el; n; n = n.parentElement) out.push(n); return out; };
const ACTS = ['keydown', 'wheel', 'pointerdown', 'touchstart'] as const;

export function keepPlace(boardId: string, el: HTMLElement | null): void {
  if (el) left.set(boardId, chain(el).map((n): [number, number] => [n.scrollTop, n.scrollLeft]));
}
/** The app is about to bring one Card into view itself (a find, a script's name): that is where she wants to be. */
export function forgetBoardPlace(boardId: string): void { left.delete(boardId); }

/** Puts it back, and again while the Board takes its size (its canvas is measured, its zoom comes back), until it stands, she acts, or anything else moves it. Returns the undoing. */
export function takePlace(boardId: string, find: () => HTMLElement | null): () => void {
  const was = left.get(boardId);
  left.delete(boardId);
  if (!was || !was.some(([top, side]) => top || side)) return () => {};
  let raf = 0, still = 0, hers = false, frames = 0;
  const set = new Map<HTMLElement, [number, number]>(), from = performance.now(), act = () => { hers = true; };
  const done = () => { cancelAnimationFrame(raf); ACTS.forEach((n) => window.removeEventListener(n, act, true)); };
  ACTS.forEach((n) => window.addEventListener(n, act, { capture: true, passive: true }));
  const step = () => {
    const el = find();
    if (hers || performance.now() - from > 1200) { done(); return; }
    // two frames first: after the Board's own first layout
    if (el && (frames += 1) > 2) {
      let moved = false;
      for (const [i, n] of chain(el).entries()) {
        const [top, side] = was[i] ?? [0, 0];
        if (!top && !side) continue;
        const last = set.get(n);
        if (last && (Math.abs(n.scrollTop - last[0]) > 1 || Math.abs(n.scrollLeft - last[1]) > 1)) { done(); return; }
        if (Math.abs(n.scrollTop - top) > 1) n.scrollTop = top;
        if (Math.abs(n.scrollLeft - side) > 1) n.scrollLeft = side;
        if (!last || Math.abs(n.scrollTop - last[0]) > 1 || Math.abs(n.scrollLeft - last[1]) > 1) moved = true;
        set.set(n, [n.scrollTop, n.scrollLeft]);
      }
      still = moved ? 0 : still + 1;
      if (still > 12) { done(); return; }
    }
    raf = requestAnimationFrame(step);
  };
  raf = requestAnimationFrame(step);
  return done;
}

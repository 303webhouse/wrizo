// THE KEPT STARS SHE CAN POINT AT (S4d; sky spec §0b "after the fade": hovering any star of a finished figure faintly redraws its lines, with the Section's name). Pure arithmetic, no imports: which stars are
// targets, which one takes the keyboard, and what the name says. nomad/KeptStars.tsx draws the targets; the sky (nomad/SkyLayer.tsx) draws the lines behind her words. The browserless check loads this as is.
export interface Lanes { left: [number, number]; right: [number, number]; top: number; bottom: number }   // where a star may be a target: the two margins, clear of the top and the foot
export interface Target { seed: string; i: number; x: number; y: number; side: 'left' | 'right'; tab: boolean }

const ROMAN: readonly [number, string][] = [[1000, 'M'], [900, 'CM'], [500, 'D'], [400, 'CD'], [100, 'C'], [90, 'XC'], [50, 'L'], [40, 'XL'], [10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I']];
export function roman(n: number): string {
  let rest = Math.max(0, Math.min(3999, Math.floor(n) || 0)), out = '';
  for (const [v, s] of ROMAN) { out += s.repeat(Math.floor(rest / v)); rest %= v; }
  return out;
}

/** "II · The orchard" in a Doc of several Sections (her name as it is now, else as it was at the goal); the name alone in a Doc of one; '' where there is nothing to say. */
export function keptName(partIds: readonly string[], partNames: readonly string[], pageId: string, section: string): string {
  const at = partIds.indexOf(pageId);
  const name = ((at >= 0 ? partNames[at] : '') || section || '').trim();
  if (partIds.length < 2 || at < 0) return name;
  return name ? `${roman(at + 1)} · ${name}` : roman(at + 1);
}

const sideOf = (x: number, l: Lanes): 'left' | 'right' | null => {
  for (const side of ['left', 'right'] as const) { const [lo, hi] = l[side]; if (x >= lo && x <= hi) return side; }
  return null;
};

/** The targets among the newest `most` figures (given oldest first): only the stars standing in a margin. One tab stop a side: the newest figure's first star there. */
export function starTargets(figs: readonly { seed: string; pts: readonly (readonly [number, number])[] }[], lanes: Lanes, most: number): Target[] {
  const out: Target[] = [];
  for (const f of figs.slice(-most)) {
    f.pts.forEach(([x, y], i) => {
      const side = sideOf(x, lanes);
      if (side && y >= lanes.top && y <= lanes.bottom) out.push({ seed: f.seed, i, x, y, side, tab: false });
    });
  }
  for (const side of ['left', 'right'] as const) {
    const newest = out.filter((t) => t.side === side).pop();
    if (newest) out.find((t) => t.side === side && t.seed === newest.seed)!.tab = true;
  }
  return out;
}

/** Where the name stands: in the margin of the star she is on, under that figure's stars there, as wide as the margin allows. */
export function nameSpot(stars: readonly Target[], lanes: Lanes): { x: number; y: number; width: number } {
  const [lo, hi] = lanes[stars[0].side];
  const width = Math.max(0, Math.min(220, hi - lo));
  const mid = stars.reduce((sum, t) => sum + t.x, 0) / stars.length;
  return { x: Math.min(hi - width / 2, Math.max(lo + width / 2, mid)), y: Math.min(lanes.bottom, Math.max(...stars.map((t) => t.y)) + 20), width };
}

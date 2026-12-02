// THE DOORS: the Page's own fixed field (Nomad sky spec §0e; Fable's build brief S2). Stars by night, small crystals in the sand by day: the SAME places in both rooms, worked out from the
// Page's id alone, so they are the same on every device and every reload. NOTHING IS SAVED. They are chrome, not a flourish: Distraction Free never hides them (it holds them still at about
// six a side), and a Page that has just been born starts with two, one on each side of the page.
//   A door on the LEFT opens the Front menu; on the RIGHT the Back menu (nomad/keys.ts openMenu).
//   The field is a sequence per side: the FIRST door of a side never moves when more arrive (S3 adds them as she writes, up to the cap), so the landmarks stay put.
// WHERE: a fraction of the margin's width (0 at the page's edge, 1 at the screen's edge) and of the screen's height. The band is Y_MIN..Y_MAX of the height: below the high day horizon (the
// sand) and above the low night horizon (the sky), so one place is a star at night and a crystal by day; nomad-s2.mjs F5 reads both horizons. Never over her page, the rail or the modes: the
// layer (DoorsLayer.tsx) fits x between the rail and the page, or between the page and the screen's edge.
// HOW FAINT: every door is drawn at DOOR_MIN_ALPHA or above, which holds 3:1 on the worst horizon behind it in both rooms (nomad-s2.mjs F6); a point fainter than that is dust, never a door.
// No imports and no room argument: the field cannot know the room. The browserless check loads this file as is.
export interface Door { id: string; side: 'left' | 'right'; index: number; x: number; y: number; tone: number }

export const START_PER_SIDE = 1;      // a new Page: two doors, one a side
export const STILL_PER_SIDE = 6;      // Distraction Free and "flourish off": about six a side, holding still
export const Y_MIN = 0.42;
export const Y_MAX = 0.72;
export const DOOR_MIN_ALPHA = 0.62;   // the faintest a door is ever drawn (the CSS opacity); its tone lifts it to 1
export const PRESS_PX = 24;           // the press area, however small the point looks

/** 32-bit string hash (FNV-1a), then a small seeded generator (mulberry32): the same Page id gives the same numbers on every device. */
function hash(s: string): number { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
function rng(seed: number): () => number { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

// the R2 low-discrepancy sequence: k points that never clump, whatever the start, so six a side are spread without a retry loop
const A1 = 0.7548776662466927, A2 = 0.5698402909980532;
const frac = (v: number): number => v - Math.floor(v);

/** The doors of this Page: `perSide` on each side (the first is the same however many are asked for). */
export function doorsFor(pageId: string, perSide: number): Door[] {
  const out: Door[] = [];
  for (const side of ['left', 'right'] as const) {
    const r = rng(hash(`${pageId}|${side}`));
    const sx = r(), sy = r();
    for (let k = 0; k < perSide; k++) {
      const x = 0.16 + 0.68 * frac(sx + (k + 1) * A1);
      const y = Y_MIN + (Y_MAX - Y_MIN) * frac(sy + (k + 1) * A2);
      out.push({ id: `${pageId}:${side[0].toUpperCase()}${k}`, side, index: k, x: Math.round(x * 1000) / 1000, y: Math.round(y * 1000) / 1000, tone: Math.round(r() * 100) / 100 });
    }
  }
  return out;
}

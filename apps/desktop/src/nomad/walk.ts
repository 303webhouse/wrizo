// THE WALK BY DAY (sky spec §0d, and §0e "How the walk wanders (the rule for the build)"; Fable's build brief S3). Pure: the Page's id and the goal's number in, a chain of legs on the ground out, so it
// is the same on every device and every reload. NOTHING IS SAVED. "One progress, two pictures": the marks shown are her progress, the same fraction the night's stars light by.
//   THE GROUND: u across (-1 left edge .. 1 right edge), z away from her (0 near .. 1 the horizon).
//   EACH LEG picks a heading (0 = straight at the horizon, ±90 = straight across): about 1 time in 5 a straight stretch within ±15, held 1 to 3 legs; otherwise a zag of 40 to 85 to one side,
//   usually (about 4 in 5) the other side from the last zag.
//   EACH LEG'S LENGTH is lopsided (log-normal): most middling, some very short, a few long.
//   IT ALWAYS GETS SOMEWHERE: no heading points away (never past ±85), so every leg moves her toward the horizon; a leg that would leave the screen is cut at the edge and the next turns back.
//   IT ALWAYS ENDS: just under the horizon every step left is tiny, so the last one is kept however short (thrown away, the loop never ended: a frozen app, Dec 3), and the tries are counted besides.
//   THE HORIZON IS THE GOAL: the walk ends there; its marks keep one stride on the ground and arrive evenly over her words.
export interface Leg { from: [u: number, z: number]; to: [u: number, z: number]; heading: number; length: number; cut: boolean }
export interface Walk { legs: Leg[] }
export interface Mark { u: number; z: number; side: -1 | 1 }

const MAX_HEADING = 85;
const TYPICAL = 0.42;   // a middling leg, in ground units
const STRIDE = 0.07;    // between one mark and the next, on the ground
const OFFSET = 0.018;   // each mark a little left or right of the line

function hash(s: string): number { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
function rng(seed: number): () => number { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const normal = (r: () => number): number => Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(2 * Math.PI * r());

export function walkFor(pageId: string, goalNumber: number): Walk {
  const r = rng(hash(`walk|${pageId}|${goalNumber}`));
  const legs: Leg[] = [];
  let u = (r() < 0.5 ? -1 : 1) * (0.45 + r() * 0.4);   // the start: one corner or the other, a new one each goal
  let z = 0;
  let side = u < 0 ? 1 : -1;                            // the first zag goes inward
  let straightLeft = 0;
  let forced = 0;                                        // after a cut: turn back
  for (let tries = 0; z < 1 - 1e-9 && legs.length < 200 && tries < 2000; tries++) {
    let heading: number;
    if (forced) { side = forced; forced = 0; heading = side * (40 + r() * 45); }
    else if (straightLeft > 0) { straightLeft--; heading = (r() * 2 - 1) * 15; }
    else if (r() < 0.12) { straightLeft = Math.floor(r() * 3); heading = (r() * 2 - 1) * 15; }
    else { if (r() < 0.8) side = -side; heading = side * (40 + r() * 45); }
    heading = Math.max(-MAX_HEADING, Math.min(MAX_HEADING, heading));
    let length = TYPICAL * Math.exp(normal(r) * 0.75 - 0.28);
    const rad = (heading * Math.PI) / 180;
    const du = Math.sin(rad), dz = Math.cos(rad);
    let cut = false;
    if (u + du * length > 0.96) { length = (0.96 - u) / du; cut = true; forced = -1; }
    else if (u + du * length < -0.96) { length = (-0.96 - u) / du; cut = true; forced = 1; }
    if (z + dz * length >= 1) { length = (1 - z) / dz; cut = true; forced = 0; }
    if (length < 0.004 && z + dz * length < 1 - 1e-9) continue;
    const to: [number, number] = [u + du * length, Math.min(1, z + dz * length)];
    legs.push({ from: [u, z], to, heading, length, cut });
    [u, z] = to;
  }
  return { legs };
}

/** The marks along the walk, near to far, one stride apart on the ground, alternating a little left and right of the line. */
export function walkMarks(walk: Walk): Mark[] {
  const out: Mark[] = [];
  let carry = STRIDE * 0.5;
  let side: -1 | 1 = -1;
  for (const leg of walk.legs) {
    const du = leg.to[0] - leg.from[0], dz = leg.to[1] - leg.from[1];
    const len = Math.hypot(du, dz);
    for (let d = carry; d <= len; d += STRIDE) {
      const t = d / len;
      side = side === 1 ? -1 : 1;
      out.push({ u: leg.from[0] + du * t + (dz / len) * OFFSET * side, z: leg.from[1] + dz * t, side });
      carry = d + STRIDE - len;
    }
    if (carry > len) carry -= len;
  }
  const last = walk.legs[walk.legs.length - 1];
  if (last && out.length && out[out.length - 1].z < 0.97) out.push({ u: last.to[0], z: last.to[1], side: out[out.length - 1].side === 1 ? -1 : 1 });
  return out;
}

export interface Box { left: number; top: number; right: number; bottom: number }
/** Is a footprint at this point of the screen clear of these boxes (the word count's)? The mark's own half-width is the margin. */
export function clearOf(x: number, y: number, boxes: Box[], pad = 10): boolean {
  return boxes.every((b) => x < b.left - pad || x > b.right + pad || y < b.top - pad || y > b.bottom + pad);
}

/** How many marks are pressed into the sand at this progress (0..1): they arrive evenly over her goal, the last at the goal. */
export function marksShown(total: number, frac: number): number {
  return frac >= 1 ? total : Math.max(0, Math.floor(total * frac));
}

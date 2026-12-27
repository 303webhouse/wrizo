// FACES, DRAWN ONCE (INK; Fable's cast\brief.md, section 6: "Draw each once to a bitmap, by person, size and pixel density, and keep the last three hundred"). Fetched only when a face is on the screen. One is drawn at a
// time, so a Board of two hundred people opens before they are all drawn and stays under her hand while they come.
import { draw, INNER, KIT, type Hand, type KitGroup, type Light, type Who } from '../../people/cast';
import { WEAR, type WearGroup } from '../../people/figure';
import { frameOf, FRAME_H, FRAME_W } from './walk';

/** head: head and shoulders in a small square. bust: the whole of what is drawn. large: the same, for the Character screen */
export type FaceSize = 'head' | 'bust' | 'large' | 'own';   // own: the head's crop, drawn big enough to fill a phone's Card (mobile/PhonePerson.tsx)
const SIZES: Record<FaceSize, [number, number, number | null]> = { head: [160, 160, 1.22], own: [480, 480, 1.22], bust: [FRAME_W, FRAME_H, null], large: [FRAME_W * 2, FRAME_H * 2, null] };
export const boxOf = (size: FaceSize): [number, number] => [SIZES[size][0], SIZES[size][1]];
const KEPT_MOST = 300;

/** whether this copy has a drawing for every part they are made of: a newer release may have kept a part that is not here yet, and drawing them without it would show another person */
export function knows(who: Who): boolean {
  const none = (id: unknown) => id === undefined || id === null;
  const has = (g: KitGroup, id: unknown) => none(id) || KIT[g].some((o) => o.id === id), wears = (g: WearGroup, id: unknown) => none(id) || WEAR[g].some((o) => o.id === id);
  return (['head', 'hair', 'hairInk', 'beard', 'brows', 'eyes', 'iris', 'nose', 'mouth', 'ear', 'skin', 'coat', 'top', 'mood'] as const).every((g) => has(g, who[g]))
    && (['bottom', 'shoes', 'held', 'pose', 'posture', 'chair'] as const).every((g) => wears(g, who[g])) && (who.extras ?? []).every((x) => has('extras', x) || wears('extras', x));
}

const made = new Map<string, Promise<string | null>>();
let line: Promise<unknown> = Promise.resolve();

function paint(who: Who, size: FaceSize, d: number, hand: Hand, light: Light): Promise<string | null> {
  const [bw, bh, zoom] = SIZES[size];
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(bw * d); canvas.height = Math.round(bh * d);
  const c = canvas.getContext('2d');
  if (!c) return Promise.resolve(null);
  if (hand !== 'novel') { const its = INNER.handOf(hand), paper = its.paper?.(who, { light }); if (paper) its.paintGround?.(c, 0, 0, canvas.width, canvas.height, paper); }   // a hand's own paper
  draw(c, who, { ...frameOf(canvas.width, canvas.height, zoom), light, hand });   // by day for now (the brief's section 6); the phone asks for the moon in a dark look (mobile/faces.tsx)
  return new Promise((done) => canvas.toBlob((blob) => done(blob ? URL.createObjectURL(blob) : null), 'image/png'));
}

/** their picture's address, drawn once for this person, size, pixel density and hand; null when this copy cannot draw them */
export function faceUrl(who: Who, size: FaceSize, hand: Hand = 'novel', light: Light = 'day'): Promise<string | null> {
  if (!knows(who)) return Promise.resolve(null);
  const d = Math.min(2, Math.max(1, window.devicePixelRatio || 1));
  const key = `${size}|${d}|${hand}|${light}|${JSON.stringify(who)}`;
  const had = made.get(key);
  if (had) { made.delete(key); made.set(key, had); return had; }   // the one just asked for is the last to go
  const next = line.then(() => paint(who, size, d, hand, light)).catch(() => null);
  line = next.then(() => new Promise((done) => window.setTimeout(done, 0)));
  made.set(key, next);
  if (made.size > KEPT_MOST) {
    const [old, url] = made.entries().next().value as [string, Promise<string | null>];
    made.delete(old);
    void url.then((u) => { if (u) window.setTimeout(() => URL.revokeObjectURL(u), 4000); });
  }
  return next;
}

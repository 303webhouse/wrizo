// HER DRAWING'S MARKS AS A FILE'S WRITERS TAKE THEM (store/inkPlace.ts makes them; Fable, Dec 25). Pure: no store, no DOM. A mark is a picture of her strokes, the paragraph it lies by
// (`by`, the first of its words; '' follows the words), and where it stood against that paragraph: `x` and `w` in widths of her words, `y` and `h` in heights of the paragraph, downward.
export interface InkMark { by: string; nth: number; x: number; y: number; w: number; h: number; /** it goes round her paragraph: stretched to the paragraph's new shape */ round?: true; /** it stands in room of its own, touching no words: a file gives it that room, after the paragraph above it */ room?: true; jpeg: Uint8Array; pw: number; ph: number }

/** How a paragraph is known again in a file's blocks: the first of its words, letters and figures only. */
export const inkKey = (words: string): string => words.replace(/\[\^?@?[^\]\n]*\]/g, '').toLowerCase().replace(/[^\p{L}\p{N}]+/gu, '').slice(0, 24);

/** Where a mark stands in a file: `room` is the words' width there and `tall` the height its paragraph takes there. `x` from the words' left, `y` down from the paragraph's top. */
export function placeInk(m: InkMark, room: number, tall: number): { x: number; y: number; w: number; h: number } {
  const w = m.w * room;
  if (m.round) return { x: m.x * room, y: m.y * tall, w, h: m.h * tall };
  const h = (w * m.ph) / m.pw;
  return { x: m.x * room, y: (m.y + m.h / 2) * tall - h / 2, w, h };
}

/** Lays a Section's marks on its blocks: each on the paragraph that begins with its words (the `nth` of those), the rest after the last. */
export function layInk<B extends { lines: ReadonlyArray<ReadonlyArray<{ text: string; sup?: boolean }>>; figure?: unknown; ink?: InkMark[] }>(blocks: B[], marks: readonly InkMark[]): void {
  const keys = blocks.map((b) => (b.figure ? '#fig' : inkKey((b.lines[0] ?? []).filter((s) => !s.sup).map((s) => s.text).join(''))));   // (a figure is known by its place among them)
  const same = (k: string, by: string) => !!k && (k === by || (Math.min(k.length, by.length) >= 8 && (k.startsWith(by) || by.startsWith(k))));
  for (const m of marks) {
    let at = -1, n = 0;
    if (m.by) for (let i = 0; i < blocks.length; i += 1) if (same(keys[i], m.by)) { if (n === m.nth) { at = i; break; } n += 1; }
    const to = at >= 0 ? blocks[at] : blocks[blocks.length - 1];
    if (to) (to.ink ??= []).push(at >= 0 ? m : { ...m, by: '' });
  }
}

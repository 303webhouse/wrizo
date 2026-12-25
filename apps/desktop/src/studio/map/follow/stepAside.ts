// WHERE A RING STANDS, THE PLACE'S NAME STEPS ASIDE (MAPS; Fable, Dec 24, 9:51 pm). Only while the road stands, and only by `translate`, so the Card, its press and its drag stay where they were. The one
// rule for the screen and for a picture she saves: both hold the Board's place boxes beside the road's stops.

/** a box of words or numbers, told from the sign's own middle */
export interface Ink { x: number; y: number; w: number; h: number }

/** how far a name moves so that its letters keep `need` from the sign's middle, straight away from it; one that the numbers above the ring would then cover goes below the sign instead */
export function clearOf(name: Ink, need: number, numbers: Ink | null): [number, number] {
  // the letters sit inside their line's box, not at its edges
  const top = name.y + name.h * 0.12, bottom = name.y + name.h * 0.88;
  const px = Math.max(name.x, Math.min(0, name.x + name.w)), py = Math.max(top, Math.min(0, bottom)), far = Math.hypot(px, py);
  let dx = 0, dy = 0;
  if (far < need) {
    if (far > 0.5) { dx = (px / far) * (need - far); dy = (py / far) * (need - far); }
    else dx = need - name.x;
  }
  const covered = !!numbers && name.x + dx < numbers.x + numbers.w && name.x + name.w + dx > numbers.x && top + dy < numbers.y + numbers.h && bottom + dy > numbers.y;
  return covered && name.y + name.h / 2 < 0 ? [0, need - top] : [dx, dy];
}

/* a place's box: the Project's room draws its Map with `data-split-box`, a picture being saved with `data-place`, a Board with `data-box-id` */
const boxOf = (sheet: ParentNode, id: string): HTMLElement | null => sheet.querySelector<HTMLElement>(`.wz-place[data-split-box="${CSS.escape(id)}"], .wz-place[data-box-id="${CSS.escape(id)}"], .wz-place[data-place="${CSS.escape(id)}"]`);

/** moves the name of every stop's place in `sheet`; the same answer however often it is asked, since a place's own layout never counts the move */
export function stepAside(sheet: ParentNode): void {
  for (const stop of sheet.querySelectorAll<SVGGElement>('[data-follow-stop]')) {
    const box = boxOf(sheet, stop.dataset.followStop ?? ''), name = box?.querySelector<HTMLElement>('.wz-place-name');
    const rings = [...stop.querySelectorAll<SVGCircleElement>('circle.wz-follow-ring')];
    if (!box || !name || !rings.length) continue;
    const cx = rings[0].cx.baseVal.value, cy = rings[0].cy.baseVal.value, ring = Math.max(...rings.map((c) => c.r.baseVal.value));
    const point = parseFloat(stop.ownerSVGElement?.style.getPropertyValue('--fz') ?? '') || 1;
    const w = name.offsetWidth, anchor = name.dataset.anchor;
    const said: Ink = { x: name.offsetLeft - (anchor === 'end' ? w : anchor === 'middle' ? w / 2 : 0) - box.offsetWidth / 2, y: name.offsetTop - box.offsetHeight / 2, w, h: name.offsetHeight };
    const badges = [...stop.querySelectorAll<SVGRectElement>('.wz-follow-badge rect')].map((r) => ({ l: r.x.baseVal.value - cx, t: r.y.baseVal.value - cy, r: r.x.baseVal.value + r.width.baseVal.value - cx, b: r.y.baseVal.value + r.height.baseVal.value - cy }));
    const numbers = badges.length ? { x: Math.min(...badges.map((b) => b.l)), y: Math.min(...badges.map((b) => b.t)), w: Math.max(...badges.map((b) => b.r)) - Math.min(...badges.map((b) => b.l)), h: Math.max(...badges.map((b) => b.b)) - Math.min(...badges.map((b) => b.t)) } : null;
    const [dx, dy] = clearOf(said, ring + 3 * point, numbers);
    const to = dx || dy ? `${dx.toFixed(1)}px ${dy.toFixed(1)}px` : '';
    if (name.style.translate !== to) name.style.translate = to;
  }
}

/** every name in `sheet` back where the Board put it */
export function stepBack(sheet: ParentNode): void {
  for (const name of sheet.querySelectorAll<HTMLElement>('.wz-place-name')) if (name.style.translate) name.style.translate = '';
}

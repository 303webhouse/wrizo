// MANY PICTURES, A FEW AT A TIME (INK; the grown kit's trial page, Fable, Dec 26): eighty clothes are not drawn in one breath. What is seen is drawn first, then the rest, within a part of each frame.
interface Job { el: Element; run: () => void; late?: number }
const queue: Job[] = [];
let asked = 0;
const late = (j: Job): number => { const top = j.el.getBoundingClientRect().top; return top > window.innerHeight ? 1e5 + top : top; };
function work(): void {
  asked = 0;
  const until = performance.now() + 12;
  queue.sort((a, b) => (a.late ?? (a.late = late(a))) - (b.late ?? (b.late = late(b))));
  while (queue.length && performance.now() < until) queue.shift()!.run();
  if (queue.length) asked = window.requestAnimationFrame(work);
}
/** draw soon; the returned call takes it back (the picture changed or left) */
export function paintSoon(el: Element, run: () => void): () => void {
  const job: Job = { el, run };
  queue.push(job);
  if (!asked) asked = window.requestAnimationFrame(work);
  return () => { const i = queue.indexOf(job); if (i >= 0) queue.splice(i, 1); };
}

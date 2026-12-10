import { ticksIn } from '../../store/tickLines';

// A TICK LINE ON A CARD'S FACE (T6): a box where the line starts "[ ]" or "[x]", and the line struck through when ticked. Wrappers only: every stored character stays where it was (the mark is drawn
// at no width, styles/44-notes-ticks.css), so the face's textContent is still her words; the box itself holds no text. If the face's text is not the stored words exactly, nothing is wrapped.

export function tickHtml(html: string, words: string, canTick: boolean): string {
  const ticks = ticksIn(words);
  if (!ticks.length) return html;
  const holder = document.createElement('template');
  holder.innerHTML = html;
  if (holder.content.textContent !== words) return html;
  const walker = document.createTreeWalker(holder.content, NodeFilter.SHOW_TEXT);
  const texts: Text[] = [];
  while (walker.nextNode()) texts.push(walker.currentNode as Text);
  const ranges = ticks.flatMap((t) => [
    { a: t.from, b: t.to, cls: 'wz-tick-mark', tick: t },
    ...(t.done && t.textTo > t.textFrom ? [{ a: t.textFrom, b: t.textTo, cls: 'wz-tick-done', tick: t }] : []),
  ]);
  const first = new Map<number, HTMLElement>();   // each mark's first wrapper: the box goes before it
  let start = 0;
  for (const node of texts) {
    const text = node.data;
    const end = start + text.length;
    const here = ranges.map((r) => ({ r, a: Math.max(r.a, start), b: Math.min(r.b, end) })).filter((p) => p.a < p.b).sort((x, y) => x.a - y.a);
    if (here.length) {
      const made = document.createDocumentFragment();
      let done = start;
      for (const p of here) {
        if (p.a > done) made.appendChild(document.createTextNode(text.slice(done - start, p.a - start)));
        const span = document.createElement('span');
        span.className = p.r.cls;
        span.textContent = text.slice(p.a - start, p.b - start);
        made.appendChild(span);
        if (p.r.cls === 'wz-tick-mark' && !first.has(p.r.tick.line)) first.set(p.r.tick.line, span);
        done = p.b;
      }
      if (done < end) made.appendChild(document.createTextNode(text.slice(done - start)));
      node.replaceWith(made);
    }
    start = end;
  }
  for (const tick of ticks) {
    let at = first.get(tick.line) ?? null;
    while (at?.parentElement?.classList.contains('md-mark')) at = at.parentElement;   // never inside a hidden mark, which draws at no size
    if (!at) continue;
    const box = document.createElement('span');
    box.className = 'wz-tick-box';
    box.dataset.tick = String(tick.line);
    box.setAttribute('role', 'checkbox');
    box.setAttribute('aria-checked', tick.done ? 'true' : 'false');
    box.setAttribute('aria-label', words.slice(tick.textFrom, tick.textTo).replace(/\\(.)/g, '$1'));   // named by its own line
    if (canTick) box.setAttribute('tabindex', '0'); else box.setAttribute('aria-disabled', 'true');
    at.before(box);
    box.closest('.md-bullet')?.classList.add('wz-tick-line');   // a list line: the box stands where the bullet would
  }
  return holder.innerHTML;
}

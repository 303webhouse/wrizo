import { tagsIn } from '../../store/cardTags';

// A TAG ON A CARD'S FACE DRAWS AS A QUIET CHIP (T1). The chip is a wrapper only: every stored character stays where it was, so the face's textContent is still her words, and the sheet
// (styles/41-notes-tags.css) gives it no padding or margin, so no Card changes size. Added to the Card's face only, never to the drawing Pages and book views share.
// If the face's text is not the stored words exactly, nothing is wrapped: a chip never guesses.

export function chipHtml(html: string, words: string): string {
  const tags = tagsIn(words);
  if (!tags.length) return html;
  const holder = document.createElement('template');
  holder.innerHTML = html;
  if (holder.content.textContent !== words) return html;
  const walker = document.createTreeWalker(holder.content, NodeFilter.SHOW_TEXT);
  const texts: Text[] = [];
  while (walker.nextNode()) texts.push(walker.currentNode as Text);
  let start = 0;
  for (const node of texts) {
    const text = node.data;
    const end = start + text.length;
    const here = tags
      .flatMap((t) => t.parts.map(([a, b]) => ({ t, a: Math.max(a, start), b: Math.min(b, end) })))
      .filter((p) => p.a < p.b);
    if (here.length) {
      const made = document.createDocumentFragment();
      let done = start;
      for (const p of here) {
        if (p.a > done) made.appendChild(document.createTextNode(text.slice(done - start, p.a - start)));
        const chip = document.createElement('span');
        chip.className = `wz-tag${p.a === p.t.from ? ' wz-tag-first' : ''}${p.b === p.t.to ? ' wz-tag-last' : ''}`;
        chip.dataset.tag = p.t.key;
        chip.textContent = text.slice(p.a - start, p.b - start);
        made.appendChild(chip);
        done = p.b;
      }
      if (done < end) made.appendChild(document.createTextNode(text.slice(done - start)));
      node.replaceWith(made);
    }
    start = end;
  }
  return holder.innerHTML;
}

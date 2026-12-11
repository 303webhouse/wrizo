import { tagsIn } from '../../store/cardTags';

// A TAG ON A CARD'S FACE DRAWS AS A QUIET CHIP (T1). The chip is a wrapper only: every stored character stays where it was, so the face's textContent is still her words, and the sheet
// (styles/43-notes-tags.css) gives it no padding or margin, so no Card changes size. Added to the Card's face only, never to the drawing Pages and book views share.
// If the face's text is not the stored words exactly, nothing is wrapped: a chip never guesses. A hidden mark (the backslash typing stores before a line's first "#") is no part of the chip: wrapped,
// it drew a sliver of its own and took the visible chip's rounded edge.

export function chipHtml(html: string, words: string, door = false): string {
  const tags = tagsIn(words);
  if (!tags.length) return html;
  const holder = document.createElement('template');
  holder.innerHTML = html;
  if (holder.content.textContent !== words) return html;
  const walker = document.createTreeWalker(holder.content, NodeFilter.SHOW_TEXT);
  const texts: Text[] = [];
  while (walker.nextNode()) texts.push(walker.currentNode as Text);
  const made_ = new Map<(typeof tags)[number], HTMLElement[]>();   // each tag's chips, in order: the first and last are rounded
  let start = 0;
  for (const node of texts) {
    const text = node.data;
    const end = start + text.length;
    const here = node.parentElement?.closest('.md-mark-hidden') ? [] : tags
      .flatMap((t) => t.parts.map(([a, b]) => ({ t, a: Math.max(a, start), b: Math.min(b, end) })))
      .filter((p) => p.a < p.b);
    if (here.length) {
      const made = document.createDocumentFragment();
      let done = start;
      for (const p of here) {
        if (p.a > done) made.appendChild(document.createTextNode(text.slice(done - start, p.a - start)));
        const chip = document.createElement('span');
        chip.className = 'wz-tag';
        made_.set(p.t, [...(made_.get(p.t) ?? []), chip]);
        chip.dataset.tag = p.t.key;
        if (door) chip.dataset.door = '';
        chip.textContent = text.slice(p.a - start, p.b - start);
        made.appendChild(chip);
        done = p.b;
      }
      if (done < end) made.appendChild(document.createTextNode(text.slice(done - start)));
      node.replaceWith(made);
    }
    start = end;
  }
  for (const chips of made_.values()) {
    chips[0].classList.add('wz-tag-first');
    chips[chips.length - 1].classList.add('wz-tag-last');
    if (door) { chips[0].setAttribute('role', 'link'); chips[0].setAttribute('tabindex', '0'); }   // one stop for the keyboard, however many pieces the tag is drawn in
  }
  return holder.innerHTML;
}

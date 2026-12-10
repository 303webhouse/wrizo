import { useEffect, useLayoutEffect, useRef, useState, type MutableRefObject, type ReactNode, type RefObject } from 'react';
import { createPortal } from 'react-dom';
import { getCaretOffset } from '../../store/caretOffset';
import { offerTags, tagsFor, typingTag, type HerTag, type TagAt } from '../../store/cardTags';
import { NOTES_GATE } from '../../store/notesGate';
import { useTheme } from '../../store/theme';
import { useDeskLexicon } from '../../store/deskLexicon';

// T2, THE "#" LIST IN A CARD'S EDITOR (the notes brief of Dec 9, mockup N1-d1; behind ?notes=1, Machina). She types "#" and letters: her tags that start with them, each with its count, and "New tag #…".
// ↓ and ↑ choose (Fable, Dec 9); Tab picks the lit one, the first unless she has moved; a press picks any. Enter is a new line. Space or any other key keeps typing. Esc closes the list and leaves her words, and it stays closed for that tag. Nothing is saved: the list is read from memory
// when it opens (store/cardTags.ts) and its rows are only ever her own words.

export interface TagCardRef { boardId: string; boxId: string }
interface Offer { at: TagAt & { query: string }; caret: number; all: HerTag[]; lit: number; x: number; top: number; bottom: number }

function caretBox(el: HTMLElement): DOMRect {
  const s = window.getSelection();
  const range = s && s.rangeCount ? s.getRangeAt(0) : null;
  const node = range ? range.startContainer : null;
  return range?.getClientRects()[0] ?? (node instanceof Element ? node : node?.parentElement)?.getBoundingClientRect() ?? el.getBoundingClientRect();
}

/** Call it AFTER the editor's own listeners are set up (it reads the words and the caret they leave). `pick` writes the chosen tag over what she typed. */
export function useTagPicker({ elRef, textRef, card, host, pick }: {
  elRef: RefObject<HTMLDivElement>; textRef: MutableRefObject<string>; card?: TagCardRef; host: RefObject<HTMLElement>; pick: (at: TagAt, word: string) => void;
}): ReactNode {
  const theme = useTheme();
  const { t } = useDeskLexicon();
  const on = NOTES_GATE && theme === 'machina' && !!card;
  const [offer, setOffer] = useState<Offer | null>(null);
  const offerRef = useRef<Offer | null>(null);
  const listRef = useRef<HTMLDivElement | null>(null);
  const pickRef = useRef(pick);
  pickRef.current = pick;
  const show = (next: Offer | null) => { offerRef.current = next; setOffer(next); };
  const take = (tag: HerTag | null) => {
    const now = offerRef.current;
    show(null);
    if (now && tag) pickRef.current(now.at, `#${tag.tag}`);   // "New tag" is the words as she typed them: nothing to write
  };

  useEffect(() => {
    const el = elRef.current;
    if (!on || !el || !card) return;
    let dismissed: number | null = null;
    const close = () => { if (offerRef.current) show(null); };
    const look = (typed: boolean) => {
      const caret = getCaretOffset(el);
      const at = caret === null ? null : typingTag(textRef.current, Math.min(caret, textRef.current.length));
      if (caret === null || !at) { dismissed = null; close(); return; }
      const was = offerRef.current;
      if (at.from === dismissed || (!was && !typed)) return;
      const all = was && was.at.from === at.from ? was.all : tagsFor(card.boardId, card.boxId, textRef.current, at.from);
      const box = caretBox(el);
      const lit = was && was.at.from === at.from && was.at.query === at.query ? was.lit : 0;   // a new letter lights the first again
      show({ at, caret, all, lit, x: box.left, top: box.top, bottom: box.bottom });
    };
    const onInput = (e: Event) => {
      const ie = e as InputEvent;
      if (ie.isComposing) return;
      look(/^insert(Text|ReplacementText|CompositionText)$/.test(ie.inputType || ''));   // a paste or a drop never opens it
    };
    const onComposed = () => look(true);
    const onKey = (e: KeyboardEvent) => {
      const now = offerRef.current;
      if (!now || e.isComposing) return;
      const { tags, fresh } = offerTags(now.all, now.at.query);
      if (!tags.length && !fresh) return;
      if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); dismissed = now.at.from; close(); return; }   // the list's Esc, not the Card's
      const rows = tags.length + (fresh ? 1 : 0);
      const plain = !e.shiftKey && !e.ctrlKey && !e.altKey && !e.metaKey;
      if (plain && (e.key === 'ArrowDown' || e.key === 'ArrowUp')) { e.preventDefault(); e.stopPropagation(); show({ ...now, lit: (now.lit + (e.key === 'ArrowDown' ? 1 : rows - 1)) % rows }); return; }
      if (plain && e.key === 'Tab') { e.preventDefault(); e.stopPropagation(); take(tags[now.lit] ?? null); return; }   // past her tags is "New tag": nothing to write
      if (e.key === 'Enter' || ((e.ctrlKey || e.metaKey) && e.key.length === 1)) close();
    };
    const onSelection = () => { const now = offerRef.current; if (now && getCaretOffset(el) !== now.caret) show(null); };
    el.addEventListener('input', onInput);
    el.addEventListener('compositionend', onComposed);
    el.addEventListener('keydown', onKey);
    el.addEventListener('blur', close);
    document.addEventListener('selectionchange', onSelection);
    return () => {
      el.removeEventListener('input', onInput);
      el.removeEventListener('compositionend', onComposed);
      el.removeEventListener('keydown', onKey);
      el.removeEventListener('blur', close);
      document.removeEventListener('selectionchange', onSelection);
      show(null);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [on, card?.boardId, card?.boxId]);

  // under the caret; above it where the screen ends, and never past the right edge
  useLayoutEffect(() => {
    const list = listRef.current;
    if (!list || !offer) return;
    const { width, height } = list.getBoundingClientRect();
    list.style.left = `${Math.max(8, Math.min(offer.x, window.innerWidth - width - 8))}px`;
    list.style.top = `${offer.bottom + 6 + height <= window.innerHeight - 8 ? offer.bottom + 6 : Math.max(8, offer.top - height - 6)}px`;
  });

  if (!on || !offer) return null;
  const { tags, fresh } = offerTags(offer.all, offer.at.query);
  if (!tags.length && !fresh) return null;
  return createPortal(
    <div ref={listRef} className="wz-tag-picker" onMouseDown={(e) => e.preventDefault()} onPointerDown={(e) => e.stopPropagation()} onClick={(e) => e.stopPropagation()}>
      <div role="listbox" aria-label={t('tagPickerLabel')}>
        {tags.map((tag, i) => (
          <div key={tag.key} role="option" aria-selected={i === offer.lit} className="wz-tag-row" data-tag-offer={tag.key} onClick={() => take(tag)}>
            <span className="wz-tag-name">#{tag.tag}</span><span className="wz-tag-count">{tag.count}</span>
          </div>
        ))}
        {fresh && (
          <div role="option" aria-selected={offer.lit === tags.length} className="wz-tag-row" data-tag-new="" onClick={() => take(null)}>
            <span><span aria-hidden="true">+ </span>{t('tagPickerNew')} <span className="wz-tag-name">#{offer.at.query}</span></span>
          </div>
        )}
      </div>
      <p className="wz-tag-hint">{t('tagPickerHint')}</p>
    </div>,
    host.current ?? document.body,
  );
}

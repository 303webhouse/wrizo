import { useEffect, useRef, useState, type RefObject } from 'react';
import { herTags, offerTags, typingTag, type HerTag, type TagAt } from '../../store/cardTags';
import { notesIn } from '../../store/notesGate';
import { useTheme } from '../../store/theme';
import { useDeskLexicon } from '../../store/deskLexicon';

// THE "#" LIST IN THE NEW NOTE BOX (INK, Notes slice 2; the picture R5; Fable, Dec 17, 1:51 pm: "the # picker you already built for Cards"). The Card's list (components/board/TagPicker.tsx) reads a contenteditable; this reads the box's own text field, with
// the same words and the same keys: she types "#" and letters, and her tags that start with them stand under the caret, each with its count, and "New Tag #...". Up and Down choose, Tab picks the lit one, Esc closes the list (not the box) and it stays shut for that
// tag, Enter is a new line. A paste never opens it. Nothing is saved: the list is read from memory when it opens.

interface Offer { at: TagAt & { query: string }; all: HerTag[]; lit: number; left: number; top: number }

/** Where the caret is inside the field, from a hidden copy of its text laid out the same way. */
function caretAt(f: HTMLTextAreaElement): { left: number; top: number } {
  const css = getComputedStyle(f);
  const ghost = document.createElement('div');
  for (const p of ['boxSizing', 'width', 'padding', 'border', 'font', 'letterSpacing', 'lineHeight', 'whiteSpace', 'overflowWrap', 'wordBreak', 'textIndent'] as const) ghost.style[p] = css[p];
  ghost.style.position = 'absolute'; ghost.style.visibility = 'hidden'; ghost.style.whiteSpace = 'pre-wrap'; ghost.style.overflowWrap = 'break-word';
  ghost.textContent = f.value.slice(0, f.selectionStart);
  const mark = document.createElement('span');
  mark.textContent = '​';
  ghost.appendChild(mark);
  f.parentElement?.appendChild(ghost);
  const out = { left: f.offsetLeft + mark.offsetLeft - f.scrollLeft, top: f.offsetTop + mark.offsetTop + (parseFloat(css.lineHeight) || 20) - f.scrollTop };
  ghost.remove();
  return out;
}

export function NoteTagList({ field, words, onPick }: { field: RefObject<HTMLTextAreaElement>; words: string; onPick: (next: string, caret: number) => void }) {
  const theme = useTheme();
  const { t } = useDeskLexicon();
  const on = notesIn(theme);
  const [offer, setOffer] = useState<Offer | null>(null);
  const offerRef = useRef<Offer | null>(null);
  const wordsRef = useRef(words);
  wordsRef.current = words;
  const pickRef = useRef(onPick);
  pickRef.current = onPick;
  const takeRef = useRef<(tag: HerTag | null) => void>(() => {});
  const show = (next: Offer | null) => { offerRef.current = next; setOffer(next); };

  useEffect(() => {
    const f = field.current;
    if (!on || !f) return undefined;
    let dismissed: number | null = null;
    const close = () => { if (offerRef.current) show(null); };
    const look = (typed: boolean) => {
      const caret = f.selectionStart;
      const at = typingTag(f.value, Math.min(caret, f.value.length));
      if (!at) { dismissed = null; close(); return; }
      const was = offerRef.current;
      if (at.from === dismissed || (!was && !typed)) return;
      const all = was && was.at.from === at.from ? was.all : herTags();
      const lit = was && was.at.from === at.from && was.at.query === at.query ? was.lit : 0;
      show({ at, all, lit, ...caretAt(f) });
    };
    const take = (tag: HerTag | null) => {
      const now = offerRef.current;
      show(null);
      if (!now || !tag) return;   // "New Tag" is the words as she typed them: nothing to write
      const word = `#${tag.tag}`;
      const text = wordsRef.current;
      pickRef.current(text.slice(0, now.at.from) + word + text.slice(now.at.to), now.at.from + word.length);
    };
    const onInput = (e: Event) => { const ie = e as InputEvent; if (!ie.isComposing) look(/^insert(Text|ReplacementText|CompositionText)$/.test(ie.inputType || '')); };
    const onKey = (e: KeyboardEvent) => {
      const now = offerRef.current;
      if (!now || e.isComposing) return;
      const { tags, fresh } = offerTags(now.all, now.at.query);
      if (!tags.length && !fresh) return;
      if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); dismissed = now.at.from; close(); return; }   // the list's Esc, not the box's
      const rows = tags.length + (fresh ? 1 : 0);
      const plain = !e.shiftKey && !e.ctrlKey && !e.altKey && !e.metaKey;
      if (plain && (e.key === 'ArrowDown' || e.key === 'ArrowUp')) { e.preventDefault(); e.stopPropagation(); show({ ...now, lit: (now.lit + (e.key === 'ArrowDown' ? 1 : rows - 1)) % rows }); return; }
      if (plain && e.key === 'Tab') { e.preventDefault(); e.stopPropagation(); take(tags[now.lit] ?? null); return; }
      if (e.key === 'Enter') close();
    };
    const onSelection = () => { const now = offerRef.current; if (now && document.activeElement === f && f.selectionStart !== now.at.to) show(null); };
    takeRef.current = take;
    f.addEventListener('input', onInput);
    f.addEventListener('keydown', onKey);
    f.addEventListener('blur', close);
    document.addEventListener('selectionchange', onSelection);
    return () => {
      f.removeEventListener('input', onInput);
      f.removeEventListener('keydown', onKey);
      f.removeEventListener('blur', close);
      document.removeEventListener('selectionchange', onSelection);
      show(null);
    };
  }, [on, field]);

  if (!on || !offer) return null;
  const { tags, fresh } = offerTags(offer.all, offer.at.query);
  if (!tags.length && !fresh) return null;
  const take = (tag: HerTag | null) => takeRef.current(tag);
  return (
    <div className="wz-tag-picker wz-note-picker" style={{ left: Math.max(8, offer.left), top: offer.top }} onMouseDown={(e) => e.preventDefault()}>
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
    </div>
  );
}

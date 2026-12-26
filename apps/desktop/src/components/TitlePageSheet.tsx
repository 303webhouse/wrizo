import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { wordCount } from '../store/wordCount';
import { parseTitlePage, serializeTitlePage, type TitleSheetFields } from '../store/titlePage';

// the Title Page: a small form over the page's own text; every edit serializes to the canonical text (store/titlePage.ts), so save, birth, sync, export and copy are the page's own; "by" is drawn, never typed [TitlePageSheet §1]

// spell-check on for the title (the writer's words), off for names, the contact block and the word line; the title carries no spellCheck attribute so only three deliberate `false` fields exist [TitlePageSheet §2]
export function TitlePageSheet({
  text, type, onChange, onForward, onFocus, onBlur, autoFocus, offered,
}: {
  text: string;
  /** her page's own face, size and line (Fable, Dec 26: the sheet stood in the desk's letters, nearly twice hers in size) */
  type?: { fontFamily: string; fontSize: string | number; lineHeight: number };
  onChange: (next: string) => void;
  onForward?: () => void;
  onFocus?: () => void;
  onBlur?: () => void;
  autoFocus?: boolean;
  /** the layouts' buttons stand over the middle of the sheet (components/TitleTemplates.tsx): its own middle lines wait until they are gone */
  offered?: boolean;
}) {
  const parsed = parseTitlePage(text);
  const [fields, setFields] = useState<TitleSheetFields>(() => parsed ?? { contact: [], words: '', title: '', author: '' });
  // What this sheet last wrote: a prop that equals it is our own echo; any other text (an undo, a sync pull, a hand edit) re-reads into the fields.
  const lastEmitted = useRef<string>(text);
  useEffect(() => {
    if (text === lastEmitted.current) return;
    const p = parseTitlePage(text);
    if (p) { lastEmitted.current = text; setFields(p); }
  }, [text]);

  const titleRef = useRef<HTMLTextAreaElement>(null), authorRef = useRef<HTMLInputElement>(null);
  // C3 (Nick, Dec 2): a long title wraps; the box stands as tall as its lines and grows UPWARD, so "by" and the author stay where a one-line title leaves them (never up into the contact block)
  useLayoutEffect(() => {
    const el = titleRef.current;
    const mid = el?.parentElement;
    const contact = mid?.parentElement?.querySelector<HTMLElement>('.wz-ts-contact');
    if (!el || !mid || !contact) return;
    el.style.height = 'auto';
    el.style.height = `${el.scrollHeight}px`;
    const extra = el.scrollHeight - parseFloat(getComputedStyle(el).lineHeight);
    const room = mid.offsetTop - (contact.offsetTop + contact.offsetHeight);
    el.style.marginTop = `${-Math.max(0, Math.min(extra, room))}px`;
  });
  // C2: the word line's hint is the page's own count, the one its footer shows (an empty line used to offer "About 0 words" whatever the page held)
  const counted = wordCount(text);
  // preventScroll: focusing the title must not scroll the sheet and clip its first row [TitlePageSheet §3]
  useEffect(() => { if (autoFocus) titleRef.current?.focus({ preventScroll: true }); }, [autoFocus]);

  const commit = (next: TitleSheetFields) => {
    setFields(next);
    const t = serializeTitlePage(next);
    lastEmitted.current = t;
    onForward?.();
    onChange(t);
  };

  return (
    <div className="wz-title-sheet" data-lens="title" data-offered={offered || undefined} style={type} role="group" aria-label="Title page">
      <textarea
        className="wz-ts-contact" data-field="contact" rows={4} spellCheck={false}
        aria-label="Your name, address and email" placeholder="Name, address, email"
        value={fields.contact.join('\n')}
        onChange={e => commit({ ...fields, contact: e.target.value.split('\n') })}
        onFocus={onFocus} onBlur={onBlur}
      />
      <input
        className="wz-ts-words" data-field="words" type="text" spellCheck={false}
        aria-label="Word count line" placeholder={`About ${counted.toLocaleString('en-US')} ${counted === 1 ? 'word' : 'words'}`}
        value={fields.words}
        onChange={e => commit({ ...fields, words: e.target.value })}
        onKeyDown={e => { if (e.key === 'Enter' && !e.nativeEvent.isComposing) { e.preventDefault(); titleRef.current?.focus({ preventScroll: true }); } }}
        onFocus={onFocus} onBlur={onBlur}
      />
      <div className="wz-ts-mid">
        <textarea
          ref={titleRef}
          className="wz-ts-title" data-field="title" rows={1}
          aria-label="Title" placeholder="Title"
          value={fields.title}
          onChange={e => commit({ ...fields, title: e.target.value.replace(/[\r\n]+/g, ' ') })}
          onKeyDown={e => { if (e.key === 'Enter' && !e.nativeEvent.isComposing) { e.preventDefault(); authorRef.current?.focus({ preventScroll: true }); } }}   // on to the author (NOMAD, Dec 26: it did nothing, and what she typed next went on in her title)
          onFocus={onFocus} onBlur={onBlur}
        />
        <div className="wz-ts-by" aria-hidden="true">by</div>
        <input
          ref={authorRef}
          className="wz-ts-author" data-field="author" type="text" spellCheck={false}
          aria-label="Author" placeholder="Author"
          value={fields.author}
          onChange={e => commit({ ...fields, author: e.target.value })}
          onFocus={onFocus} onBlur={onBlur}
        />
      </div>
    </div>
  );
}

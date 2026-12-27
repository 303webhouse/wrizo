// WHAT COMES WITH A PULL (MOBILE-B; Fable's phone brief, 4: "the next surface follows her finger"): the Note, the Page or the Board she is pulling in, as it will stand. To look at, not to press.
import type { ReactNode } from 'react';
import type { DeskTermId } from '../store/lexicon/terms';
import { Cards, Shot, type OpenItem } from './PhoneOpen';
import { Drawing } from './Sketch';
import { plainLines } from '../store/entryText';

export function Peek({ item, t, kept }: { /** none: a blank Note */ item: OpenItem | null; t: (term: DeskTermId) => string; /** the Note's top line */ kept: string }): ReactNode {
  // the Note as it will stand: its top line, then her picture, words and drawing in the Note's own places
  const top = <div className="mc-note-top"><span className="mc-note-kept"><span>{kept}</span></span></div>;
  if (!item) return <div className="mc-peek-note">{top}<div className="mc-sheet4"><span className="mc-peek-caret" /></div></div>;
  if (item.kind === 'note') {
    return (
      <div className="mc-peek-note" data-peek-of={item.id}>
        {top}
        <div className="mc-sheet4">
          {item.file && <div className="mc-note-photo"><Shot file={item.file} label={t('mobilePhoto')} /></div>}
          <p>{item.text}</p>
          {!!item.strokes?.length && <div className="mc-peek-ink"><Drawing strokes={item.strokes} label={t('mobileSketch')} inks /></div>}
        </div>
      </div>
    );
  }
  return (
    <div className="mc-peek-sheet" data-peek-of={item.id}>
      <h2>{item.name}</h2>
      {/* a Board comes as its Cards, with no ground under them; a Page as its words, read without their marks */}
      {item.kind === 'board' ? !!item.cards?.length && <span className="mc-peek-cards"><Cards cards={item.cards} /></span> : <p>{plainLines(item.text ?? '').join('\n').slice(0, 900)}</p>}
    </div>
  );
}

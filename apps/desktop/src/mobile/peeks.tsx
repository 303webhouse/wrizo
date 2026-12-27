// WHAT COMES WITH A PULL (MOBILE-B; Fable's phone brief, 4: "the next surface follows her finger"): the Note, the Page or the Board she is pulling in, as it will stand. To look at, not to press.
import type { ReactNode } from 'react';
import type { DeskTermId } from '../store/lexicon/terms';
import { Cards, Shot, type OpenItem } from './PhoneOpen';
import { Drawing } from './Sketch';

export function Peek({ item, t }: { /** none: a blank Note */ item: OpenItem | null; t: (term: DeskTermId) => string }): ReactNode {
  if (!item) return <div className="mc-peek-note"><span className="mc-peek-caret" /></div>;
  if (item.kind === 'note') {
    return (
      <div className="mc-peek-note" data-peek-of={item.id}>
        {item.file && <div className="mc-note-photo"><Shot file={item.file} label={t('mobilePhoto')} /></div>}
        <p>{item.text}</p>
        {!!item.strokes?.length && <div className="mc-peek-ink"><Drawing strokes={item.strokes} label={t('mobileSketch')} inks /></div>}
      </div>
    );
  }
  return (
    <div className="mc-peek-sheet" data-peek-of={item.id}>
      <h2>{item.name}</h2>
      {item.kind === 'board' ? !!item.cards?.length && <span className="mc-pcs"><Cards cards={item.cards} /></span> : <p>{(item.text ?? '').trim().slice(0, 900)}</p>}
    </div>
  );
}

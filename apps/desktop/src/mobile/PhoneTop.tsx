// THE TOP LINE OF A PAGE OR A BOARD, ON THE NEW PHONE (MOBILE-B; Fable's phone brief, 6, and Dec 27, 3:10 am): back to its Project at the left, its Sections at the right. No band: it stands on the
// room. The Sections rise in a sheet, with the Page's Plan and Notes under them; Back closes the sheet and she stays where she is.
import { useState, type ReactNode } from 'react';
import type { DeskTermId } from '../store/lexicon/terms';
import { useBackCloses } from './backCloses';
import { Icon } from './icons';
import { RowMark } from './rowMarks';

export interface SheetLine { key: string; word: string; n?: number; on: boolean; colour?: string | null; press: () => void }

export function PhoneTop({ t, back, act, sections }: {
  t: (term: DeskTermId) => string; back: { word: string; press: () => void }; /** beside the Sections: handing over */ act?: ReactNode;
  sections?: { parts: SheetLine[]; views: SheetLine[] };
}): ReactNode {
  const [open, setOpen] = useState(false);
  const leave = useBackCloses(open, () => setOpen(false));
  return (
    <header className="mc-head mc-line1">
      <div className="mc-top">
        <button type="button" className="mc-backline" data-back aria-label={back.word} onClick={back.press}><Icon name="back" /><span>{back.word}</span></button>
        {act}
        {sections && <button type="button" className="mc-ib mc-sections" data-sections aria-label={t('mobileSections')} title={t('mobileSections')} aria-haspopup="dialog" aria-expanded={open} onClick={() => setOpen(true)}><RowMark name="sections" /></button>}
      </div>
      {open && sections && (
        <div className="mc-sheet" role="dialog" aria-modal="true" aria-label={t('mobileSections')} onClick={(e) => { if (e.target === e.currentTarget) leave(); }}>
          <div className="mc-sheet-in">
            <div className="mc-sheet-scroll">
              {sections.parts.map((p) => <button key={p.key} type="button" className="mc-secline" aria-current={p.on ? 'true' : undefined} data-part={p.key} style={p.colour ? { borderLeftColor: p.colour } : undefined} onClick={() => leave(p.press)}>{p.n} · {p.word}</button>)}
              {sections.parts.length > 0 && <hr className="mc-secgap" />}
              {sections.views.map((v) => <button key={v.key} type="button" className="mc-secline" aria-current={v.on ? 'true' : undefined} data-view={v.key} onClick={() => leave(v.press)}>{v.word}</button>)}
            </div>
          </div>
        </div>
      )}
    </header>
  );
}

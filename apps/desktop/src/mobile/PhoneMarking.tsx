// HIGHLIGHT AND COMMENT ON THE PHONE (MOBILE-B; Fable, Dec 24, 8:06 pm: "a long press picks words, the small bar has the three colors and a Comment, a press on one of hers opens it to change or remove. The same marks
// as at the desk, nothing new kept"). The phone picks the words; the desk's own mark engine makes, recolors, rewrites and bins (store/markOps.ts), and the Page is saved as the desk saves a mark. It takes the newest
// copy first when there is signal; with none, the mark waits on the phone and joins later by the same rules (the account takes a Page only if it still says what was started from, and two wordings on one Comment
// are both kept).
import { useEffect, useRef, useState, type ReactNode, type RefObject } from 'react';
import { useBackCloses } from './backCloses';
import { anewOn } from './anew';
import type { JournalEntry } from '../types';
import type { DeskTermId } from '../store/deskLexicon';
import { flushNow, getJournalEntry, getSystemKind, saveJournalEntry } from '../store/persistence';
import { syncOnce } from '../store/sync';
import { buildsContents, buildsItself } from '../store/builtSources';
import { locate, type Mark, type Placed, type Stored } from '../store/marks';
import { bin, NOTE_CAP, paint, recolour, setNote, type MarkColour } from '../store/markOps';
import { marksOfSettings, marksPatch } from '../store/partMarks';
import { rawSpan, selectionIn, shown, type Picked } from './phoneMarks';
import { Icon } from './icons';

type T = (term: DeskTermId) => string;
const COLOURS: [MarkColour, DeskTermId][] = [[1, 'marksBlue'], [2, 'marksRose'], [3, 'marksStone']];
const now = (): string => new Date().toISOString();
const newId = (): string => `m${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;

/** A Page of her words that takes marks, as at the desk: not a Board, a screenplay, a Journal Page, a form or a list that builds itself. */
export function markable(e: JournalEntry | undefined): boolean {
  return !!e && !e.deletedAt && !(e as { purgedAt?: string }).purgedAt && e.pageType !== 'board' && e.pageType !== 'script' && e.origin !== 'journal' && !getSystemKind(e) && !e.pageSettings?.template && !buildsItself(e) && !buildsContents(e);
}

/** One act on her marks, on the newest copy of the Page, saved as the desk saves one. */
async function change(id: string, act: (text: string, marks: Stored[], placed: Placed) => Stored[] | null): Promise<void> {
  if (navigator.onLine) await Promise.race([syncOnce().catch(() => {}), new Promise((r) => window.setTimeout(r, 2500))]);
  const e = getJournalEntry(id);
  if (!markable(e)) return;
  const text = e!.text ?? '', list = marksOfSettings(e!.pageSettings);
  const next = act(text, list, locate(text, list));
  if (!next) return;
  const patch = marksPatch(e!.pageSettings, next);
  if (!('pageSettings' in patch)) return;
  saveJournalEntry({ ...e!, ...patch });
  flushNow();
  void syncOnce();
}

const Swatches = ({ t, on, pick }: { t: T; on?: number; pick: (c: MarkColour) => void }) => (
  <>{COLOURS.map(([c, name]) => <button key={c} type="button" className={`mc-swatch wz-mk wz-mk-${c}`} data-mc-colour={c} aria-label={t(name)} aria-pressed={on === c} onPointerDown={(e) => e.preventDefault()} onClick={() => pick(c)} />)}</>
);

export function PhoneMarking({ t, id, words, page }: { t: T; id: string; /** her words as they stand on the screen */ words: RefObject<HTMLDivElement | null>; page: RefObject<HTMLElement | null> }): ReactNode {
  const [picked, setPicked] = useState<Picked | null>(null);
  const [writing, setWriting] = useState<Picked | null>(null);   // a new Comment
  const [colour, setColour] = useState<MarkColour>(1);
  const [open, setOpen] = useState<string | null>(null);         // one of hers, opened
  const [note, setNoteText] = useState('');
  const [says, setSays] = useState('');
  // the phone's own Back closes a comment's box before it moves her anywhere (./backCloses.ts); closing keeps what she wrote in it, by Back as by its own button
  const closing = useRef<() => void>(() => {});
  const binning = useRef(false);   // binned: the box closes without writing her words back over what is being thrown away
  const shutBox = useBackCloses(anewOn() && (!!writing || !!open), () => closing.current());
  useEffect(() => {
    const on = () => setPicked(words.current ? selectionIn(words.current) : null);
    document.addEventListener('selectionchange', on);
    return () => document.removeEventListener('selectionchange', on);
  }, [words]);
  useEffect(() => {
    const press = (e: MouseEvent) => {
      const at = (e.target as Element).closest?.('[data-mk]');
      if (!at || !page.current?.contains(at) || window.getSelection()?.isCollapsed === false) return;
      const mine = at.getAttribute('data-mk');
      const m = marksOfSettings(getJournalEntry(id)?.pageSettings).find((x) => x.id === mine && !x.gone) as Mark | undefined;
      if (!m) return;
      setNoteText(m.note ?? '');
      setOpen(mine);
    };
    document.addEventListener('click', press);
    return () => document.removeEventListener('click', press);
  }, [id, page]);

  const clear = () => { window.getSelection()?.removeAllRanges(); setPicked(null); };
  const make = (p: Picked, c: MarkColour, words2?: string) => {
    clear();
    void change(id, (text, marks, placed) => {
      const span = rawSpan(text, p);
      if (!span) return null;
      const made = paint(text, marks, placed, span.start, span.end, c, newId(), now());
      if (made.refused === 'comment' && made.id) { setNoteText((marks.find((m) => m.id === made.id) as Mark | undefined)?.note ?? ''); setOpen(made.id); }
      if (made.refused === 'cap') setSays(t('marksAtCap'));
      if (!made.act) return null;
      return words2 ? setNote(text, made.marks, made.id!, words2, now()).marks : made.marks;
    });
  };
  const hers = open ? (marksOfSettings(getJournalEntry(id)?.pageSettings).find((m) => m.id === open && !m.gone) as Mark | undefined) : undefined;
  // closing the box keeps what she wrote in it
  const shut = () => {
    const mine = open, said = note;
    setOpen(null);
    if (mine) void change(id, (text, marks) => { const r = setNote(text, marks, mine, said, now()); return r.marks === marks ? null : r.marks; });
  };
  closing.current = () => { if (writing) setWriting(null); else if (binning.current) setOpen(null); else shut(); };
  return (
    <>
      {picked && !writing && !open && (
        <div className="mc-markbar" data-mc-markbar="" role="toolbar" aria-label={t('marksHead')}>
          <Swatches t={t} pick={(c) => make(picked, c)} />
          <button type="button" className="mc-btn" data-mc-newcomment="" onPointerDown={(e) => e.preventDefault()} onClick={() => { setWriting(picked); setNoteText(''); setColour(1); clear(); }}>{t('marksComment')}</button>
        </div>
      )}
      {says && <p className="mc-oncomputer" role="alert">{says}</p>}
      {writing && (
        <div className="mc-sheet" role="dialog" aria-modal="true" aria-label={t('marksComment')} data-mc-mark="">
          <div className="mc-sheet-in">
            <div className="mc-sheet-top"><span className="mc-label">{t('marksComment')}</span><button type="button" className="mc-ib" data-mc-markshut="" aria-label={t('mobileClose')} onClick={() => shutBox()}><Icon name="x" /></button></div>
            <div className="mc-sheet-scroll">
              <p className={`mc-mk-words wz-mk wz-mk-${colour}`}>{writing.words}</p>
              <textarea className="mc-text" data-mc-note="" data-curls="" rows={4} maxLength={NOTE_CAP} autoFocus aria-label={t('marksBoxLabel')} value={note} onChange={(e) => setNoteText(e.target.value)} />
              <div className="mc-swatches"><Swatches t={t} on={colour} pick={setColour} /></div>
            </div>
            <button type="button" className="mc-btn mc-solid" data-mc-markdone="" disabled={!note.trim()} onClick={() => { const p = writing, said = note; shutBox(); make(p, colour, said); }}>{t('mobileDone')}</button>
          </div>
        </div>
      )}
      {open && hers && (
        <div className="mc-sheet" role="dialog" aria-modal="true" aria-label={t('marksComment')} data-mc-mark="" onKeyDown={(e) => { if (e.key === 'Escape') shutBox(); }} onClick={(e) => { if (e.target === e.currentTarget) shutBox(); }}>
          <div className="mc-sheet-in">
            <div className="mc-sheet-top"><span className="mc-label">{t('marksComment')}</span><button type="button" className="mc-ib" data-mc-markshut="" aria-label={t('mobileClose')} onClick={() => shutBox()}><Icon name="x" /></button></div>
            <div className="mc-sheet-scroll">
              <p className={`mc-mk-words wz-mk wz-mk-${hers.c}`}>{shown(hers.q, 0, hers.q.length) || hers.q}</p>
              <textarea className="mc-text" data-mc-note="" data-curls="" rows={4} maxLength={Math.max(NOTE_CAP, hers.note?.length ?? 0)} aria-label={t('marksBoxLabel')} value={note} onChange={(e) => setNoteText(e.target.value)} />
              <div className="mc-swatches"><Swatches t={t} on={hers.c} pick={(c) => void change(id, (text, marks) => { const r = recolour(text, marks, open, c, now()); return r.act ? r.marks : null; })} /></div>
              <button type="button" className="mc-btn" data-mc-bin="" onClick={() => { const mine = open; binning.current = true; shutBox(); binning.current = false; void change(id, (text, marks) => { const r = bin(text, marks, mine, now()); return r.act ? r.marks : null; }); }}>{t('marksBin')}</button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

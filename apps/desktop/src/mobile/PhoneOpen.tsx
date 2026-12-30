// MENU > OPEN (MOBILE-B; Fable's phone brief, Dec 26, section 2): over the faded page and above the row, "Most Recent" large with when, then thumbnails three across, newest to oldest, each with its name
// and its kind. A thumbnail is drawn from the thing itself: her first words, her drawing, her photo, a Board's Cards small; never a blank gray box. The order is Recent's (when each was last changed):
// nothing new is kept. What she can open: her notes (and those still waiting to go up), her Pages and her Boards. The Mobile Board is not a tile of its own: its Cards are her notes, and stand here.
import { useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import type { DeskTermId } from '../store/lexicon/terms';
import type { Box, JournalEntry } from '../types';
import { getJournalEntry } from '../store/persistence';
import { liveBoxes } from '../store/boxTombstones';
import { getNotes } from '../store/notes';
import { useFileUrl } from '../store/useFileUrl';
import { Blank } from './Blank';
import { findMobileBoard } from './mobileBoard';
import { getNotePages, isNotePageId } from './notePages';
import type { WaitingNote } from './noteQueue';
import { RowMark, type MarkName } from './rowMarks';
import { Drawing } from './Sketch';
import { Faces, hasFaces } from './faces';
import { allBoardLines, docLines, pageLines } from './shelf';

export type OpenKind = 'note' | 'page' | 'board';
export type OpenItem = {
  id: string; kind: OpenKind; name: string; at: string; to: string[];
  text?: string; file?: string; strokes?: JournalEntry['strokes']; cards?: Box[]; waiting?: boolean;
};

const MOST = 60;   // newest first; the rest are in Notes, Pages and Search
const firstLine = (text: string): string => { const line = text.trim().split('\n')[0] ?? ''; return line.length > 60 ? line.slice(0, 60) + '…' : line; };

export function openItems(untitled: string, waiting: WaitingNote[]): OpenItem[] {
  const still = new Set(waiting.map((n) => n.id));
  const note = (id: string, text: string, at: string, to: string[], more: Partial<OpenItem> = {}): OpenItem => ({ id, kind: 'note', name: firstLine(text), at, to, text, ...more });
  const mobile = findMobileBoard();
  const onBoards = [
    ...getNotes().map(({ boardId, box }) => ({ boardId, box })),
    ...(mobile ? liveBoxes(getJournalEntry(mobile)?.boxes ?? []).filter((b) => b.kind === 'text').map((box) => ({ boardId: mobile, box })) : []),
  ];
  const seen = new Set<string>();
  const notes = onBoards.flatMap(({ boardId, box }) => {
    if (still.has(box.id) || seen.has(box.id)) return [];
    seen.add(box.id);
    return [note(box.id, box.text ?? '', box.madeAt ?? box.updatedAt ?? '', ['card', boardId, box.id], box.file ? { file: box.file } : {})];
  });
  // a note still waiting is a note here; one on its way to a Board is that Board's Card, not a note of its own
  const held = waiting.filter((n) => n.to.kind === 'unfiled').map((n) => note(n.id, n.text, n.madeAt, ['notes'], { waiting: true, ...(n.file ? { file: n.file } : {}), ...(n.strokes?.length ? { strokes: n.strokes } : {}) }));
  const sheets = getNotePages().filter((p) => !still.has(p.id)).map((p) => note(p.id, p.words, p.at, ['doc', p.id, 'read'], { ...(p.file ? { file: p.file } : {}), ...(p.strokes ? { strokes: p.strokes } : {}) }));
  const pages: OpenItem[] = docLines(untitled).filter((d) => !isNotePageId(d.id)).map((d) => {
    const e = getJournalEntry(d.id);
    return { id: d.id, kind: 'page', name: d.name, at: d.updatedAt, to: ['doc', d.id, 'read'], text: pageLines(d.id).join('\n'), ...(e?.strokes?.length ? { strokes: e.strokes } : {}) };
  });
  const boards: OpenItem[] = allBoardLines(untitled).filter((b) => b.id !== mobile).map((b) => ({
    id: b.id, kind: 'board', name: b.name, at: b.updatedAt, to: ['board', b.id, 'wall'],
    cards: liveBoxes(getJournalEntry(b.id)?.boxes ?? []).filter((c) => c.kind === 'text' || c.kind === 'ink' || c.kind === 'page-pin'),
  }));
  return [...notes, ...held, ...sheets, ...pages, ...boards].sort((a, b) => b.at.localeCompare(a.at) || a.id.localeCompare(b.id)).slice(0, MOST);
}

/** Her picture; her words where it cannot be had (no signal, not yet on this phone), never a broken one. */
export function Shot({ file, label }: { file: string; label: string }): ReactNode {
  const src = useFileUrl(file);
  const [failed, setFailed] = useState<string | null>(null);
  return src && failed !== src ? <img src={src} alt={label} onError={() => setFailed(src)} /> : <span className="mc-mini">{label}</span>;
}

/** A Board's Cards, small and where she put them: the box around them fills the sheet, a small margin round it (Fable, Dec 27, 3:45 am). */
export function Cards({ cards }: { cards: Box[] }): ReactNode {
  const sheet = useRef<HTMLSpanElement | null>(null);
  const [size, setSize] = useState<{ w: number; h: number } | null>(null);
  useLayoutEffect(() => {
    const el = sheet.current;
    if (!el) return undefined;
    const measure = () => setSize({ w: el.clientWidth, h: el.clientHeight });
    measure();
    const watch = new ResizeObserver(measure);
    watch.observe(el);
    return () => watch.disconnect();
  }, []);
  const some = cards.slice(0, 12);
  const left = Math.min(...some.map((c) => c.x)), top = Math.min(...some.map((c) => c.y));
  const wide = Math.max(0.01, Math.max(...some.map((c) => c.x + c.w)) - left), tall = Math.max(0.01, Math.max(...some.map((c) => c.y + c.h)) - top);
  const k = size ? Math.min(size.w / wide, size.h / tall) : 0, dx = size ? (size.w - wide * k) / 2 : 0, dy = size ? (size.h - tall * k) / 2 : 0;
  return (
    <span className="mc-small" ref={sheet}>
      {!!k && some.map((c) => <span key={c.id} style={{ left: dx + (c.x - left) * k, top: dy + (c.y - top) * k, width: c.w * k, height: c.h * k }}>{(c.text ?? '').slice(0, 80)}</span>)}
    </span>
  );
}

function Sheet({ item, t }: { item: OpenItem; t: (term: DeskTermId) => string }): ReactNode {
  if (item.file) return <Shot file={item.file} label={item.name || t('mobilePhoto')} />;
  if (item.strokes?.length && !item.text?.trim()) return <Drawing strokes={item.strokes} label={t('mobileSketch')} inks crop />;
  if (item.kind === 'board') { const all = liveBoxes(getJournalEntry(item.id)?.boxes ?? []); if (hasFaces(all)) return <Faces boxes={all} of={item.id} />; }
  if (item.cards?.length) return <Cards cards={item.cards} />;
  return <span className="mc-mini">{item.text?.trim() ? item.text.trim().slice(0, 240) : item.name}</span>;
}

const MARK: Record<OpenKind, MarkName> = { note: 'notes', page: 'pages', board: 'board' };
const KIND: Record<OpenKind, DeskTermId> = { note: 'mobileNote', page: 'mobilePage', board: 'mobileBoard' };

export function PhoneOpen({ t, items, when, onPick, onNew }: {
  t: (term: DeskTermId) => string; items: OpenItem[]; when: (iso: string) => string; onPick: (item: OpenItem) => void; onNew: () => void;
}): ReactNode {
  if (!items.length) return <Blank label={t('mobileNewNote')} onPress={onNew} />;
  return (
    <div className="mc-grid">
      {items.map((item, i) => (
        <button key={item.id} type="button" className={`mc-th${i ? '' : ' mc-most'}`} data-open-tile={item.id} data-kind={item.kind} onClick={() => onPick(item)}>
          {i === 0 && <span className="mc-lb" data-most=""><span>{t('mobileMostRecent')}</span><i>{when(item.at)}</i></span>}
          <span className="mc-pcs"><Sheet item={item} t={t} /></span>
          {item.kind !== 'note' && <span className="mc-tt">{item.name || when(item.at)}</span>}
          {/* a note has no name of its own, and its words are on the sheet: under it, its kind and when */}
          <span className="mc-tk"><RowMark name={MARK[item.kind]} />{t(KIND[item.kind])}{item.kind === 'note' && i > 0 && !item.waiting ? ` · ${when(item.at)}` : ''}{item.waiting ? ` · ${t('mobileWaiting')}` : ''}</span>
        </button>
      ))}
    </div>
  );
}

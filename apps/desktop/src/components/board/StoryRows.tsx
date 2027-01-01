// THE STORYBOARD (Nick, Dec 31: "a lot of our Board UIs ... are very sparse, text-heavy, uninspiring, thin, or confusing. We need organized, visual, engaging hand-holding"). It was a strip of small boxes with their first lines. Now it is what a storyboard
// is: frames in order, a picture or a drawing over its words, in rows that are the parts of the story.
//   A FRAME   one note, or one Page. Its picture or her drawing stands over its name and words; with neither, the words have the whole frame. A press opens it, a pull carries it along its row or into another.
//   A ROW     a part of the story, with the name she gives it. At its end stands a blank frame: one press, and she is writing in it.
//   SET IT OUT   while the notes are in no rows yet, five ways to order a story stand under them, each drawn as it will look. One press makes the rows, empty; her notes stay where they are, at the top, and she carries them in.
// The order and the rows are the Board's own (`seq`, `laneId`, the registry on its board-meta): the Outline and the Walk read the same. Nothing new is saved.
import { useRef, useState, type KeyboardEvent, type PointerEvent as Press, type ReactNode } from 'react';
import { useDeskLexicon, type DeskTermId } from '../../store/deskLexicon';
import { boardStructure, flattenLane, withLane, withLanes, withSeqOrder, type StructureLane } from '../../store/boardStructure';
import { noteParts } from '../../store/noteParts';
import { shownText } from '../../store/shownWords';
import { generateId, getJournalEntry } from '../../store/persistence';
import { plainLines } from '../../store/entryText';
import { useFileUrl } from '../../store/useFileUrl';
import { faceKind } from '../../reorg/CardFields';
import { ScenesDoor } from '../ScenesPopover';
import type { ChildWord } from '../../decks/types';
import type { Box } from '../../types';
import { NoteDrawn } from './BoardBoxes';

type Set_ = (updater: (prev: Box[]) => Box[]) => void;
export interface StoryProps {
  boxes: Box[]; setBoxes: Set_; labelFor: (b: Box) => string; readOnly?: boolean; dimmed?: Set<string>;
  onOpen?: (id: string, ink?: boolean) => void; /** a new note at the end of this row, opened */ onAddIn?: (laneId: string) => void;
  sceneWord?: (b: Box) => ChildWord | null; onAddScenes?: (b: Box, n: number) => void;
}
/** Five ways to set a story out. `n` rows; their names are the lexicon's. */
export const ORDERS: readonly { id: string; word: DeskTermId; rows: readonly DeskTermId[] }[] = [
  { id: 'acts', word: 'rowsActs', rows: ['rowsAct1', 'rowsAct2', 'rowsAct3'] },
  { id: 'turns', word: 'rowsTurns', rows: ['rowsTurn1', 'rowsTurn2', 'rowsTurn3', 'rowsTurn4'] },
  { id: 'chapters', word: 'rowsChapters', rows: ['rowsChapter', 'rowsChapter', 'rowsChapter', 'rowsChapter', 'rowsChapter'] },
  { id: 'days', word: 'rowsDays', rows: ['rowsDay', 'rowsDay', 'rowsDay'] },
  { id: 'threads', word: 'rowsThreads', rows: ['rowsThread1', 'rowsThread2'] },
];
// each way as it will look: how many frames stand in each of its rows
const SHAPE: Record<string, readonly (readonly number[])[]> = { acts: [[3], [5], [3]], turns: [[3], [4], [4], [2]], chapters: [[3], [3], [3], [3], [3]], days: [[4], [4], [4]], threads: [[5], [5]] };
function OrderPicture({ id }: { id: string }) {
  const rows = SHAPE[id], most = Math.max(...rows.map(([n]) => n)), w = Math.min(19, 98 / most - 3), h = Math.min(13, w * 0.68, (68 - (rows.length - 1) * 4) / rows.length), top = (80 - rows.length * h - (rows.length - 1) * 4) / 2;
  return (
    <svg viewBox="0 0 140 80" aria-hidden="true">
      {rows.map(([n], r) => { const y = top + r * (h + 4); return (
        <g key={r}><path d={`M12 ${y + h / 2}H24`} className="wz-srow-pic-name" />{Array.from({ length: n }, (_, i) => <rect key={i} x={30 + i * (w + 3)} y={y} width={w} height={h} />)}</g>); })}
      {id === 'threads' && <path className="wz-srow-pic-line" d={`M${30 + w / 2} ${top + h}L${30 + w * 1.5 + 3} ${top + h + 4}M${30 + w * 2.5 + 6} ${top + h}L${30 + w * 3.5 + 9} ${top + h + 4}`} />}
    </svg>
  );
}

function Photo({ file, alt }: { file: string; alt: string }) { const url = useFileUrl(file); return url ? <img src={url} alt={alt} draggable={false} /> : null; }

/** What a frame shows: its picture or drawing, its name, and the words under it. */
function sayOf(b: Box, boxes: readonly Box[], labelFor: (b: Box) => string): { name: string; words: string } {
  if (b.kind === 'text') {
    const named = !!b.deckStep || (!!b.cardKind && !!faceKind(boxes as Box[], b)), p = noteParts(b.text, named, b.head), words = plainLines(p.body).filter((l) => l.trim()).join('\n');
    return p.name ? { name: p.name, words } : { name: '', words: words || (b.file || b.strokes?.length ? '' : labelFor(b)) };
  }
  const page = b.entryId ? getJournalEntry(b.entryId) : undefined, name = labelFor(b), lines = page && page.pageType !== 'board' ? plainLines(shownText(page.text)).filter((l) => l.trim()) : [];
  return { name, words: (lines[0]?.trim() === name.trim() ? lines.slice(1) : lines).join('\n').slice(0, 420) };
}

interface Held { id: string; dx: number; dy: number; lane: string; at: number }

export function StoryRows({ boxes, setBoxes, labelFor, readOnly, dimmed, onOpen, onAddIn, sceneWord, onAddScenes }: StoryProps): ReactNode {
  const { t } = useDeskLexicon();
  const { lanes } = boardStructure(boxes), byId = new Map(boxes.map((b) => [b.id, b])), registry = boxes.find((b) => b.kind === 'board-meta')?.lanes ?? [];
  // the notes in no row stand first: what is still to be dealt out
  const rows = [...lanes.filter((l) => l.id === ''), ...lanes.filter((l) => l.id !== '')], ruled = registry.length > 0;
  const root = useRef<HTMLDivElement | null>(null), pull = useRef<{ id: string; x: number; y: number; on: boolean; el: HTMLElement } | null>(null), quiet = useRef(false);
  const [held, setHeld] = useState<Held | null>(null), last = useRef<Held | null>(null);

  // WHERE IT WOULD STAND: the row under the pointer, and the first frame of it that the pointer has not passed
  const under = (x: number, y: number, id: string): { lane: string; at: number } | null => {
    const all = [...(root.current?.querySelectorAll<HTMLElement>('[data-lane-id]') ?? [])]; if (!all.length) return null;
    const row = all.find((r) => { const b = r.getBoundingClientRect(); return y < b.bottom + 9; }) ?? all[all.length - 1];
    const frames = [...row.querySelectorAll<HTMLElement>('[data-sb-card]')].filter((f) => f.dataset.sbCard !== id);
    let at = frames.length;
    for (let i = 0; i < frames.length; i += 1) { const b = frames[i].getBoundingClientRect(); if (y < b.top || (y <= b.bottom + 6 && x < b.left + b.width / 2)) { at = i; break; } }
    return { lane: row.dataset.laneId === '__default' ? '' : row.dataset.laneId!, at };
  };
  const drop = (h: Held): void => setBoxes((prev) => {
    const lane = boardStructure(prev).lanes.find((l) => l.id === h.lane), ids = (lane ? flattenLane(lane) : []).filter((x) => x !== h.id); ids.splice(h.at, 0, h.id);
    return withSeqOrder(withLane(prev, h.id, h.lane || undefined), ids);
  });
  const hands = (id: string) => (readOnly ? {} : {
    onPointerDown: (e: Press<HTMLElement>) => { if (e.button !== 0 || e.pointerType === 'touch' || (e.target as Element).closest('button, select, input') || boxes.find((b) => b.id === id)?.locked) return; pull.current = { id, x: e.clientX, y: e.clientY, on: false, el: e.currentTarget }; },
    onPointerMove: (e: Press<HTMLElement>) => {
      const p = pull.current; if (!p || p.id !== id) return;
      const dx = e.clientX - p.x, dy = e.clientY - p.y; if (!p.on) { if (Math.hypot(dx, dy) < 6) return; p.on = true; p.el.setPointerCapture(e.pointerId); }
      const host = root.current?.closest<HTMLElement>('.board-area, .desk-frame-scroll') ?? null, box = host?.getBoundingClientRect(); if (host && box) { if (e.clientY > box.bottom - 46) host.scrollTop += 14; else if (e.clientY < box.top + 46) host.scrollTop -= 14; }
      const at = under(e.clientX, e.clientY, id); if (at) { last.current = { id, dx, dy, ...at }; setHeld(last.current); }
    },
    onPointerUp: () => { const p = pull.current; pull.current = null; if (!p?.on) return; quiet.current = true; setTimeout(() => { quiet.current = false; }, 0); if (last.current) drop(last.current); last.current = null; setHeld(null); },
    onPointerCancel: () => { pull.current = null; last.current = null; setHeld(null); },
  });
  const step = (lane: StructureLane, id: string, by: -1 | 1): void => setBoxes((prev) => {
    const now = boardStructure(prev).lanes.find((l) => l.id === lane.id), ids = now ? flattenLane(now) : [], i = ids.indexOf(id), j = i + by; if (i < 0 || j < 0 || j >= ids.length) return prev;
    [ids[i], ids[j]] = [ids[j], ids[i]]; return withSeqOrder(prev, ids);
  });
  const rename = (id: string, title: string): void => { const said = title.trim(); if (!said || registry.find((l) => l.id === id)?.title === said) return; setBoxes((prev) => withLanes(prev, (prev.find((b) => b.kind === 'board-meta')?.lanes ?? []).map((l) => (l.id === id ? { ...l, title: said } : l)), generateId)); };
  const addRow = (): void => setBoxes((prev) => { const now = prev.find((b) => b.kind === 'board-meta')?.lanes ?? []; return withLanes(prev, [...now, { id: generateId(), title: t('rowsNew').replace('{n}', String(now.length + 1)) }], generateId); });
  // (a row taken away leaves its notes: they stand at the top again)
  const dropRow = (id: string): void => setBoxes((prev) => withLanes(prev.map((b) => { if (b.laneId !== id) return b; const { laneId: _was, ...rest } = b; void _was; return rest as Box; }), (prev.find((b) => b.kind === 'board-meta')?.lanes ?? []).filter((l) => l.id !== id), generateId));
  const setOut = (o: (typeof ORDERS)[number]): void => setBoxes((prev) => withLanes(prev, o.rows.map((w, i) => ({ id: generateId(), title: t(w).replace('{n}', String(i + 1)) })), generateId));

  return (
    <div ref={root} className="wz-srow" data-drawn="" data-pulling={held ? '' : undefined}>
      {rows.map((lane) => {
        const ids = flattenLane(lane), shown = ids.filter((x) => x !== held?.id);
        return (
          <section key={lane.id || '__default'} className="board-lane wz-srow-row" data-lane-id={lane.id || '__default'} data-into={held && held.lane === lane.id ? '' : undefined} aria-label={lane.title || t('rowsLoose')}>
            {(ruled || lane.id !== '') && <header className="wz-srow-head">
              {lane.id === '' || readOnly ? <h3 className="board-lane-title">{lane.title || t('rowsLoose')}</h3>
                : <input key={lane.title} className="board-lane-title" data-row-name={lane.id} defaultValue={lane.title} aria-label={t('rowsName')} onBlur={(e) => rename(lane.id, e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') e.currentTarget.blur(); if (e.key === 'Escape') { e.stopPropagation(); e.currentTarget.value = lane.title; e.currentTarget.blur(); } }} />}
              {ids.length > 0 && <span className="wz-srow-count">{ids.length}</span>}
              {lane.id !== '' && !readOnly && <button type="button" className="wz-srow-off" data-row-off={lane.id} aria-label={t('rowsTakeOff').replace('{name}', lane.title)} onClick={() => dropRow(lane.id)}><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M5.5 5.5l9 9M14.5 5.5l-9 9" /></svg></button>}
            </header>}
            <div className="wz-srow-frames">
              {ids.map((id, i) => {
                const b = byId.get(id); if (!b) return null;
                const { name, words } = sayOf(b, boxes, labelFor), at = shown.indexOf(id), mine = held?.id === id, pic = b.kind === 'text' && !!b.file, ink = b.kind === 'text' && !!b.strokes?.length, alt = name || t('rowsFrame');
                const open = (): void => { if (!quiet.current) onOpen?.(id); };
                return (
                  <div key={id} className="board-sb-card wz-srow-frame" data-sb-card={id} data-filtered-out={dimmed?.has(id) ? 'true' : undefined} data-held={mine ? '' : undefined} data-drawn-on={pic || ink ? '' : undefined} data-tag={b.color || undefined}
                    data-before={held && !mine && held.lane === lane.id && held.at === at ? '' : undefined} data-after={held && !mine && held.lane === lane.id && at === shown.length - 1 && held.at === shown.length ? '' : undefined}
                    style={{ ...(mine ? { transform: `translate(${held!.dx}px, ${held!.dy}px)` } : {}), ...(b.color ? { ['--frame-tag' as string]: `var(--reorg-tag-${b.color}-fill, var(--reorg-tag-${b.color}-edge))` } : {}) }} {...hands(id)}>
                    {(pic || ink) && <div className="wz-srow-pic" onClick={open}>{pic ? <Photo file={b.file!} alt={name || words ? '' : alt} /> : <NoteDrawn strokes={b.strokes!} />}</div>}
                    <span className="board-sb-card-label" role="button" tabIndex={0} aria-label={name || words.split('\n')[0] || alt} onClick={open} onKeyDown={(e: KeyboardEvent) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(); } }}>
                      {name && <span className="wz-head">{name}</span>}{words && <span className="wz-srow-words">{words}</span>}
                    </span>
                    <span className="wz-srow-n" aria-hidden="true">{i + 1}</span>
                    {!readOnly && (
                      <span className="board-sb-card-ctl">
                        <button type="button" className="board-sb-up" aria-label={t('rowsEarlier')} disabled={i === 0} onClick={() => step(lane, id, -1)}><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M12 5l-5 5 5 5" /></svg></button>
                        <button type="button" className="board-sb-down" aria-label={t('rowsLater')} disabled={i === ids.length - 1} onClick={() => step(lane, id, 1)}><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M8 5l5 5-5 5" /></svg></button>
                        {b.kind === 'text' && onOpen && <button type="button" data-sb-draw={id} aria-label={t('rowsDraw')} onClick={() => onOpen(id, true)}><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M4 16l1-4L13.6 3.4l3 3L8 15z" /></svg></button>}
                        {registry.length > 0 && (
                          <select className="board-sb-lane" aria-label={t('rowsPut')} value={lane.id} onChange={(e) => { const to = e.target.value; setBoxes((prev) => withLane(prev, id, to || undefined)); }}>
                            <option value="">{t('rowsLoose')}</option>{registry.map((l) => <option key={l.id} value={l.id}>{l.title}</option>)}
                          </select>
                        )}
                        {sceneWord?.(b) && onAddScenes && <ScenesDoor box={b} word={sceneWord(b)!} onAdd={onAddScenes} />}
                      </span>
                    )}
                  </div>
                );
              })}
              {!readOnly && onAddIn && <button type="button" className="wz-srow-blank" data-sb-add={lane.id || '__default'} data-before={held && held.lane === lane.id && shown.length === 0 ? '' : undefined} aria-label={t('rowsAddNote')} onClick={() => onAddIn(lane.id)}><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M10 4v12M4 10h12" /></svg></button>}
            </div>
          </section>
        );
      })}
      {!readOnly && ruled && <button type="button" className="board-add-lane drawn-btn" data-row-add="" onClick={addRow}><span aria-hidden="true">+</span> {t('rowsAdd')}</button>}
      {!readOnly && !ruled && (
        <section className="wz-srow-set" aria-label={t('rowsSetOut')}>
          <h3>{t('rowsSetOut')}</h3>
          <div className="wz-srow-ways">
            {ORDERS.map((o) => <button key={o.id} type="button" className="wz-srow-way" data-set-out={o.id} onClick={() => setOut(o)}><OrderPicture id={o.id} /><span>{t(o.word)}</span></button>)}
            <button type="button" className="wz-srow-way board-add-lane" data-row-add="" onClick={addRow}><svg viewBox="0 0 140 80" aria-hidden="true"><path className="wz-srow-pic-plus" d="M70 26v28M56 40h28" /></svg><span>{t('rowsAdd')}</span></button>
          </div>
        </section>
      )}
    </div>
  );
}

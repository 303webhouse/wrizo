// A NOTE, OPENED (Nick, Dec 31, 5:41 pm). "It seems like there's no way currently to give the card a name or label. Cards need to be taggable, I have no idea what "Kind" means ... cards need more buttons at the bottom, but maybe in a kind of drop-down menu: Save,
// Connect, Expand (which turns the card into a Page), and Delete ... go back to have the tab menus that are on the Page be on Cards, too, except with fewer options ... that includes Ink and Settings ... sizing, too, should be easily editable."
// So: her name for it at the head, her tags under it, her words, and a foot that says where it is and what it can become. Three tabs at its left edge, as on a Page: Text, Ink, Settings. The writing itself is the Card's own editor (BoardCardPopup.tsx),
// so typing, Undo, the paste wall, lists and curly quotes are as they were; this file is only what stands round it. Her words stay one text (store/noteParts.ts).
import { useEffect, useLayoutEffect, useRef, useState, type ComponentProps, type ReactNode } from 'react';
import { useDeskLexicon, type DeskTermId } from '../../store/deskLexicon';
import { asTag, noteParts, noteWords } from '../../store/noteParts';
import { herTags, tagsIn } from '../../store/cardTags';
import type { NoteIs, NoteIsOwn } from '../../store/noteIs';
import { COLOUR_SLOTS, SLOT_WORD, type ColourSlot } from '../../reorg/colourSlots';
import type { Box, Stroke } from '../../types';
import type { InkPen } from '../InkStratum';
import { InkLayer } from '../ink/InkLayer';
import { InkTabSlot } from '../ink/InkTabSlot';
import { BoardCardPopup } from './BoardCardPopup';
import { NOTE_DRAW } from './geometry';
import '../../styles/79-note-window.css';

export type NoteTab = 'text' | 'ink' | 'settings';
export type NoteSize = 's' | 'm' | 'l' | 'fit';

const I = ({ d, size = 20 }: { d: string; size?: number }) => <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={d} /></svg>;
const D = {
  ink: 'M4 20l1.2-4.6L16.600 4a1.900 1.900 0 0 1 2.700 0l.7.7a1.900 1.900 0 0 1 0 2.700L8.600 18.800zM14.400 6.200l3.400 3.400',
  settings: 'M4 7h9M17 7h3M4 17h3M11 17h9M13 4.800v4.400a2 2 0 0 0 4 0V4.800a2 2 0 0 0-4 0zM7 14.800v4.400a2 2 0 0 0 4 0v-4.400a2 2 0 0 0-4 0z',
  connect: 'M9.500 14.500l5-5M8 11L5.800 13.200a3.700 3.700 0 0 0 5.200 5.200L13.200 16M16 13l2.200-2.200A3.700 3.700 0 0 0 13 5.600L10.800 8',
  expand: 'M14 4h6v6M20 4l-7 7M10 20H4v-6M4 20l7-7',
  gone: 'M5 7h14M10 7V4.500h4V7M7 7l.8 12.500h8.400L17 7M10.500 10.500v6M13.500 10.500v6',
  board: 'M4 5h6v5H4zM14 5h6v5h-6zM9 15h6v5H9zM7 10v2.500h10V10M12 12.500V15',
  notes: 'M5 4h14v11l-5 5H5zM14 20v-5h5M8.500 8.500h7M8.500 12h4',
  note: 'M5 5h14v14H5zM8.500 9.500h7M8.500 13h5',
  person: 'M12 11.500a3.750 3.750 0 1 0 0-7.500 3.750 3.750 0 0 0 0 7.500zM4.800 20c.5-4 3.400-6 7.200-6s6.700 2 7.200 6',
  place: 'M12 21s6.500-6.300 6.500-11.300a6.500 6.500 0 1 0-13 0C5.500 14.700 12 21 12 21zM12 12.200a2.500 2.500 0 1 0 0-5 2.500 2.500 0 0 0 0 5z',
  event: 'M5 6h14v14H5zM5 10.500h14M8.500 3.500V7M15.500 3.500V7M12 13v4M10 15h4',
  house: 'M5 4h14v8c0 4.300-3.600 7-7 8.500C8.600 19 5 16.300 5 12zM12 4v16M5 11h14',
  word: 'M5 19L9.800 6h.9L15.500 19M6.700 14.500h7M17 5.500h3M18.500 4v3M17.500 19h2.500',
  own: 'M12 4.5l7.5 7.5-7.5 7.5L4.5 12zM12 10a2 2 0 1 0 0 4 2 2 0 0 0 0-4z',
  more: 'M12 6v12M6 12h12',
};
const KINDS: readonly { id: NoteIs; word: DeskTermId; d: string }[] = [
  { id: 'note', word: 'noteIsPlain', d: D.note }, { id: 'person', word: 'peopleKindPerson', d: D.person }, { id: 'place', word: 'noteIsPlace', d: D.place },
  { id: 'event', word: 'noteIsEvent', d: D.event }, { id: 'house', word: 'noteIsGroup', d: D.house }, { id: 'word', word: 'noteIsWord', d: D.word },
];
const SIZES: readonly { id: NoteSize; word: DeskTermId; w: number; h: number }[] = [{ id: 's', word: 'noteSizeS', w: 15, h: 10 }, { id: 'm', word: 'noteSizeM', w: 21, h: 14 }, { id: 'l', word: 'noteSizeL', w: 28, h: 19 }, { id: 'fit', word: 'noteSizeFit', w: 21, h: 14 }];

const DRAW = NOTE_DRAW;
/** What she has drawn on the note, under her words; the surface itself while the Ink tab is open. */
function NoteDrawing({ strokes, onStrokes, pen, eraserArmed, onToggleEraser, historyKey, live, hold }: { strokes: Stroke[]; onStrokes: (next: Stroke[]) => void; pen: InkPen; eraserArmed: boolean; onToggleEraser: () => void; historyKey: string; live: boolean; hold: { current: HTMLDivElement | null } }) {
  const fit = useRef<HTMLDivElement>(null), [k, setK] = useState(0.6);
  useLayoutEffect(() => { const w = fit.current?.clientWidth; if (w) setK(w / DRAW.w); }, []);
  return (
    <div ref={fit} className="wz-nw-draw" data-live={live ? '' : undefined} style={{ height: DRAW.h * k }}>
      <div ref={hold} className="wz-sheet-draw" data-ink-paint="layout" data-ink-whole="" style={{ width: DRAW.w, height: DRAW.h, transform: `scale(${k})`, '--wz-k': k } as React.CSSProperties}>
        <InkLayer permission={live ? 'edit' : 'inert'} sheetRef={hold} strokes={strokes} onCommit={onStrokes} pen={pen} eraserArmed={eraserArmed} onToggleEraser={onToggleEraser} historyKey={historyKey} />
      </div>
    </div>
  );
}

/** Her tags as they stand, and the way to one more. A tag she wrote among her words shows here too, and is taken out there. */
function NoteTags({ tags, among, still = false, onTags }: { tags: string[]; among: string[]; /** a locked note's tags are only read */ still?: boolean; onTags: (next: string[]) => void }) {
  const { t } = useDeskLexicon();
  const [typed, setTyped] = useState<string | null>(null);
  const have = new Set([...tags, ...among].map((x) => x.toLowerCase())), q = (typed ?? '').replace(/^#/, '').toLowerCase();
  const near = typed === null ? [] : herTags().map((x) => x.tag).filter((x) => !have.has(x.toLowerCase()) && x.toLowerCase().startsWith(q)).slice(0, 5);
  const add = (word: string) => { const tag = asTag(word); if (tag && !have.has(tag.toLowerCase())) onTags([...tags, tag]); setTyped(tag ? '' : null); };
  return (
    <div className="wz-nw-tags" data-note-tags="">
      {tags.map((x) => <span key={x} className="wz-nw-tag">{x}{!still && <button type="button" aria-label={t('noteTagOff').replace('{tag}', () => x)} title={t('noteTagOff').replace('{tag}', () => x)} onClick={() => onTags(tags.filter((y) => y !== x))}>×</button>}</span>)}
      {among.filter((x) => !tags.some((y) => y.toLowerCase() === x.toLowerCase())).map((x) => <span key={`in-${x}`} className="wz-nw-tag" data-among="" title={t('noteTagAmong')}>{x}</span>)}
      {still ? null : typed === null
        ? <button type="button" className="wz-nw-tagadd" data-note-tag-add="" onClick={() => setTyped('')}><span aria-hidden="true">+</span> {t('noteTag')}</button>
        : <input className="wz-nw-tagin" data-note-tag-in="" autoFocus value={typed} maxLength={42} placeholder={t('noteTag')} aria-label={t('noteTag')} onChange={(e) => { if (/[\s,]$/.test(e.target.value)) add(e.target.value.replace(/,$/, '')); else setTyped(e.target.value); }}
            onBlur={(e) => { if ((e.relatedTarget as HTMLElement | null)?.closest('.wz-nw-near')) return; if (typed.trim()) add(typed); setTyped(null); }}
            onKeyDown={(e) => { if (e.nativeEvent.isComposing) return; if (e.key === 'Enter') { e.preventDefault(); if (typed.trim()) add(typed); else setTyped(null); } else if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); e.nativeEvent.stopImmediatePropagation(); setTyped(null); } else if (e.key === 'Backspace' && !typed && tags.length) onTags(tags.slice(0, -1)); }} />}
      {near.length > 0 && <span className="wz-nw-near">{near.map((x) => <button key={x} type="button" onMouseDown={(e) => e.preventDefault()} onClick={() => add(x)}>{x}</button>)}</span>}
    </div>
  );
}

/** With fewer than three names of hers to go by, these give a rolled name its sound: no name here is ever offered as it stands (studio/dice/nameForge.ts joins their pieces). */
const SOUNDS = { person: ['Maren', 'Tavish', 'Orrin', 'Isolde', 'Halden', 'Corin', 'Wenna', 'Bastian', 'Odile', 'Selwyn'], place: ['Harrow', 'Corrowmere', 'Tarnwick', 'Varnhold', 'Elderby', 'Saltmarsh', 'Brennoch', 'Ostergate', 'Lowmoor', 'Carrick'] };

export interface NoteActs {
  /** what it is: a plain note, or a person, a place ... with that kind's own blanks to fill in */
  is: (what: NoteIs | NoteIsOwn) => void;
  size: (s: NoteSize) => void;
  /** it is locked: the one thing its window does is unlock it */ unlock?: () => void;
  color: (c: ColourSlot | null) => void;
  /** the note's own switches: no name, no outline, no foot, in Notes too */
  set: (patch: Pick<Box, 'head' | 'bare' | 'footOff' | 'inNotes'>) => void;
  strokes: (next: Stroke[]) => void;
  connect?: () => void;
  expand?: () => void;
  /** from Notes: onto a Board she picks */ place?: () => void;
  /** from a Board: into Notes, as it is */ off?: () => void;
  remove: () => void;
}
type Editor = Omit<ComponentProps<typeof BoardCardPopup>, 'initialText' | 'onCommit' | 'chrome' | 'whole' | 'where' | 'onWrite'>;

export function NoteWindow({ box, named, where, isNow, sizeNow, loose = false, start = null, also, acts, pen, onPick, eraserArmed, onToggleEraser, boardId, onWords, names, kinds = [], ...editor }: Editor & {
  box: Box;
  /** a person, a place, a dealt step: its first line is a name whatever stands under it */
  named: boolean;
  where: string;
  /** undefined: nothing to choose (a note in Notes has no blanks to fill in) */
  isNow: NoteIs | null | undefined;
  /** undefined: it stands on no Board here, so it has no size */
  sizeNow: NoteSize | null | undefined;
  /** it is in Notes and on no Board: nothing to put out */
  loose?: boolean;
  /** the tab it opens on */
  start?: NoteTab | null;
  /** the other Boards this same note stands on (store/sameNote.ts), each a door */
  also?: readonly { name: string; go: () => void }[];
  acts: NoteActs;
  pen: InkPen; onPick: (next: Partial<InkPen>) => void; eraserArmed: boolean; onToggleEraser: () => void;
  boardId: string;
  onWords: (text: string, head?: 'on' | 'off' | 'hid') => void;
  /** a name made up at a press, for a person or a place: the dice, where a name is asked for (Nick, Dec 31: it stood at every Board's foot, and nothing said what for). The names on this Board give it its sound */
  names?: readonly string[];
  /** the Board's kinds beyond the six, each a choice here too (store/noteIs.ts) */
  kinds?: readonly { id: string; name: string }[];
}) {
  const { t } = useDeskLexicon();
  const [first] = useState(() => noteParts(box.text, named, box.head));
  const [name, setName] = useState(first.name), [tags, setTags] = useState(first.tags), [body, setBody] = useState(first.body);
  const [tab, setTab] = useState<NoteTab | null>(start), [more, setMore] = useState(false);
  const now = useRef({ name, tags, body }), hold = useRef<HTMLDivElement | null>(null), nameRef = useRef<HTMLTextAreaElement | null>(null), foot = useRef<HTMLDivElement | null>(null);
  const say = (next: Partial<typeof now.current>, head?: 'on' | 'off' | 'hid') => { now.current = { ...now.current, ...next }; onWords(noteWords(now.current), head); };
  const among = tagsIn(body).map((x) => x.tag);
  // the name is one line that turns over where it is long; it grows, it never scrolls
  useLayoutEffect(() => { const el = nameRef.current; if (!el) return; el.style.height = '0'; el.style.height = `${el.scrollHeight}px`; }, [name]);
  useEffect(() => {
    if (!more) return undefined;
    const away = (e: PointerEvent) => { if (!foot.current?.contains(e.target as Node)) setMore(false); };
    // Esc shuts the list and not the note under it, wherever the keyboard stands; the first line of the list has the keyboard as it opens
    const esc = (e: KeyboardEvent) => { if (e.key !== 'Escape') return; e.preventDefault(); e.stopPropagation(); e.stopImmediatePropagation(); setMore(false); };
    foot.current?.querySelector<HTMLElement>('.wz-nw-menu > button')?.focus();
    document.addEventListener('pointerdown', away, true); window.addEventListener('keydown', esc, true);
    return () => { document.removeEventListener('pointerdown', away, true); window.removeEventListener('keydown', esc, true); };
  }, [more]);
  const rollName = (): void => { void import('../../studio/dice/nameForge').then(({ forge, readSamples }) => { const had = now.current.name.trim(), hers = readSamples((names ?? []).filter((n) => n !== had).join(', ')).names, made = forge(hers.length > 2 ? hers : [...hers, ...SOUNDS[isNow === 'place' ? 'place' : 'person']], Math.random).names.find((n) => n !== had); if (made) { setName(made); say({ name: made }, 'on'); } }).catch(() => undefined); };
  // A LOCKED NOTE is read here and not written in (store/noteLock.ts): no tools, her words still, and one press to unlock it
  const shut = !!box.locked && !!acts.unlock, room = useRef<HTMLElement | null>(null);
  useLayoutEffect(() => { const pop = nameRef.current?.closest<HTMLElement>('.board-popup') ?? null; room.current = pop; const ed = pop?.querySelector<HTMLElement>('.board-popup-editor'); if (!pop || !ed) return; pop.toggleAttribute('data-note-locked', shut); if (shut) { ed.setAttribute('contenteditable', 'false'); setTab(null); } else if (ed.getAttribute('contenteditable') === 'false') ed.setAttribute('contenteditable', 'true'); }, [shut]);
  const [naming, setNaming] = useState<string | null>(null);   // a kind of her own, while she names it
  // the open tab's pane stands whole on her screen: where it would run past the foot it starts higher, as far as it must
  useLayoutEffect(() => {
    const el = nameRef.current?.closest('.wz-nw')?.querySelector<HTMLElement>(':scope > .board-popup-dock'); if (!el) return;
    el.style.removeProperty('top'); const r = el.getBoundingClientRect(), over = r.bottom - (window.innerHeight - 12);
    const up = Math.min(Math.max(0, over), Math.max(0, r.top - 12));
    if (up) el.style.top = `${26 - up}px`;
    el.style.maxHeight = `${Math.round(window.innerHeight - 12 - (r.top - up))}px`;   // what opens in it later (the list of typefaces) scrolls inside: the pane never moves under her hand
  }, [tab, naming, kinds.length, isNow]);
  // ITS TOP NEVER MOVES WHILE SHE WRITES (Nick's #73). It grows downward; where it would run past the foot of her screen her words scroll inside it, so its name and Save stay in sight. Short of 170 px for them (many blanks, a drawing), the ground scrolls
  useLayoutEffect(() => {
    const el = nameRef.current?.closest<HTMLElement>('.wz-nw'), back = el?.parentElement, words = el?.querySelector<HTMLElement>(':scope > .board-popup-editor');
    if (!el || !words || !back || back.classList.contains('wz-pc-beside')) return undefined;
    const fit = () => { const top = parseFloat(back.style.paddingTop) || 24; words.style.maxHeight = `${Math.max(170, Math.round(window.innerHeight - top - 16 - (el.offsetHeight - words.offsetHeight)))}px`; };
    const seen = new ResizeObserver(fit); seen.observe(el); window.addEventListener('resize', fit);
    return () => { seen.disconnect(); window.removeEventListener('resize', fit); };
  }, []);
  const keepKind = (): void => { const v = (naming ?? '').trim(); setNaming(null); if (v) acts.is({ name: v }); };
  const strokes = box.strokes ?? [], act = (f: () => void) => () => { setMore(false); f(); };
  const row = (word: DeskTermId, on: boolean, flip: () => void, key: string): ReactNode => (
    <button type="button" role="switch" aria-checked={on} className="wz-nw-switch" data-note-switch={key} onClick={flip}><span>{t(word)}</span><i aria-hidden="true" /></button>
  );
  const TABS: readonly { id: NoteTab; word: DeskTermId; mark: ReactNode }[] = [{ id: 'text', word: 'noteTabText', mark: <b>Aa</b> }, { id: 'ink', word: 'noteTabInk', mark: <I d={D.ink} /> }, { id: 'settings', word: 'noteTabSettings', mark: <I d={D.settings} /> }];
  return (
    <BoardCardPopup {...editor} initialText={first.body} whole prompt={editor.prompt} onCommit={(words) => { setBody(words); say({ body: words }); }} chrome={{
      tab,
      tabs: shut ? null : (
        <div className="wz-nw-tabs" role="group" aria-label={t('noteTabs')}>
          {TABS.map((x) => <button key={x.id} type="button" className={x.id === 'text' ? 'wz-nw-tab board-popup-dock-grip' : 'wz-nw-tab'} data-note-tab={x.id} aria-expanded={tab === x.id} aria-label={t(x.word)} title={t(x.word)} onMouseDown={(e) => e.preventDefault()} onClick={() => setTab((was) => (was === x.id ? null : x.id))}>{x.mark}</button>)}
        </div>
      ),
      pane: tab === 'ink' ? (
        <InkTabSlot opts={{ pen, onPick, eraserArmed, onToggleEraser, onSheet: true, onNote: true, sheet: () => hold.current, swatchEntry: { entryId: boardId, boxId: box.id } }} />
      ) : tab === 'settings' ? (
        <div className="wz-nw-set">
          {isNow !== undefined && <>
          <h4>{t('noteIs')}</h4>
          <div className="wz-nw-kinds" role="radiogroup" aria-label={t('noteIs')}>
            {KINDS.map((k) => <button key={k.id} type="button" role="radio" aria-checked={isNow === k.id} className="drawn-btn" data-note-is={k.id} onClick={() => acts.is(k.id)}><I d={k.d} size={24} /><span>{t(k.word)}</span></button>)}
            {kinds.map((k) => <button key={k.id} type="button" role="radio" aria-checked={box.cardKind === k.id} className="drawn-btn" data-note-is-own={k.id} title={k.name} onClick={() => acts.is({ id: k.id })}><I d={D.own} size={24} /><span>{k.name}</span></button>)}
            {naming === null
              ? <button type="button" className="drawn-btn" data-note-is-new="" onClick={() => setNaming('')}><I d={D.more} size={24} /><span>{t('noteIsOwn')}</span></button>
              : <input className="wz-nw-kindin" data-note-is-name="" data-curls="" autoFocus value={naming} maxLength={60} placeholder={t('noteIsOwnEg')} aria-label={t('noteIsOwn')} onChange={(e) => setNaming(e.target.value)} onBlur={keepKind}
                  onKeyDown={(e) => { if (e.nativeEvent.isComposing) return; if (e.key === 'Enter') { e.preventDefault(); keepKind(); } else if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); e.nativeEvent.stopImmediatePropagation(); setNaming(null); } }} />}
          </div>
          </>}
          {sizeNow !== undefined && <>
          <h4>{t('noteSize')}</h4>
          <div className="wz-nw-sizes" role="radiogroup" aria-label={t('noteSize')}>
            {SIZES.map((s) => (
              <button key={s.id} type="button" role="radio" aria-checked={sizeNow === s.id} className="drawn-btn" data-note-size={s.id} onClick={() => acts.size(s.id)}>
                <svg viewBox="0 0 32 22" width="32" height="22" fill="none" stroke="currentColor" strokeWidth="1.400" aria-hidden="true"><rect x={16 - s.w / 2} y={11 - s.h / 2} width={s.w} height={s.h} />{s.id === 'fit' && <path d="M9 8.500h10M9 11.500h6" />}</svg><span>{t(s.word)}</span>
              </button>
            ))}
          </div>
          </>}
          <h4>{t('reorgColour')}</h4>
          <div className="wz-nw-colors" role="radiogroup" aria-label={t('reorgColour')}>
            <button type="button" role="radio" aria-checked={!box.color} aria-label={t('noteNoColor')} title={t('noteNoColor')} data-note-color="" onClick={() => acts.color(null)} />
            {COLOUR_SLOTS.map((c) => <button key={c} type="button" role="radio" aria-checked={box.color === c} aria-label={t(SLOT_WORD[c])} title={t(SLOT_WORD[c])} data-note-color={c} style={{ background: `var(--reorg-tag-${c}-fill, var(--reorg-tag-${c}-edge, var(--drawn-fill)))` }} onClick={() => acts.color(c)} />)}
          </div>
          {!loose && <>
          <h4>{t('noteShows')}</h4>
          {!!name.trim() && row('noteShowName', box.head !== 'hid', () => acts.set({ head: box.head === 'hid' ? 'on' : 'hid' }), 'name')}
          {row('noteShowLine', !box.bare, () => acts.set({ bare: box.bare ? undefined : true }), 'line')}
          {row('noteShowFoot', !box.footOff, () => acts.set({ footOff: box.footOff ? undefined : true }), 'foot')}
          </>}
        </div>
      ) : null,
      head: (
        <div className="wz-nw-head">
          <textarea ref={nameRef} className="wz-nw-name" data-note-name="" data-curls="" rows={1} value={name} readOnly={shut} maxLength={120} placeholder={t('noteName')} aria-label={t('noteName')}
            onChange={(e) => { const v = e.target.value.replace(/\n/g, ' '); setName(v); say({ name: v }, !v.trim() ? 'off' : box.head === 'hid' ? 'hid' : 'on'); }}
            onKeyDown={(e) => { if (e.key === 'Enter' && !e.nativeEvent.isComposing) { e.preventDefault(); e.currentTarget.closest('.board-popup')?.querySelector<HTMLElement>('.board-popup-editor')?.focus(); } }} />
          {!shut && (isNow === 'person' || isNow === 'place') && <button type="button" className="wz-nw-die" data-note-die="" aria-label={t('noteRollName')} title={t('noteRollName')} onMouseDown={(e) => e.preventDefault()} onClick={rollName}><I d="M4 4h16v16H4zM8.600 8.600h.01M12 12h.01M15.400 15.400h.01" size={20} /></button>}
          <button type="button" className="board-popup-close board-popup-done" aria-label={t('boardPopupClose')} title={t('boardPopupClose')} onClick={editor.onClose}><I d="M6 6l12 12M18 6L6 18" size={18} /></button>
          {!(shut && !tags.length) && <NoteTags tags={tags} among={among} still={shut} onTags={(next) => { setTags(next); say({ tags: next }); }} />}
        </div>
      ),
      under: (strokes.length > 0 || tab === 'ink') && <NoteDrawing strokes={strokes} onStrokes={acts.strokes} pen={pen} eraserArmed={eraserArmed} onToggleEraser={onToggleEraser} historyKey={`${boardId}:${box.id}`} live={tab === 'ink'} hold={hold} />,
      foot: (
        <div ref={foot} className="wz-nw-foot">
          <span className="wz-nw-where" title={where}><I d={D.board} size={17} /><span>{where}</span></span>
          {(also ?? []).slice(0, 2).map((a) => <button key={a.name} type="button" className="wz-nw-also" data-note-on="" title={t('noteOnBoard').replace('{name}', () => a.name)} onClick={a.go}><I d={D.board} size={17} /><span>{a.name}</span></button>)}
          {!loose && !shut && <button type="button" className="wz-nw-also" aria-pressed={!!box.inNotes} data-note-also="" title={t(box.inNotes ? 'noteAlsoOn' : 'noteAlsoOff')} onClick={() => acts.set({ inNotes: box.inNotes ? undefined : true })}><I d={D.notes} size={17} /><span>{t('drawerPlaceNotes')}</span></button>}
          {shut ? <span className="wz-nw-go"><button type="button" className="wz-nw-save" data-note-unlock="" onClick={acts.unlock}>{t('menuUnlock')}</button></span> : <span className="wz-nw-go">
            <button type="button" className="wz-nw-save" data-note-save="" onClick={editor.onClose}>{t('noteSave')}</button>
            <button type="button" className="wz-nw-more" data-note-more="" aria-haspopup="menu" aria-expanded={more} aria-label={t('noteMore')} title={t('noteMore')} onClick={() => setMore((v) => !v)}><I d="M7 10l5 5 5-5" size={18} /></button>
            {more && (
              <span className="wz-nw-menu" role="menu">
                {acts.connect && <button type="button" role="menuitem" data-note-act="connect" onClick={act(acts.connect)}><I d={D.connect} /><span>{t('noteConnect')}</span></button>}
                {acts.expand && <button type="button" role="menuitem" data-note-act="expand" data-card-write="" onClick={act(acts.expand)}><I d={D.expand} /><span>{t('noteExpand')}</span></button>}
                {acts.place && <button type="button" role="menuitem" data-note-act="place" onClick={act(acts.place)}><I d={D.board} /><span>{t('notePlace')}</span></button>}
                {acts.off && <button type="button" role="menuitem" data-note-act="off" onClick={act(acts.off)}><I d={D.notes} /><span>{t('noteOff')}</span></button>}
                <button type="button" role="menuitem" data-note-act="delete" onClick={act(acts.remove)}><I d={D.gone} /><span>{t('ctxDelete')}</span></button>
              </span>
            )}
          </span>}
        </div>
      ),
    }} />
  );
}

export type NoteBits = Pick<ComponentProps<typeof NoteWindow>, 'box' | 'named' | 'where' | 'isNow' | 'sizeNow' | 'loose' | 'start' | 'also' | 'acts' | 'pen' | 'onPick' | 'eraserArmed' | 'onToggleEraser' | 'boardId' | 'onWords' | 'names' | 'kinds'>;
/** An opened Card: a note's own window, or the plain box where it is not hers to dress (beside the people chart, a copy of a Page's words). */
export function CardBox({ note, ...rest }: ComponentProps<typeof BoardCardPopup> & { note?: NoteBits }) {
  if (!note) return <BoardCardPopup {...rest} />;
  const { initialText: _text, onCommit: _commit, where: _where, onWrite: _write, whole: _whole, ...editor } = rest;
  void _text; void _commit; void _where; void _write; void _whole;
  return <NoteWindow {...editor} {...note} />;
}

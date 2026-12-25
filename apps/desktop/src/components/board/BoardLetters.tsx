import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useDeskLexicon } from '../../store/deskLexicon';
import { letterOf } from '../../store/ink';
import { isAlong } from '../../store/inkAlong';
import { letterAt } from '../../store/inkLetter';
import type { Letter, Stroke } from '../../types';
import { InkTip } from '../ink/InkTip';
import { holdWordsDoor, inkToolNow } from '../ink/inkTool';
import { BoardCardPopup } from './BoardCardPopup';
import { useLetterWords } from './useLetterWords';

// VISUAL 2.3 ON A BOARD (Fable, Dec 4) - lettering on the Board's own drawing. The words are typed in the card editor, as in a Sheet, so the same paste and pen rules hold; here it stands in a small box by
// the lettering, below it where there is room, above it where there is not. Mounted only while the pen is on and nothing stands open over the Board: the words door is one slot, and a Sheet takes it.
const WIDE = 320;
const TALL = 140;   // the box at its fullest: the head and the editor's own limit
const AIR = 10;

type Place = { left: number; top?: number; bottom?: number };

function placeBy(el: HTMLElement, letter: Letter): Place {
  const r = el.getBoundingClientRect();   // the drawing's units are its width, so this holds at any zoom or scroll
  const low = r.top + Math.max(letter.b.y, letter.tail?.y ?? letter.b.y) * r.width;
  const high = r.top + letter.a.y * r.width;
  const left = Math.max(8, Math.min(r.left + letter.a.x * r.width, window.innerWidth - WIDE - 8));
  if (low + AIR + TALL <= window.innerHeight) return { left, top: Math.max(8, low + AIR) };
  if (high - AIR - TALL >= 0) return { left, bottom: window.innerHeight - high + AIR };
  return { left, bottom: 8 };
}

export function BoardLetterWords({ sheetRef, strokes, historyKey, onStrokes }: {
  sheetRef: React.RefObject<HTMLElement | null>;
  strokes: Stroke[];
  historyKey: string;
  onStrokes: (next: Stroke[]) => void;
}) {
  const { t } = useDeskLexicon();
  const { words, wordsRef, strokesRef, endWords, openWords, typeWords, setCaps } = useLetterWords(strokes, onStrokes, historyKey);
  const head = useRef<HTMLDivElement>(null);
  const endRef = useRef(endWords);
  endRef.current = endWords;
  const openRef = useRef(openWords);
  openRef.current = openWords;
  useEffect(() => holdWordsDoor((i) => openRef.current(i, true)), []);
  useEffect(() => () => endRef.current(), []);   // the pen put down, or something opened over the Board
  useEffect(() => {
    const el = sheetRef.current;
    if (!el) return;
    const away = () => endRef.current();
    // a double tap on lettering, with Select or a kind of lettering in her hand, opens its words
    const again = (e: MouseEvent) => {
      const tool = inkToolNow(), rect = el.getBoundingClientRect();
      if (!rect.width || !(tool.select || tool.form === 'letter')) return;
      const i = letterAt(strokesRef.current, (e.clientX - rect.left) / rect.width, (e.clientY - rect.top) / rect.width);
      if (i !== null) openRef.current(i, false);
    };
    el.addEventListener('pointerdown', away, true);
    el.addEventListener('dblclick', again);
    return () => { el.removeEventListener('pointerdown', away, true); el.removeEventListener('dblclick', again); };
  }, [sheetRef, strokesRef]);
  useEffect(() => {
    // on the body, as a Sheet listens: Esc closes the words, and what stands behind stands down
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== 'Escape' || e.defaultPrevented || !wordsRef.current) return;
      e.preventDefault();
      endRef.current();
    };
    document.body.addEventListener('keydown', onKeyDown);
    return () => document.body.removeEventListener('keydown', onKeyDown);
  }, [wordsRef]);

  const letter = words && strokes[words.i] ? letterOf(strokes[words.i]) : null;
  const name = letter && words && isAlong(strokes[words.i]) ? strokes[words.i] : null;
  const [place, setPlace] = useState<Place | null>(null);
  const at = letter ? JSON.stringify([words!.n, letter.a, letter.b, letter.tail]) : '';
  useLayoutEffect(() => {
    const el = sheetRef.current;
    if (!el || !letter) { setPlace(null); return; }
    // a name along a line stands a letter's height about its line: the box keeps clear of the letters, not only of the line (MAPS)
    const clear = name ? { ...letter, a: { x: letter.a.x, y: letter.a.y - letter.size }, b: { x: letter.b.x, y: letter.b.y + letter.size } } : letter;
    const set = () => setPlace(placeBy(el, clear));
    const later = () => requestAnimationFrame(set);
    set();
    window.addEventListener('resize', set);
    window.addEventListener('scroll', set, true);
    window.addEventListener('wheel', later, { passive: true });
    return () => { window.removeEventListener('resize', set); window.removeEventListener('scroll', set, true); window.removeEventListener('wheel', later); };
  }, [at]);

  if (!words || !place) return null;
  return createPortal(
    <div className="board-popup-backdrop wz-letter-layer" role="presentation">
      <div className="wz-letter-box" role="dialog" aria-label={t('inkLetterWords')} style={{ width: WIDE, ...place }}>
        <div className="wz-sheet-words-head" ref={head}>
          <span className="eyebrow">{t('inkLetterWords')}</span>
          {name ? (
            // a name along a line (MAPS): the map's capitals, pressed; let go, her words stand as she typed them
            <>
              <button type="button" className="mode-tbtn wz-letter-caps" data-letter-caps="" aria-pressed={name.along === 'look'} aria-label={t('inkLetterCapitals')} data-tip={t('inkLetterCapitals')}
                onMouseDown={(e) => e.preventDefault()} onClick={() => setCaps(name.along !== 'look')}>
                <svg viewBox="0 0 20 16" width="20" height="16" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M1.5 13 5 3l3.5 10M2.8 9.6h4.4M11.5 13 15 3l3.5 10M12.8 9.6h4.4" /></svg>
              </button>
              <InkTip root={head} />
            </>
          ) : null}
          <button type="button" className="mode-tbtn wz-letter-done" onClick={endWords}>{t('inkLetterDone')}</button>
        </div>
        <BoardCardPopup key={words.n} inline autoFocus initialText={words.first} onCommit={typeWords} onClose={endWords} onType={() => { /* lettering has no face or size to pick */ }} />
      </div>
    </div>,
    document.body,
  );
}

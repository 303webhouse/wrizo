import { useEffect, useRef, useState } from 'react';
import { letterOf } from '../../store/ink';
import { inkForget, inkTyped } from '../../store/inkHistory';
import { isAlong } from '../../store/inkAlong';
import { plainWords } from '../../store/inkLetter';
import type { Stroke } from '../../types';

// VISUAL 2.3 - HER WORDS IN A DRAWING, held the one way for an open Sheet (SheetPopup) and for the Board's own drawing (BoardLetters). They are typed in the card editor; one with no words is not kept.

/** The piece of lettering whose words are open: its place in the drawing, the words as they stood, whether she has only just drawn it, and whether her typing is a step of its own yet. */
export interface Words { i: number; first: string; fresh: boolean; stepped: boolean; n: number }

export function useLetterWords(strokes: Stroke[], onStrokes: (next: Stroke[]) => void, historyKey: string) {
  const [words, setWords] = useState<Words | null>(null);
  const wordsRef = useRef(words);
  wordsRef.current = words;
  const strokesRef = useRef(strokes);
  strokesRef.current = strokes;
  const saveRef = useRef(onStrokes);
  saveRef.current = onStrokes;
  const opened = useRef(0);
  const put = (next: Stroke[]) => { strokesRef.current = next; saveRef.current(next); };
  const endWords = () => {
    const at = wordsRef.current;
    if (!at) return;
    wordsRef.current = null;
    setWords(null);
    const stroke = strokesRef.current[at.i];
    const letter = stroke ? letterOf(stroke) : null;
    // one with no words is not kept: never made, if she has only just drawn it
    if (!letter || letter.text.trim() || !(at.fresh || at.stepped)) return;
    const next = strokesRef.current.filter((_, j) => j !== at.i);
    if (at.fresh) inkForget(historyKey, next); else inkTyped(historyKey, next);
    put(next);
  };
  const openWords = (i: number, fresh: boolean) => {
    endWords();
    const stroke = fresh ? null : strokesRef.current[i];
    const next = { i, first: (stroke && letterOf(stroke)?.text) || '', fresh, stepped: false, n: ++opened.current };
    wordsRef.current = next;
    setWords(next);
  };
  const typeWords = (raw: string) => {
    const at = wordsRef.current;
    const before = strokesRef.current;
    const stroke = at ? before[at.i] : undefined;
    const letter = stroke ? letterOf(stroke) : null;
    const text = plainWords(raw);
    if (!at || !stroke || !letter || letter.text === text) return;
    const next = before.map((s, j) => (j === at.i ? { ...stroke, letter: { ...letter, text } } : s));
    inkTyped(historyKey, next, at.fresh || at.stepped ? undefined : before);
    at.stepped = true;
    put(next);
  };
  // a name along a line (MAPS): the map's capitals, or hers
  const setCaps = (map: boolean) => {
    const at = wordsRef.current;
    const before = strokesRef.current;
    const stroke = at ? before[at.i] : undefined;
    const along = map ? 'look' as const : 'typed' as const;
    if (!at || !stroke || !isAlong(stroke) || stroke.along === along) return;
    const next = before.map((s, j) => (j === at.i ? { ...stroke, along } : s));
    inkTyped(historyKey, next, at.fresh || at.stepped ? undefined : before);
    at.stepped = true;
    put(next);
  };
  // taken away by another road (Delete, an Undo, another device): its words close
  useEffect(() => {
    const at = wordsRef.current;
    if (at && !(strokes[at.i] && letterOf(strokes[at.i]))) { wordsRef.current = null; setWords(null); }
  }, [strokes]);
  return { words, wordsRef, strokesRef, endWords, openWords, typeWords, setCaps };
}

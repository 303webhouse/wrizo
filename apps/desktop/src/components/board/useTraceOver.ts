// TRACE OVER (Fable, Dec 4: "Trace that lasts until she leaves the Board (the picture dimmed and held still while she draws over it)"; its word, 4:16 pm). A picture Card's own: dimmed by the style sheet
// (data-traced), not moved, resized or opened, while she draws over it with the Board's pen. Nothing is saved: the Board forgets it when she leaves.
import { useEffect, useRef, useState } from 'react';
import type { Box } from '../../types';

export const isPictureCard = (box: Box): boolean => box.kind === 'text' && !!box.file;

export function useTraceOver(boardId: string) {
  const [traced, setTraced] = useState<readonly string[]>([]);
  const tracedRef = useRef(traced);
  tracedRef.current = traced;
  useEffect(() => () => setTraced([]), [boardId]);
  const toggleTrace = (cardId: string) => setTraced((ids) => (ids.includes(cardId) ? ids.filter((i) => i !== cardId) : [...ids, cardId]));
  return { traced, tracedRef, toggleTrace };
}

// A PERSON DRAWN BY HER OWN HAND (Nick, Jan 1, 2027; pictureDoors.tsx): a Board's own Sheet (components/board/SheetPopup.tsx), opened on a page of theirs with the whole Ink Studio beside it, and nothing under it to fill in. The pen she holds here is this opening's.
import { useState } from 'react';
import type { Stroke } from '../../types';
import { INK_DEFAULT_PEN } from '../../store/ink';
import type { InkPen } from '../../components/InkStratum';
import { SheetPopup } from '../../components/board/SheetPopup';
import type { DrawnSheet } from '../../store/ownPicture';

export default function DrawWindow({ name, sheet, strokes, historyKey, of, onStrokes, onClose }: { name: string; sheet: DrawnSheet; strokes: Stroke[]; historyKey: string; of: { entryId: string; boxId: string }; onStrokes: (next: Stroke[]) => void; onClose: () => void }) {
  const [pen, setPen] = useState<InkPen>(INK_DEFAULT_PEN), [eraser, setEraser] = useState(false);
  return <SheetPopup shape={sheet} bare={name} strokes={strokes} historyKey={historyKey} swatchEntry={of} onStrokes={onStrokes} pen={pen} onPick={(n) => setPen((p) => ({ ...p, ...n }))} eraserArmed={eraser} onToggleEraser={() => setEraser((v) => !v)}
    notes={{ text: '' }} onNotes={() => { /* it has none */ }} onType={() => { /* nothing is typed here but lettering */ }} onClose={onClose} />;
}

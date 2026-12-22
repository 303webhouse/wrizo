// INK I3: A SWATCH FROM A PICTURE (Nick, Dec 21: "a nice feature"; Fable: both doors, "the picture stays on her device; only the colour is kept"). One small window over her work, two doors into it:
//   1. the Ink tab's Colour row, under Mine: "From a Picture..." (a file she chooses; it is read here and goes nowhere)
//   2. a Photo Card's right-click on a Board: "Make a swatch from this picture" (the card's own picture, as the card already shows it)
// The window shows the picture, and a click on it takes the colour there; under it the picture's five main colours, one press each. A press KEEPS that colour as a swatch of this home (Project or Shelf: store/inkSwatchHome.ts, the same list
// as Mine), says so in a line, and leaves the window open to take another. Only the colour is kept: the picture is drawn on a canvas in memory, its pixels read by store/inkPicture.ts, and nothing of it is stored, sent or added to a Board.
// It is a window over the page, not a part of it: the page does not move, the editor does not unmount, and Done (or Escape) closes it where she was.
import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useDeskLexicon } from '../../store/deskLexicon';
import { colourAt, dominantColours } from '../../store/inkPicture';
import { keepHex, type SwatchHome } from '../../store/inkSwatchHome';

/** The picture to read: a file she chose, or an address the app already shows it from (a Photo Card's). */
export type PictureSource = { file: Blob } | { url: string } | { failed: true };   // failed: the Card's picture has no address (not on this device, and none to fetch it from): the window opens in its failed state

// the picture is drawn at most this big, whatever it was: enough to see and to read its colours; bigger on a big screen (from 1920 up the window is 720 wide: styles/14-ink-tab.css)
const longSide = (): number => (typeof window !== 'undefined' && window.innerWidth >= 1920 ? 640 : 480);

type Pixels = { data: Uint8ClampedArray; width: number; height: number };

export function PictureSwatch({ home, source, onClose, onKept, returnTo }: { home: SwatchHome; source: PictureSource; onClose: () => void; onKept?: () => void; returnTo?: HTMLElement | null }) {
  const { t } = useDeskLexicon();
  // focus goes back where it was when she is done, as HelpPop does: the element that had it when this window opened (or the one the door names, when the door's own control is already gone)
  const back = useRef<HTMLElement | null>(returnTo ?? (document.activeElement as HTMLElement | null));
  useEffect(() => () => { const el = back.current; try { if (el && el.isConnected) el.focus(); } catch { /* gone */ } }, []);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const pixels = useRef<Pixels | null>(null);
  const doneRef = useRef<HTMLButtonElement>(null);
  const [state, setState] = useState<'loading' | 'ready' | 'failed'>('loading');
  const [suggested, setSuggested] = useState<string[]>([]);
  const [line, setLine] = useState('');

  useEffect(() => {
    let live = true;
    (async () => {
      try {
        if ('failed' in source) { if (live) setState('failed'); return; }
        const blob = 'file' in source ? source.file : await (await fetch(source.url)).blob();
        const bitmap = await createImageBitmap(blob, { imageOrientation: 'from-image' });
        const k = Math.min(1, longSide() / Math.max(bitmap.width, bitmap.height));
        const width = Math.max(1, Math.round(bitmap.width * k)), height = Math.max(1, Math.round(bitmap.height * k));
        const canvas = canvasRef.current;
        const ctx = canvas?.getContext('2d', { willReadFrequently: true });
        if (!live || !canvas || !ctx) { bitmap.close(); return; }
        canvas.width = width; canvas.height = height;
        ctx.drawImage(bitmap, 0, 0, width, height);
        bitmap.close();
        const image = ctx.getImageData(0, 0, width, height);
        pixels.current = { data: image.data, width, height };
        setSuggested(dominantColours(image.data, 5));
        setState('ready');
      } catch {
        if (live) setState('failed');
      }
    })();
    return () => { live = false; };
  }, [source]);

  useEffect(() => { doneRef.current?.focus(); }, [state]);

  const keep = (hex: string) => {
    const result = keepHex(home, hex);
    setLine(result === 'kept' ? t('inkPictureKept').replace('{hex}', hex) : result === 'already' ? t('inkPictureAlready').replace('{hex}', hex) : t('inkMineFull'));
    if (result === 'kept') onKept?.();
  };

  const onSample = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const p = pixels.current, canvas = canvasRef.current;
    if (!p || !canvas) return;
    const box = canvas.getBoundingClientRect();
    const hex = colourAt(p.data, p.width, p.height, Math.floor(((e.clientX - box.left) / box.width) * p.width), Math.floor(((e.clientY - box.top) / box.height) * p.height), 2);
    if (hex) keep(hex);
  };

  return createPortal(
    <div className="board-sheet" role="dialog" aria-modal="true" aria-label={t('inkPictureTitle')} data-picture-swatch="" onKeyDown={(e) => { if (e.key === 'Escape') { e.stopPropagation(); onClose(); } }}>
      <div className="board-sheet-inner wz-ink-picture">
        <div className="board-sheet-title">{t('inkPictureTitle')}</div>
        {state === 'failed'
          ? <div className="wz-ink-note" role="status" data-picture-failed="">{t('inkPictureFailed')}</div>
          : <div className="board-sheet-note">{t('inkPictureHint')}</div>}
        <canvas ref={canvasRef} className="wz-ink-picture-canvas" data-picture-canvas="" role="img" aria-label={t('inkPictureSample')} hidden={state === 'failed'} onClick={onSample} />
        {state === 'ready' && suggested.length > 0 && (
          <>
            <div className="wz-ink-group">{t('inkPictureSuggested')}</div>
            <div className="wz-ink-chips" role="group" aria-label={t('inkPictureSuggested')} data-picture-suggested="">
              {suggested.map((hex) => (
                <button key={hex} type="button" className="mode-swatch wz-ink-chip" style={{ background: hex }} aria-label={hex} data-tip={hex} data-picture-suggest={hex} onClick={() => keep(hex)} />
              ))}
            </div>
          </>
        )}
        <div className="wz-ink-note" role="status" data-picture-line="">{line}</div>
        <button ref={doneRef} type="button" className="reorg-colour-customize" data-picture-done="" onClick={onClose}>{t('inkPictureDone')}</button>
      </div>
    </div>,
    document.body,
  );
}

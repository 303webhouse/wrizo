// a kept face's picture, for whoever shows one. The drawing hand loads only when there is a face to draw (it is never in the first file); until it is here, their initial stands.
import { useEffect, useState } from 'react';
import type { KeptFace } from '../../store/keptPerson';
import type { FaceSize } from './faceBitmap';
import type { Hand, Light } from '../../people/cast';

export function useFaceUrl(face: KeptFace | null, size: FaceSize, hand: Hand = 'novel', light: Light = 'day'): string | null {
  const key = face ? `${size}|${hand}|${light}|${JSON.stringify(face)}` : '';
  const [drawn, setDrawn] = useState<{ key: string; url: string } | null>(null);
  useEffect(() => {
    if (!key || !face) return undefined;
    let on = true;
    void import('./faceBitmap').then((m) => m.faceUrl(face, size, hand, light)).then((url) => { if (on && url) setDrawn({ key, url }); }).catch(() => {});
    return () => { on = false; };
  }, [key]);   // eslint-disable-line react-hooks/exhaustive-deps -- `key` is the face and the size: a new object with the same person draws nothing again
  return key && drawn?.key === key ? drawn.url : null;
}

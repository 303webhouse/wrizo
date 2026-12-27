import { useEffect, useId, useState, type ReactNode } from 'react';
import { faceOf, keptOf } from '../store/keptPerson';
import { useFaceUrl } from '../studio/faces/useFaceUrl';
import { useCastHand } from '../store/castHand';
import type { Light } from '../people/cast';

// A KEPT PERSON, DRAWN (PRESETS-B, the Card's half of Keep; Fable, Dec 24, 12:46 am). Where her Portrait stands, a person kept from the Silhouettes tray is drawn on paper: whole on the Card and in the World room's
// list, head and shoulders in a small square on the family chart, in Where Did I Say That? and in the two lists of names. The saved form is INK's (store/keptPerson.ts). The shapes are fetched only when a kept person
// is on the screen; until they are here, and for a person this copy cannot draw, `fallback` (her initial) stands.
export function KeptFigure({ value, of, head = false, className = '', fallback = null, light = 'day', own = false }: { value: unknown; /** the Board (or Page) these people belong to: how its cast is drawn */ of?: string; head?: boolean; className?: string; fallback?: ReactNode; /** how a kept face is lit */ light?: Light; /** a head drawn big: it fills a phone's Card */ own?: boolean }) {
  const hand = useCastHand(of), face = faceOf(value), faceSrc = useFaceUrl(face, head ? (own ? 'own' : 'head') : 'bust', hand, light);   // a face she kept (INK's drawing hand): the same places, the same two sizes
  const person = keptOf(value);
  const key = person ? JSON.stringify(person) : '';
  const id = `kp${useId().replace(/[^a-zA-Z0-9]/g, '')}`;   // masks and clips are named: two people on one screen must not share a name
  const [drawn, setDrawn] = useState<{ key: string; box: string; html: string } | null>(null);
  useEffect(() => {
    if (!key) return undefined;
    let on = true;
    void Promise.all([import('../studio/people/draw'), import('../studio/people/kept'), head ? import('../studio/people/view') : null]).then(([d, k, v]) => {
      const who = k.personOfKept(value);   // her three colour names become the colours she is drawn with (INK's)
      if (on && who) setDrawn({ key, box: v ? v.cropOf(who, 'face') : '0 0 540 720', html: d.svg(who, id) });
    }).catch(() => {});   // a part this copy has no shape for: her initial stays, and the saved value is left alone
    return () => { on = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- `key` is the value: a new object with the same person draws nothing again
  }, [key, head, id]);
  if (face) {
    if (!faceSrc) return <>{fallback}</>;
    const [w, h] = head ? [160, 160] : [408, 430];
    return <svg className={`wz-kept ${className}`} data-kept={head ? 'head' : 'whole'} data-face="" viewBox={`0 0 ${w} ${h}`} preserveAspectRatio={head ? 'xMidYMid meet' : 'xMidYMax meet'} aria-hidden="true" focusable="false"><image href={faceSrc} width={w} height={h} /></svg>;
  }
  if (!key || drawn?.key !== key) return <>{fallback}</>;
  return <svg className={`wz-kept ${className}`} data-kept={head ? 'head' : 'whole'} viewBox={drawn.box} preserveAspectRatio="xMidYMid meet" aria-hidden="true" focusable="false" dangerouslySetInnerHTML={{ __html: drawn.html }} />;
}

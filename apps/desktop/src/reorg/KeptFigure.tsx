import { useEffect, useId, useState, type ReactNode } from 'react';
import { figureNumbers, keptOf } from '../store/keptPerson';
import { useSmall } from '../studio/person3d/small';

// A KEPT PERSON, DRAWN (PRESETS-B, the Card's half of Keep; Fable, Dec 24, 12:46 am). Where her Portrait stands, a person kept from the Silhouettes tray is drawn on paper: whole on the Card and in the World room's
// list, head and shoulders in a small square on the family chart, in Where Did I Say That? and in the two lists of names. The saved form is INK's (store/keptPerson.ts). The shapes are fetched only when a kept person
// is on the screen; until they are here, and for a person this copy cannot draw, `fallback` (her initial) stands.
export function KeptFigure({ value, head = false, className = '', fallback = null }: { value: unknown; head?: boolean; className?: string; fallback?: ReactNode }) {
  const person = keptOf(value);
  const three = useSmall(figureNumbers(value), head ? 'head' : 'whole');   // a person kept in 3D, where that piece is loaded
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
  if (three) return <img className={`wz-kept ${className}`} data-kept={head ? 'head' : 'whole'} src={three.url} alt="" style={{ objectFit: 'contain' }} draggable={false} />;
  if (!key || drawn?.key !== key) return <>{fallback}</>;
  return <svg className={`wz-kept ${className}`} data-kept={head ? 'head' : 'whole'} viewBox={drawn.box} preserveAspectRatio="xMidYMid meet" aria-hidden="true" focusable="false" dangerouslySetInnerHTML={{ __html: drawn.html }} />;
}

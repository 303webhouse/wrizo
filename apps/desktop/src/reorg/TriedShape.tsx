import { useEffect, useState } from 'react';
import { tryOn, useTriedOn } from '../studio/people/tried';
import type { Person } from '../studio/people/types';

// THE PORTRAIT THAT TRIES A SHAPE ON (PRESETS-B; silhouettes-build-brief-dec23.md, section 4; the seam is INK's studio/people/tried.ts). While the tray's Silhouettes tool points at somebody, the opened Person Card's
// Portrait draws that person, on paper, whole figure; the moment she points away her own picture is back. Nothing is saved (Keep waits for Nick's yes). The shapes are fetched only when one is tried on.
export function useTriedShape(): { person: Person; html: string } | null {
  const person = useTriedOn();
  const [drawn, setDrawn] = useState<{ person: Person; html: string } | null>(null);
  useEffect(() => {
    if (!person) return undefined;
    let on = true;
    void import('../studio/people/draw').then(({ svg }) => { if (on) setDrawn({ person, html: svg(person, 'tried') }); });
    return () => { on = false; };
  }, [person]);
  return person && drawn?.person === person ? drawn : null;
}

/** the whole figure on its own 540 by 720, so the short stand short */
export function TriedFigure({ html }: { html: string }) {
  return <svg className="wz-cf-tried" data-tried="" viewBox="0 0 540 720" aria-hidden="true" dangerouslySetInnerHTML={{ __html: html }} />;
}

// the inspection seam: the tray is not built yet, and a check points at somebody as it will
if (typeof window !== 'undefined') (window as unknown as { wrizoTryOn?: typeof tryOn }).wrizoTryOn = tryOn;

import { useEffect } from 'react';
import { sizeT } from './sizeAt';

// --wz-t: HOW FAR ALONG THE SIZE TABLES THE WINDOW IS (POLISH, Dec 18; the one rule, store/sizeAt.ts). One unitless number, 0 at 1366 wide or narrower to 1 at 2560 or wider,
// written on <html> by the window's WIDTH alone; styles/52-size-tokens.css turns it into every table number as calc(lo + (hi - lo) * var(--wz-t)). Written only on a change.
// Mounted once, in App.tsx. Nothing is stored.
const VAR = '--wz-t';

export function publishSizeT(): void {
  if (typeof document === 'undefined' || typeof window === 'undefined') return;
  const v = sizeT(window.innerWidth).toFixed(4);
  const r = document.documentElement;
  if (r.style.getPropertyValue(VAR) !== v) r.style.setProperty(VAR, v);
}

export function useSizeT(): void {
  useEffect(() => {
    publishSizeT();
    window.addEventListener('resize', publishSizeT);
    return () => {
      window.removeEventListener('resize', publishSizeT);
      document.documentElement.style.removeProperty(VAR);
    };
  }, []);
}

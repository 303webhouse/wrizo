import { useEffect, useState } from 'react';

// THE CALM BEHIND HER WORDS (sky spec §0b: "her words sit on the sky, over a soft calm in the ground's own colour that hides whatever is behind them"). A patch of the ground, feathered at its edges,
// behind HER WRITING COLUMN ONLY - not the whole page surface, which spans nearly the screen and would hide every star and mark (found by the first S3b frames, Dec 3). It stands whether or not the
// flourish is on, because her words' contrast rests on it: the horizon and the ember are behind it too. It takes its column from the editor's box and its height from the page's, read when either could
// have moved (resize, the page's own resize, a Page opened, and a slow look for a menu narrowing the page); never from a key.
interface Patch { left: number; width: number; top: number; height: number }
const SIDE = 56;   // clear ground beyond her words on each side, where the edge feathers

function measure(): Patch | null {
  const ed = document.querySelector('.forward-only-editor');
  const page = document.querySelector('.mode-page') ?? ed;
  if (!ed || !page) return null;
  const e = ed.getBoundingClientRect(), p = page.getBoundingClientRect();
  if (!(e.width > 0)) return null;
  const top = Math.max(0, p.top);
  return { left: Math.round(e.left - SIDE), width: Math.round(e.width + SIDE * 2), top: Math.round(top), height: Math.round(Math.max(0, Math.min(window.innerHeight, p.bottom) - top)) };
}
const same = (a: Patch | null, b: Patch | null): boolean => a === b || (!!a && !!b && a.left === b.left && a.width === b.width && a.top === b.top && a.height === b.height);

export function CalmPatch() {
  const [patch, setPatch] = useState<Patch | null>(null);
  useEffect(() => {
    let watched: Element | null = null;
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(() => take()) : null;
    function take(): void {
      const next = measure();
      setPatch((was) => (same(was, next) ? was : next));
      const now = document.querySelector('.mode-page');
      if (now !== watched) { if (watched) ro?.unobserve(watched); watched = now; if (watched) ro?.observe(watched); }
    }
    const later = () => { take(); window.setTimeout(take, 150); window.setTimeout(take, 700); };
    later();
    window.addEventListener('resize', take);
    window.addEventListener('hashchange', later);
    const poll = window.setInterval(take, 1000);
    return () => { window.removeEventListener('resize', take); window.removeEventListener('hashchange', later); window.clearInterval(poll); ro?.disconnect(); };
  }, []);
  if (!patch) return null;
  return <div className="nomad-calm" style={{ left: patch.left, width: patch.width, top: patch.top, height: patch.height }} />;
}

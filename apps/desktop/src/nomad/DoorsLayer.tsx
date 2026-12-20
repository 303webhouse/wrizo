import { useEffect, useState } from 'react';
import type { CSSProperties } from 'react';
import { useDistractionFree, useFlourishChosen } from '../store/flourish';
import { useWriteQuiet } from '../flux3/jackIn';
import { doorsFor, STILL_PER_SIDE, Y_MIN, Y_MAX } from './doors';
import { dimSpan, DIM_CAP } from './stars';
import { useProgress } from './progress';
import { openMenu } from './keys';
import { KeptStars } from './KeptStars';

// THE DOORS, drawn (Nomad sky spec §0e; Fable's build brief S2): the Page's own fixed field (nomad/doors.ts) in the two margins, a star by night and a small crystal by day, each a button with a 24 px
// press area. A door on the left opens the Front menu, on the right the Back menu (the app's own drawers, through nomad/keys.ts). They are chrome, not a flourish: Distraction Free and "flourish off"
// never hide them, they hold them still at six a side (STILL_PER_SIDE); a new Page shows two, one a side. Only the margins are used: x runs between the rail and the page's left edge, and between the
// page's right edge and the screen's edge, so no door is ever over her page, the rail or the modes (the kept stars she can point at, nomad/KeptStars.tsx, stand in the same margins, under the doors); a margin too narrow for a 24 px door (a phone, a wide open menu) has none, and the keys and the
// rail still reach both menus. This layer reads the page's box when it opens, on resize and when the page resizes; it listens to no key and runs no frame loop (nomad-s1.mjs P2).
interface Box { railRight: number; pageLeft: number; pageRight: number; panelLeft: number; panelRight: number; vw: number; vh: number }
const GAP = 28;      // clear air between a door's column and the page
const EDGE = 20;     // and between a door's column and the screen or the rail
const MIN_MARGIN = 44;

const pageIdOf = (hash: string): string | null => {
  const m = /^#\/page\/([^/?#]+)/.exec(hash);
  if (!m) return null;
  try { return decodeURIComponent(m[1]); } catch { return m[1]; }
};

// HER PAGE IS HER WORDS' COLUMN (the first frames, Dec 2: .mode-page spans 92 to 1264 px at 1366 wide while the words run 230 to 1107, so measuring the surface left no margin and every door crowded into one 44 px strip):
// the margins are read from the writing column itself, the editor, falling back to the surface where a page has no editor
function measure(): Box | null {
  const page = document.querySelector('.forward-only-editor') ?? document.querySelector('.mode-page');
  if (!page) return null;
  const r = page.getBoundingClientRect();
  if (!(r.width > 0)) return null;
  const rail = document.querySelector('.desk-frame-strip')?.getBoundingClientRect();
  // an OPEN Front or Back menu takes its side of the margin (the frames, Dec 2: the stars drew over the open Back menu): panelLeft is the Front menu's right edge, panelRight the Back menu's left edge
  const shown = (sel: string): DOMRect | null => {
    for (const el of document.querySelectorAll(sel)) {
      const b = el.getBoundingClientRect();
      if (b.width > 40 && b.right > 0 && b.left < window.innerWidth && getComputedStyle(el).visibility !== 'hidden') return b;
    }
    return null;
  };
  const front = shown('.wz-sliver-panel'), back = shown('.wz-tutor-panel');
  // S3c (its frames: doors lay on the open Themes panel's switches): the rail's own pop-out panels take their side too, whichever side the rail is on
  const pop = shown('.wz-cascade-panel');
  const popLeft = pop && pop.left + pop.width / 2 < r.left + r.width / 2 ? pop.right : 0;
  const popRight = pop && !popLeft ? pop.left : window.innerWidth;
  return { railRight: rail && rail.width > 0 && rail.right < r.left ? rail.right : 0, pageLeft: r.left, pageRight: r.right,
    // N2: a menu floating from its point (nomad/keys.ts) stands over the sky and takes no margin: the doors stay where they are
    panelLeft: Math.max(front && front.left < r.left && !document.documentElement.hasAttribute('data-nomad-front-at') ? front.right : 0, popLeft), panelRight: Math.min(back && back.right > r.right && !document.documentElement.hasAttribute('data-nomad-back-at') ? back.left : window.innerWidth, popRight), vw: window.innerWidth, vh: window.innerHeight };
}
const same = (a: Box | null, b: Box | null): boolean => a === b || (!!a && !!b && a.railRight === b.railRight && a.pageLeft === b.pageLeft && a.pageRight === b.pageRight && a.panelLeft === b.panelLeft && a.panelRight === b.panelRight && a.vw === b.vw && a.vh === b.vh);

export function DoorsLayer() {
  const [hash, setHash] = useState(() => location.hash);
  const [box, setBox] = useState<Box | null>(null);
  const df = useDistractionFree();
  const chosen = useFlourishChosen('nomad');
  const still = df || !chosen;
  // FREE WRITE AND SPRINT ARE HER PAGE AND NOTHING ELSE (Fable, Dec 2; #147, #149: the app closes its menus there): the app's own quiet mark, the same in every theme, and no door is drawn
  const quiet = useWriteQuiet();
  // MORE DOORS ARRIVE AS SHE WRITES (S3b; §0e: "With the flourish on, more arrive... they are doors too"): her words as read at her last pause
  const progress = useProgress();

  useEffect(() => {
    let page: Element | null = null;
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(() => take()) : null;
    function take(): void {
      const next = measure();
      setBox((was) => (same(was, next) ? was : next));
      const now = document.querySelector('.forward-only-editor') ?? document.querySelector('.mode-page');
      if (now !== page) { if (page) ro?.unobserve(page); page = now; if (page) ro?.observe(page); }
    }
    const onHash = () => { setHash(location.hash); window.setTimeout(take, 150); window.setTimeout(take, 700); };
    take();
    window.addEventListener('hashchange', onHash);
    window.addEventListener('resize', take);
    const poll = window.setInterval(take, 2000);   // a menu opening narrows the page from its side (AGENTS.md, Nov 26): read again, set state only when the box moved
    // the app says when a pop-out panel opens, changes or goes: look at once, and again when it has settled
    const onPop = () => { window.setTimeout(take, 30); window.setTimeout(take, 350); };
    document.addEventListener('wz-rail-popout', onPop);
    return () => { document.removeEventListener('wz-rail-popout', onPop); window.removeEventListener('hashchange', onHash); window.removeEventListener('resize', take); window.clearInterval(poll); ro?.disconnect(); };
  }, []);

  if (quiet) return null;
  const id = pageIdOf(hash);
  if (!id || !box) return null;
  const left = [Math.max(box.railRight, box.panelLeft) + EDGE, box.pageLeft - GAP];
  const right = [box.pageRight + GAP, Math.min(box.vw, box.panelRight) - EDGE];
  const lane = { left, right };
  // a side holds what its margin can (about one door to each 30 px square of the band), never more than DIM_CAP; past that the oldest fade first. Distraction Free and "flourish off" hold six, still.
  const words = progress && progress.pageId === id ? progress.words : 0;
  const holds = (side: 'left' | 'right') => Math.max(1, Math.min(DIM_CAP, Math.floor(Math.max(0, lane[side][1] - lane[side][0]) / 30) * Math.floor((box.vh * (Y_MAX - Y_MIN)) / 30)));
  const spans = { left: dimSpan(words, holds('left')), right: dimSpan(words, holds('right')) };
  const doors = still ? doorsFor(id, STILL_PER_SIDE) : doorsFor(id, spans.left.to).filter((d) => { const span = spans[d.side]; return d.index >= span.from && d.index < span.to; });
  const firstOf = { left: doors.find((d) => d.side === 'left')?.id, right: doors.find((d) => d.side === 'right')?.id };
  return (
    <div className="nomad-doors" data-still={still ? 'true' : 'false'}>
      {!still && <KeptStars snap={progress && progress.pageId === id ? progress : null} w={box.vw} h={box.vh}
        left={[Math.max(box.railRight, box.panelLeft) + 12, box.pageLeft - 12]} right={[box.pageRight + 12, Math.min(box.vw, box.panelRight) - 12]} />}
      {doors.map((d) => {
        const [lo, hi] = lane[d.side];
        if (hi - lo < MIN_MARGIN) return null;
        const px = lo + d.x * (hi - lo);
        const style = { left: `${Math.round(px)}px`, top: `${Math.round(d.y * box.vh)}px`, '--tone': d.tone } as CSSProperties;
        return (
          <button key={d.id} type="button" className="nomad-door" data-side={d.side} data-door={d.id} style={style} tabIndex={d.id === firstOf[d.side] ? 0 : -1}
            aria-label={d.side === 'left' ? 'Front menu' : 'Back menu'} aria-haspopup="menu" onClick={(e) => { const b = e.currentTarget.getBoundingClientRect(); openMenu(d.side, { x: b.left + b.width / 2, y: b.top + b.height / 2 }); }} />
        );
      })}
    </div>
  );
}

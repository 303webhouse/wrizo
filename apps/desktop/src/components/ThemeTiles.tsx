import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { ensureThemeFonts } from '../store/themeFonts';
import { useDeskLexicon } from '../store/deskLexicon';
import { getAmbianceDial, prefersReducedMotion } from '../store/ambianceDial';
import { ART, LOOP, REST, type Paint, type TileId } from './themeTiles/tileArt';

// THE FIVE THEME TILES (the Wrizors' final page, theme-thumbnails-concept.html; Nick's notes to 2:43 am, Dec 6; Fable, Dec 6, 2:52 am). One component: the heading, the five tiles, the line under them.
// Each tile is 206 x 150: the theme's name in the middle, in its own type, with its own progress instrument working on the name (components/themeTiles/tileArt.ts). No Wrizo mark.
//   AT REST every tile shows its finished moment, still. Arbor and Machina are open and in colour ("Start in Arbor >"; Machina wears "Just unlocked"). Flux, Nomad and Fugue are greyed and do nothing.
//   UNDER THE POINTER (or a keyboard focus) a tile plays. A greyed one plays in a lighter grey and its label grows its count ("Flux · At 1,500 words"); Fugue's label is blank at rest and shows its name only there.
//   ON TOUCH nothing plays and the counts are always shown (Fugue's without its name). REDUCED MOTION (or the ambiance dial at 0): nothing plays, the count still shows.
//   FLASH LAW: nothing here covers a large area more than three times a second (scripts/lib/flash-guard.mjs, checked in harness/theme-tiles.mjs).
// It sits on its own dark ground (Arbor's espresso, the front door's), so it reads the same by day and by night. It picks nothing by itself: onPick(theme) is told which open tile was pressed; the page that places it keeps the pick.

export type { TileId } from './themeTiles/tileArt';
export type OpenTileId = 'plateau' | 'machina';

interface TileSpec { id: TileId; name: string; open: boolean; secret?: boolean }
const SPECS: TileSpec[] = [
  { id: 'plateau', name: 'Arbor', open: true },
  { id: 'machina', name: 'Machina', open: true },
  { id: 'flux', name: 'Flux', open: false },
  { id: 'nomad', name: 'Nomad', open: false },
  { id: 'volant', name: 'Fugue', open: false, secret: true },   // the code keeps `volant`; Fugue is the shown name, and it stays secret until the pointer
];

function useMedia(query: string): boolean {
  const read = () => typeof window !== 'undefined' && typeof window.matchMedia === 'function' && window.matchMedia(query).matches;
  const [on, setOn] = useState(read);
  useEffect(() => {
    if (typeof window.matchMedia !== 'function') return undefined;
    const m = window.matchMedia(query);
    const f = () => setOn(m.matches);
    f();
    m.addEventListener('change', f);
    return () => m.removeEventListener('change', f);
  }, [query]);
  return on;
}

export function ThemeTiles({ onPick, justUnlocked = 'machina' }: { onPick: (theme: OpenTileId) => void; justUnlocked?: OpenTileId | null }) {
  const { t } = useDeskLexicon();
  const uid = useId().replace(/[^a-zA-Z0-9]/g, '');
  const touch = useMedia('(hover: none) and (pointer: coarse)');   // a finger and no pointer: the repo's own reading of a touch screen (a headless desktop with no mouse is not one)
  const reduced = useMedia('(prefers-reduced-motion: reduce)');
  const [hover, setHover] = useState<TileId | null>(null);
  const [focus, setFocus] = useState<TileId | null>(null);
  const [tick, setTick] = useState(0);
  const svgs = useRef<Partial<Record<TileId, SVGSVGElement | null>>>({});
  const paints = useRef<Partial<Record<TileId, Paint>>>({});

  const still = reduced || prefersReducedMotion() || getAmbianceDial() === 0 || touch;
  const shown: TileId | null = hover ?? focus;
  const playing: TileId | null = shown && !still ? shown : null;

  // the faces the art is written in: Arbor's serif and Machina's sans load with their themes; the tiles draw again when a face arrives (Machina's underline reads each letter's own width)
  useEffect(() => {
    ensureThemeFonts('plateau');
    ensureThemeFonts('machina');
    const again = () => setTick((n) => n + 1);
    const fonts = typeof document !== 'undefined' ? document.fonts : undefined;
    void fonts?.ready.then(again);
    fonts?.addEventListener('loadingdone', again);
    return () => fonts?.removeEventListener('loadingdone', again);
  }, []);

  // draw every tile once, at its rest: the finished moment, still
  useEffect(() => {
    for (const s of SPECS) {
      const svg = svgs.current[s.id];
      if (!svg) continue;
      while (svg.firstChild) svg.removeChild(svg.firstChild);
      const paint = ART[s.id](svg, uid);
      paints.current[s.id] = paint;
      paint(REST[s.id]);
    }
  }, [uid, tick]);

  // the one tile that plays: one frame loop, only while it plays; off, the tile goes back to its rest exactly
  useEffect(() => {
    if (!playing) return undefined;
    const paint = paints.current[playing];
    if (!paint) return undefined;
    const secret = playing === 'volant';
    const t0 = performance.now();
    let raf = 0;
    const frame = (now: number) => {
      const el = now - t0;
      paint(secret ? Math.min(el, LOOP - 1) : el % LOOP);   // Fugue plays once and holds
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => { cancelAnimationFrame(raf); paint(REST[playing]); };
  }, [playing, tick]);

  const names = useMemo(() => ({ plateau: 'Arbor', machina: 'Machina', flux: 'Flux', nomad: 'Nomad', volant: 'Fugue' }), []);
  const counts: Record<'flux' | 'nomad' | 'volant', string> = { flux: t('chooserFluxAt'), nomad: t('tileNomadAt'), volant: t('tileFugueAt') };

  return (
    <section className="wz-tiles" data-theme-tiles data-touch={touch ? 'true' : 'false'} data-still={still ? 'true' : 'false'} aria-labelledby={`${uid}head`}>
      <h1 className="wz-tiles-head" id={`${uid}head`}>{t('chooserHead')}</h1>
      <div className="wz-tiles-row">
        {SPECS.map((s) => {
          const hov = shown === s.id;
          const count = s.open ? '' : counts[s.id as 'flux' | 'nomad' | 'volant'];
          const label = s.open ? t('chooserStart').replace('{name}', names[s.id]) : s.secret ? count : `${names[s.id]}, ${count}`;
          return (
            <button
              key={s.id}
              type="button"
              className="wz-tile"
              data-tile={s.id}
              data-open={s.open ? 'true' : 'false'}
              data-hover={hov ? 'true' : 'false'}
              data-playing={playing === s.id ? 'true' : 'false'}
              aria-label={label}
              aria-disabled={s.open ? undefined : 'true'}
              onClick={() => { if (s.open) onPick(s.id as OpenTileId); }}
              onMouseEnter={() => setHover(s.id)}
              onMouseLeave={() => setHover((h) => (h === s.id ? null : h))}
              onFocus={(e) => { if (e.currentTarget.matches(':focus-visible')) setFocus(s.id); }}
              onBlur={() => setFocus((f) => (f === s.id ? null : f))}
            >
              <span className="wz-tile-pic">
                <svg ref={(n) => { svgs.current[s.id] = n; }} viewBox="0 0 206 150" aria-hidden="true" focusable="false" />
                {justUnlocked === s.id && <span className="wz-tile-tag">{t('tileUnlocked')}</span>}
              </span>
              <span className="wz-tile-label" aria-hidden="true">
                {s.open && <span className="wz-tile-name">{label} ›</span>}
                {!s.open && !s.secret && (<><span className="wz-tile-name">{names[s.id]}</span><span className="wz-tile-count"> · {count}</span></>)}
                {s.secret && (<><span className="wz-tile-sec-h">{names[s.id]} · {count}</span><span className="wz-tile-sec-t">{count}</span>&nbsp;</>)}
              </span>
            </button>
          );
        })}
      </div>
      <p className="wz-tiles-foot">{t('chooserReward')} {t('chooserMore')}</p>
    </section>
  );
}

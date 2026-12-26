import { useEffect, useState } from 'react';
import type { CSSProperties } from 'react';
import { useDeskLexicon } from '../store/deskLexicon';
import { askLookUp, setShownKept } from './lookUp';
import { figureOf, keptDone, place, useRoom } from './SkyLayer';
import { seedParts } from './progressMath';
import { keptName, nameSpot, starTargets, type Lanes, type Target } from './keptTargets';
import { useProgress, type Snapshot } from './progress';
import { figureAt, strips } from './constellation';
import { NEW_LAND } from './newLand';
import { useDistractionFree, useFlourishChosen } from '../store/flourish';
import { useWriteQuiet } from '../flux3/jackIn';
import { useTheme } from '../store/theme';

// HER KEPT STARS, POINTED AT (S4d; sky spec §0b: "hovering any star of a finished figure faintly redraws its lines while she hovers, with the Part's name"). The stars themselves are the sky's, behind her
// words; these are 24 px targets over the ones standing in a margin, drawn with the doors and under them (a door keeps its own press). While she is on one (pointer or keyboard), the sky redraws that
// figure's lines and the name stands in the same margin; a press plays its reveal again. Night only: by day the sky has no stars. Nothing here runs while she types, listens to a key or saves anything.
const MOST = 24;   // the newest figures: an old sky stays drawn however full, but is not a field of buttons

export function KeptStars({ snap, w, h, left, right }: { snap: Snapshot | null; w: number; h: number; left: [number, number]; right: [number, number] }) {
  const room = useRoom();
  const { t } = useDeskLexicon();
  const [on, setOn] = useState<{ seed: string; side: Target['side'] } | null>(null);
  const kept = snap && room === 'dark' ? snap.kept : [];
  const lanes: Lanes = { left, right, top: 72, bottom: h - 72 };
  const targets = starTargets(kept.map((g) => { const done = keptDone(g); return { seed: done.seed, pts: NEW_LAND ? figureAt(figureOf(done), done.seed, w, h) ?? [] : place(figureOf(done), done.seed, { w, h }) }; }), lanes, MOST);
  const here = on ? targets.filter((x) => x.seed === on.seed && x.side === on.side) : [];

  // the sky is told which figure she is on, and told when she is on none (also when these go: another theme, a quiet mode)
  const shown = here.length ? here[0].seed : '';
  useEffect(() => { setShownKept(shown); }, [shown]);
  useEffect(() => () => setShownKept(''), []);

  if (!snap || room !== 'dark') return null;
  const nameOf = (seed: string): string => {
    const g = kept.find((k) => k.seed === seed);
    return keptName(snap.partIds, snap.partNames, seedParts(seed).pageId, g?.section ?? '');
  };
  const spot = here.length ? nameSpot(here, lanes) : null;
  const label = spot ? nameOf(here[0].seed) : '';
  return (
    <>
      {targets.map((x) => {
        const name = nameOf(x.seed);
        const at = { left: `${Math.round(x.x)}px`, top: `${Math.round(x.y)}px` } as CSSProperties;
        const point = () => setOn({ seed: x.seed, side: x.side });
        const leave = () => setOn((was) => (was?.seed === x.seed ? null : was));
        return (
          <button key={`${x.seed}:${x.i}`} type="button" className="nomad-kept-star" data-kept-star={x.seed} data-side={x.side} style={at} tabIndex={x.tab ? 0 : -1}
            aria-label={name ? `${t('themesLookUp')}: ${name}` : t('themesLookUp')}
            onPointerEnter={point} onPointerLeave={leave} onFocus={point} onBlur={leave} onClick={() => { point(); askLookUp(x.seed); }} />
        );
      })}
      {spot && label && (
        <span className="nomad-kept-name" aria-hidden="true" style={{ left: `${Math.round(spot.x)}px`, top: `${Math.round(spot.y)}px`, width: `${Math.round(spot.width)}px` }}>{label}</span>
      )}
    </>
  );
}

/** On the new land (nomad/newLand.ts) no star is a door, but the stars of what she has finished can still be pointed at. They stand where the sky was last painted (nomad/duneRoom.ts says when), under every menu. */
export function KeptOnLand() {
  const snap = useProgress(), df = useDistractionFree(), chosen = useFlourishChosen('nomad'), quiet = useWriteQuiet(), [, again] = useState(0), here = useTheme() === 'nomad';
  useEffect(() => { const on = () => again((n) => n + 1); document.addEventListener('wz-nomad-laid', on); return () => document.removeEventListener('wz-nomad-laid', on); }, []);
  const w = window.innerWidth, h = window.innerHeight, two = here && !df && !quiet && chosen && snap?.kept.length ? strips(w) : null;   // in another look there is no sky to point at, and unstyled targets made the window taller
  if (!two) return null;
  return <div className="nomad-doors" data-kept-only="true"><KeptStars snap={snap} w={w} h={h} left={[two[0].from, two[0].to]} right={[two[1].from, two[1].to]} /></div>;
}

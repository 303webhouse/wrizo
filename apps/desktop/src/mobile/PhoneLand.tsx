// A MAP BOARD'S LAND ON THE PHONE (MOBILE-B; Fable, Dec 24, 11:59 am: "small, flat, in the look it has; a press opens it to the width of the phone, and two fingers go closer"). Her places stand on it by name. Read only.
// Until it is drawn, and where it can't be (its drawing's code did not come), the line that it is drawn on the computer stands: never a hole. The drawing's code is fetched only here (./landPicture.ts).
import { useEffect, useState, type ReactNode } from 'react';
import { useBackCloses } from './backCloses';
import { anewOn } from './anew';
import type { Box, Stroke } from '../types';
import { landRecord } from '../store/boardLand';
import { placeSign } from '../store/placeSigns';
import { useTheme } from '../store/theme';
import { lookInForce, trueLook } from '../studio/map/looks/names';
import type { DeskTermId } from '../store/deskLexicon';

/** A land's sheet is 1600 by 1000, and a Card stands in the Board's own units (its width): 0 to 0.625 down. */
const FOOT = 0.625;

export function PhoneLand({ t, boxes, strokes, only }: { t: (term: DeskTermId) => string; boxes: Box[]; /** her pen's lines on that Board: her rivers and roads, her names along a line */ strokes?: Stroke[]; /** mark this Place alone (a Place's own page) */ only?: string }): ReactNode {
  const land = landRecord(boxes.find((b) => b.kind === 'board-meta' && !!b.land?.held)?.land);
  const theme = useTheme();
  const [src, setSrc] = useState<string | null>(null), [named, setNamed] = useState(false);   // `named`: her places' names are in the picture already
  const [full, setFull] = useState(false);
  const shutMap = useBackCloses(anewOn() && full, () => setFull(false));   // the phone's own Back closes it and the Board stays
  const look = lookInForce(land?.look, theme), held = land?.held ?? '', cover = land?.cover;
  useEffect(() => {
    if (!held) return undefined;
    let live = true, url: string | null = null;
    // night where the phone's page is dark: Flux, when the phone isn't set to light (mobile.css)
    const night = document.documentElement.getAttribute('data-dress') === 'flux' && !window.matchMedia('(prefers-color-scheme: light)').matches;
    void import('./landPicture').then(async (m) => {
      const whole = land?.fine ? await m.wholeLand(boxes, strokes ?? [], trueLook(land.look, theme), night, only).catch(() => null) : null;
      return { got: whole ?? (await m.landPicture(held, cover, look, night)), whole: !!whole };
    }).then(({ got, whole }) => { url = got; if (live) { setSrc(got); setNamed(whole); } else if (got) URL.revokeObjectURL(got); }).catch(() => {});
    return () => { live = false; if (url) URL.revokeObjectURL(url); };
  }, [held, cover, look, land?.at]);   // eslint-disable-line react-hooks/exhaustive-deps
  if (!held) return null;
  if (!src) return <p className="mc-oncomputer" data-mc-oncomputer="">{t('mobileLandThere')}</p>;
  const places = named ? [] : boxes.flatMap((b) => { const sign = placeSign(boxes, b); return sign && sign.kind !== 'words' && sign.name && (!only || b.id === only) ? [{ id: b.id, x: b.x, y: b.y, name: sign.name }] : []; });
  const sheet = (
    <span className="mc-land">
      <img src={src} alt={t('mobileMapAlt')} data-mc-land="" />
      {places.map((p) => <span key={p.id} className="mc-land-place" data-mc-place="" style={{ left: `${p.x * 100}%`, top: `${(p.y / FOOT) * 100}%` }}>{p.name}</span>)}
    </span>
  );
  return (<>
    <button type="button" className="mc-landbtn" data-mc-landopen="" aria-label={t('mobileMapOpen')} onClick={() => setFull(true)}>{sheet}</button>
    {full && (
      <div className="mc-landfull" data-mc-landfull="" role="dialog" aria-label={t('mobileMapOpen')}>
        <button type="button" className="mc-btn" data-mc-landshut="" onClick={() => shutMap()}>{t('mobileClose')}</button>
        {sheet}
      </div>
    )}
  </>);
}

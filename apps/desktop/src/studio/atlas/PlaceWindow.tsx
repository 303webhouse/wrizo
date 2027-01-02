// WHERE A PLACE LIES, ON THE MAP SHE MADE (Fable, Jan 1, 2027): the foot of a Place's own page. Until now the map before this one drew it, and a place on land she had added had no foot at all. This is a window onto the new map itself,
// near this place, in the look her map has. Her hand moves it and her wheel brings it nearer; a press on another place turns the page to that one, and the map goes there. Nothing of hers is changed here.
import { useEffect, useMemo, useRef } from 'react';
import { landRecord } from '../../store/boardLand';
import { liveBoxes } from '../../store/boxTombstones';
import type { Box, Stroke } from '../../types';
import { readAtlas } from './board';
import { DEFS } from './defs';
import { onPaper, type AtlasLook } from './gate';
import { AtlasStage } from './stage';
import './atlas.css';

const NONE = { l: 0, r: 0, t: 0, b: 0 }, nothing = () => {};
/** how much of the map lies across the window: about a plot's width on a wide screen, less in a narrow one, so that names stay apart */
const across = (wide: number): number => Math.min(1.6, Math.max(0.62, wide / 900));

export default function PlaceWindow(p: { boxes: Box[]; strokes: Stroke[]; look: AtlasLook; night: boolean; card: string; name: string; onTurn: (card: string) => void }) {
  const host = useRef<HTMLDivElement>(null), canvas = useRef<HTMLCanvasElement>(null), over = useRef<SVGSVGElement>(null), line = useRef<HTMLElement>(null), stage = useRef<AtlasStage | null>(null);
  const now = useRef(p); now.current = p;
  const map = useMemo(() => readAtlas({ boxes: p.boxes, strokes: p.strokes }), [p.boxes, p.strokes]);
  // what she types on this page is read anew with every letter: the land is worked out again only when it is another land
  const record = landRecord(liveBoxes(p.boxes).find((b) => b.kind === 'board-meta')?.land);
  const landKey = `${record?.held ?? ''}|${record?.fine?.d ?? ''}|${record?.cover ?? ''}|${(record?.more ?? []).map((m) => `${m.at.join(',')}:${m.d}`).join('|')}|${JSON.stringify(map?.lines ?? [])}`;
  const things = useMemo(() => (map?.things ?? []).filter((t) => t.is !== 'card'), [map]), thingsKey = JSON.stringify(things), given = useRef({ land: '', things: '' });
  const night = p.night && !onPaper(p.look);

  useEffect(() => {
    const h = host.current, c = canvas.current, o = over.current; if (!h || !c || !o || !map?.land) return undefined;
    const near = (ms: number) => s.above(now.current.card, across(c.clientWidth), ms);
    const s: AtlasStage = new AtlasStage(h, c, o, {
      act: nothing, word: nothing, open: nothing,
      choose: (id, at) => {
        if (!id) { s.pick(now.current.card); return; }   // a press beside every place: this one stays marked
        if (id !== now.current.card) { if (now.current.boxes.some((b) => b.id === id && b.cardKind)) now.current.onTurn(id); else s.pick(now.current.card); return; }
        const l = line.current; if (!l || !at) return; const r = h.getBoundingClientRect(), wide = Math.min(at.width, 150);
        l.style.transform = `translate(${((at.left + at.right) / 2 - r.left - wide / 2).toFixed(1)}px, ${(at.bottom - r.top + 1).toFixed(1)}px)`; l.style.width = `${wide.toFixed(1)}px`;
      },
    }, { look: p.look, night, view: '2d', land: { d: map.land, lines: map.lines, sheet: map.sheet }, things, seed: 21, pad: NONE, may: false, hand: { tool: 'hand', size: 0.1, around: false, take: 'woods', sign: 'village' } }, (window as unknown as { wrizoAtlasSize?: { tw?: number; jw?: number; ratio?: number } }).wrizoAtlasSize);
    stage.current = s; s.side = 0; s.view.frame = 0;   // (land from edge to edge: the page's own frame is round it)
    given.current = { land: landKey, things: thingsKey }; s.pick(p.card); near(0);
    void document.fonts?.ready.then(() => { if (stage.current === s) s.set({ things: s.shown.things }); });
    const watch = new ResizeObserver(() => near(0)); watch.observe(h);
    return () => { watch.disconnect(); stage.current = null; s.end(); };
  }, []);   // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    const s = stage.current; if (!s || !map?.land) return; const land = given.current.land !== landKey; if (!land && given.current.things === thingsKey) return;
    given.current = { land: landKey, things: thingsKey }; s.set(land ? { land: { d: map.land, lines: map.lines, sheet: map.sheet }, things } : { things });
  }, [landKey, thingsKey]);   // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { stage.current?.set({ look: p.look, night }); }, [p.look, night]);
  const stood = useRef(p.card);
  useEffect(() => { if (stood.current === p.card) return; stood.current = p.card; const s = stage.current; if (!s) return; s.pick(p.card); s.above(p.card, across(canvas.current!.clientWidth), 700); }, [p.card]);

  return (
    <div ref={host} className="wz-atlas" data-own="" role="img" aria-label={p.name}>
      <svg className="wz-atlas-defs" width="0" height="0" aria-hidden="true" dangerouslySetInnerHTML={{ __html: `<defs>${DEFS}</defs>` }} />
      <canvas ref={canvas} aria-hidden="true" /><svg ref={over} className="wz-atlas-over" aria-hidden="true" /><i ref={line} className="wz-who-lies" aria-hidden="true" />
    </div>
  );
}

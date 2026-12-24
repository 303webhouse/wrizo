// RANDOMIZE TERRAIN ON HER MAP BOARD (TUTOR-B; terrain-build-brief-dec23.md, part A). An empty map has a door; pressed, five lands stand in a row under the sheet, one of each shape, and the first is on the map.
// Pointing at one tries it on; pressing makes it the one. Randomize brings five more, and the arrow the five before, for this visit only. Keep makes it hers, one Undo. Until then nothing is saved: the land on the
// sheet is only shown. The Board loads this only for a Map.
import { useEffect, useRef, useState } from 'react';
import { hold, type Land } from '../land/land';
import { five } from './randomize';
import { pictureOf } from './paint';

export interface TerrainWords { door: string; more: string; keep: string; back: string; tag: string; close: string; shapes: Record<Land['shape'], string> }

/** a small picture of a land, painted once */
function Small({ land, wide }: { land: Land; wide: number }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const tall = Math.round(wide / 1.6);
  useEffect(() => {
    const c = canvas.current;
    if (!c) return;
    // drawn three times larger and brought down, so its lines stay fine
    const picture = pictureOf(land, wide * 3, tall * 3, {}, 1);
    c.width = wide * 2; c.height = tall * 2;
    c.getContext('2d')!.drawImage(picture, 0, 0, c.width, c.height);
  }, [land, wide, tall]);
  return <canvas ref={canvas} aria-hidden="true" style={{ display: 'block', width: wide, height: tall }} />;
}

export default function TerrainTray({ empty, zTop, words, onTry, onKeep }: {
  /** the Map has no land of its own yet */
  empty: boolean;
  zTop: number; words: TerrainWords;
  /** the land to show on the sheet in place of hers, or null for hers */
  onTry: (held: string | null) => void;
  onKeep: (held: string) => void;
}) {
  const [lands, setLands] = useState<Land[] | null>(null);
  const [pick, setPick] = useState(0);
  const [over, setOver] = useState<number | null>(null);
  const before = useRef<{ lands: Land[]; pick: number }[]>([]);
  // an open side menu lies over the Board's left: the tray begins where it ends
  const tray = useRef<HTMLDivElement>(null);
  const [left, setLeft] = useState(10);
  useEffect(() => {
    const within = tray.current?.offsetParent, menu = document.querySelector('.wz-drawer-slide--left');
    if (!within) return;
    const m = menu?.getBoundingClientRect(), from = within.getBoundingClientRect().left;
    const next = m && m.width > 0 && m.right > from ? Math.round(m.right - from) + 8 : 10;
    if (next !== left) setLeft(next);
  });
  const seed = useRef(0);
  const shown = lands ? lands[over ?? pick] : null;
  useEffect(() => { onTry(shown ? hold(shown) : null); }, [shown]);
  useEffect(() => () => onTry(null), []);
  const shut = () => { setLands(null); setOver(null); before.current = []; };
  const fresh = () => { if (!seed.current) seed.current = (Date.now() % 2147480000) | 1; seed.current += 1; return five(seed.current); };
  const open = () => { setLands(fresh()); setPick(0); };
  const more = () => { if (lands) before.current.push({ lands, pick }); setLands(fresh()); setPick(0); setOver(null); };
  const back = () => { const last = before.current.pop(); if (last) { setLands(last.lands); setPick(last.pick); setOver(null); } };
  const wide = window.innerWidth >= 1900 ? 183 : 135, size = window.innerWidth >= 1900 ? 15 : 13;
  const button = { border: '1px solid var(--ink-border-strong)', background: 'transparent', color: 'var(--text-hi)', padding: '5px 12px', margin: 0, font: 'inherit', cursor: 'pointer' } as const;
  if (!lands) return empty ? (
    <div data-terrain-door="" style={{ position: 'absolute', left: 0, right: 0, bottom: 90, display: 'flex', justifyContent: 'center', zIndex: zTop, pointerEvents: 'none' }}>
      <button type="button" style={{ ...button, background: 'var(--chrome-surface)', pointerEvents: 'auto', fontFamily: 'var(--font-chromeLabel, var(--font-ui))', fontSize: size, padding: '10px 18px' }} onPointerDown={(e) => e.stopPropagation()} onClick={open}>{words.door}</button>
    </div>
  ) : null;
  return (
    <div ref={tray} data-terrain-tray="" role="group" aria-label={words.door} onPointerDown={(e) => e.stopPropagation()} onDoubleClick={(e) => e.stopPropagation()}
      style={{ position: 'absolute', left, right: 10, bottom: 56, zIndex: zTop, background: 'var(--chrome-surface)', border: '1px solid var(--ink-border-strong)', color: 'var(--text-mid)', fontFamily: 'var(--font-chromeLabel, var(--font-ui))', fontSize: size, userSelect: 'none', boxShadow: '0 8px 24px rgba(0,0,0,.35)' }}>
      <div style={{ display: 'flex', gap: 10, padding: 10, overflowX: 'auto' }} onPointerLeave={() => setOver(null)}>
        {lands.map((land, i) => (
          <button key={i} type="button" data-terrain-land={land.shape} aria-pressed={pick === i} title={words.shapes[land.shape]} aria-label={words.shapes[land.shape]}
            style={{ flex: 'none', padding: 0, margin: 0, border: 0, background: 'transparent', cursor: 'pointer', outline: pick === i ? '2px solid var(--brass)' : '1px solid var(--ink-border-strong)', outlineOffset: 0 }}
            onPointerEnter={() => setOver(i)} onFocus={() => setOver(i)} onBlur={() => setOver(null)} onClick={() => setPick(i)}>
            <Small land={land} wide={wide} />
          </button>
        ))}
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '6px 10px', borderTop: '1px solid var(--ink-border-strong)' }}>
        <span data-terrain-tag="" style={{ border: '1px solid var(--accent-green)', color: 'var(--accent-green)', padding: '1px 8px', letterSpacing: '.08em', textTransform: 'uppercase' }}>{words.tag}</span>
        <span style={{ flex: 1 }} />
        <button type="button" data-terrain-back="" title={words.back} aria-label={words.back} disabled={!before.current.length} style={{ ...button, opacity: before.current.length ? 1 : 0.4 }} onClick={back}>↺</button>
        <button type="button" data-terrain-more="" style={button} onClick={more}>{words.more}</button>
        <button type="button" data-terrain-keep="" style={{ ...button, borderColor: 'var(--brass)', color: 'var(--brass)' }} onClick={() => { onKeep(hold(lands[pick])); shut(); }}>{words.keep}</button>
        <button type="button" data-terrain-close="" title={words.close} aria-label={words.close} style={{ ...button, border: 0 }} onClick={shut}>×</button>
      </div>
    </div>
  );
}

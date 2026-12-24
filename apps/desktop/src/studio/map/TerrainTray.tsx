// RANDOMIZE TERRAIN ON HER MAP BOARD (TUTOR-B; terrain-build-brief-dec23.md, part A). Opened from the empty Map's offers, or from the dice tray's Terrain tab once a land is kept: five lands stand in a row under
// the sheet, one of each shape, and the first is on the map. Pointing at one tries it on; pressing makes it the one. Randomize brings five more, and the arrow the five before, for this visit only. Keep makes it hers,
// one Undo. Until then nothing is saved: the land on the sheet is only shown. The Board loads this only for a Map.
import { useEffect, useRef, useState } from 'react';
import { hold, type Land } from '../land/land';
import { five } from './randomize';
import { pictureOf } from './paint';

export interface TerrainWords { door: string; more: string; keep: string; back: string; tag: string; close: string; shapes: Record<Land['shape'], string> }

/** a small picture of a land, painted once, in the sheet's tone */
function Small({ land, wide, night }: { land: Land; wide: number; night: boolean }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const tall = Math.round(wide / 1.6);
  useEffect(() => {
    const c = canvas.current;
    if (!c) return;
    // drawn three times larger and brought down, so its lines stay fine
    const picture = pictureOf(land, wide * 3, tall * 3, { night }, 1);
    c.width = wide * 2; c.height = tall * 2;
    c.getContext('2d')!.drawImage(picture, 0, 0, c.width, c.height);
  }, [land, wide, tall, night]);
  return <canvas ref={canvas} aria-hidden="true" style={{ display: 'block', width: wide, height: tall }} />;
}

export default function TerrainTray({ open, night, zTop, words, onShut, onTry, onKeep }: {
  open: boolean;
  /** the sheet is a dark one: the small lands take its tone */
  night: boolean;
  zTop: number; words: TerrainWords;
  onShut: () => void;
  /** the land to show on the sheet in place of hers, or null for hers */
  onTry: (held: string | null) => void;
  onKeep: (held: string) => void;
}) {
  const [lands, setLands] = useState<Land[] | null>(null);
  const [pick, setPick] = useState(0);
  const [over, setOver] = useState<number | null>(null);
  const before = useRef<{ lands: Land[]; pick: number }[]>([]);
  const seed = useRef(0);
  // the room the tray has: the Board's width less whatever side menu lies open over it
  const tray = useRef<HTMLDivElement>(null);
  const [room, setRoom] = useState({ left: 0, right: 0 });
  useEffect(() => {
    const within = tray.current?.offsetParent;
    if (!within) return;
    const box = within.getBoundingClientRect();
    // a shut menu keeps its width and is only slid away, so what counts is whether it says it is open
    const covered = (side: 'left' | 'right') => {
      const menu = document.querySelector(`.wz-drawer-slide--${side}`);
      if (!menu || menu.parentElement?.getAttribute('data-open') !== 'true') return 0;
      const m = menu.getBoundingClientRect();
      return Math.max(0, Math.round(side === 'left' ? m.right - box.left : box.right - m.left));
    };
    const next = { left: covered('left'), right: covered('right') };
    if (next.left !== room.left || next.right !== room.right) setRoom(next);
  });
  const shown = open && lands ? lands[over ?? pick] : null;
  useEffect(() => { onTry(shown ? hold(shown) : null); }, [shown]);
  useEffect(() => () => onTry(null), []);
  const fresh = () => { if (!seed.current) seed.current = (Date.now() % 2147480000) | 1; seed.current += 1; return five(seed.current); };
  useEffect(() => { if (open && !lands) { setLands(fresh()); setPick(0); } }, [open]);
  const shut = () => { setLands(null); setOver(null); onShut(); };
  const more = () => { if (lands) before.current.push({ lands, pick }); setLands(fresh()); setPick(0); setOver(null); };
  const back = () => { const last = before.current.pop(); if (last) { setLands(last.lands); setPick(last.pick); setOver(null); } };
  const wide = window.innerWidth >= 1900 ? 183 : 135, size = window.innerWidth >= 1900 ? 15 : 13;
  const button = { border: '1px solid var(--ink-border-strong)', background: 'transparent', color: 'var(--text-hi)', padding: '5px 12px', margin: 0, font: 'inherit', cursor: 'pointer' } as const;
  if (!open || !lands) return null;
  return (
    <div ref={tray} data-terrain-tray="" role="group" aria-label={words.door} onPointerDown={(e) => e.stopPropagation()} onDoubleClick={(e) => e.stopPropagation()}
      style={{ position: 'absolute', left: `calc(50% + ${(room.left - room.right) / 2}px)`, transform: 'translateX(-50%)', width: 'max-content', maxWidth: `calc(100% - ${room.left + room.right + 20}px)`, bottom: 56, zIndex: zTop,
        background: 'var(--chrome-surface)', border: '1px solid var(--ink-border-strong)', color: 'var(--text-mid)', fontFamily: 'var(--font-chromeLabel, var(--font-ui))', fontSize: size, userSelect: 'none', boxShadow: '0 8px 24px rgba(0,0,0,.35)' }}>
      <div style={{ display: 'flex', gap: 10, padding: 10, overflowX: 'auto' }} onPointerLeave={() => setOver(null)}>
        {lands.map((land, i) => (
          <button key={i} type="button" data-terrain-land={land.shape} aria-pressed={pick === i} title={words.shapes[land.shape]} aria-label={words.shapes[land.shape]}
            style={{ flex: 'none', padding: 0, margin: 0, border: 0, background: 'transparent', cursor: 'pointer', outline: pick === i ? '2px solid var(--brass)' : '1px solid var(--ink-border-strong)', outlineOffset: 0 }}
            onPointerEnter={() => setOver(i)} onFocus={() => setOver(i)} onBlur={() => setOver(null)} onClick={() => setPick(i)}>
            <Small land={land} wide={wide} night={night} />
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

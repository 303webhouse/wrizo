// RANDOMIZE TERRAIN ON HER MAP BOARD (TUTOR-B; terrain-build-brief-dec23.md, part A). Opened from the empty Map's offers, or from the dice tray's Terrain tab once a land is kept: five lands stand in a row under
// the sheet, one of each shape, and the first is on the map. Pointing at one tries it on; pressing makes it the one. Randomize brings five more, and the arrow the five before, for this visit only. Keep makes it hers,
// one Undo. Until then nothing is saved: the land on the sheet is only shown. The Board loads this only for a Map.
import { useEffect, useRef, useState } from 'react';
import { hold, type Land, type Shape } from '../land/land';
import { five } from './randomize';
import { sceneOf, type SceneShape } from './worlds/scene';
import type { SceneKind } from '../../store/sceneKind';
import { InkTip } from '../../components/ink/InkTip';
import { pictureOf } from './paint';
import { painter, type Painter, type Picture } from './looks/door';
import { lookInForce, type LookName } from './looks/names';
import { coloursFor } from './looks/MapPicture';
import { plainLand } from './looks/plain';
import { useTheme } from '../../store/theme';
import { useClearOfMenus } from '../useClearOfMenus';

export interface TerrainWords { door: string; more: string; keep: string; back: string; tag: string; close: string; shapes: Record<Shape, string>;
  kinds: Record<TrayKind, string>; scenes: Record<SceneShape, string> }

// beside the lands, star charts and towns (MAPS; Fable, Dec 24, 1:59 pm): their marks, filled, before any word; their roller comes when one is first asked for
export type TrayKind = 'land' | SceneKind;
const KINDS: readonly (readonly [TrayKind, string])[] = [
  ['land', 'M2 18 8 8l3.5 5.2L14 10l8 8zM3 20h18v1.6H3z'],
  ['stars', 'M11 3l1.9 6.1L19 11l-6.1 1.9L11 19l-1.9-6.1L3 11l6.1-1.9zM19 3a2 2 0 1 0 .01 0zM18 16.5a1.5 1.5 0 1 0 .01 0z'],
  ['town', 'M3 21V8h2v2h1.5V8h2v3L12 7l3.5 4V8h2v2H19V8h2v13h-7v-4a2 2 0 0 0-4 0v4z'],
];

// the small pictures made in the theme's own looks, kept while this window lives: the arrow back shows a five again at once
const shelf = new Map<string, Picture>();

/** a small picture of a land in the look in force on this map: Machina's lines are drawn here; another look's picture comes from the worker, its plain land standing until it does */
function Small({ land, wide, night, look, drawn }: { land: Land; wide: number; night: boolean; look: LookName; drawn: ImageData | null }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const tall = Math.round(wide / 1.6);
  useEffect(() => {
    const c = canvas.current;
    if (!c) return;
    let picture: HTMLCanvasElement | null = null;
    if (drawn) {
      picture = document.createElement('canvas'); picture.width = drawn.width; picture.height = drawn.height;
      picture.getContext('2d')!.putImageData(drawn, 0, 0);
    } else if (look !== 'machina') picture = plainLand(hold(land), wide * 3, tall * 3, look, night);
    // drawn three times larger and brought down, so its lines stay fine
    picture ??= pictureOf(land, wide * 3, tall * 3, { night }, 1);
    c.width = wide * 2; c.height = tall * 2;
    c.getContext('2d')!.drawImage(picture, 0, 0, c.width, c.height);
    c.dataset.of = drawn ? look : look === 'machina' ? 'machina' : 'plain';
  }, [land, wide, tall, night, look, drawn]);
  return <canvas ref={canvas} data-terrain-small="" aria-hidden="true" style={{ display: 'block', width: wide, height: tall }} />;
}

export default function TerrainTray({ open, start, night, look, view, zTop, words, onShut, onTry, onKeep }: {
  open: boolean;
  /** the kind kept on this map: the five it opens with */
  start: TrayKind;
  /** the look picked for this map, if one is */
  look?: string;
  /** and whether its land stands up: the five are small pictures of what she would get */
  view?: '3d';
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
  const [kind, setKind] = useState<TrayKind>('land');
  const asked = useRef(0);
  const kinds = useRef<HTMLSpanElement>(null);
  const before = useRef<{ lands: Land[]; pick: number; kind: TrayKind }[]>([]);
  const seed = useRef(0);
  // the room the tray has: the Board's width less whatever side menu lies open over it
  const tray = useRef<HTMLDivElement>(null);
  const room = useClearOfMenus(tray);
  const shown = open && lands ? lands[over ?? pick] : null;
  useEffect(() => { onTry(shown ? hold(shown) : null); }, [shown]);
  useEffect(() => () => onTry(null), []);
  const show = (k: TrayKind, made: Land[]) => { setKind(k); setLands(made); setPick(0); setOver(null); };
  /** five new ones of a kind; a later ask wins over one still on its way */
  const deal = (k: TrayKind) => {
    if (!seed.current) seed.current = (Date.now() % 2147480000) | 1;
    seed.current += 1;
    const n = seed.current, mine = (asked.current += 1);
    if (k === 'land') show(k, five(n));
    else void import('./worlds/five').then((m) => { if (mine === asked.current) show(k, m.fiveScenes(k, n)); });
  };
  useEffect(() => { if (open && !lands) deal(start); }, [open]);
  const shut = () => { asked.current += 1; setLands(null); setOver(null); onShut(); };
  const more = () => { if (lands) before.current.push({ lands, pick, kind }); deal(kind); };
  const turn = (k: TrayKind) => { if (k !== kind) { if (lands) before.current.push({ lands, pick, kind }); deal(k); } };
  const back = () => { const last = before.current.pop(); if (last) { asked.current += 1; setKind(last.kind); setLands(last.lands); setPick(last.pick); setOver(null); } };
  const wide = window.innerWidth >= 1900 ? 183 : 135, size = window.innerWidth >= 1900 ? 15 : 13;
  // the five in the look in force (Fable, Dec 24, 12:40 am): one painter, one land at a time
  const name = lookInForce(look, useTheme());
  const colours = coloursFor(name), colourKey = colours ? JSON.stringify(colours) : '';
  const [drawn, setDrawn] = useState<{ of: string; images: (ImageData | null)[] }>({ of: '', images: [] });
  const of = lands ? `${name} ${view ?? ''} ${night} ${wide} ${colourKey} ${lands.map(hold).join()}` : '';
  useEffect(() => {
    if (!open || !lands || name === 'machina') return undefined;
    let live = true;
    const by: Painter = painter(undefined, shelf, 20), images: (ImageData | null)[] = lands.map(() => null);
    void (async () => {
      for (let i = 0; i < lands.length && live; i += 1) {
        const picture = await by.paint({ held: hold(lands[i]), look: name, view, night, colours, w: wide * 3, h: Math.round(wide / 1.6) * 3 });
        if (!live || !picture) continue;
        images[i] = picture.image;
        setDrawn({ of, images: images.slice() });
      }
      by.end();
    })();
    return () => { live = false; by.end(); };
  }, [open, of]);
  const button = { border: '1px solid var(--ink-border-strong)', background: 'transparent', color: 'var(--text-hi)', padding: '5px 12px', margin: 0, font: 'inherit', cursor: 'pointer' } as const;
  if (!open || !lands) return null;
  return (
    <div ref={tray} data-terrain-tray="" role="group" aria-label={words.door} onPointerDown={(e) => e.stopPropagation()} onDoubleClick={(e) => e.stopPropagation()}
      style={{ position: 'absolute', left: `calc(50% + ${(room.left - room.right) / 2}px)`, transform: 'translateX(-50%)', width: 'max-content', maxWidth: `calc(100% - ${room.left + room.right + 20}px)`, bottom: 56, zIndex: zTop,
        background: 'var(--chrome-surface)', border: '1px solid var(--ink-border-strong)', color: 'var(--text-mid)', fontFamily: 'var(--font-chromeLabel, var(--font-ui))', fontSize: size, userSelect: 'none', boxShadow: '0 8px 24px rgba(0,0,0,.35)' }}>
      <div style={{ display: 'flex', gap: 10, padding: 10, overflowX: 'auto' }} onPointerLeave={() => setOver(null)}>
        {lands.map((land, i) => {
          const scene = land.scene ? sceneOf(land.scene)?.shape : undefined, says = scene ? words.scenes[scene] : words.shapes[land.shape as Shape];
          return (
          <button key={i} type="button" data-terrain-land={scene ?? land.shape} aria-pressed={pick === i} title={says} aria-label={says}
            style={{ flex: 'none', padding: 0, margin: 0, border: 0, background: 'transparent', cursor: 'pointer', outline: pick === i ? '2px solid var(--brass)' : '1px solid var(--ink-border-strong)', outlineOffset: 0 }}
            onPointerEnter={() => setOver(i)} onFocus={() => setOver(i)} onBlur={() => setOver(null)} onClick={() => setPick(i)}>
            <Small land={land} wide={wide} night={night} look={name} drawn={drawn.of === of ? drawn.images[i] ?? null : null} />
          </button>
          );
        })}
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '6px 10px', borderTop: '1px solid var(--ink-border-strong)' }}>
        <span data-terrain-tag="" style={{ border: '1px solid var(--accent-green)', color: 'var(--accent-green)', padding: '1px 8px', letterSpacing: '.08em', textTransform: 'uppercase' }}>{words.tag}</span>
        <span ref={kinds} style={{ display: 'inline-flex', gap: 2 }}>
          {KINDS.map(([k, d]) => (
            <button key={k} type="button" data-terrain-kind={k} aria-pressed={kind === k} data-tip={words.kinds[k]} aria-label={words.kinds[k]} onClick={() => turn(k)}
              style={{ display: 'inline-flex', border: 0, borderRadius: 4, margin: 0, padding: '3px 7px', cursor: 'pointer', background: kind === k ? 'var(--ink-border-strong)' : 'transparent', color: kind === k ? 'var(--brass)' : 'var(--text-mid)' }}>
              <svg viewBox="0 0 24 24" width={20} height={20} aria-hidden="true"><path fill="currentColor" d={d} /></svg>
            </button>
          ))}
        </span>
        <InkTip root={kinds} />
        <span style={{ flex: 1 }} />
        <button type="button" data-terrain-back="" title={words.back} aria-label={words.back} disabled={!before.current.length} style={{ ...button, opacity: before.current.length ? 1 : 0.4 }} onClick={back}>↺</button>
        <button type="button" data-terrain-more="" style={button} onClick={more}>{words.more}</button>
        <button type="button" data-terrain-keep="" style={{ ...button, borderColor: 'var(--brass)', color: 'var(--brass)' }} onClick={() => { onKeep(hold(lands[pick])); shut(); }}>{words.keep}</button>
        <button type="button" data-terrain-close="" title={words.close} aria-label={words.close} style={{ ...button, border: 0 }} onClick={shut}>×</button>
      </div>
    </div>
  );
}

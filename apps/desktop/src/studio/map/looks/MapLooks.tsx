// 2D, 3D AND LOOK ▾ IN THE MAP'S HEAD, AND THE STRIP SHE PICKS FROM (MAPS; Fable, Dec 23, 7:47 pm, the Wrizors' picture 11 and map-looks-dec23.md): point at a small picture and the map tries it on, press and it stays;
// the strip lies over the top of the map and shuts on a press, Esc, or a press outside. In a room with a head for the map the buttons stand there, after its name; on a Board they stand where they are placed.
import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from 'react';
import { createPortal } from 'react-dom';
import { useDeskLexicon } from '../../../store/deskLexicon';
import { useTheme, type ThemeId } from '../../../store/theme';
import { isThemeOpen, useThemeUnlockStatus, wordsToUnlock } from '../../../store/themeUnlock';
import { subscribeSyncStatus } from '../../../store/sync';
import { NOMAD_GATE } from '../../../store/nomadGate';
import { FUGUE_GATE } from '../../../store/fugueGate';
import { sceneKind } from '../../../store/sceneKind';
import { painter, type Painter } from './door';
import { themeLook, type LookName } from './names';
import type { Seeing } from './seeing';
import { keptSmall, smallPicture, SMALL_H, SMALL_W } from './thumbs';
import type { Made } from './savePicture';
import { InkTip } from '../../../components/ink/InkTip';
import { atlasOn } from '../../atlas/gate';
import './map-looks.css';
import type { PageMapWish, PageMapPicture } from './pageMap';

// her map in Page Ink (pageMap.ts), by name for the harness's sheet until the Map Section calls it; nothing of it loads until it is called
if (typeof window !== 'undefined') (window as Window & { wrizoPageMap?: (wish: PageMapWish) => Promise<PageMapPicture | null> }).wrizoPageMap = (wish) => import('./pageMap').then((m) => m.pageMap(wish));

/** the other themes' own looks, in the order of the theme picker; one whose drawing is not in the tree is not offered */
const THEMES: readonly (readonly [ThemeId, LookName, string])[] = [['plateau', 'arbor', 'Arbor'], ['flux', 'flux', 'Flux'], ['machina', 'machina', 'Machina'], ['nomad', 'sand', 'Nomad'], ['volant', 'fugue', 'Fugue']];

/** `tries`: what the map shows while she points at it. `locked`: null if she may pick it, else what it says ('' for nothing) */
interface Entry { key: string; pick: LookName | null; tries: string; shows: LookName; name: string; locked: string | null }

export interface MapLooksProps {
  held: string; view?: '3d'; look?: string;
  /** her saved view is 3D though it lies flat for the tool in her hand: 2D is then still hers to choose */ raised?: boolean;
  /** her woods and marshes, where the land keeps them */ cover?: string;
  /** the map's own area: the strip hangs at its head */
  mapOf: () => HTMLElement | null;
  onSee: (see: Seeing) => void;
  /** a look to try on ('theme' for Follows the Theme); null puts hers back */
  onTry: (look: string | null) => void;
  /** her Map as it is now, for Save as Picture; left out, the strip doesn't offer it */
  made?: () => Made;
  className?: string; style?: CSSProperties;
}

export default function MapLooks({ held, cover, view, raised, look, mapOf, onSee, onTry, made, className, style }: MapLooksProps) {
  const { t } = useDeskLexicon();
  const theme = useTheme();
  const [open, setOpen] = useState(false);
  const here = useRef<HTMLSpanElement>(null), door = useRef<HTMLButtonElement>(null), strip = useRef<HTMLDivElement>(null);
  const [head, setHead] = useState<HTMLElement | null>(null);
  useLayoutEffect(() => { setHead(here.current?.closest('.wz-world-panel')?.querySelector<HTMLElement>(':scope > .wz-world-head') ?? null); }, []);
  const shut = () => { setOpen(false); onTry(null); };
  useEffect(() => {
    if (!open) return undefined;
    // the press that shuts it does only that: let through, it would make a Card on her map, now that she comes to it with an empty hand (Fable, Dec 25)
    const outside = (e: PointerEvent) => {
      const at = e.target as Node;
      if (strip.current?.contains(at) || door.current?.contains(at)) return;
      if (mapOf()?.contains(at)) { e.preventDefault(); e.stopPropagation(); }
      shut();
    };
    const esc = (e: KeyboardEvent) => { if (e.key !== 'Escape') return; e.preventDefault(); e.stopPropagation(); shut(); door.current?.focus(); };
    document.addEventListener('pointerdown', outside, true); document.addEventListener('keydown', esc, true);
    return () => { document.removeEventListener('pointerdown', outside, true); document.removeEventListener('keydown', esc, true); };
  }, [open]);
  useEffect(() => () => onTry(null), []);
  // SAVE AS PICTURE (Fable, Dec 24): kept here, so that the word stands though the strip be shut and opened again while the land is painted
  const [saving, setSaving] = useState<'' | 'now' | 'failed'>('');
  const save = async () => {
    if (!made || saving === 'now') return;
    const hers = made();
    setSaving('now');
    let done = false;
    try {
      const { savePicture } = await import('./savePicture');   // nothing of it is loaded until she asks
      done = await savePicture({ held, cover, view, look, theme, ...hers });
    } catch { /* it could not be loaded: said below */ }
    setSaving(done ? '' : 'failed');
  };
  // SAVE AS 3D FILE (next-wave-3-brief-dec24.md): a small window with one line and the button; nothing of it is loaded until she presses
  const [in3d, setIn3d] = useState<'' | 'open' | 'now' | 'failed'>('');
  const shut3d = () => { setIn3d(''); door.current?.focus(); };
  const make3d = async () => {
    if (!made || in3d === 'now') return;
    const hers = made();
    setIn3d('now');
    let done = false;
    try {
      const { save3d } = await import('./save3d');
      done = await save3d({ held, cover, view, look, theme, ...hers });
    } catch { /* it could not be loaded: said on the button */ }
    if (done) shut3d(); else setIn3d((was) => (was ? 'failed' : ''));
  };

  const stop = (e: { stopPropagation: () => void }) => e.stopPropagation();
  const buttons = (
    <div className={`wz-map-looks${className ? ` ${className}` : ''}`} style={style} data-map-looks="" onPointerDown={stop} onDoubleClick={stop}>
      {/* a star chart or a town is flat: no 2D or 3D to choose */}
      {sceneKind(held) ? null : <>
        <button type="button" data-map-view="2d" aria-label={t('mapView2d')} title={t('mapView2d')} aria-pressed={view !== '3d'} onClick={() => { if (view || raised) onSee({ view: null }); }}><ViewMark d="M4 7.500l5.300-2 5.400 2 5.300-2v11l-5.300 2-5.400-2-5.300 2zM9.300 5.500v11M14.700 7.500v11" /></button>
        <button type="button" data-map-view="3d" aria-label={t('mapView3d')} title={t('mapView3d')} aria-pressed={view === '3d'} onClick={() => { if (view !== '3d') onSee({ view: '3d' }); }}><ViewMark d="M12 3.500l7.500 4.200v8.600L12 20.500l-7.500-4.200V7.700zM4.500 7.700L12 12l7.500-4.300M12 12v8.500" /></button>
      </>}
      <button type="button" ref={door} data-map-look-door="" aria-haspopup="menu" aria-expanded={open} onClick={() => (open ? shut() : setOpen(true))}>{t('mapLook')} <span aria-hidden="true">▾</span></button>
    </div>
  );
  const at = open ? mapOf() : null;
  return (
    <>
      <span ref={here} hidden />
      {head ? createPortal(buttons, head) : buttons}
      {in3d && mapOf() ? <File3D map={mapOf()!} state={in3d} onSave={make3d} onShut={shut3d} /> : null}
      {at && createPortal(<Strip into={strip} held={held} cover={cover} view={view} look={look} theme={theme} map={at} onTry={onTry} onPick={(pick) => { shut(); onSee({ look: pick }); door.current?.focus(); }}
        onSave3d={made && !sceneKind(held) ? () => { shut(); setIn3d('open'); } : undefined} saving={saving} onSave={made ? save : undefined} />, at)}
    </>
  );
}

// 2D and 3D are two marks in the map's corner (Nick, Dec 31: "2D and 3D could just be icons in a corner of the map somewhere"): a folded sheet, and a block
const ViewMark = ({ d }: { d: string }) => <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.500" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={d} /></svg>;

/** SAVE AS 3D FILE's window: one line and the button */
function File3D({ map, state, onSave, onShut }: { map: HTMLElement; state: 'open' | 'now' | 'failed'; onSave: () => void; onShut: () => void }) {
  const { t } = useDeskLexicon();
  const box = useRef<HTMLDivElement>(null), go = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    go.current?.focus();
    const esc = (e: KeyboardEvent) => { if (e.key !== 'Escape') return; e.preventDefault(); e.stopPropagation(); onShut(); };
    const outside = (e: PointerEvent) => { if (box.current?.contains(e.target as Node)) return; if (map.contains(e.target as Node)) { e.preventDefault(); e.stopPropagation(); } onShut(); };
    document.addEventListener('keydown', esc, true); document.addEventListener('pointerdown', outside, true);
    return () => { document.removeEventListener('keydown', esc, true); document.removeEventListener('pointerdown', outside, true); };
  }, []);
  const stop = (e: { stopPropagation: () => void }) => e.stopPropagation();
  return createPortal(
    <div ref={box} className="wz-map-3d" data-map-3d="" role="dialog" aria-label={t('mapSave3d')} onPointerDown={stop} onPointerUp={stop} onDoubleClick={stop}>
      <button type="button" className="wz-map-3d-shut" data-map-3d-shut="" aria-label={t('mapSave3dClose')} data-tip={t('mapSave3dClose')} onClick={onShut}>×</button>
      <p>{t('mapSave3dNote')}</p>
      <button type="button" ref={go} className="wz-map-3d-go" data-map-3d-go="" aria-busy={state === 'now'} onClick={onSave}>{t(state === 'now' ? 'mapSaving' : state === 'failed' ? 'mapSaveFailed' : 'mapSave3d')}</button>
      <InkTip root={box} />
    </div>, map);
}

/** what an open menu or the filter's sign takes from each side of the map, where the strip would lie */
function roomBeside(map: HTMLElement, strip: HTMLElement | null): { left: number; right: number } {
  const box = map.getBoundingClientRect(), foot = box.top + Math.max(strip?.offsetHeight ?? 0, 150);
  let left = 0, right = 0;
  // an open menu with the tab that shuts it (it stands out past the menu's own edge), the Tutor's likewise, the Board's two right squares, and the filter's sign
  for (const el of document.querySelectorAll('.wz-sliver[data-open="true"] :is(.wz-sliver-panel, .wz-sliver-grip), .wz-tutor-zone:has(> .wz-tutor-panel[data-open="true"]) > :is(.wz-tutor-panel, .wz-tutor-grip), .wz-edge-right, [data-filter-funnel]')) {
    const r = el.getBoundingClientRect();
    if (!r.width || r.top >= foot - 1 || r.bottom <= box.top + 1 || r.right <= box.left || r.left >= box.right) continue;   // touching the map's edge is not lying on it
    if (r.left + r.right < box.left + box.right) left = Math.max(left, Math.ceil(r.right - box.left) + 6);
    else right = Math.max(right, Math.ceil(box.right - r.left) + 6);
  }
  return box.width - left - right < 240 ? { left: 0, right: 0 } : { left, right };
}

/** whether the strip is a dark surface, by its ground as the theme paints it now */
function isDark(el: Element | null): boolean {
  const c = el ? getComputedStyle(el).backgroundColor : '', n = c.match(/[\d.]+/g)?.map(Number);
  if (!n || n.length < 3 || n[3] === 0) return false;
  const k = c.startsWith('color(') ? 255 : 1;
  return (0.2126 * n[0] + 0.7152 * n[1] + 0.0722 * n[2]) * k < 100;
}

function Strip({ into, held, cover, view, look, theme, map, onTry, onPick, saving, onSave, onSave3d }: {
  into: React.RefObject<HTMLDivElement>; held: string; cover?: string; view?: '3d'; look?: string; theme: ThemeId; map: HTMLElement;
  onTry: (look: string | null) => void; onPick: (look: LookName | null) => void;
  saving: '' | 'now' | 'failed'; onSave?: () => void; onSave3d?: () => void;
}) {
  const { t } = useDeskLexicon();
  const status = useThemeUnlockStatus(subscribeSyncStatus);
  const paints = useRef<Painter>();
  const [built, setBuilt] = useState<string[] | null>(null);
  useEffect(() => {
    let live = true;
    const by = (paints.current = painter());
    by.looks().then((looks) => { if (live) setBuilt(looks); });
    return () => { live = false; by.end(); };
  }, []);
  const night = map.querySelector('[data-map-land]')?.getAttribute('data-map-land') === 'night';
  // it gives way to an open menu and to the Board filter's sign, from whichever side they stand (Fable, Dec 24, 12:40 am)
  // and by night Flux's own sample is dark on a dark strip: what counts is the strip's own darkness, not the map's sheet
  const [clear, setClear] = useState({ left: 0, right: 0 }), [dark, setDark] = useState(false);
  useLayoutEffect(() => {
    const measure = () => { setDark(isDark(into.current)); setClear((was) => { const now = roomBeside(map, into.current); return now.left === was.left && now.right === was.right ? was : now; }); };
    measure();
    const late = window.setTimeout(measure, 400);   // a menu still sliding in
    window.addEventListener('resize', measure);
    return () => { window.clearTimeout(late); window.removeEventListener('resize', measure); };
  }, [map, built, night, theme]);
  const drawable = (name: LookName) => name === 'machina' || name === 'fugue' || !!built?.includes(name);
  const theirs: Entry[] = !built ? [] : THEMES.filter(([id, name]) => id !== theme && drawable(name) && (id !== 'nomad' || NOMAD_GATE) && (id !== 'volant' || FUGUE_GATE)).map(([id, name, proper]) => {
    const left = wordsToUnlock(id, status);
    const locked = isThemeOpen(id, status, theme) ? null : left ? t('mapLookLocked').replace('{n}', () => left.toLocaleString('en-US')).replace('{theme}', () => proper) : '';
    return { key: name, pick: name, tries: name, shows: name, name: proper, locked };
  });
  const follows: Entry = { key: 'theme', pick: null, tries: 'theme', shows: drawable(themeLook(theme)) ? themeLook(theme) : 'machina', name: t('mapLookTheme'), locked: null };
  const mine: Entry[] = ([['ink', 'mapLookInk'], ['chart', 'mapLookChart'], ['hex', 'mapLookHex']] as const).filter(([name]) => drawable(name)).map(([name, word]) => ({ key: name, pick: name, tries: name, shows: name, name: t(word), locked: null }));
  const groups = built ? [[follows], mine, theirs].filter((g) => g.length) : [];
  // her pick, where the strip offers it; a pick of the theme she is in looks as following it does
  const current = [...mine, ...theirs].some((e) => e.key === look) ? look : 'theme';

  // the small pictures, one after another, so that each is drawn once and none waits behind a dropped one
  const canvases = useRef(new Map<string, HTMLCanvasElement>());
  const wanted = groups.flat().map((e) => `${e.key}:${e.shows}`).join(' ');
  useEffect(() => {
    let live = true;
    const lay = (entry: Entry, small: HTMLCanvasElement) => {
      const c = canvases.current.get(entry.key);
      if (!c) return;
      const ctx = c.getContext('2d')!;
      ctx.clearRect(0, 0, c.width, c.height); ctx.drawImage(small, 0, 0);
      c.dataset.drawn = `${entry.shows} ${view ?? '2d'}`;
    };
    (async () => {
      for (const entry of groups.flat()) {
        const day = entry.shows === 'sand' && atlasOn(), wish = { held, cover, look: entry.shows, view, night: night && !day, theme, day };
        const small = keptSmall(wish) ?? (paints.current ? await smallPicture(paints.current, wish) : null);
        if (!live) return;
        if (small) lay(entry, small);
      }
    })();
    return () => { live = false; };
  }, [wanted, held, cover, view, night, theme]);

  const stop = (e: { stopPropagation: () => void }) => e.stopPropagation();
  return (
    <div ref={into} className="wz-map-strip" data-map-strip="" data-dark={dark || undefined} style={clear.left || clear.right ? clear : undefined} role="menu" aria-label={t('mapLook')} onPointerDown={stop} onDoubleClick={stop} onPointerUp={stop}>
      {groups.map((group) => (
        <div key={group[0].key} className="wz-map-strip-group" role="none">
          {group.map((entry) => (
            <button key={entry.key} type="button" role="menuitemradio" aria-checked={current === entry.key} aria-disabled={entry.locked !== null || undefined} data-map-pick={entry.key}
              onPointerEnter={() => { if (entry.locked === null) onTry(entry.tries); }} onPointerLeave={() => onTry(null)}
              onFocus={() => { if (entry.locked === null) onTry(entry.tries); }} onBlur={() => onTry(null)}
              onClick={() => { if (entry.locked === null) onPick(entry.pick); }}>
              <canvas ref={(c) => { if (c) canvases.current.set(entry.key, c); else canvases.current.delete(entry.key); }} width={SMALL_W} height={SMALL_H} aria-hidden="true" />
              <span>{entry.name}</span>
              {entry.locked ? <span className="wz-map-strip-note">{entry.locked}</span> : null}
            </button>
          ))}
        </div>
      ))}
      {built && onSave ? (
        <div className="wz-map-strip-group wz-map-strip-saves" role="none">
          <button type="button" role="menuitem" data-map-save="" aria-disabled={saving === 'now' || undefined} aria-live="polite" onClick={onSave}>
            {/* a picture on its way down: filled shapes, no line */}
            <span className="wz-map-save-mark" aria-hidden="true">
              <svg viewBox="0 0 32 32" width="32" height="32"><path fillRule="evenodd" d="M3 4h26v17h-7v-3h4V7H6v11h4v3H3Z M8 17l5.5-6 4 4.2 2.5-2.4 4 4.2Z M20 8.6a1.9 1.9 0 1 0 .01 0Z" fill="currentColor" /><path d="M13.6 17.6h4.8v6.6h3.8L16 30.6l-6.2-6.4h3.8Z" fill="currentColor" /></svg>
            </span>
            <span>{t(saving === 'now' ? 'mapSaving' : saving === 'failed' ? 'mapSaveFailed' : 'mapSavePicture')}</span>
          </button>
          {onSave3d ? (
            <button type="button" role="menuitem" data-map-save3d="" onClick={onSave3d}>
              {/* a solid block, three of its sides: filled shapes, no line */}
              <span className="wz-map-save-mark" aria-hidden="true">
                <svg viewBox="0 0 32 32" width="32" height="32"><path d="M16 2.5 28.5 9.5 16 16.5 3.5 9.5Z" fill="currentColor" /><path d="M3.5 11.8 14.9 18.2V30L3.5 23.6Z" fill="currentColor" opacity=".66" /><path d="M28.5 11.8V23.6L17.1 30V18.2Z" fill="currentColor" opacity=".4" /></svg>
              </span>
              <span>{t('mapSave3d')}</span>
            </button>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}

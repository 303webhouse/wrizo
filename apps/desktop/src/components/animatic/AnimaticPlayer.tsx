// A BOARD PLAYS (PRESETS-B; Fable, Dec 24, 7:00 pm, animatic-brief-dec24.md). The Board goes dark, the first frame stands large with her note under it, and the frames follow one another in the time her own
// words give them. She can stop, step, go faster, and save it as a video. It lies over the Board, which stays mounted and untouched behind it: nothing is written to the Board, to storage or to the account.
import { useCallback, useEffect, useMemo, useRef, useState, type MouseEvent, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { useDeskLexicon } from '../../store/deskLexicon';
import { useTheme } from '../../store/theme';
import { triggerDownload } from '../../store/download';
import { fileNameBase } from '../../reorg/exportMemory';
import { clock, frameAt, framesOf, panelsOf, planOf, shotsOf, startAt } from '../../store/animatic';
import { loadPictures, paintAt, readLooks, type Pictures, type Show } from './paint';
import { record, videoKind, type Recording } from './record';
import type { Box } from '../../types';
import './animatic.css';

const SPEEDS = [0.5, 0.75, 1, 1.5, 2, 3];
const TURNED = 0.5;   // a frame stepped to while stopped stands whole, past its Dissolve or Fade
const REST = 2000;    // the bar rests this long after her last move
const fill = (s: string, vals: Record<string, string | number>): string => s.replace(/\{(\w+)\}/g, (m, k: string) => (k in vals ? String(vals[k]) : m));

const PATHS = {
  back: 'M13.500 4L7 9l6.500 5zM5 4v10', on: 'M4.500 4L11 9l-6.500 5zM13 4v10', play: 'M5.500 3.500v11l9-5.500z', pause: 'M6 4v10M12 4v10',
  slower: 'M8.500 5L4 9l4.500 4zM14.500 5L10 9l4.500 4z', faster: 'M9.500 5L14 9l-4.500 4zM3.500 5L8 9l-4.500 4z',
  panels: 'M3 3h5v6H3zM10.500 3H15v3h-4.500zM10.500 8.500H15V15h-4.500zM3 11.500h5V15H3z',
  notes: 'M3 3h12v8H3zM5 14h8', rtl: 'M15 9H3M7 5L3 9l4 4', save: 'M3 4h8v10H3zM11 8l4-2.500v7L11 10', stop: 'M5 5h8v8H5z', close: 'M4.500 4.500l9 9M13.500 4.500l-9 9',
} as const;

function Mark({ path, name, onPress, act, pressed, disabled, children }: { path?: string; name: string; onPress: () => void; act: string; pressed?: boolean; disabled?: boolean; children?: ReactNode }) {
  return (
    <button type="button" className="wz-anim-mark" data-anim-act={act} aria-label={name} data-tip={name} aria-pressed={pressed} disabled={disabled} onClick={onPress}>
      {path ? <svg viewBox="0 0 18 18" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={path} /></svg> : null}
      {children}
    </button>
  );
}

export default function AnimaticPlayer({ cards, from, name, onClose, phone = false }: { cards: Box[]; /** the selected Card, if it is a Sheet */ from: string | null; name: string; onClose: () => void; /** on the phone (MOBILE-B; Fable, Dec 24, 7:36 pm): a press on the picture goes on, back or stops, and there is no saving as a video */ phone?: boolean }) {
  const { t } = useDeskLexicon();
  const theme = useTheme();
  const [rtl, setRtl] = useState(false);   // not kept: off again next time
  const [notes, setNotes] = useState(true);
  const [panels, setPanels] = useState(true);   // on a comic page the camera goes panel by panel
  const [speed, setSpeed] = useState(2);
  const [playing, setPlaying] = useState(true);
  const [at, setAt] = useState({ i: 0, t: 0 });
  const [bar, setBar] = useState(true);
  const [left, setLeft] = useState<number | null>(null);   // saving: the seconds still to go
  const [said, setSaid] = useState<string | null>(null);

  const frames = useMemo(() => framesOf(cards, rtl), [cards, rtl]);
  const shots = useMemo(() => shotsOf(frames, { panels, rightToLeft: rtl }), [frames, panels, rtl]);
  const plan = useMemo(() => planOf(shots), [shots]);
  const paged = useMemo(() => frames.some((f) => panelsOf(f).length > 0), [frames]);
  const [looks] = useState(() => readLooks(framesOf(cards), theme));
  const motion = useMemo(() => !window.matchMedia('(prefers-reduced-motion: reduce)').matches, []);
  const pictures = useRef<Pictures>(new Map()).current;
  const drawn = useRef(new Map<string, HTMLCanvasElement>()).current;
  const show = useMemo<Show>(() => ({ frames, shots, plan, looks, pictures, notes, motion, drawn, spare: document.createElement('canvas') }), [frames, shots, plan, looks, pictures, notes, motion, drawn]);

  const now = useRef(-1);
  if (now.current < 0) { const first = startAt(framesOf(cards), cards, from); now.current = plan.starts[shots.findIndex((s) => s.f === first)] ?? 0; }
  const root = useRef<HTMLDivElement>(null), canvas = useRef<HTMLCanvasElement>(null), stage = useRef<HTMLDivElement>(null);
  const live = useRef({ playing, speed, saving: false });
  live.current = { playing, speed, saving: left !== null };
  const recording = useRef<Recording | null>(null), shut = useRef(false);

  useEffect(() => { void loadPictures(framesOf(cards), pictures, () => drawn.clear()); }, [cards, pictures, drawn]);
  // lettering drawn before its face had arrived is drawn again once it has
  useEffect(() => { void document.fonts?.ready.then(() => drawn.clear()); }, [drawn]);
  // the canvas is the size of its stage, in the screen's own pixels
  useEffect(() => {
    const size = (): void => {
      const box = stage.current, c = canvas.current;
      if (!box || !c) return;
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      c.width = Math.max(1, Math.round(box.clientWidth * dpr)); c.height = Math.max(1, Math.round(box.clientHeight * dpr));
      drawn.clear();
    };
    size();
    const watch = new ResizeObserver(size);
    if (stage.current) watch.observe(stage.current);
    return () => watch.disconnect();
  }, [drawn]);
  // the clock: time goes by the wall, so a slow moment drops a picture and never stretches the time
  useEffect(() => {
    let raf = 0, last = performance.now();
    const step = (stamp: number): void => {
      const passed = Math.max(0, stamp - last) / 1000;
      last = stamp;
      const { playing: on, speed: s, saving } = live.current;
      if (on && !saving && plan.total) {
        now.current = Math.min(plan.total, now.current + passed * SPEEDS[s]!);
        if (now.current >= plan.total) setPlaying(false);
      }
      const c = canvas.current;
      if (c) paintAt(c.getContext('2d')!, c.width, c.height, show, now.current);
      const next = { i: frameAt(plan, now.current).i, t: Math.floor(now.current * 4) / 4 };
      setAt((was) => (was.i === next.i && was.t === next.t ? was : next));
      raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [show, plan]);

  const rest = useRef(0);
  const wake = useCallback((): void => {
    setBar(true);
    window.clearTimeout(rest.current);
    rest.current = window.setTimeout(() => { if (!live.current.saving && !root.current?.querySelector('.wz-anim-bar :focus-visible')) setBar(false); }, REST);
  }, []);
  useEffect(() => { wake(); return () => window.clearTimeout(rest.current); }, [wake]);
  useEffect(() => {
    root.current?.querySelector<HTMLElement>('[data-anim-act="play"]')?.focus();
    shut.current = false;
    return () => { shut.current = true; recording.current?.stop(); };
  }, []);

  // `go` and the arrows step shot by shot: a frame, or on a comic page one panel
  const go = (i: number): void => {
    const k = Math.max(0, Math.min(shots.length - 1, i));
    // while stopped a shot stands whole, past its Dissolve or the walk to its panel
    now.current = (plan.starts[k] ?? 0) + (!live.current.playing ? Math.min(TURNED, (shots[k]?.seconds ?? 0) / 2) : 0);
  };
  const here = (): number => frameAt(plan, now.current).i;
  const toggle = (): void => {
    if (!live.current.playing && now.current >= plan.total) now.current = 0;
    setPlaying((p) => !p);
  };
  // a change of order or of camera keeps the page she is on, as far into it as she was
  const keep = (rightToLeft: boolean, byPanel: boolean): void => {
    const sheet = frames[shots[here()]?.f ?? 0]?.sheet.id;
    const into = now.current - (plan.starts[shots.findIndex((s) => frames[s.f]?.sheet.id === sheet)] ?? 0);
    const others = framesOf(cards, rightToLeft), next = shotsOf(others, { panels: byPanel, rightToLeft });
    const i = next.findIndex((s) => others[s.f]?.sheet.id === sheet), its = next.filter((s) => others[s.f]?.sheet.id === sheet);
    now.current = (planOf(next).starts[Math.max(0, i)] ?? 0) + Math.max(0, Math.min(into, planOf(its).total - 0.01));
  };
  // Right to Left turns the rows round; Panel by Panel off stands every page whole
  const turn = (): void => { keep(!rtl, panels); setRtl(!rtl); };
  const byPanel = (): void => { keep(rtl, !panels); setPanels(!panels); };
  const stopSaving = (): void => { recording.current?.stop(); };
  const save = async (): Promise<void> => {
    const kind = videoKind();
    if (!kind) { setSaid(t('animNoVideo')); return; }
    setSaid(null); setPlaying(false); setLeft(Math.ceil(plan.total));
    live.current.saving = true;
    const was = now.current;
    await loadPictures(frames, pictures, () => drawn.clear());
    await document.fonts?.ready;
    if (shut.current) return;
    const run = record({ ...show, drawn: new Map(), spare: document.createElement('canvas') }, kind.mime, (s) => { now.current = s; setLeft(Math.ceil(plan.total - s)); });
    recording.current = run;
    const file = await run.done;
    recording.current = null;
    if (shut.current) return;
    setLeft(null); now.current = was; wake();
    if (file) triggerDownload(`${fileNameBase('', name, t('reorgUntitled'))}${kind.ext}`, new Uint8Array(await file.arrayBuffer()), file.type);
  };

  // the keys are the player's while it stands: nothing reaches the Board behind it
  const keys = useRef<(e: KeyboardEvent) => void>(() => undefined);
  keys.current = (e: KeyboardEvent): void => {
    e.stopPropagation();
    wake();
    const onButton = !!document.activeElement?.matches('.wz-anim button:focus-visible');
    if (e.key === 'Escape') { e.preventDefault(); if (live.current.saving) stopSaving(); else onClose(); return; }
    if (e.key === 'Tab') {
      const all = [...(root.current?.querySelectorAll<HTMLElement>('button:not(:disabled), [tabindex="0"]') ?? [])];
      const i = all.indexOf(document.activeElement as HTMLElement);
      if (i < 0 || (e.shiftKey ? i === 0 : i === all.length - 1)) { e.preventDefault(); all[e.shiftKey ? all.length - 1 : 0]?.focus(); }
      return;
    }
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.key === ' ') { if (!onButton) { e.preventDefault(); if (!live.current.saving) toggle(); } return; }
    if (live.current.saving) return;
    const to = e.key === 'ArrowLeft' ? here() - 1 : e.key === 'ArrowRight' ? here() + 1 : e.key === 'Home' ? 0 : e.key === 'End' ? shots.length - 1 : null;
    if (to !== null) { e.preventDefault(); go(to); }
  };
  useEffect(() => {
    const down = (e: KeyboardEvent) => keys.current(e);
    window.addEventListener('keydown', down, true);
    return () => window.removeEventListener('keydown', down, true);
  }, []);

  const press = (e: MouseEvent<HTMLDivElement>): void => {
    if (live.current.saving || !e.detail) return;
    const r = e.currentTarget.getBoundingClientRect(), s = ((e.clientX - r.left) / Math.max(1, r.width)) * plan.total;
    go(frameAt(plan, s).i);
  };
  const stopped = (e: { stopPropagation: () => void }) => e.stopPropagation();
  // the phone's presses: the right of the picture goes on, the left back, the middle stops and starts
  const tap = (e: MouseEvent<HTMLDivElement>): void => {
    wake();
    const r = e.currentTarget.getBoundingClientRect(), x = (e.clientX - r.left) / Math.max(1, r.width);
    if (x < 1 / 3) go(here() - 1); else if (x > 2 / 3) go(here() + 1); else toggle();
  };
  const saving = left !== null;
  const share = plan.total ? Math.min(100, (at.t / plan.total) * 100) : 0;
  const page = shots[at.i]?.f ?? 0;   // the frame on the screen
  return createPortal(
    <div ref={root} className="wz-anim" role="dialog" aria-modal="true" aria-label={t('animPlayBoard')} data-anim="" data-anim-rest={bar || saving ? undefined : ''}
      data-anim-playing={playing && !saving ? '' : undefined} data-anim-frame={page} data-anim-shot={at.i} data-anim-sheet={frames[page]?.sheet.id} data-anim-total={plan.total}
      onPointerMove={wake} onPointerDown={(e) => { e.stopPropagation(); wake(); }} onMouseDown={stopped} onClick={stopped} onDoubleClick={stopped} onContextMenu={(e) => { e.preventDefault(); e.stopPropagation(); }} onWheel={stopped}>
      <div ref={stage} className="wz-anim-stage" onClick={phone ? (e) => { e.stopPropagation(); tap(e); } : undefined}>
        <canvas ref={canvas} aria-hidden="true" />
        {!frames.length && <p className="wz-anim-empty">{t('animEmpty')}</p>}
      </div>
      <span className="wz-anim-sr" role="status" aria-live="polite">{frames.length ? `${fill(t('animFrameOf'), { n: page + 1, total: frames.length })}. ${notes ? frames[page]?.note ?? '' : ''}` : ''}</span>
      <div className="wz-anim-bar" onPointerMove={wake}>
        {saving ? (
          <>
            <p className="wz-anim-saving" data-anim-saving="">{fill(t('animSaving'), { left: clock(left) })}</p>
            <Mark act="stop" path={PATHS.stop} name={t('animStop')} onPress={stopSaving} />
          </>
        ) : (
          <>
            <Mark act="back" path={PATHS.back} name={t('animBack')} disabled={!frames.length} onPress={() => go(here() - 1)} />
            <Mark act="play" path={playing ? PATHS.pause : PATHS.play} name={t(playing ? 'animPause' : 'animPlay')} disabled={!frames.length} onPress={toggle} />
            <Mark act="on" path={PATHS.on} name={t('animOn')} disabled={!frames.length} onPress={() => go(here() + 1)} />
          </>
        )}
        <div className="wz-anim-line" data-anim-line="" role="slider" tabIndex={saving ? -1 : 0} aria-label={t('animLine')} aria-valuemin={1} aria-valuemax={Math.max(1, frames.length)} aria-valuenow={page + 1} onClick={press}>
          <i className="wz-anim-gone" style={{ width: `${share}%` }} />
          {plan.starts.map((s, i) => (i > 0 && shots[i]!.f !== shots[i - 1]!.f ? <i key={s} className="wz-anim-notch" style={{ left: `${(s / plan.total) * 100}%` }} /> : null))}
        </div>
        <span className="wz-anim-time" data-anim-time="">{clock(at.t)} / {clock(plan.total)}</span>
        {said && <span className="wz-anim-said" role="status">{said}</span>}
        {!saving && (
          <>
            <Mark act="slower" path={PATHS.slower} name={t('animSlower')} disabled={speed === 0} onPress={() => setSpeed((s) => Math.max(0, s - 1))} />
            {speed !== 2 && <span className="wz-anim-speed" data-anim-speed="">{SPEEDS[speed]}×</span>}
            <Mark act="faster" path={PATHS.faster} name={t('animFaster')} disabled={speed === SPEEDS.length - 1} onPress={() => setSpeed((s) => Math.min(SPEEDS.length - 1, s + 1))} />
            {paged && <Mark act="panels" path={PATHS.panels} name={t('animPanels')} pressed={panels} onPress={byPanel} />}
            <Mark act="notes" path={PATHS.notes} name={t('animNotes')} pressed={notes} onPress={() => setNotes((n) => !n)} />
            <Mark act="rtl" path={PATHS.rtl} name={t('animRtl')} pressed={rtl} onPress={turn} />
            {!phone && <Mark act="save" path={PATHS.save} name={t('animSaveVideo')} disabled={!frames.length} onPress={() => { void save(); }} />}
            <Mark act="close" path={PATHS.close} name={t('animClose')} onPress={onClose} />
          </>
        )}
      </div>
    </div>,
    document.body,
  );
}

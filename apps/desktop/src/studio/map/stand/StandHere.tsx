// STAND HERE (MAPS; Fable, next-wave-5-brief-dec24.md §3): the map goes, and she is at that place, at the height of a person's eyes, looking out over her own ground. A full window laid over the Board, which
// stays under it as she left it; Escape or the back mark takes it away. Drag to look round; the arrows, or a press on the ground ahead, to walk. Her places are named where they stand and in a row, each with
// how far it is by her ruler; four times of day; Save as Picture. Nothing is kept and nothing is sent. It draws only while something moves, never over thirty a second.
import { useEffect, useMemo, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react';
import { createPortal } from 'react-dom';
import { InkTip } from '../../../components/ink/InkTip';
import { liveBoxes } from '../../../store/boxTombstones';
import { useDeskLexicon } from '../../../store/deskLexicon';
import { triggerDownload } from '../../../store/download';
import { placeSign } from '../../../store/placeSigns';
import type { ThemeId } from '../../../store/theme';
import type { Box, Stroke } from '../../../types';
import { read } from '../../land/land';
import { farSaid, unitOf } from '../howlong/way';
import { landGrid } from '../looks/landGrid';
import { pictureName } from '../looks/pictureFile';
import { landPicture } from '../looks/savePicture';
import { scaleOf } from '../ruler';
import { eyeAt, groundHit, headingTo, heightAt, lookOut, standOn, step, walkOn, wetAt, type Pt, type Walk } from './walk';
import { signReach, TIMES, View, type Rgb, type Standing, type Time, type Tones } from './view';
import './stand.css';

export interface StandHereProps {
  held: string; cover?: string; look?: string; theme: ThemeId; name: string; boxes: readonly Box[]; strokes: readonly Stroke[];
  /** the place's Card */
  at: string; onBack: () => void;
}

/** each theme's own hour, the sky it is known by */
const HOUR: Record<ThemeId, Time> = { plateau: 'morning', flux: 'evening', nomad: 'night', machina: 'noon' };
const FAST = 70, SLOW = 16, TURN = 1.4;   // map units, and radians, a second
const around = (a: number): number => Math.atan2(Math.sin(a), Math.cos(a));

/** the theme's live colours, read as the page shows them */
function tonesNow(theme: ThemeId): Tones {
  const probe = document.createElement('span');
  document.body.appendChild(probe);
  const tone = (css: string, or: Rgb): Rgb => {
    probe.style.color = `rgb(${or.join(',')})`;
    probe.style.color = css;
    const said = getComputedStyle(probe).color, got = said.match(/-?[\d.]+(e-?\d+)?/g)?.map(Number);
    return got && got.length >= 3 ? (said.startsWith('color(') ? [got[0] * 255, got[1] * 255, got[2] * 255] : [got[0], got[1], got[2]]) : or;
  };
  const tones: Tones = { paper: tone('var(--paper)', [243, 237, 225]), desk: tone('var(--chrome-surface)', [28, 24, 20]), accent: tone(theme === 'flux' ? 'var(--flux-glow)' : 'var(--accent-rest)', [150, 160, 90]) };
  probe.remove();
  return tones;
}

interface Her { at: Pt; up: number; yaw: number; pitch: number }

export default function StandHere({ held, cover, look, theme, name, boxes, strokes, at, onBack }: StandHereProps) {
  const { t } = useDeskLexicon();
  const [state, setState] = useState<'going' | 'here' | 'failed'>('going');
  const [time, setTime] = useState<Time>(HOUR[theme]);
  const [saving, setSaving] = useState<'' | 'now' | 'failed'>('');
  const root = useRef<HTMLDivElement>(null), canvas = useRef<HTMLCanvasElement>(null), bar = useRef<HTMLDivElement>(null);
  const tags = useRef<(HTMLSpanElement | null)[]>([]), fars = useRef<(HTMLSpanElement | null)[]>([]), faces = useRef<(HTMLButtonElement | null)[]>([]), saidWas = useRef<string[]>([]);

  // her places, as their signs stand, nearest first; and her ruler's measure, where she has one
  const { places, mine, rows, scale } = useMemo(() => {
    const live = liveBoxes(boxes as Box[]);
    const all: Standing[] = live.flatMap((b) => {
      const sign = b.sourceEntryId ? null : placeSign(live, b);
      return sign && sign.kind !== 'words' ? [{ id: b.id, name: sign.name, kind: sign.kind, x: b.x * 1600, y: b.y * 1600 }] : [];
    });
    const here = all.find((p) => p.id === at) ?? null, far = (p: Standing) => (here ? Math.hypot(p.x - here.x, p.y - here.y) : 0);
    const measure = scaleOf(live, strokes), unit = measure ? unitOf(measure.unit) : null;
    return { places: all, mine: here, rows: all.filter((p) => p.name && p.id !== at).sort((a, b) => far(a) - far(b)), scale: measure && unit ? { length: measure.length * 1600, unit } : null };
  }, [boxes, strokes, at]);

  // everything that changes while she looks is kept here and written straight to the page: no drawing of the app's for a step or a turn
  const her = useRef<Her>({ at: { x: 800, y: 500 }, up: 0, yaw: 0, pitch: 0 });
  const live = useRef<{ walk: Walk; view: View } | null>(null);
  const moving = useRef<{ goal: Pt | null; speed: number; turn: number | null; keys: Set<string> }>({ goal: null, speed: FAST, turn: null, keys: new Set() });
  const raf = useRef(0), last = useRef(0);

  const label = () => {
    const it = live.current;
    if (!it) return;
    const { walk, view } = it, h = her.current, taken: { x0: number; y0: number; x1: number; y1: number }[] = [];
    const near = places.map((p, i) => ({ p, i, d: Math.hypot(p.x - h.at.x, p.y - h.at.y) })).sort((a, b) => a.d - b.d);
    for (const { p, i, d } of near) {
      const tag = tags.current[i];
      if (!tag) continue;
      const top = heightAt(walk, p.x, p.y) + (p.kind === 'tower' ? 13 : p.kind === 'city' ? 10 : 8), got = p.name && d > 14 ? view.seen(p.x, p.y, top) : null;
      if (!got) { tag.style.display = 'none'; continue; }
      tag.style.display = '';
      const w = tag.offsetWidth, hgt = tag.offsetHeight, box = { x0: got.x - w / 2, y0: got.y - hgt, x1: got.x + w / 2, y1: got.y };
      if (taken.some((o) => box.x0 < o.x1 && box.x1 > o.x0 && box.y0 < o.y1 && box.y1 > o.y0)) { tag.style.display = 'none'; continue; }
      taken.push(box);
      tag.style.transform = `translate(${Math.round(box.x0)}px, ${Math.round(box.y0)}px)`;
      // a hill between: the name is still hers to find, more faintly
      const eye = { x: h.at.x, y: h.at.y, z: h.up }, dx = p.x - eye.x, dy = p.y - eye.y, dz = top - eye.z, len = Math.hypot(dx, dy, dz) || 1;
      const hit = groundHit(walk, eye, { x: dx / len, y: dy / len, z: dz / len }, d);
      if (hit && Math.hypot(hit.x - eye.x, hit.y - eye.y) < d - 8) tag.dataset.far = ''; else delete tag.dataset.far;
    }
    rows.forEach((p, i) => {
      const span = fars.current[i], face = faces.current[i];
      if (span && scale) { const said = farSaid((Math.hypot(p.x - h.at.x, p.y - h.at.y) / scale.length) * scale.unit.per, scale.unit); if (saidWas.current[i] !== said) { saidWas.current[i] = said; span.textContent = said; } }
      face?.setAttribute('aria-pressed', String(Math.abs(around(headingTo(h.at, p) - h.yaw)) < 0.09));
    });
  };

  const draw = () => { const it = live.current; if (!it) return; const h = her.current; it.view.draw(h.at, h.up, h.yaw, h.pitch); label(); };

  const frame = (now: number) => {
    raf.current = 0;
    const it = live.current;
    if (!it) return;
    if (now - last.current < 1000 / 30 - 2) { raf.current = requestAnimationFrame(frame); return; }
    const dt = Math.min(0.25, (now - last.current) / 1000), h = her.current, m = moving.current, { walk } = it;   // a slow machine walks as fast, in longer steps
    last.current = now;
    if (m.keys.has('ArrowLeft')) { h.yaw -= TURN * dt; m.turn = null; }
    if (m.keys.has('ArrowRight')) { h.yaw += TURN * dt; m.turn = null; }
    const along = (m.keys.has('ArrowUp') ? 1 : 0) - (m.keys.has('ArrowDown') ? 1 : 0);
    if (along) { m.goal = null; h.at = step(walk, h.at, along > 0 ? h.yaw : h.yaw + Math.PI, SLOW * dt); }
    if (m.goal) {
      const d = Math.hypot(m.goal.x - h.at.x, m.goal.y - h.at.y), was = h.at;
      h.at = step(walk, h.at, headingTo(h.at, m.goal), Math.min(d, m.speed * dt));
      if (d - m.speed * dt < 0.5 || (h.at.x === was.x && h.at.y === was.y)) m.goal = null;
    }
    if (m.turn !== null) { const off = around(m.turn - h.yaw); if (Math.abs(off) < 0.008) { h.yaw = m.turn; m.turn = null; } else h.yaw += off * Math.min(1, dt * 7); }
    const up = eyeAt(walk, h.at);
    h.up += (up - h.up) * Math.min(1, dt * 10);
    const settling = Math.abs(up - h.up) > 0.02;
    if (!settling) h.up = up;
    draw();
    if (m.keys.size || m.goal || m.turn !== null || settling) raf.current = requestAnimationFrame(frame);
  };
  const kick = () => { if (!raf.current && live.current) { last.current = performance.now() - 34; raf.current = requestAnimationFrame(frame); } };

  // she goes there: the land, its picture as the look in force paints it, and the view; all of it let go when she comes back
  useEffect(() => {
    let gone = false;
    const back = document.activeElement as HTMLElement | null;
    root.current?.focus();
    void (async () => {
      const land = read(held);
      if (!land || !mine) throw new Error('no land');
      await new Promise((r) => setTimeout(r, 30));   // "One moment…" is painted before the ground is worked out
      const walk = walkOn(landGrid(land));
      const picture = await landPicture({ held, cover, look, theme, name, boxes, strokes }, 2048, 1280);
      if (gone) return;
      if (!picture || !canvas.current) throw new Error('no picture');
      const where = standOn(walk, mine) ?? { x: mine.x, y: mine.y }, yaw = lookOut(walk, where), out = signReach(mine.kind) + 5;
      const start = standOn(walk, { x: where.x + Math.cos(yaw) * out, y: where.y + Math.sin(yaw) * out }) ?? where;
      her.current = { at: start, up: eyeAt(walk, start), yaw, pitch: 0.035 };
      const view = new View(canvas.current, walk, land, cover, picture, places, theme, tonesNow(theme), start);
      live.current = { walk, view };
      view.setTime(HOUR[theme]);
      setState('here');
    })().catch(() => { if (!gone) setState('failed'); });
    return () => {
      gone = true;
      cancelAnimationFrame(raf.current); raf.current = 0;
      live.current?.view.dispose(); live.current = null;
      if (back?.isConnected) back.focus();
    };
  }, []);   // eslint-disable-line react-hooks/exhaustive-deps -- she stands once, on the land as it was when she pressed

  // the window's size, the time of day, and the first picture
  useEffect(() => {
    if (state !== 'here') return;
    const fit = () => { const it = live.current; if (!it) return; it.view.size(window.innerWidth, window.innerHeight, Math.min(1.5, window.devicePixelRatio || 1)); draw(); };
    fit();
    window.addEventListener('resize', fit);
    return () => window.removeEventListener('resize', fit);
  }, [state]);   // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { const it = live.current; if (state !== 'here' || !it) return; it.view.setTime(time); draw(); }, [time, state]);   // eslint-disable-line react-hooks/exhaustive-deps

  // her keys, while she stands here: Escape back, the arrows to walk and turn, Tab among these marks; nothing reaches the Board under it
  useEffect(() => {
    const arrows = ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'];
    const down = (e: KeyboardEvent) => {
      e.stopPropagation();
      if (e.key === 'Escape') { e.preventDefault(); onBack(); return; }
      if (e.key === 'Tab') {
        const stops = [...(root.current?.querySelectorAll<HTMLElement>('button:not([disabled])') ?? [])];
        if (!stops.length) return;
        e.preventDefault();
        const i = stops.indexOf(document.activeElement as HTMLElement);
        stops[(i < 0 ? (e.shiftKey ? stops.length - 1 : 0) : (i + (e.shiftKey ? -1 : 1) + stops.length) % stops.length)].focus();
        return;
      }
      if (arrows.includes(e.key)) { e.preventDefault(); moving.current.keys.add(e.key); kick(); }
    };
    const up = (e: KeyboardEvent) => { moving.current.keys.delete(e.key); };
    const away = () => moving.current.keys.clear();
    window.addEventListener('keydown', down, true);
    window.addEventListener('keyup', up, true);
    window.addEventListener('blur', away);
    return () => { window.removeEventListener('keydown', down, true); window.removeEventListener('keyup', up, true); window.removeEventListener('blur', away); };
  }, [onBack]);   // eslint-disable-line react-hooks/exhaustive-deps

  // a drag looks round; a press on the ground ahead walks her there
  const dragging = useRef<{ x: number; y: number; yaw: number; pitch: number; moved: boolean } | null>(null);
  const press = (e: ReactPointerEvent<HTMLCanvasElement>) => {
    if (e.button !== 0 || !live.current) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    dragging.current = { x: e.clientX, y: e.clientY, yaw: her.current.yaw, pitch: her.current.pitch, moved: false };
  };
  const drag = (e: ReactPointerEvent<HTMLCanvasElement>) => {
    const d = dragging.current;
    if (!d) return;
    const dx = e.clientX - d.x, dy = e.clientY - d.y, per = 2.2 / Math.max(600, window.innerWidth);
    if (!d.moved && Math.hypot(dx, dy) < 5) return;
    d.moved = true;
    moving.current.turn = null;
    her.current.yaw = d.yaw - dx * per;
    her.current.pitch = Math.max(-0.5, Math.min(0.55, d.pitch + dy * per));
    kick();
  };
  const release = (e: ReactPointerEvent<HTMLCanvasElement>) => {
    const d = dragging.current, it = live.current;
    dragging.current = null;
    if (!d || d.moved || !it) return;
    const box = e.currentTarget.getBoundingClientRect(), h = her.current;
    const hit = groundHit(it.walk, { x: h.at.x, y: h.at.y, z: h.up }, it.view.sight(e.clientX - box.left, e.clientY - box.top), 420);
    if (!hit || wetAt(it.walk, hit.x, hit.y)) return;
    moving.current.goal = hit;
    moving.current.speed = Math.max(SLOW, Math.min(FAST, Math.hypot(hit.x - h.at.x, hit.y - h.at.y) / 1.6));
    kick();
  };

  const face = (p: Standing) => { moving.current.turn = headingTo(her.current.at, p); her.current.pitch = 0.035; kick(); };

  // the view as it is now, at the window's size, with her places' names as they stand on it
  const save = () => {
    const it = live.current, cv = canvas.current;
    if (!it || !cv || saving === 'now') return;
    setSaving('now');
    const out = document.createElement('canvas');
    out.width = cv.width; out.height = cv.height;
    const to = out.getContext('2d')!, k = cv.width / cv.clientWidth;
    draw();
    to.drawImage(cv, 0, 0);
    to.textAlign = 'center';
    to.lineJoin = 'round';
    const halo = getComputedStyle(root.current!).backgroundColor;   // the room's own ground behind each name
    for (const [i, tag] of tags.current.entries()) {
      if (!tag || !places[i] || tag.style.display === 'none') continue;
      const r = tag.getBoundingClientRect(), css = getComputedStyle(tag);
      to.globalAlpha = tag.dataset.far === undefined ? 1 : 0.6;
      to.font = `${css.fontWeight} ${parseFloat(css.fontSize) * k}px ${css.fontFamily}`;
      to.strokeStyle = halo; to.lineWidth = 5 * k; to.fillStyle = css.color;
      const x = (r.left + r.width / 2) * k, y = (r.bottom - r.height * 0.25) * k;
      to.strokeText(places[i].name, x, y);
      to.fillText(places[i].name, x, y);
    }
    out.toBlob((blob) => {
      if (!blob) { setSaving('failed'); return; }
      void blob.arrayBuffer().then((bytes) => setSaving(triggerDownload(pictureName(mine?.name ? `${name}, ${mine.name}` : name, new Date()), new Uint8Array(bytes), 'image/png') ? '' : 'failed'));
    }, 'image/png');
  };

  const icon = (d: string) => <svg viewBox="0 0 20 20" width="22" height="22" fill="currentColor" aria-hidden="true"><path d={d} /></svg>;
  const SKIES: Record<Time, [string, 'standMorning' | 'standNoon' | 'standEvening' | 'standNight']> = {
    morning: ['M2 15h16v1.7H2ZM10 6.4a5 5 0 0 1 4.9 6.6H5.1A5 5 0 0 1 10 6.4ZM9.2 1.8h1.6v3H9.2ZM2.9 5.2 4 4.1l2.1 2.1L5 7.3Zm13-1.1 1.1 1.1-2.1 2.1-1.1-1.1Z', 'standMorning'],
    noon: ['M10 5.4a4.6 4.6 0 1 1 0 9.2 4.6 4.6 0 0 1 0-9.2ZM9.2 1h1.6v3H9.2Zm0 15h1.6v3H9.2ZM1 9.2h3v1.6H1Zm15 0h3v1.6h-3ZM3.2 4.3l1.1-1.1 2.1 2.1-1.1 1.1Zm10.4 10.4 1.1-1.1 2.1 2.1-1.1 1.1ZM3.2 15.7l2.1-2.1 1.1 1.1-2.1 2.1ZM13.6 5.3l2.1-2.1 1.1 1.1-2.1 2.1Z', 'standNoon'],
    evening: ['M2 13.4h16v1.7H2Zm3 3.3h10v1.6H5ZM4.6 11.6a5.6 5.6 0 0 1 10.8 0Z', 'standEvening'],
    night: ['M13.6 2.6a7.8 7.8 0 1 0 3.8 11.7A8.6 8.6 0 0 1 13.6 2.6Z', 'standNight'],
  };

  return createPortal(
    <div ref={root} className="wz-stand" role="dialog" aria-modal="true" aria-label={mine?.name ? `${t('standHere')}: ${mine.name}` : t('standHere')} tabIndex={-1} data-stand="" data-state={state} data-time={time}
      onPointerDown={(e) => e.stopPropagation()} onClick={(e) => e.stopPropagation()} onDoubleClick={(e) => e.stopPropagation()} onContextMenu={(e) => { e.preventDefault(); e.stopPropagation(); }} onWheel={(e) => e.stopPropagation()}>
      <canvas ref={canvas} className="wz-stand-view" data-stand-view="" onPointerDown={press} onPointerMove={drag} onPointerUp={release} onPointerCancel={() => { dragging.current = null; }} />
      {places.map((p, i) => <span key={p.id} ref={(el) => { tags.current[i] = el; }} className="wz-stand-name" data-stand-name="" aria-hidden="true" style={{ display: 'none' }}>{p.name}</span>)}
      <div ref={bar} className="wz-stand-bar" data-stand-bar="">
        <button type="button" data-stand-back="" aria-label={t('standBack')} data-tip={t('standBack')} onClick={onBack}>{icon('M9 3 2 10l7 7v-4h9V7H9Z')}</button>
        {state !== 'here' ? <span className="wz-stand-line" role="status">{t(state === 'failed' ? 'standFailed' : 'standGoing')}</span> : <>
          {rows.length > 0 && <span className="wz-stand-places">
            {rows.map((p, i) => (
              <button key={p.id} type="button" data-stand-face={p.id} aria-pressed="false" ref={(el) => { faces.current[i] = el; }} onClick={() => face(p)}>
                <span>{p.name}</span>{scale && <span className="wz-stand-far" ref={(el) => { fars.current[i] = el; }} />}
              </button>
            ))}
          </span>}
          <span className="wz-stand-times">
            {TIMES.map((k) => <button key={k} type="button" data-stand-time={k} aria-pressed={time === k} aria-label={t(SKIES[k][1])} data-tip={t(SKIES[k][1])} onClick={() => setTime(k)}>{icon(SKIES[k][0])}</button>)}
          </span>
          <button type="button" data-stand-save="" disabled={saving === 'now'} aria-label={t('mapSavePicture')} data-tip={t('mapSavePicture')} onClick={save}>
            {icon('M2.5 5h3l1.4-2h6.2l1.4 2h3v12h-15Zm7.5 2.6a3.4 3.4 0 1 0 0 6.8 3.4 3.4 0 0 0 0-6.8Z')}
            {saving === 'failed' && <span className="wz-stand-line">{t('mapSaveFailed')}</span>}
          </button>
        </>}
      </div>
      <InkTip root={bar} />
    </div>,
    document.body,
  );
}

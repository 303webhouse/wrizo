// THE WEB, ONE MORE VIEW OF A BOARD (VISUAL-B; links-web-index-brief-dec24.md, A; the drawing G24). Her Cards as dots and every tie the app already knows between them (graph.ts), stood where layout.ts puts them,
// drawn by the theme's own hand (hands.ts). The frame draws what is the same everywhere: the faces, the names, the presses, the small panel of an open dot, and the drag and zoom, which last for this visit only.
// NOTHING NEW IS SAVED: not the Web, not where a dot stands. Fewer than two ties, and it says how to make one instead of showing a picture that isn't there.
import { useEffect, useLayoutEffect, useMemo, useRef, useState, type PointerEvent as Press } from 'react';
import type { Box } from '../../types';
import { useDeskLexicon } from '../../store/deskLexicon';
import { useTheme } from '../../store/theme';
import { useFileUrl } from '../../store/useFileUrl';
import { cardForms, linesOf, mentionsOf } from '../../store/mentions';
import { KeptFigure } from '../../reorg/KeptFigure';
import { saidScope } from '../../reorg/whereSaidRead';
import { webOf, type Web, type WebCard } from './graph';
import { placeNames, webLayout, type At, type NameBox } from './layout';
import { FACE_R, HANDS, type WebDot, type WebHand } from './hands';
import { WebStart } from './WebStart';
import './web.css';

// the face in a dot: her picture, or a person kept from the tray (PRESETS-B's figure, head and shoulders, on her paper)
function Face({ id, file, kept, of, name, x, y, quiet, square, scale }: { id: string; file?: string; kept?: unknown; of: string; name: string; x: number; y: number; quiet: boolean; square: boolean; scale: number }) {
  const url = useFileUrl(file), r = FACE_R * scale - 2.5, clip = `wzweb-${id.replace(/[^a-zA-Z0-9]/g, '')}`;
  if (!url && !kept) return null;
  const shape = square ? <rect x={x - r} y={y - r} width={2 * r} height={2 * r} /> : <circle cx={x} cy={y} r={r} />;
  return (
    <g className={quiet ? 'wz-web-quiet' : undefined} data-web-face={kept ? 'kept' : 'picture'}>
      <clipPath id={clip}>{shape}</clipPath>
      {kept ? (
        <g clipPath={`url(#${clip})`}>
          <rect className="wz-web-paper" x={x - r} y={y - r} width={2 * r} height={2 * r} />
          <svg x={x - r} y={y - r} width={2 * r} height={2 * r}>
            <KeptFigure value={kept} of={of} head fallback={<text className="wz-web-initial" x="50%" y="50%" textAnchor="middle" dominantBaseline="central">{(name.trim().replace(/^the\s+/i, '')[0] ?? '·').toUpperCase()}</text>} />
          </svg>
        </g>
      ) : <image href={url!} x={x - r} y={y - r} width={2 * r} height={2 * r} preserveAspectRatio="xMidYMid slice" clipPath={`url(#${clip})`} />}
    </g>
  );
}

// is it night in this theme's room? Nomad's has a name of its own
function isNight(): boolean {
  const root = document.documentElement;
  if (root.getAttribute('data-theme') === 'nomad') return root.getAttribute('data-nomad-room') === 'dark';
  if (root.getAttribute('data-theme') === 'volant') return root.getAttribute('data-fugue-room') === 'night';
  return root.getAttribute('data-page') === 'dark' || root.getAttribute('data-arbor2-room') === 'night';
}

// the Cards a Web shows: all of them, or the open one and what it is tied to
const around = (web: Web, open: string): Set<string> => new Set([open, ...web.ties.filter((t) => t.includes(open)).map(([a, b]) => (a === open ? b : a))]);

export default function WebView({ boxes, boardId, onOpen, onTie, onAdd }: { boxes: Box[]; boardId: string; onOpen: (cardId: string) => void; /** a tie between two of them, as the Board's own line makes it */ onTie: (a: string, b: string) => void; onAdd?: () => void }) {
  const { t } = useDeskLexicon();
  const theme = useTheme();
  const [hand, setHand] = useState<{ theme: string; hand: WebHand } | null>(null);
  useEffect(() => {
    let live = true;
    void HANDS[theme]?.().then((m) => { if (live) setHand({ theme, hand: m.default }); });
    return () => { live = false; };
  }, [theme]);
  // the room can turn while she looks (Nomad's sky does it by itself), so it is listened for, not read once (NOMAD, Dec 24)
  const [night, setNight] = useState(isNight);
  useEffect(() => {
    const again = () => setNight(isNight());
    again();
    const watch = new MutationObserver(again);
    watch.observe(document.documentElement, { attributes: true, attributeFilter: ['data-page', 'data-arbor2-room', 'data-nomad-room', 'data-fugue-room', 'data-theme'] });
    return () => watch.disconnect();
  }, []);

  const web = useMemo(() => webOf(boxes, boardId), [boxes, boardId]);
  const [open, setOpen] = useState<string | null>(null);
  const [only, setOnly] = useState(false);
  const [tying, setTying] = useState<string | null>(null);   // "Tie to Another" pressed on an open dot: the next dot she presses is tied to it
  const [over, setOver] = useState<string | null>(null);   // the dot under her pointer: a name with no free place comes to it
  const here = open && web.cards.some((c) => c.id === open) ? open : null;
  const shown = useMemo<Web>(() => {
    if (!only || !here) return web;
    const keep = around(web, here);
    return { cards: web.cards.filter((c) => keep.has(c.id)), ties: web.ties.filter(([a, b]) => keep.has(a) && keep.has(b)) };
  }, [web, only, here]);

  // the sheet: the width it is given, and down to the window's foot
  const root = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState<{ w: number; h: number; font: number; family: string } | null>(null);
  useLayoutEffect(() => {
    const el = root.current;
    if (!el) return;
    const measure = () => {
      const r = el.getBoundingClientRect(), style = getComputedStyle(el);
      // the frame may give the Board a height of its own, shorter than the window: the sheet keeps inside it, or its lowest name is cut off
      const space = el.parentElement ? el.parentElement.getBoundingClientRect().bottom - r.top : 0;
      setSize({ w: Math.round(r.width), h: Math.max(420, Math.round(Math.min(window.innerHeight - r.top - 20, space > 420 ? space : Infinity))), font: parseFloat(style.fontSize) || 13.5, family: style.fontFamily });
    };
    measure();
    const watch = new ResizeObserver(measure);
    watch.observe(el);
    window.addEventListener('resize', measure);
    return () => { watch.disconnect(); window.removeEventListener('resize', measure); };
  }, [theme, hand]);

  const info = useMemo(() => new Map(shown.cards.map((c) => [c.id, c])), [shown]);
  const scale = size && size.w >= 1800 ? 1.35 : 1;   // 2560 first: a mark grows with a wide sheet
  const reach = (id: string): number => { const c = info.get(id); return c && hand ? hand.hand.reach({ kind: c.kind, ties: c.ties, face: !!(c.picture || c.kept) }, night, scale) : 8; };
  const ready = !!size && !!hand && hand.theme === theme && web.ties.length >= 2;
  // a hand may draw a mark larger by day than by night: a dot is given room for the larger, so that it stands in the same place in both; its name goes by the mark that is there
  const roomFor = (id: string): number => { const c = info.get(id); return c && hand ? Math.max(...[true, false].map((n) => hand.hand.reach({ kind: c.kind, ties: c.ties, face: !!(c.picture || c.kept) }, n, scale))) : 8; };
  const key = ready ? JSON.stringify([theme, night, size!.w, size!.h, size!.font, shown.cards.map((c) => [c.id, c.ties, !!(c.picture || c.kept), c.name]), shown.ties]) : '';
  const planned = useMemo(() => {
    if (!ready) return null;
    const at = webLayout(shown.cards, shown.ties, roomFor, size!.w, size!.h);
    const pen = document.createElement('canvas').getContext('2d');
    if (pen) pen.font = `500 ${size!.font}px ${size!.family}`;
    const widths = new Map(shown.cards.map((c) => [c.id, c.name ? Math.ceil((pen?.measureText(c.name).width ?? c.name.length * size!.font * 0.55) * 1.04) + 4 : 0]));
    const names = placeNames(shown.cards, at, reach, (id) => widths.get(id) ?? 0, Math.round(size!.font * 1.3), size!.w, size!.h);
    return { at, names, widths };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  // hers for this visit: where she dragged a dot, and how close she stands
  const [moved, setMoved] = useState<Record<string, At>>({});
  const [view, setView] = useState({ k: 1, x: 0, y: 0 });
  useEffect(() => { setMoved({}); setView({ k: 1, x: 0, y: 0 }); setOpen(null); setOnly(false); }, [boardId]);
  useEffect(() => { setView({ k: 1, x: 0, y: 0 }); }, [only]);
  useEffect(() => {
    if (!here) return;
    const esc = (e: KeyboardEvent) => { if (e.key === 'Escape' && !document.querySelector('.board-popup-backdrop')) { setOpen(null); setOnly(false); } };
    window.addEventListener('keydown', esc);
    return () => window.removeEventListener('keydown', esc);
  }, [here]);
  const sheet = useRef<SVGSVGElement>(null);
  useEffect(() => {
    const el = sheet.current;
    if (!el) return;
    const wheel = (e: WheelEvent) => {
      e.preventDefault();
      const r = el.getBoundingClientRect(), px = e.clientX - r.left, py = e.clientY - r.top;
      setView((v) => { const k = Math.min(3, Math.max(0.5, v.k * Math.exp(-e.deltaY * 0.0016))); return { k, x: px - ((px - v.x) * k) / v.k, y: py - ((py - v.y) * k) / v.k }; });
    };
    el.addEventListener('wheel', wheel, { passive: false });
    return () => el.removeEventListener('wheel', wheel);
  }, [ready]);
  const held = useRef<{ id: string | null; x: number; y: number; from: At; went: boolean } | null>(null);
  const frame = useRef(0);
  useEffect(() => () => cancelAnimationFrame(frame.current), []);
  const down = (e: Press<SVGSVGElement>) => {
    if (e.button !== 0) return;
    const id = (e.target as Element).closest('[data-web-dot]')?.getAttribute('data-web-dot') ?? null;
    held.current = { id, x: e.clientX, y: e.clientY, from: id ? moved[id] ?? planned!.at.get(id)! : { x: view.x, y: view.y }, went: false };
    e.currentTarget.setPointerCapture(e.pointerId);
  };
  const move = (e: Press<SVGSVGElement>) => {
    const h = held.current;
    if (!h) return;
    const dx = e.clientX - h.x, dy = e.clientY - h.y;
    if (!h.went && dx * dx + dy * dy < 16) return;
    h.went = true;
    cancelAnimationFrame(frame.current);   // one drawing a frame, at her pointer's last place
    frame.current = requestAnimationFrame(() => {
      if (h.id) { const id = h.id; setMoved((m) => ({ ...m, [id]: { x: h.from.x + dx / view.k, y: h.from.y + dy / view.k } })); }
      else setView((v) => ({ ...v, x: h.from.x + dx, y: h.from.y + dy }));
    });
  };
  const up = () => {
    const h = held.current;
    held.current = null;
    if (!h || h.went) return;
    if (tying) { if (h.id && h.id !== tying) onTie(tying, h.id); setTying(null); setOpen(h.id ?? tying); return; }
    setOpen(h.id);
    if (!h.id) setOnly(false);
  };

  // the open Card's Pages, read when she opens it
  const named = useMemo(() => {
    if (!here) return 0;
    const scope = saidScope(boardId, t('reorgUntitled'));
    const found = scope && cardForms(scope.boards, boardId, here);
    return scope && found ? new Set(linesOf(mentionsOf({ name: found.card.name, also: found.card.also }, scope.pages, [...found.others, ...(found.card.parts ?? [])])).map((l) => l.page)).size : 0;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [here, boardId]);

  const card = here ? info.get(here) ?? null : null;
  // the legend: her kinds by their own names; those that share the color of 'other' share its line
  const kinds = [...web.cards.reduce((m, c) => (c.kindName ? m.set(c.kind, (m.get(c.kind) ?? new Set<string>()).add(c.kindName)) : m), new Map<WebCard['kind'], Set<string>>())];
  const label = (c: WebCard) => `${c.name} · ${t(c.ties === 1 ? 'webTieOne' : 'webTies').replace('{n}', String(c.ties))}`;

  // THE DRAWING, worked out again only when a dot, a name or what is lit changes: a pan or a zoom moves the group it stands in and nothing else
  const scene = useMemo(() => {
    if (!planned || !ready) return null;
    const dots: WebDot[] = shown.cards.flatMap((c) => { const p = moved[c.id] ?? planned.at.get(c.id); return p ? [{ id: c.id, x: p.x, y: p.y, kind: c.kind, ties: c.ties, face: !!(c.picture || c.kept) }] : []; });
    const lit = here ? around(web, here) : null;
    const names = dots.flatMap((d) => {
      const n = planned.names.get(d.id), home = planned.at.get(d.id)!;
      if (n) { const dx = d.x - home.x, dy = d.y - home.y; return [{ id: d.id, x: n.x + dx, y: n.y + dy, anchor: n.anchor, box: { l: n.box.l + dx, r: n.box.r + dx, t: n.box.t + dy, b: n.box.b + dy } as NameBox, waits: false }]; }
      const y = d.y + reach(d.id) + size!.font * 1.05, wide = planned.widths.get(d.id) ?? 0;
      return wide ? [{ id: d.id, x: d.x, y, anchor: 'middle' as const, box: { l: d.x - wide / 2, r: d.x + wide / 2, t: y - size!.font, b: y + 4 }, waits: true }] : [];
    });
    return (
      <>
        {hand!.hand.draw({ dots, ties: shown.ties, names: names.filter((n) => !n.waits).map((n) => n.box), open: here, lit, night, scale })}
        {dots.filter((d) => d.face).map((d) => { const c = info.get(d.id)!; return <Face key={d.id} id={d.id} file={c.picture} kept={c.kept} of={boardId} name={c.name} x={d.x} y={d.y} quiet={!!lit && !lit.has(d.id)} square={theme === 'flux'} scale={scale} />; })}
        {names.map((n) => <text key={n.id} className={`wz-web-name${n.waits && n.id !== over ? ' wz-web-waits' : ''}${n.id === here ? ' wz-web-name-open' : ''}${lit ? (lit.has(n.id) ? ' wz-web-name-lit' : ' wz-web-quiet') : ''}`} data-web-name={n.id} x={n.x} y={n.y} textAnchor={n.anchor}>{info.get(n.id)!.name}</text>)}
        {dots.map((d) => {
          const c = info.get(d.id)!;
          return <circle key={d.id} className="wz-web-press" data-web-dot={d.id} data-web-ties={c.ties} data-web-kind={c.kind} cx={d.x} cy={d.y} r={Math.max(13, reach(d.id))} tabIndex={0} role="button" aria-label={label(c)} aria-pressed={d.id === here}
            onPointerEnter={() => setOver(d.id)} onPointerLeave={() => setOver(null)} onFocus={() => setOver(d.id)} onBlur={() => setOver(null)}
            onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setOpen(d.id); } }} />;
        })}
      </>
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [planned, moved, here, over, night, theme, scale, shown, web, t]);

  return (
    <div className="wz-web" ref={root} data-web="">
      {web.ties.length < 2 ? <WebStart boxes={boxes} onTie={onTie} onAdd={onAdd} /> : (
        <>
          <svg ref={sheet} className="wz-web-sheet" width={size?.w ?? 0} height={size?.h ?? 0} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={() => { held.current = null; }} data-web-sheet="">
            <g transform={`translate(${view.x} ${view.y}) scale(${view.k})`}>
              {scene}
            </g>
          </svg>
          {kinds.length > 0 && (
            <div className="wz-web-legend" aria-hidden="true">
              {kinds.map(([kind, names_]) => <span key={kind} className={`wz-web-k-${kind}`}><i />{[...names_].join(' · ')}</span>)}
            </div>
          )}
          {card && (
            <div className="wz-web-panel" role="group" aria-label={card.name} data-web-panel="">
              <strong>{card.name}</strong>
              <span>{t(card.ties === 1 ? 'webTieOne' : 'webTies').replace('{n}', String(card.ties))} · {t(named === 0 ? 'webNamedNone' : named === 1 ? 'webNamedOne' : 'webNamed').replace('{n}', String(named))}</span>
              <span className="wz-web-acts">
                <button type="button" data-web-open="" onClick={() => onOpen(card.id)}>{t('webOpenCard')}</button>
                <button type="button" data-web-tie="" aria-pressed={tying === card.id} onClick={() => setTying((was) => (was ? null : card.id))}>{t(tying === card.id ? 'webTieNow' : 'webTieTo')}</button>
                <button type="button" data-web-only="" aria-pressed={only} onClick={() => setOnly((o) => !o)}>{t(only ? 'webAll' : 'webOnly')}</button>
              </span>
            </div>
          )}
        </>
      )}
    </div>
  );
}

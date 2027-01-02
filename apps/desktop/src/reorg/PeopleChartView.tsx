import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from 'react';
import { useDeskLexicon } from '../store/deskLexicon';
import { getJournalEntry } from '../store/persistence';
import { boardName } from '../store/entryText';
import { peopleChart, placeRows, byBorn, type Gap, type Seat } from '../store/peopleChart';
import { sizeAt } from '../store/sizeAt';
import { useFileUrl } from '../store/useFileUrl';
import { KeptFigure } from './KeptFigure';
import type { Box } from '../types';
import type { DeskTermId } from '../store/lexicon/terms';
import { pictureOfSlot } from '../store/ownPicture';

// THE PEOPLE CHART (PRESETS-B; Part C; Fable, Dec 22, 4:21 pm: world-a 02 to 04, Nick's eight defaults; 5:32 pm: seven to bring it to the drawings). A third view mark on a People Board, beside the grid and the
// rows: Family and Houses. Drawn from the links she set (store/peopleChart.ts), never saved, never guessed. A press on anyone opens their Card at the chart's right. "No Parent Yet" and "No House Yet" stand under
// the chart, a loop in a strip of its own.

const GAP_WORD: Record<Gap, DeskTermId> = { trash: 'chartGapTrash', gone: 'chartGapGone', elsewhere: 'chartGapElsewhere' };

/** Where the open Card stands: at the chart's right, from the window's edges. Absent where there is no room (it is then the ordinary pop-up). */
export interface Beside { top: number; right: number; width: number }
const BESIDE_FROM = 1200;

const initialOf = (name: string): string => (name.trim().replace(/^the\s+/i, '')[0] ?? '·').toUpperCase();

function Face({ file, name, kept, of }: { file?: string; name: string; /** the Portrait's own value: a person kept from the tray is drawn head and shoulders */ kept?: unknown; of?: string }) {
  const url = useFileUrl(file);
  const own = url ? <img className="wz-pc-face" src={url} alt="" draggable={false} /> : <span className="wz-pc-face wz-pc-initial" aria-hidden="true">{initialOf(name)}</span>;
  return <KeptFigure value={kept} of={of} head className="wz-pc-face" fallback={own} />;
}

function useWindowWidth(): number {
  const [w, setW] = useState(() => window.innerWidth);
  useEffect(() => {
    const on = () => setW(window.innerWidth);
    window.addEventListener('resize', on);
    return () => window.removeEventListener('resize', on);
  }, []);
  return w;
}

export function PeopleChartView({ boxes, boardId, open, onOpen }: { boxes: Box[]; boardId: string; open: string | null; onOpen: (cardId: string, beside?: Beside) => void }) {
  const { t } = useDeskLexicon();
  const [mode, setMode] = useState<'family' | 'houses'>('family');
  const winW = useWindowWidth();
  // the drawn sizes, 1366 then 2560 (world-a 02 and 03)
  const size = { box: sizeAt(winW, 196, 300), mate: sizeAt(winW, 28, 176), gap: sizeAt(winW, 44, 200) };
  const cardW = sizeAt(winW, 322, 540);
  const vars = { '--pc-box': `${size.box}px`, '--pc-box-h': `${sizeAt(winW, 60, 94)}px`, '--pc-face': `${sizeAt(winW, 50, 84)}px`, '--pc-mate': `${size.mate}px`, '--pc-row-gap': `${sizeAt(winW, 90, 200)}px`,
    '--pc-card': `${cardW}px`, '--pc-column': `${sizeAt(winW, 300, 572)}px`, '--pc-column-gap': `${sizeAt(winW, 24, 40)}px`, '--pc-member-face': `${sizeAt(winW, 42, 54)}px`, '--pc-crest': `${sizeAt(winW, 56, 72)}px`, '--pc-arrow': `${sizeAt(winW, 34, 52)}px` } as Record<string, string>;

  // the Board's list as saved, deleted Cards in place, so a gap can say "In the Trash" rather than "Gone" (the editor holds the live Cards alone)
  const stored = getJournalEntry(boardId)?.boxes ?? [];
  const live = new Set(boxes.map((b) => b.id));
  const chart = peopleChart(boxes.concat(stored.filter((b) => (b.deletedAt || b.purgedAt) && !live.has(b.id))), boardId);
  const card = new Map(boxes.map((b) => [b.id, b]));
  const name = (id: string) => boardName(card.get(id)?.text ?? '', '—');
  const born = (id: string) => { const v = card.get(id)?.fields?.born; return typeof v === 'string' ? v : undefined; };
  const linkedFile = (id: string, field: string) => pictureOfSlot(card.get(id)?.fields?.[field], (e, b) => (e === boardId ? card.get(b) : undefined));
  const houseOf = new Map<string, string>();
  for (const h of chart.houses) if (!h.gap) for (const p of h.people) if (!houseOf.has(p)) houseOf.set(p, h.card);
  const seated = new Set(chart.rows.flat(2).map((s) => s.card));

  const root = useRef<HTMLDivElement>(null);
  const scroller = useRef<HTMLDivElement>(null);
  const isOpen = !!open && winW >= BESIDE_FROM;
  const [keep, setKeep] = useState(0);   // how much of the chart's right the open Card takes
  const press = (id: string) => {
    if (winW < BESIDE_FROM || !root.current || !scroller.current) { onOpen(id); return; }
    // the Card stands a little past the chart's own edge, so a drawn family still fits beside it at 1366
    const edge = root.current.getBoundingClientRect().right, right = Math.max(8, Math.round(winW - edge) - 16);
    setKeep(Math.max(0, Math.round(edge - (winW - right - cardW)) + 12));
    onOpen(id, { top: Math.round(scroller.current.getBoundingClientRect().top), right, width: cardW });
  };
  const openMark = (id: string) => (open === id ? { 'data-open-card': '' } : {});
  // the one pressed stays wholly in view beside their own Card (Fable, Dec 26: at 1366 the box at a family's right end stood half under it)
  useEffect(() => {
    if (!isOpen) return;
    const frame = requestAnimationFrame(() => {
      const view = scroller.current, box = view?.querySelector<HTMLElement>('[data-open-card]');
      if (!view || !box) return;
      const v = view.getBoundingClientRect(), b = box.getBoundingClientRect();
      if (b.right > v.right - 8) view.scrollLeft += b.right - v.right + 12;
      else if (b.left < v.left + 8) view.scrollLeft -= v.left + 12 - b.left;
    });
    return () => cancelAnimationFrame(frame);
  }, [open, isOpen, keep]);

  const person = (id: string) => {
    const house = houseOf.get(id);
    return (
      <button type="button" className="wz-pc-seat" data-chart-card={id} {...openMark(id)} onClick={() => press(id)}>
        <Face file={linkedFile(id, 'portrait')} kept={card.get(id)?.fields?.portrait} of={boardId} name={name(id)} />
        <span className="wz-pc-words">
          <span className="wz-pc-name">{name(id)}</span>
          {(house || born(id)) && (
            <span className="wz-pc-under">
              {house && <span className="wz-pc-house"><Face file={linkedFile(house, 'crest')} name={name(house)} />{name(house)}</span>}
              {born(id) && <span className="wz-pc-born">{born(id)}</span>}
            </span>
          )}
        </span>
      </button>
    );
  };
  // a filled row (Houses) or a chip (a strip): the picture and the name, and in a row, Born at its right end
  const small = (id: string, cls: 'wz-pc-member' | 'wz-pc-chip') => (
    <button type="button" className={cls} data-chart-card={id} {...openMark(id)} onClick={() => press(id)}>
      <Face file={linkedFile(id, 'portrait')} kept={card.get(id)?.fields?.portrait} of={boardId} name={name(id)} />
      <span className="wz-pc-name">{name(id)}</span>
      {cls === 'wz-pc-member' && born(id) && <span className="wz-pc-born">{born(id)}</span>}
    </button>
  );
  const seat = (s: Seat) => (s.gap
    ? <span className="wz-pc-seat wz-pc-gap" data-chart-gap={s.gap} data-seat={s.key}>{t(GAP_WORD[s.gap])}</span>
    : <span className="wz-pc-place" data-seat={s.key}>{person(s.card)}</span>);

  // where each stands along its row, then the lines, measured from where the boxes stand: one elbow for each child, from between its parents down to it
  const placed = placeRows(chart.rows, chart.lines, size);
  const area = useRef<HTMLDivElement>(null);
  const [drawn, setDrawn] = useState<{ d: string; key: string }[]>([]);
  const parentsOf = new Map<string, string[]>();
  for (const l of chart.lines) if (l.kind === 'parent' && !l.loop) parentsOf.set(l.to, [...(parentsOf.get(l.to) ?? []), l.from]);
  const across = chart.lines.filter((l) => l.kind === 'partner' && l.across && !l.loop);
  const setOf = new Map<string, string>();
  chart.rows.forEach((row, r) => row.forEach((group, g) => group.forEach((s) => setOf.set(s.key, `${r}.${g}`))));
  const signature = JSON.stringify([mode, chart.rows, [...parentsOf], across.map((l) => [l.from, l.to]), [...placed.x], winW, isOpen]);
  useLayoutEffect(() => {
    const el = area.current;
    if (!el || mode !== 'family') { setDrawn([]); return; }
    const measure = () => {
      const base = el.getBoundingClientRect();
      const at = (key: string) => {
        const node = el.querySelector(`[data-seat="${CSS.escape(key)}"]`);
        if (!node) return null;
        const r = node.getBoundingClientRect();
        return { key, x: r.left + r.width / 2 - base.left, top: r.top - base.top, bottom: r.bottom - base.top, mid: r.top + r.height / 2 - base.top };
      };
      const next: { d: string; key: string }[] = [];
      for (const [child, parents] of parentsOf) {
        const c = at(child), ps = parents.map(at).filter((p): p is NonNullable<ReturnType<typeof at>> => !!p);
        if (!c || !ps.length) continue;
        const low = Math.max(...ps.map((p) => p.bottom));
        const turn = Math.round(c.top - Math.max(12, (c.top - low) / 2));
        const together = ps.length === 2 && setOf.get(ps[0].key) === setOf.get(ps[1].key);
        const x = ps.reduce((sum, p) => sum + p.x, 0) / ps.length;
        // two who stand together: one line from the middle of their double line; else one from each parent
        const d = together ? `M ${x} ${ps[0].mid} V ${turn} H ${c.x} V ${c.top}` : ps.map((p) => `M ${p.x} ${p.bottom} V ${turn} H ${c.x} V ${c.top}`).join(' ');
        next.push({ key: `p ${child}`, d });
      }
      for (const l of across) {
        const a = at(l.from), b = at(l.to);
        if (a && b) next.push({ key: `x ${l.from} ${l.to}`, d: `M ${a.x} ${a.bottom} L ${b.x} ${b.top}` });
      }
      setDrawn(next);
    };
    measure();
    const watch = new ResizeObserver(measure);
    watch.observe(el);
    return () => watch.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [signature]);

  const strip = (mark: string, label: DeskTermId, ids: string[]) => ids.length > 0 && (
    <div className="wz-pc-strip" data-chart-strip={mark}>
      <span className="wz-pc-strip-head">{t(label)} <span data-chart-count="">{ids.length}</span></span>
      {ids.map((id) => <span key={id}>{small(id, 'wz-pc-chip')}</span>)}
    </div>
  );

  return (
    <div className="wz-pc" ref={root} style={{ ...vars, '--pc-keep': `${keep}px` } as CSSProperties} data-people-chart={mode} data-card-beside={isOpen ? '' : undefined}>
      <div className="wz-pc-modes" role="group" aria-label={t('viewLineage')}>
        {(['family', 'houses'] as const).map((m) => <button key={m} type="button" className="wz-pc-mode" data-chart-mode={m} aria-pressed={mode === m} onClick={() => setMode(m)}>{t(m === 'family' ? 'chartFamily' : 'chartHouses')}</button>)}
      </div>
      {mode === 'family' ? (
        <div className="wz-pc-scroll" ref={scroller}>
          <div className="wz-pc-family" ref={area} style={{ width: placed.width }}>
            <svg className="wz-pc-lines" aria-hidden="true">{drawn.map((l) => <path key={l.key} d={l.d} />)}</svg>
            {chart.rows.map((row, i) => (
              <div className="wz-pc-row" key={i} data-chart-row={i}>
                {row.map((group) => <div className="wz-pc-couple" key={group[0].key} style={{ left: placed.x.get(group[0].key) }}>{group.map((s) => <span className="wz-pc-mate" key={s.key}>{seat(s)}</span>)}</div>)}
              </div>
            ))}
          </div>
          {strip('noparent', 'chartNoParent', chart.noParent.filter((id) => !seated.has(id)))}
          {chart.loops.map((loop) => (
            <div className="wz-pc-strip wz-pc-loop" data-chart-strip="loop" key={loop.join(' ')}>
              <span className="wz-pc-strip-head">{t('chartLoop')} <span data-chart-count="">{loop.length}</span></span>
              {loop.map((id, i) => (
                <span key={id} className="wz-pc-loop-part">
                  {i > 0 && <svg className="wz-pc-loop-arrow" viewBox="0 0 34 20" aria-hidden="true"><path d="M2 6H30M24 1l7 5-7 5M32 14H4M10 9l-7 5 7 5" /></svg>}
                  {small(id, 'wz-pc-chip')}
                </span>
              ))}
              <span className="wz-pc-loop-words">{t(loop.length === 1 ? 'chartLoopSelf' : loop.length === 2 ? 'chartLoopTwo' : 'chartLoopMore')}</span>
            </div>
          ))}
        </div>
      ) : (
        <div className="wz-pc-scroll" ref={scroller}>
          <div className="wz-pc-houses">
            {chart.houses.map((h) => (
              <div className="wz-pc-column" key={h.key} data-chart-house={h.card}>
                {h.gap ? <div className="wz-pc-house-head wz-pc-gap" data-chart-gap={h.gap}>{t(GAP_WORD[h.gap])}</div> : (
                  <button type="button" className="wz-pc-house-head" data-chart-card={h.card} {...openMark(h.card)} onClick={() => press(h.card)}>
                    <Face file={linkedFile(h.card, 'crest')} name={name(h.card)} />
                    <span className="wz-pc-words">
                      <span className="wz-pc-name">{name(h.card)} <span className="wz-pc-count">{t(h.people.length === 1 ? 'chartPeopleOne' : 'chartPeople').replace('{n}', String(h.people.length))}</span></span>
                      {(card.get(h.card)?.text ?? '').split('\n').slice(1).join(' ').trim() && <span className="wz-pc-about">{(card.get(h.card)?.text ?? '').split('\n').slice(1).join(' ').trim()}</span>}
                    </span>
                  </button>
                )}
                {byBorn(h.people, born).map((id) => <span key={id}>{small(id, 'wz-pc-member')}</span>)}
              </div>
            ))}
          </div>
          {strip('nohouse', 'chartNoHouse', chart.noHouse)}
        </div>
      )}
    </div>
  );
}

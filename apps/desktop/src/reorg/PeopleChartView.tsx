import { useLayoutEffect, useRef, useState } from 'react';
import { useDeskLexicon } from '../store/deskLexicon';
import { getJournalEntry } from '../store/persistence';
import { boardName } from '../store/entryText';
import { peopleChart, byBorn, type Gap, type Seat } from '../store/peopleChart';
import { useFileUrl } from '../store/useFileUrl';
import type { Box } from '../types';
import type { DeskTermId } from '../store/lexicon/terms';

// THE PEOPLE CHART (PRESETS-B; Part C; Fable, Dec 22, 4:21 pm: world-a 02 to 04, Nick's eight defaults taken). A third view mark on a People Board, beside the grid and the rows: Family and Houses. Drawn from the
// links she set (store/peopleChart.ts), never saved, never guessed. A press on anyone opens their Card. "No Parent Yet" and "No House Yet" stand under the chart, a loop in a strip of its own.

const GAP_WORD: Record<Gap, DeskTermId> = { trash: 'chartGapTrash', gone: 'chartGapGone', elsewhere: 'chartGapElsewhere' };

function Face({ file, name }: { file?: string; name: string }) {
  const url = useFileUrl(file);
  return url ? <img className="wz-pc-face" src={url} alt="" draggable={false} /> : <span className="wz-pc-face wz-pc-initial" aria-hidden="true">{(name.trim()[0] ?? '·').toUpperCase()}</span>;
}

export function PeopleChartView({ boxes, boardId, onOpen }: { boxes: Box[]; boardId: string; onOpen: (cardId: string) => void }) {
  const { t } = useDeskLexicon();
  const [mode, setMode] = useState<'family' | 'houses'>('family');
  // the Board's list as saved, deleted Cards in place, so a gap can say "In the Trash" rather than "Gone" (the editor holds the live Cards alone)
  const stored = getJournalEntry(boardId)?.boxes ?? [];
  const live = new Set(boxes.map((b) => b.id));
  const chart = peopleChart([...boxes, ...stored.filter((b) => (b.deletedAt || b.purgedAt) && !live.has(b.id))], boardId);
  const card = new Map(boxes.map((b) => [b.id, b]));
  const name = (id: string) => boardName(card.get(id)?.text ?? '', '—');
  const born = (id: string) => { const v = card.get(id)?.fields?.born; return typeof v === 'string' ? v : undefined; };
  const linkedFile = (id: string, field: string) => { const v = card.get(id)?.fields?.[field]; return typeof v === 'object' && v.e === boardId && v.b ? card.get(v.b)?.file : undefined; };
  const houseOf = new Map<string, string>();
  for (const h of chart.houses) if (!h.gap) for (const p of h.people) if (!houseOf.has(p)) houseOf.set(p, h.card);
  const seated = new Set(chart.rows.flat(2).map((s) => s.card));

  const person = (id: string, cls = 'wz-pc-seat') => {
    const house = houseOf.get(id);
    return (
      <button type="button" className={cls} data-chart-card={id} onClick={() => onOpen(id)}>
        <Face file={linkedFile(id, 'portrait')} name={name(id)} />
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
  const seat = (s: Seat) => (s.gap
    ? <span className="wz-pc-seat wz-pc-gap" data-chart-gap={s.gap} data-seat={s.key}>{t(GAP_WORD[s.gap])}</span>
    : <span className="wz-pc-place" data-seat={s.key}>{person(s.card)}</span>);

  // the lines, measured from where the seats stand: one elbow for each child, from the middle of its parents down to it
  const area = useRef<HTMLDivElement>(null);
  const [drawn, setDrawn] = useState<{ d: string; key: string }[]>([]);
  const parentsOf = new Map<string, string[]>();
  for (const l of chart.lines) if (l.kind === 'parent' && !l.loop) parentsOf.set(l.to, [...(parentsOf.get(l.to) ?? []), l.from]);
  const across = chart.lines.filter((l) => l.kind === 'partner' && l.across && !l.loop);
  const signature = JSON.stringify([mode, chart.rows, [...parentsOf], across.map((l) => [l.from, l.to])]);
  useLayoutEffect(() => {
    const el = area.current;
    if (!el || mode !== 'family') { setDrawn([]); return; }
    const measure = () => {
      const base = el.getBoundingClientRect();
      const at = (key: string) => {
        const node = el.querySelector(`[data-seat="${CSS.escape(key)}"]`);
        if (!node) return null;
        const r = node.getBoundingClientRect();
        return { x: r.left + r.width / 2 - base.left, top: r.top - base.top, bottom: r.bottom - base.top, mid: r.top + r.height / 2 - base.top };
      };
      const next: { d: string; key: string }[] = [];
      for (const [child, parents] of parentsOf) {
        const c = at(child), ps = parents.map(at).filter((p): p is NonNullable<ReturnType<typeof at>> => !!p);
        if (!c || !ps.length) continue;
        const x = ps.reduce((sum, p) => sum + p.x, 0) / ps.length;
        const from = ps.length > 1 ? ps[0].mid : ps[0].bottom;
        const turn = c.top - Math.max(12, (c.top - Math.max(...ps.map((p) => p.bottom))) / 2);
        next.push({ key: `p ${child}`, d: `M ${x} ${from} V ${turn} H ${c.x} V ${c.top}` });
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
      {ids.map((id) => <span key={id}>{person(id, 'wz-pc-chip')}</span>)}
    </div>
  );

  return (
    <div className="wz-pc" data-people-chart={mode}>
      <div className="wz-pc-modes" role="group" aria-label={t('viewLineage')}>
        {(['family', 'houses'] as const).map((m) => <button key={m} type="button" className="wz-pc-mode" data-chart-mode={m} aria-pressed={mode === m} onClick={() => setMode(m)}>{t(m === 'family' ? 'chartFamily' : 'chartHouses')}</button>)}
      </div>
      {mode === 'family' ? (
        <div className="wz-pc-scroll">
          <div className="wz-pc-family" ref={area}>
            <svg className="wz-pc-lines" aria-hidden="true">{drawn.map((l) => <path key={l.key} d={l.d} />)}</svg>
            {chart.rows.map((row, i) => (
              <div className="wz-pc-row" key={i} data-chart-row={i}>
                {row.map((group, g) => <div className="wz-pc-couple" key={g}>{group.map((s) => <span className="wz-pc-mate" key={s.key}>{seat(s)}</span>)}</div>)}
              </div>
            ))}
          </div>
          {strip('noparent', 'chartNoParent', chart.noParent.filter((id) => !seated.has(id)))}
          {chart.loops.map((loop) => (
            <div className="wz-pc-strip wz-pc-loop" data-chart-strip="loop" key={loop.join(' ')}>
              <span className="wz-pc-strip-head">{t('chartLoop')} <span data-chart-count="">{loop.length}</span></span>
              {loop.map((id, i) => <span key={id} className="wz-pc-loop-part">{i > 0 && <span className="wz-pc-loop-arrow" aria-hidden="true">⇄</span>}{person(id, 'wz-pc-chip')}</span>)}
              <span className="wz-pc-loop-words">{t(loop.length === 1 ? 'chartLoopSelf' : loop.length === 2 ? 'chartLoopTwo' : 'chartLoopMore')}</span>
            </div>
          ))}
        </div>
      ) : (
        <div className="wz-pc-scroll">
          <div className="wz-pc-houses">
            {chart.houses.map((h) => (
              <div className="wz-pc-column" key={h.key} data-chart-house={h.card}>
                {h.gap ? <div className="wz-pc-house-head wz-pc-gap" data-chart-gap={h.gap}>{t(GAP_WORD[h.gap])}</div> : (
                  <button type="button" className="wz-pc-house-head" data-chart-card={h.card} onClick={() => onOpen(h.card)}>
                    <Face file={linkedFile(h.card, 'crest')} name={name(h.card)} />
                    <span className="wz-pc-words">
                      <span className="wz-pc-name">{name(h.card)} <span className="wz-pc-count">{t(h.people.length === 1 ? 'chartPeopleOne' : 'chartPeople').replace('{n}', String(h.people.length))}</span></span>
                      {(card.get(h.card)?.text ?? '').split('\n').slice(1).join(' ').trim() && <span className="wz-pc-about">{(card.get(h.card)?.text ?? '').split('\n').slice(1).join(' ').trim()}</span>}
                    </span>
                  </button>
                )}
                {byBorn(h.people, born).map((id) => <span key={id}>{person(id, 'wz-pc-member')}</span>)}
              </div>
            ))}
          </div>
          {strip('nohouse', 'chartNoHouse', chart.noHouse)}
        </div>
      )}
    </div>
  );
}

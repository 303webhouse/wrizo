// THE CIRCLE, ROUND ITS TABLE (Fable, Dec 30). Everybody in it has a place, she at the foot, and this round's pages lie before the ones who brought them. A press on a page opens it. One thing is lit: the first page that asks for her comments.
// Hers, when she has brought nothing this round, is the blank page itself. Under the table, the talk. Rules kept from Read: no number beside anybody or anything; the names of those who left comments only where Read sends them.
import { useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { useDeskLexicon } from '../store/deskLexicon';
import { called, put, weekdayLong } from './days';
import { Mark } from './Mark';
import { AT_TABLE, ringOf, seatsAt } from './seats';
import type { Circle, Person, Sheet } from './shapes';
import { Camp, Dial, Hub, Ring, Trunk } from './tableArt';
import { useSize } from './CircleSide';
import { Talk } from './Talk';
import { noticeWords } from './notice';

/** the look and the hour of the room, followed as she changes them */
export function useLook(): { theme: string; night: boolean } {
  const read = (): string => { const r = document.documentElement; return `${r.getAttribute('data-theme')}|${r.getAttribute('data-room') === 'dark' || r.getAttribute('data-arbor2-room') === 'night' || r.getAttribute('data-nomad-laid') === 'night'}`; };
  const [v, setV] = useState(read);
  useEffect(() => { const mo = new MutationObserver(() => setV(read())); mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme', 'data-room', 'data-arbor2-room', 'data-nomad-laid'] }); return () => mo.disconnect(); }, []);
  const [theme, night] = v.split('|'); return { theme: theme!, night: night === 'true' };
}

export interface TableProps { circle: Circle | undefined; /** its answer has not come: nothing to press yet */ quiet?: boolean; others: { names: string[]; pick: (i: number) => void } | null; title: string; first: string; short: boolean; onSend: () => void; onMine: () => void; onRead: (id: string) => void; onStart: () => void; onInvite: () => void; onJoin: () => void; /** before anything was asked of Read */ onShow?: () => void; onLeave: () => void }
export function Table({ circle, quiet, others, title, first, short, onSend, onMine, onRead, onStart, onInvite, onJoin, onShow, onLeave }: TableProps) {
  const { t } = useDeskLexicon(), { theme, night } = useLook();
  const box = useRef<HTMLDivElement | null>(null), { w, h } = useSize(box), [more, setMore] = useState(false);
  const nobody: Person[] = useMemo(() => [{ id: 'you', name: '', you: true }, { id: 'a', name: '' }, { id: 'b', name: '' }, { id: 'c', name: '' }], []);
  // a circle that reads blind keeps its pages from its people (Fable's 22): each page lies at a seat of its own, with nobody's name, and who has not sent is not said
  const hers = circle?.people.filter((p) => p.you) ?? [], blind = circle?.names === 'blind';
  const round: Person[] = !circle ? [] : blind ? circle.sheets.filter((s) => s.by !== 'you').map((s) => ({ id: s.by, name: '' })) : circle.people.filter((p) => !p.you);
  const people = circle ? [...hers, ...round].slice(0, AT_TABLE) : nobody;
  const places = seatsAt(people.length, w || 600, h || 500), sheetOf = (p: Person): Sheet | undefined => circle?.sheets.find((s) => s.by === p.id);
  // beside a wide Page on a laptop the side is narrow: a page on the table is then its writer, its title and one word, and the table stays
  const narrow = w > 0 && w < 620;
  const lit = people.findIndex((p) => sheetOf(p)?.asks), day = circle?.closes ? new Date(`${circle.closes}T12:00:00`).getDay() : null;
  const art = { w: w || 600, h: h || 500, places, laid: people.map((p) => !!sheetOf(p) || (!!p.you && !!circle)), lit, night, day }, Art = theme === 'plateau' ? Trunk : theme === 'nomad' ? Camp : theme === 'flux' ? Hub : theme === 'volant' ? Ring : Dial;
  const names = (from: string[]): string => { const L = from.map(called); return L.length < 2 ? L.join('') : `${L.slice(0, -1).join(', ')} ${t('circAnd')} ${L[L.length - 1]}`; };
  const foot = (p: Person, s: Sheet): ReactNode => {
    if (p.you && narrow) return s.from?.length ? <span aria-label={put(t('circFrom'), { who: names(s.from) })} title={put(t('circFrom'), { who: names(s.from) })}><span className="wz-sheet-from">{s.from.map((n) => <Mark key={n} name={n} />)}</span></span> : null;
    if (p.you) return s.from?.length ? <span aria-label={put(t('circFrom'), { who: names(s.from) })} title={put(t('circFrom'), { who: names(s.from) })}>{put(t('circFrom'), { who: '' }).trim()}<span className="wz-sheet-from">{s.from.map((n) => <Mark key={n} name={n} />)}</span></span> : <span>{t('circNobodyYet')}</span>;
    if (s.asks) return <span className="is-asks">{t(narrow ? 'circReadShort' : 'circRead')}</span>;
    return s.done ? <span className="is-done" title={t('circDone')} aria-label={t('circDone')}><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 8.6l3.2 3.2L13 5" /></svg>{!narrow && t('circDone')}</span> : null;
  };
  return (
    <div className="wz-table" data-table={circle ? 'laid' : 'bare'} data-lit={lit} data-narrow={narrow || undefined}>
      {circle && (
        <div className="wz-table-name">
          <div>
            <h2>{circle.name}{others && <button type="button" className="wz-circle-tool" aria-label={t('circOther')} title={t('circOther')} aria-expanded={more} onClick={() => setMore((m) => !m)}><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3.5 6l4.5 4.5L12.5 6" /></svg></button>}</h2>
            {more && others && <ul className="wz-table-others">{others.names.map((n, i) => <li key={n}><button type="button" onClick={() => { setMore(false); others.pick(i); }}>{n}</button></li>)}</ul>}
            <p>{t(circle.names === 'named' ? 'circNamed' : circle.names === 'blind' ? 'circBlind' : 'circChoose')}</p>
          </div>
          <span className="wz-table-acts">
            {circle.leads && <button type="button" className="wz-circle-tool" aria-label={t('circInvite')} title={t('circInvite')} onClick={onInvite}><svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="8" cy="6.5" r="3" /><path d="M2.5 16.5c.4-3.4 2.6-5 5.5-5s5.1 1.6 5.5 5M15.5 5v6M12.500 8h6" /></svg></button>}
            <button type="button" className="wz-circle-tool" aria-label={put(t('circLeave'), { circle: circle.name })} title={put(t('circLeave'), { circle: circle.name })} onClick={onLeave}><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M11.500 3.500H4.500v13h7M8.500 10h8.500M13.700 6.700L17 10l-3.300 3.300" /></svg></button>
          </span>
        </div>
      )}
      <div className="wz-table-top" ref={box}>
        {w > 0 && <Art {...art} />}
        <div className="wz-table-mid" style={{ left: art.w / 2, top: art.h / 2, '--ring': `${Math.round(ringOf(art.w, art.h))}px` } as CSSProperties}>
          {circle ? (circle.closes ? <><span>{t('circCloses')}</span><b title={`${t('circCloses')} ${weekdayLong(circle.closes)}`}>{weekdayLong(circle.closes)}</b></> : <span>{t('circNoRounds')}</span>) : quiet ? null : <><button type="button" className="wz-circle-do is-lit" data-circle-start="" onClick={onStart}>{t('circStart')}</button><button type="button" className="wz-circle-quiet" data-circle-join="" onClick={onJoin}>{t('circHaveInvite')}</button>{onShow && <button type="button" className="wz-circle-quiet" data-circle-show="" onClick={onShow}>{t('circShow')}</button>}</>}
        </div>
        {people.map((p, i) => {
          const at = places[i]!, s = sheetOf(p), style = { left: at.x - at.w / 2, top: at.y - at.h / 2, width: at.w, height: at.h, '--tilt': `${at.tilt}deg`, '--lines': at.h > 122 ? 3 : 2, '--from': `${Math.round((Math.atan2(at.y - art.h / 2, at.x - art.w / 2) * 180) / Math.PI + 90)}deg` } as CSSProperties;
          const press = p.you ? (s ? onMine : onSend) : s ? () => onRead(s.id) : undefined, who = blind && !p.you ? null : blind ? <span className="wz-seat-who"><b>{t('circYours')}</b></span> : <span className="wz-seat-who"><Mark name={p.name || null} you={p.you} state={p.state} /><b>{p.you ? t('circYou') : called(p.name)}</b>{p.state && (!narrow || !sheetOf(p)) && !(narrow && p.you) && <span>{t(p.state === 'desk' ? 'circAtDesk' : p.state === 'reading' ? 'circReading' : 'circTalk')}</span>}</span>;
          return (
            <div key={p.id} className="wz-seat" data-you={p.you || undefined} data-empty={!s || undefined} style={style}>
              {!s && !p.you && circle && who}
              {s ? (
                <button type="button" className="wz-sheet" data-asks={i === lit || undefined} data-verse={s.verse || undefined} onClick={press}>
                  {who}<strong>{s.title}</strong><span className="wz-sheet-first">{s.notice ? noticeWords(s.notice, t) : s.first}</span><em>{foot(p, s)}</em>
                </button>
              ) : p.you ? (
                circle ? <button type="button" className="wz-sheet is-blank" data-circle-send="" onClick={onSend}>{who}<strong>{title}</strong><em><span className="is-send">{t('circSend')}</span></em></button>
                  : <span className="wz-sheet is-hers"><strong>{title}</strong><span className="wz-sheet-first">{first}</span></span>
              ) : !circle ? <span className="wz-sheet is-nobody" /> : null}
            </div>
          );
        })}
      </div>
      {circle ? (circle.lines ? <Talk circle={circle} short={short} /> : null) : <p className="wz-table-say">{t('circNobodySees')}</p>}
    </div>
  );
}

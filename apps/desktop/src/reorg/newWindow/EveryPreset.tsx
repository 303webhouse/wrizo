// EVERY PRESET, AS PICTURES (Nick, Dec 31, 5:41 pm: "preset lists ... are very sparse, text-heavy, uninspiring, thin, or confusing. We need organized, visual, engaging hand-holding through what should feel like tools that guide you"). New's own list, in the gallery a
// Board's presets stand in (BoardNew.tsx): the kinds of writing at the left, a picture of each in the middle, and the one she points at large at the right, with what it makes and the first questions it will ask her. A press makes it. What is found, what is counted
// and what is made are NewWindow's, as they were; this draws them. Nothing here is saved, and no AI has a part in it.
import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { useDeskLexicon, type DeskTermId } from '../../store/deskLexicon';
import { DECKS } from '../../decks/library';
import { VISUAL_PRESETS } from '../../decks/visual';
import { coverTermKey } from '../../decks/formCounts';
import { visualMap } from '../../components/CardMap';
import { PresetPicture, SmallMap, usePictured, type Pictured } from '../../components/PresetPicture';
import { PagePicture, paged } from '../../components/PagePicture';
import { PRESETS, bornParts } from '../docKinds';
import { PRESET_NOTES, STRUCTURE_NOTES } from '../presetNotes';
import { PLAN_PRESETS, type PlanPresetId } from '../backMenu/planPresets';
import { SECTION_ASKS } from '../sectionAsks';
import type { LibraryItem } from '../doors/doorData';
import { PLAN_DECK, planShape } from './planShapes';
import { useAim } from './aim';
import '../../styles/80-preset-gallery.css';

/** in a line, for the presets that came before the notes did */
const SAYS: Readonly<Record<string, DeskTermId>> = {
  'academic-research': 'presetSayResearch', 'argumentative-essay': 'presetSayArgument', 'literature-review': 'presetSayReview', memo: 'presetSayMemo', report: 'presetSayReport', proposal: 'presetSayProposal', 'meeting-minutes': 'presetSayMinutes', 'blog-post': 'presetSayBlog',
  newsletter: 'presetSayNewsletter', 'news-story': 'presetSayNews', feature: 'presetSayFeature', 'short-story': 'presetSayShort', novel: 'presetSayNovel', 'personal-essay': 'presetSayEssay', 'screenplay-feature': 'presetSayFilm', 'tv-half-hour': 'presetSayHalfHour',
  'tv-hour': 'presetSayHour', 'short-film': 'presetSayShortFilm', stasis: 'presetSayStasis', 'stage-play': 'presetSayPlay', 'one-act-play': 'presetSayOneAct', 'ten-minute-play': 'presetSayTen', 'session-notes': 'presetSaySession',
};
interface Shown { x: LibraryItem; said: string; picture: (full?: boolean) => ReactNode; /** what a press makes, by name */ makes: string[]; /** the questions it begins with */ asks: string[]; head: string }

export interface EveryGroup { id: string; word: DeskTermId; line: DeskTermId; rows: readonly LibraryItem[] }
export function EveryPreset({ groups, found, query, onQuery, recent, tagOf, noteOf, onPick, first, mine }: {
  groups: readonly EveryGroup[]; found: readonly LibraryItem[]; query: string; onQuery: (q: string) => void; recent: readonly LibraryItem[];
  tagOf: (x: LibraryItem) => string; noteOf: (x: LibraryItem) => ReactNode; onPick: (x: LibraryItem) => void;
  /** the kind a tile's "More…" opens at */ first: string | null;
  mine: { count: number; open: () => void; bring: () => void } | null;
}) {
  const { t } = useDeskLexicon();
  const decks = usePictured(DECKS);
  // each is worked out as it is first drawn, and once
  const made = useRef(new Map<string, Shown>());
  useMemo(() => made.current.clear(), [t]);
  const show = (x: LibraryItem): Shown => {
    const key = `${x.kind}-${x.id}`, had = made.current.get(key); if (had) return had;
    const count = (one: DeskTermId, many: DeskTermId, n: number): string => t(n === 1 ? one : many).replace('{n}', String(n));
    let s: Shown;
    if (x.kind === 'preset') {
      const p = PRESETS.find((v) => v.id === x.id)!, names = bornParts(p), of = paged(p, names), q = SECTION_ASKS[x.id] ?? {}, note = PRESET_NOTES[x.id];
      s = { x, said: note ? t(note.line) : SAYS[x.id] ? t(SAYS[x.id]) : '', picture: (full) => <PagePicture of={of} full={full} />, makes: names, asks: names.flatMap((n) => q[n] ?? q[n.replace(/ \d+$/, '')] ?? []), head: count('everySection', 'everySections', names.length) };
    } else if (x.kind === 'structure') {
      const p = PLAN_PRESETS.find((v) => v.id === x.id)!, rows = p.rows.filter((r) => r.prompt), deck = decks.get(PLAN_DECK[x.id] ?? ''), names = rows.map((r) => t(r.title)), own = planShape(x.id, rows.length), note = STRUCTURE_NOTES[x.id as PlanPresetId];
      const of: Pictured = deck ?? { h: own.h, spots: own.spots, lines: own.lines, words: [], names, asks: [] };
      s = { x, said: note ? t(note.line) : SAYS[x.id] ? t(SAYS[x.id]) : t(coverTermKey(PLAN_DECK[x.id]) as DeskTermId), picture: (full) => <PresetPicture of={of} full={full} />, makes: names, asks: rows.map((r) => t(r.prompt!)), head: count('everyStep', 'everySteps', rows.length) };
    } else {
      const v = VISUAL_PRESETS.find((d) => d.id === x.id), of = decks.get(x.id), map = v ? visualMap(v, t) : undefined;
      s = { x, said: v ? t(v.note.line) : t(coverTermKey(x.id) as DeskTermId), picture: (full) => (of ? <PresetPicture of={of} full={full} /> : map ? <SmallMap of={map} /> : null), makes: of?.names ?? [], asks: of?.asks.filter(Boolean) ?? [], head: of?.asks.length ? count('needAsksOne', 'needAsks', of.asks.length) : v ? t(v.makesTerm) : '' };
    }
    made.current.set(key, s); return s;
  };
  const q = query.trim(), all = q ? found : groups.flatMap((g) => g.rows), keyOf = (x: LibraryItem): string => `${x.kind}-${x.id}`;
  const [seen, setSeen] = useState<string | null>(null), [part, setPart] = useState(first ?? groups[0]?.id), aim = useAim<string>(setSeen);
  const pointed = all.find((x) => keyOf(x) === seen) ?? (q ? found[0] : groups.find((g) => g.id === (first ?? groups[0]?.id))?.rows[0]), look = pointed ? show(pointed) : null;
  const list = useRef<HTMLDivElement>(null);
  const goTo = (id: string) => { setPart(id); const el = list.current?.querySelector<HTMLElement>(`[data-new-group="${id}"]`); if (el && list.current) list.current.scrollTop = el.offsetTop - 22; const row = groups.find((g) => g.id === id)?.rows[0]; if (row) setSeen(keyOf(row)); };
  useEffect(() => { if (first) goTo(first); }, [first]);   // eslint-disable-line react-hooks/exhaustive-deps -- once, for the kind it was opened at
  const onScroll = () => { const box = list.current; if (!box) return; const top = box.scrollTop + 60; let now = groups[0]?.id; box.querySelectorAll<HTMLElement>('[data-new-group]').forEach((el) => { if (el.offsetTop <= top) now = el.dataset.newGroup!; }); if (box.scrollTop + box.clientHeight >= box.scrollHeight - 4) now = groups[groups.length - 1]?.id; setPart(now); };
  const tile = (x: LibraryItem, key: string, tag: string) => {
    const s = show(x);
    return (
      <li key={key} className="wz-pg-cell">
        <button type="button" className="wz-pg-tile" data-new-preset={x.id} data-shown={pointed === x ? '' : undefined} onPointerEnter={(e) => aim.enter(e, keyOf(x))} onPointerLeave={aim.leave} onFocus={() => setSeen(keyOf(x))} onClick={() => onPick(x)}>
          {s.picture()}<b>{x.name}{tag && <i>{tag}</i>}</b><span>{s.said}</span>
        </button>
      </li>
    );
  };
  return (
    <div className="wz-pg wz-new-every" onPointerMove={aim.onMove}>
      <nav className="wz-pg-needs" aria-label={t('nwEvery')}>
        <input type="search" className="wz-new-search" data-new-search="" value={query} placeholder={t('nwSearch')} aria-label={t('nwSearch')} onChange={(e) => { onQuery(e.target.value); setSeen(null); if (list.current) list.current.scrollTop = 0; }} />
        {!q && groups.map((g) => (
          <button key={g.id} type="button" className="wz-pg-need" data-need-door={g.id} aria-current={part === g.id ? 'true' : undefined} onClick={() => goTo(g.id)}><b>{t(g.word)}</b><span>{t(g.line)}</span></button>
        ))}
        {!q && mine && (
          <div className="wz-pg-mine" data-new-mine-row="">
            <button type="button" className="wz-new-link" data-new-mine="" onClick={mine.open}>{t('myPresets')}{mine.count > 0 && <span> {mine.count}</span>}</button>
            <button type="button" className="wz-new-link" data-new-bring="" onClick={mine.bring}>{t('myPresetBringIn')}</button>
          </div>
        )}
      </nav>
      <div ref={list} className="wz-pg-list" data-new-found="" onScroll={q ? undefined : onScroll}>
        {q ? (
          <section><ul className="wz-pg-tiles">{found.map((x) => tile(x, keyOf(x), tagOf(x)))}</ul>{!found.length && <p className="wz-new-none">{t('nwNothing')}</p>}</section>
        ) : (<>
          {recent.length > 0 && <section data-new-recent=""><h3>{t('doorRecent')}</h3><ul className="wz-pg-tiles">{recent.map((x) => tile(x, `recent-${keyOf(x)}`, tagOf(x)))}</ul></section>}
          {/* under a family's heading only a Plan needs saying; in the flat list, where two of a name stand side by side, each says what it is */}
          {groups.map((g) => <section key={g.id} data-new-group={g.id}><h3>{t(g.word)}</h3><ul className="wz-pg-tiles">{g.rows.map((x) => tile(x, keyOf(x), x.kind === 'structure' ? t('nwPlan') : ''))}</ul></section>)}
        </>)}
      </div>
      {look && (
        <aside className="wz-pg-look" data-preset-look={look.x.id} aria-live="polite">
          <div className="wz-pg-big">{look.picture(true)}</div>
          <h3>{look.x.name}</h3>
          <p>{look.said}</p>
          <div className="wz-pg-asks">
            {look.head && <h4>{look.head}</h4>}
            {look.x.kind === 'preset' && <p className="wz-pg-makes">{look.makes.slice(0, 9).join(' · ')}{look.makes.length > 9 ? ` · ${t('everyMore').replace('{n}', String(look.makes.length - 9))}` : ''}</p>}
            {look.asks.length > 0 && <>{look.x.kind === 'preset' && <h4>{t('everyAsks')}</h4>}<ol>{[...new Set(look.asks)].slice(0, 3).map((a) => <li key={a}>{a}</li>)}</ol></>}
          </div>
          <div className="wz-pg-go">
            <button type="button" className="wz-pg-start" data-preset-start="" onClick={() => onPick(look.x)}>{t('needGo')}</button>
            {noteOf(look.x)}
          </div>
        </aside>
      )}
    </div>
  );
}

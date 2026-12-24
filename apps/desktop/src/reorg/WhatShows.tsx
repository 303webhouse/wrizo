import { useState, useSyncExternalStore } from 'react';
import type { JournalEntry } from '../types';
import { useDeskLexicon } from '../store/deskLexicon';
import { flushNow, getJournalEntry, saveJournalEntry, subscribe } from '../store/persistence';
import { liveBoxes } from '../store/boxTombstones';
import { buildsOf, listsWho, worldCast, type Builds } from '../store/worldSections';
import { PARTS, PARTS_OF, type CastRow, type Part } from '../store/cast';
import { kindedCards } from '../store/storyBible';
import { allHave, holdWords, pressAll, pressOne, takeIt } from '../store/castPresses';
import { wordCount } from '../store/wordCount';
import { addBioSection } from './docKindActs';
import { projectOfEntry } from './railData';
import { worldIn } from './world/worldData';
import { MoveMark, TrashMark } from './menuMarks';

// WHAT SHOWS (TRUST; Fable, Dec 24; the brief world-sections-build-brief-dec23.md section 3, pictures 02 and 09): the chosen world Section's own tools, in the Sections tab, with the page in full view
// beside them. Whom the Page names and where it names them first, whom it does not (off until she ticks), and the order. Nothing here is written into the Section but her presses (pageSettings.builds).
// TIP 3: five presses let something in for everyone listed; a person's ▾ holds the same for them alone, her words as they will print, Card Changed with Take It, and the Bio.
const ALL: Record<Part, 'worldPartLines' | 'worldPartPortraits' | 'worldPartHouses' | 'worldPartBorn' | 'worldPartAlso' | 'worldPartFullNames' | 'wordFieldSaid' | 'wordFieldMeans' | 'wordFieldWhose'> = { line: 'worldPartLines', portrait: 'worldPartPortraits', house: 'worldPartHouses', born: 'worldPartBorn', alsoCalled: 'worldPartAlso', fullName: 'worldPartFullNames', said: 'wordFieldSaid', means: 'wordFieldMeans', whose: 'wordFieldWhose' };
const ONE: Record<Part, 'worldPartLine' | 'worldPartPortrait' | 'worldPartHouse' | 'worldPartBorn' | 'worldPartAlso' | 'worldPartFullName' | 'wordFieldSaid' | 'wordFieldMeans' | 'wordFieldWhose'> = { line: 'worldPartLine', portrait: 'worldPartPortrait', house: 'worldPartHouse', born: 'worldPartBorn', alsoCalled: 'worldPartAlso', fullName: 'worldPartFullName', said: 'wordFieldSaid', means: 'wordFieldMeans', whose: 'wordFieldWhose' };

export interface SectionNamed { id: string; name: string }
export function WhatShows({ entry, sections, onBack, onUp, onDown, onTrash, canUp, canDown }: {
  entry: JournalEntry; sections: readonly SectionNamed[]; onBack: () => void; onUp: () => void; onDown: () => void; onTrash: () => void; canUp: boolean; canDown: boolean;
}) {
  const { t } = useDeskLexicon();
  useSyncExternalStore(subscribe, () => { const b = buildsOf(getJournalEntry(entry.id)); return `${JSON.stringify(b)}|${worldCast(getJournalEntry(entry.id) ?? entry).map((r) => `${r.card}:${r.shown}:${r.first?.section ?? ''}:${r.on}:${r.changed.join()}:${PARTS.map((k) => r.facts[k]).join('~')}`).join(',')}`; });
  const [find, setFind] = useState('');
  const [openRow, setOpenRow] = useState<string | null>(null);
  const now = getJournalEntry(entry.id) ?? entry, builds = buildsOf(now);
  if (!builds) return null;
  const cast = worldCast(now), who = listsWho(builds) ?? 'person', parts = PARTS_OF[who];
  // a Place's picture is a Picture, not a Portrait
  const all = (k: Part) => (who === 'place' && k === 'portrait' ? 'worldPartPictures' : ALL[k]), one = (k: Part) => (who === 'place' && k === 'portrait' ? 'worldPartPicture' : ONE[k]);
  // every press is hers and stamped, so two devices keep the newer (store/carryBuilds.ts)
  const press = (next: (b: Builds, at: string) => Builds) => {
    const at = new Date().toISOString(), cur = getJournalEntry(entry.id), b = buildsOf(cur);
    if (!cur?.pageSettings || !b) return;
    saveJournalEntry({ ...cur, pageSettings: { ...cur.pageSettings, builds: next(b, at) } });
    flushNow();
  };
  const scope = projectOfEntry(now);
  const world = scope ? worldIn(scope, t) : null;
  const boards = !world ? [] : who !== 'person'
    ? world.boards.filter((b) => b.id === builds.board.id || kindedCards(b).some((c) => c.kind === who))
    : [world.room.people.board, ...world.room.people.others].flatMap((id) => world.boards.filter((b) => b.id === id && liveBoxes(b.boxes).length > 0));
  const named = cast.filter((r) => r.first), others = cast.filter((r) => !r.first);
  const q = find.trim().toLocaleLowerCase();
  const where = (id: string) => sections.find((s) => s.id === id)?.name ?? '';
  const linkedPage = (r: CastRow): { id: string; words: number } | null => {
    const board = getJournalEntry(builds.board.id), card = liveBoxes(board?.boxes).find((x) => x.id === r.card);
    const link = card?.fields?.bio, id = link && typeof link === 'object' && typeof (link as { e?: unknown }).e === 'string' ? (link as { e: string }).e : null;
    const page = id ? getJournalEntry(id) : null;
    return page && page.pageType !== 'board' && (page.text ?? '').trim() ? { id: page.id, words: wordCount(page.text ?? '') } : null;
  };
  const details = (r: CastRow) => {
    const bio = linkedPage(r);
    // the parts she can let in of this one: those her Card holds, and any already pressed
    const mine = parts.filter((k) => k !== 'alsoCalled' && k !== 'fullName' ? !!r.facts[k] || r.show[k] : k === 'alsoCalled' ? !!r.facts.alsoCalled || r.show.alsoCalled : r.name !== r.shown || r.show.fullName);
    return (
      <div className="wz-shows-open" data-shows-open="">
        <div className="wz-shows-parts">
          {mine.map((k) => <button key={k} type="button" className="wz-shows-part" data-shows-one={k} aria-pressed={r.show[k]} onClick={() => press((b, at) => pressOne(b, r, k, !r.show[k], at))}>{t(one(k))}</button>)}
        </div>
        {mine.filter((k) => r.show[k] && k !== 'portrait').map((k) => (
          <div key={k} className="wz-shows-field">
            <span><span>{t(one(k))}</span>{k === 'line' && <span>{t('worldTrueOne')}</span>}</span>
            {k === 'line'
              ? <textarea data-shows-held={k} rows={2} defaultValue={r.held[k]?.mine ?? ''} key={`${r.card}-${k}-${r.held[k]?.at ?? ''}`} onBlur={(e) => { const v = e.target.value; if (v !== (r.held[k]?.mine ?? '')) press((b, at) => holdWords(b, r, k, v, at)); }} />
              : <input type="text" data-shows-held={k} defaultValue={r.held[k]?.mine ?? ''} key={`${r.card}-${k}-${r.held[k]?.at ?? ''}`} onBlur={(e) => { const v = e.target.value; if (v !== (r.held[k]?.mine ?? '')) press((b, at) => holdWords(b, r, k, v, at)); }} />}
            {r.changed.includes(k) && (
              <>
                <span><span className="wz-shows-changed">{t('worldOnCardNow')}</span></span>
                <div className="wz-shows-now" data-shows-now={k}>{r.facts[k]}</div>
                <button type="button" className="wz-shows-part" data-shows-take={k} onClick={() => press((b, at) => takeIt(b, r, k, at))}>{t('worldTakeIt')}</button>
              </>
            )}
          </div>
        ))}
        {bio && (
          <div className="wz-shows-bio" data-shows-bio="">
            <span>{t('worldBio')} {t('worldBioWords').replace('{n}', bio.words.toLocaleString())}</span>
            <button type="button" className="wz-shows-part" data-shows-add-bio="" onClick={() => { addBioSection(entry.id, bio.id, r.shown); flushNow(); }}>+ {t('worldAddSection')}</button>
          </div>
        )}
      </div>
    );
  };
  const row = (r: CastRow) => (
    <li key={r.card} className="wz-shows-row" data-shows-card={r.card}>
      <div className="wz-shows-rowhead">
        <label>
          <input type="checkbox" checked={r.on} onChange={(e) => { const inIt = e.target.checked; press((b, at) => ({ ...b, cards: { ...b.cards, [r.card]: { ...b.cards?.[r.card], who: { in: inIt, at } } } })); }} />
          <span className="wz-shows-who"><span><span className="wz-shows-name">{r.first ? r.shown : r.name}</span>{r.changed.length > 0 && <span className="wz-shows-changed" data-shows-changed="">{t('worldCardChanged')}</span>}</span>
            {r.first && <span className="wz-shows-where">{t('worldFirstIn').replace('{s}', where(r.first.section))}</span>}
            {r.others.length > 0 && <span className="wz-shows-where">{t('worldAlsoHere').replace('{n}', r.others.join(', '))}</span>}
            {r.trashed && <span className="wz-shows-where" data-shows-trashed="">{t('worldCardTrashed')}</span>}
          </span>
        </label>
        <button type="button" className="wz-shows-more" data-shows-more="" aria-expanded={openRow === r.card} aria-label={t('worldMore').replace('{n}', r.first ? r.shown : r.name)} onClick={() => setOpenRow(openRow === r.card ? null : r.card)}><span aria-hidden="true">{openRow === r.card ? '▴' : '▾'}</span></button>
      </div>
      {openRow === r.card && details(r)}
    </li>
  );
  return (
    <div className="wz-shows" data-what-shows="">
      <div className="wz-shows-head">
        <button type="button" className="reorg-parts-tool" data-shows-back="" aria-label={t('worldBack')} data-tip={t('worldBack')} onClick={onBack}><span aria-hidden="true">‹</span></button>
        <span className="wz-shows-title">{now.pageSettings?.name}</span>
        <button type="button" className="reorg-parts-tool reorg-part-move" data-shows-up="" aria-label={t('reorgPartUp')} data-tip={t('reorgPartUp')} disabled={!canUp} onClick={onUp}><MoveMark way="up" /></button>
        <button type="button" className="reorg-parts-tool reorg-part-move" data-shows-down="" aria-label={t('reorgPartDown')} data-tip={t('reorgPartDown')} disabled={!canDown} onClick={onDown}><MoveMark way="down" /></button>
        <button type="button" className="reorg-parts-tool reorg-part-trash" data-shows-trash="" aria-label={t('reorgTrash')} data-tip={t('reorgTrash')} onClick={onTrash}><TrashMark /></button>
      </div>
      <div className="wz-shows-from">
        <label><span>{t('worldFromLabel')}</span>
          <select data-shows-from="" value={builds.board.id} onChange={(e) => { const id = e.target.value; press((b, at) => ({ ...b, board: { id, at } })); }}>
            {boards.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
          </select>
        </label>
        <span className="reorg-parts-words reorg-parts-builds" data-builds="">{t('refsBuildsItself')}</span>
      </div>
      <div className="wz-shows-field">
        <span><span>{t('worldWhatShows')}</span></span>
        <div className="wz-shows-parts" data-shows-all="">
          {parts.map((k) => { const on = allHave(cast, k); return <button key={k} type="button" className="wz-shows-part" data-shows-press={k} aria-pressed={on} onClick={() => press((b, at) => pressAll(b, worldCast(getJournalEntry(entry.id) ?? now), k, !on, at))}>{t(all(k))}</button>; })}
        </div>
      </div>
      <div className="wz-shows-group">
        <span>{t('worldInPage')} <span data-shows-count="in">{named.length}</span></span>
        {who !== 'word' && (
          <select data-shows-order="" aria-label={t('worldOrder')} value={builds.order?.by ?? ''} onChange={(e) => { const by = e.target.value as '' | 'az'; press((b, at) => ({ ...b, order: { by: by || 'first', at } })); }}>
            <option value="">{t('worldOrderFirst')}</option>
            <option value="az">{t('worldOrderAz')}</option>
          </select>
        )}
      </div>
      <ul className="wz-shows-list" data-shows-list="in">{named.map(row)}</ul>
      <div className="wz-shows-group">
        <span>{t('worldNotInPage')} <span data-shows-count="out">{others.length}</span></span>
        <input type="search" className="wz-shows-find" data-shows-find="" placeholder={t('worldFind')} aria-label={t('worldFind')} value={find} onChange={(e) => setFind(e.target.value)} />
      </div>
      <ul className="wz-shows-list is-out" data-shows-list="out">{others.filter((r) => !q || r.name.toLocaleLowerCase().includes(q)).map(row)}</ul>
    </div>
  );
}

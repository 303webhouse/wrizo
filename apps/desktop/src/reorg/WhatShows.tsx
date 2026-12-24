import { useState, useSyncExternalStore } from 'react';
import type { JournalEntry } from '../types';
import { useDeskLexicon } from '../store/deskLexicon';
import { flushNow, getJournalEntry, saveJournalEntry, subscribe } from '../store/persistence';
import { liveBoxes } from '../store/boxTombstones';
import { buildsOf, worldCast, type Builds } from '../store/worldSections';
import { projectOfEntry } from './railData';
import { worldIn } from './world/worldData';
import { MoveMark, TrashMark } from './menuMarks';

// WHAT SHOWS (TRUST; Fable, Dec 24; the brief world-sections-build-brief-dec23.md section 3, pictures 02 and 09): the chosen world Section's own tools, in the Sections tab, with the page in full view
// beside them. Whom the Page names and where it names them first, whom it does not (off until she ticks), and the order. Nothing here is written into the Section but her presses (pageSettings.builds).

export interface SectionNamed { id: string; name: string }
export function WhatShows({ entry, sections, onBack, onUp, onDown, onTrash, canUp, canDown }: {
  entry: JournalEntry; sections: readonly SectionNamed[]; onBack: () => void; onUp: () => void; onDown: () => void; onTrash: () => void; canUp: boolean; canDown: boolean;
}) {
  const { t } = useDeskLexicon();
  useSyncExternalStore(subscribe, () => { const b = buildsOf(getJournalEntry(entry.id)); return `${JSON.stringify(b)}|${worldCast(getJournalEntry(entry.id) ?? entry).map((r) => `${r.card}:${r.shown}:${r.first?.section ?? ''}:${r.on}`).join(',')}`; });
  const [find, setFind] = useState('');
  const now = getJournalEntry(entry.id) ?? entry, builds = buildsOf(now);
  if (!builds) return null;
  const cast = worldCast(now);
  // every press is hers and stamped, so two devices keep the newer (store/carryBuilds.ts)
  const press = (next: (b: Builds, at: string) => Builds) => {
    const at = new Date().toISOString(), cur = getJournalEntry(entry.id), b = buildsOf(cur);
    if (!cur?.pageSettings || !b) return;
    saveJournalEntry({ ...cur, pageSettings: { ...cur.pageSettings, builds: next(b, at) } });
    flushNow();
  };
  const scope = projectOfEntry(now);
  const world = scope ? worldIn(scope, t) : null;
  const boards = world ? [world.room.people.board, ...world.room.people.others].flatMap((id) => world.boards.filter((b) => b.id === id && liveBoxes(b.boxes).length > 0)) : [];
  const named = cast.filter((r) => r.first), others = cast.filter((r) => !r.first);
  const q = find.trim().toLocaleLowerCase();
  const where = (id: string) => sections.find((s) => s.id === id)?.name ?? '';
  const row = (r: (typeof cast)[number]) => (
    <li key={r.card} className="wz-shows-row" data-shows-card={r.card}>
      <label>
        <input type="checkbox" checked={r.on} onChange={(e) => { const inIt = e.target.checked; press((b, at) => ({ ...b, cards: { ...b.cards, [r.card]: { ...b.cards?.[r.card], who: { in: inIt, at } } } })); }} />
        <span className="wz-shows-who"><span className="wz-shows-name">{r.first ? r.shown : r.name}</span>
          {r.first && <span className="wz-shows-where">{t('worldFirstIn').replace('{s}', where(r.first.section))}</span>}
          {r.others.length > 0 && <span className="wz-shows-where">{t('worldAlsoHere').replace('{n}', r.others.join(', '))}</span>}
        </span>
      </label>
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
      <div className="wz-shows-group">
        <span>{t('worldInPage')} <span data-shows-count="in">{named.length}</span></span>
        <select data-shows-order="" aria-label={t('worldOrder')} value={builds.order?.by ?? ''} onChange={(e) => { const by = e.target.value as '' | 'az'; press((b, at) => ({ ...b, order: { by: by || 'first', at } })); }}>
          <option value="">{t('worldOrderFirst')}</option>
          <option value="az">{t('worldOrderAz')}</option>
        </select>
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

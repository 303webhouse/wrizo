import { useSyncExternalStore } from 'react';
import type { JournalEntry } from '../types';
import { useDeskLexicon } from '../store/deskLexicon';
import { flushNow, getJournalEntry, saveJournalEntry, subscribe } from '../store/persistence';
import { liveBoxes } from '../store/boxTombstones';
import { buildsOf, type Builds } from '../store/worldSections';
import { mapCast } from '../store/worldMap';
import { atlasOn } from '../studio/atlas/gate';
import { projectOfEntry } from './railData';
import { worldIn } from './world/worldData';
import { MoveMark, TrashMark } from './menuMarks';

// WHAT SHOWS, FOR HER MAP (TRUST; Fable, Dec 24; world-sections-build-brief-dec23.md section 3, picture 05): the Map Section's own tools in the Sections tab, her map in full view beside them. Which
// Board, how it stands, its title; then the places her Page names, those it doesn't (off until she ticks), and what she lettered; and one line to look her drawing over. Nothing is written into the
// Section but her presses (pageSettings.builds). Drawn: in black ink, as a book's map is, or in color, as her Board shows it (studio/map/looks/pageWhole.ts; Nick, Dec 23: "Not sure why we need to limit figures to black and white only").

export function MapShows({ entry, onBack, onUp, onDown, onTrash, canUp, canDown }: {
  entry: JournalEntry; onBack: () => void; onUp: () => void; onDown: () => void; onTrash: () => void; canUp: boolean; canDown: boolean;
}) {
  const { t } = useDeskLexicon();
  useSyncExternalStore(subscribe, () => { const now = getJournalEntry(entry.id) ?? entry, m = mapCast(now); return JSON.stringify([buildsOf(now), m?.places.map((p) => [p.card, p.name, p.on, p.named]), m?.labels.map((l) => [l.id, l.on]), m?.wish.title]); });
  const now = getJournalEntry(entry.id) ?? entry, builds = buildsOf(now);
  if (!builds) return null;
  const cast = mapCast(now);
  // every press is hers and stamped, so two devices keep the newer (store/carryBuilds.ts)
  const press = (next: (b: Builds, at: string) => Builds) => {
    const at = new Date().toISOString(), cur = getJournalEntry(entry.id), b = buildsOf(cur);
    if (!cur?.pageSettings || !b) return;
    saveJournalEntry({ ...cur, pageSettings: { ...cur.pageSettings, builds: next(b, at) as NonNullable<JournalEntry['pageSettings']>['builds'] } });
    flushNow();
  };
  const scope = projectOfEntry(now);
  const world = scope ? worldIn(scope, t) : null;
  const boards = world ? [...new Set([builds.board.id, world.room.map.board, ...world.room.map.others])].flatMap((id) => world.boards.filter((b) => b.id === id && liveBoxes(b.boxes).length > 0)) : [];
  const tick = (id: string, label: string, on: boolean, strong: boolean) => (
    <li key={id} className="wz-shows-row" data-map-row={id}>
      <label>
        <input type="checkbox" checked={on} onChange={(e) => { const inIt = e.target.checked; press((b, at) => ({ ...b, cards: { ...b.cards, [id]: { ...b.cards?.[id], who: { in: inIt, at } } } })); }} />
        <span className="wz-shows-who"><span className={strong ? 'wz-shows-name' : undefined}>{label}</span></span>
      </label>
    </li>
  );
  const group = (title: string, key: string, rows: { id: string; label: string; on: boolean }[], strong: boolean) => (rows.length === 0 ? null : (
    <>
      <div className="wz-shows-group"><span>{title} <span data-map-count={key}>{rows.length}</span></span></div>
      <ul className="wz-shows-list" data-map-list={key}>{rows.map((r) => tick(r.id, r.label, r.on, strong && r.on))}</ul>
    </>
  ));
  const named = (cast?.places ?? []).filter((p) => p.named), others = (cast?.places ?? []).filter((p) => !p.named).sort((a, b) => a.name.localeCompare(b.name));
  const turned = builds.stands?.v === 'turned', inColor = { can: atlasOn() };   // (a machine that cannot draw the new map has the black ink alone)
  return (
    <div className="wz-shows" data-map-shows="">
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
      {!cast && <div className="wz-shows-where">{t('worldLandNone')}</div>}
      <div className="wz-shows-from">
        <span>{t('worldStands')}</span>
        <span className="wz-shows-parts">
          {(['upright', 'turned'] as const).map((v) => <button key={v} type="button" className="wz-shows-part" data-map-stands={v} aria-pressed={turned === (v === 'turned')} onClick={() => press((b, at) => ({ ...b, stands: { v, at } }))}>{t(v === 'turned' ? 'worldTurned' : 'worldUpright')}</button>)}
        </span>
      </div>
      {inColor.can && <div className="wz-shows-from">
        <span>{t('worldDrawn')}</span>
        <span className="wz-shows-parts">
          {(['ink', 'board'] as const).map((v) => <button key={v} type="button" className="wz-shows-part" data-map-drawn={v} aria-pressed={(builds.look?.v ?? 'ink') === v} onClick={() => press((b, at) => ({ ...b, look: { v, at } }))}>{t(v === 'board' ? 'worldInColor' : 'worldInInk')}</button>)}
        </span>
      </div>}
      <div className="wz-shows-field">
        <span><span>{t('worldTitle')}</span></span>
        <input type="text" data-map-title="" defaultValue={cast?.wish.title ?? ''} key={`title-${builds.title?.at ?? ''}`} onBlur={(e) => { const v = e.target.value.trim(); if (v !== (cast?.wish.title ?? '')) press((b, at) => ({ ...b, title: { v, at } })); }} />
      </div>
      <div className="wz-shows-group"><span>{t('worldWhatShows')}</span></div>
      {group(t('worldNamedHere'), 'named', named.map((p) => ({ id: p.card, label: p.name, on: p.on })), true)}
      {group(t('worldNotInPage'), 'others', others.map((p) => ({ id: p.card, label: p.name, on: p.on })), true)}
      {group(t('worldYourLabels'), 'labels', (cast?.labels ?? []).map((l) => ({ id: l.id, label: l.text, on: l.on })), true)}
      <div className="wz-shows-where" data-map-note="">{t('worldLookOver')}</div>
    </div>
  );
}

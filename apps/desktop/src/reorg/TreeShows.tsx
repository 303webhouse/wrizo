import { useState, useSyncExternalStore } from 'react';
import type { JournalEntry } from '../types';
import { useDeskLexicon } from '../store/deskLexicon';
import { flushNow, getJournalEntry, saveJournalEntry, subscribe } from '../store/persistence';
import { liveBoxes } from '../store/boxTombstones';
import { buildsOf, type Builds } from '../store/worldSections';
import { letInHouse, pressLine, pressPerson, treeCast } from '../store/familyTree';
import { projectOfEntry } from './railData';
import { worldIn } from './world/worldData';
import { MoveMark, TrashMark } from './menuMarks';

// WHAT SHOWS, FOR HER FAMILY TREE (TRUST; Fable, Dec 24: next-wave brief part 2): nobody is in it until she lets them in, one by one or All of This House; then each line between two who are in, which she
// may take off. Nothing is written into the Section but her presses (pageSettings.builds).

export function TreeShows({ entry, onBack, onUp, onDown, onTrash, canUp, canDown }: {
  entry: JournalEntry; onBack: () => void; onUp: () => void; onDown: () => void; onTrash: () => void; canUp: boolean; canDown: boolean;
}) {
  const { t } = useDeskLexicon();
  useSyncExternalStore(subscribe, () => { const tree = treeCast(getJournalEntry(entry.id) ?? entry); return JSON.stringify([buildsOf(getJournalEntry(entry.id)), tree?.people.map((p) => [p.card, p.name, p.on]), tree?.lines.map((l) => [l.id, l.on])]); });
  const [house, setHouse] = useState('');
  const now = getJournalEntry(entry.id) ?? entry, builds = buildsOf(now);
  if (!builds) return null;
  const tree = treeCast(now);
  // every press is hers and stamped, so two devices keep the newer (store/carryBuilds.ts)
  const press = (next: (b: Builds, at: string) => Builds) => {
    const at = new Date().toISOString(), cur = getJournalEntry(entry.id), b = buildsOf(cur);
    if (!cur?.pageSettings || !b) return;
    saveJournalEntry({ ...cur, pageSettings: { ...cur.pageSettings, builds: next(b, at) as NonNullable<JournalEntry['pageSettings']>['builds'] } });
    flushNow();
  };
  const scope = projectOfEntry(now);
  const world = scope ? worldIn(scope, t) : null;
  const boards = world ? [...new Set([builds.board.id, world.room.people.board, ...world.room.people.others])].flatMap((id) => world.boards.filter((b) => b.id === id && liveBoxes(b.boxes).length > 0)) : [];
  const nameOf = (id: string) => tree?.people.find((p) => p.card === id)?.name ?? '';
  const chosen = tree?.houses.find((h) => h.card === house) ?? tree?.houses[0];
  const tick = (id: string, label: string, on: boolean, set: (v: boolean) => void) => (
    <li key={id} className="wz-shows-row" data-tree-row={id}>
      <label><input type="checkbox" checked={on} onChange={(e) => set(e.target.checked)} /><span className="wz-shows-who"><span className={on ? 'wz-shows-name' : undefined}>{label}</span></span></label>
    </li>
  );
  return (
    <div className="wz-shows" data-tree-shows="">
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
      <div className="wz-shows-from">
        <span>{t('worldStands')}</span>
        <span className="wz-shows-parts">
          {(['upright', 'turned'] as const).map((v) => <button key={v} type="button" className="wz-shows-part" data-tree-stands={v} aria-pressed={!!tree && tree.turned === (v === 'turned')} onClick={() => press((b, at) => ({ ...b, stands: { v, at } }))}>{t(v === 'turned' ? 'worldTurned' : 'worldUpright')}</button>)}
        </span>
      </div>
      {tree && tree.houses.length > 0 && (
        <div className="wz-shows-from" data-tree-house="">
          <select data-tree-house-pick="" aria-label={t('worldPartHouse')} value={chosen?.card ?? ''} onChange={(e) => setHouse(e.target.value)}>
            {tree.houses.map((h) => <option key={h.card} value={h.card}>{h.name}</option>)}
          </select>
          <button type="button" className="wz-shows-part" data-tree-house-all="" onClick={() => press((b, at) => letInHouse(b, chosen, at))}>{t('worldAllOfHouse')}</button>
        </div>
      )}
      <div className="wz-shows-group"><span>{t('worldInTree')} <span data-tree-count="">{tree?.people.filter((p) => p.on).length ?? 0}</span></span></div>
      <ul className="wz-shows-list" data-tree-list="people">{(tree?.people ?? []).map((p) => tick(p.card, p.name, p.on, (v) => press((b, at) => pressPerson(b, p.card, v, at))))}</ul>
      {!!tree?.lines.length && (
        <>
          <div className="wz-shows-group"><span>{t('worldTreeLines')}</span></div>
          <ul className="wz-shows-list" data-tree-list="lines">{tree.lines.map((l) => tick(l.id, t(l.kind === 'parent' ? 'worldLineParent' : 'worldLinePartner').replace('{a}', nameOf(l.from)).replace('{b}', nameOf(l.to)), l.on, (v) => press((b, at) => pressLine(b, l.id, v, at))))}</ul>
        </>
      )}
    </div>
  );
}

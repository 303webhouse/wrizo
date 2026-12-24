import { useState, useSyncExternalStore } from 'react';
import type { JournalEntry } from '../types';
import { useDeskLexicon } from '../store/deskLexicon';
import { flushNow, getJournalEntry, saveJournalEntry, subscribe } from '../store/persistence';
import { liveBoxes } from '../store/boxTombstones';
import { worldTimeline } from '../store/worldSections';
import { changed, letIn, pressWords, takeIt, takeOff, trim, upToHere, type Field, type TimelineBuilds } from '../store/worldTimeline';
import { projectOfEntry } from './railData';
import { worldIn } from './world/worldData';
import { MoveMark, TrashMark } from './menuMarks';

// WHAT SHOWS, FOR HER TIMELINE (FIX; Fable, Dec 24; world-sections-build-brief-dec23.md section 3, pictures 07 and 08): the Timeline Section's own tools in the Sections tab, the page in full view beside them.
// Which Board, her line at its head, then every event of the Board in her order, off until she lets it in: a tick, or Up to Here on a row for that one and all before it. Words lets in the rest of each
// Card. A let-in row's ▾ holds her copy of the words, to trim. A Card that changed or moved says so, with Take It. Nothing is written into the Section but her presses (pageSettings.builds).
const FIELD: Record<Field, 'eventFieldWhen' | 'worldPartLine' | 'worldWords'> = { when: 'eventFieldWhen', line: 'worldPartLine', words: 'worldWords' };

export function TimelineShows({ entry, onBack, onUp, onDown, onTrash, canUp, canDown }: {
  entry: JournalEntry; onBack: () => void; onUp: () => void; onDown: () => void; onTrash: () => void; canUp: boolean; canDown: boolean;
}) {
  const { t } = useDeskLexicon();
  useSyncExternalStore(subscribe, () => { const tl = worldTimeline(getJournalEntry(entry.id) ?? entry); return tl ? JSON.stringify([tl.builds, tl.events]) : ''; });
  const [openRow, setOpenRow] = useState<string | null>(null);
  const now = getJournalEntry(entry.id) ?? entry, tl = worldTimeline(now);
  if (!tl) return null;
  const { builds, events, rows } = tl;
  // every press is hers and stamped, so two devices keep the newer (store/carryBuilds.ts)
  const press = (next: (b: TimelineBuilds, at: string) => TimelineBuilds) => {
    const cur = getJournalEntry(entry.id), live = cur ? worldTimeline(cur) : null;
    if (!cur?.pageSettings || !live) return;
    saveJournalEntry({ ...cur, pageSettings: { ...cur.pageSettings, builds: next(live.builds, new Date().toISOString()) as unknown as NonNullable<JournalEntry['pageSettings']>['builds'] } });
    flushNow();
  };
  const scope = projectOfEntry(now);
  const world = scope ? worldIn(scope, t) : null;
  const boards = world ? [...new Set([builds.board.id, world.room.timeline.board, ...world.room.timeline.others])].flatMap((id) => world.boards.filter((b) => b.id === id && liveBoxes(b.boxes).length > 0)) : [];
  const changes = changed(builds, events);
  const gone = rows.filter((r) => r.gone);
  const wordsAll = events.length > 0 && events.every((e) => builds.cards?.[e.card]?.show?.words?.on);
  const row = (card: string, when: string, line: string) => {
    const c = builds.cards?.[card], isIn = c?.who?.in === true, change = changes[card];
    return (
      <li key={card} className="wz-shows-row" data-shows-card={card}>
        <div className="wz-shows-rowhead">
          <label>
            <input type="checkbox" checked={isIn} onChange={(e) => { const on = e.target.checked; press((b, at) => (on ? letIn(b, events, card, at) : takeOff(b, card, at))); }} />
            <span className="wz-shows-who">
              <span className="wz-shows-where">{when || t('worldNoWhen')}</span>
              <span><span className="wz-shows-name">{line}</span>{change && <span className="wz-shows-changed" data-shows-changed="">{t(change.gone ? 'worldCardGone' : change.fields ? 'worldCardChanged' : 'worldMoved')}</span>}</span>
            </span>
          </label>
          {!isIn && <button type="button" className="wz-shows-part wz-shows-upto" data-shows-upto="" onClick={() => press((b, at) => upToHere(b, events, card, at))}>{t('worldUpTo')}</button>}
          {isIn && !change?.gone && <button type="button" className="wz-shows-more" data-shows-more="" aria-expanded={openRow === card} aria-label={t('worldMore').replace('{n}', line || when)} onClick={() => setOpenRow(openRow === card ? null : card)}><span aria-hidden="true">{openRow === card ? '▴' : '▾'}</span></button>}
        </div>
        {change && !change.gone && (
          <div className="wz-shows-open">
            {change.fields?.map((f) => <div key={f.field} className="wz-shows-field"><span><span>{t(FIELD[f.field])}</span><span>{t('worldOnCardNow')}</span></span><div className="wz-shows-now" data-shows-now={f.field}>{f.now}</div></div>)}
            <div className="wz-shows-parts"><button type="button" className="wz-shows-part" data-shows-take="" onClick={() => press((b, at) => takeIt(b, events, card, at))}>{t('worldTakeIt')}</button></div>
          </div>
        )}
        {openRow === card && isIn && (
          <div className="wz-shows-open" data-shows-open="">
            {(['when', 'line', 'words'] as const).filter((k) => c?.held?.[k] && (k !== 'words' || c.show?.words?.on)).map((k) => (
              <label key={k} className="wz-shows-field">
                <span><span>{t(FIELD[k])}</span></span>
                <textarea data-shows-held={k} rows={k === 'words' ? 3 : 1} defaultValue={c?.held?.[k]?.mine ?? ''} key={`${card}-${k}-${c?.held?.[k]?.at ?? ''}`} onBlur={(e) => { const v = e.target.value; if (v !== (c?.held?.[k]?.mine ?? '')) press((b, at) => trim(b, card, k, v, at)); }} />
              </label>
            ))}
          </div>
        )}
      </li>
    );
  };
  return (
    <div className="wz-shows" data-what-shows="" data-timeline-shows="">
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
      <label className="wz-shows-field">
        <span><span>{t('worldHeadLine')}</span></span>
        <input type="text" data-shows-headline="" defaultValue={builds.head?.v ?? ''} key={builds.head?.at ?? ''} onKeyDown={(e) => { if (e.key === 'Enter') e.currentTarget.blur(); }}
          onBlur={(e) => { const v = e.target.value; if (v !== (builds.head?.v ?? '')) press((b, at) => ({ ...b, head: { v, at } })); }} />
      </label>
      <div className="wz-shows-group">
        <span>{t('worldWhatShows')}</span>
        <button type="button" className="wz-shows-part" data-shows-words="" aria-pressed={wordsAll} onClick={() => press((b, at) => pressWords(b, events, !wordsAll, at))}>{t('worldWords')}</button>
      </div>
      <div className="wz-shows-group">
        <span>{t('worldEvents')} <span data-shows-count="events">{events.length}</span></span>
        <span>{t('worldYourOrder')}</span>
      </div>
      <ul className="wz-shows-list" data-shows-list="events">
        {events.map((e) => row(e.card, e.when, e.line))}
        {gone.map((r) => row(r.card, r.when, r.line))}
      </ul>
    </div>
  );
}

// IMPORT, ON A BOARD (Nick, Dec 31: "The "Bring In" menu should just say "Import," and this menu seems like it has a lot of wasted real estate. There could, e.g., be a Connect Board, Connect Page, and Connect World option. Let's see what we can do here to
// make this more useful without adding unnecessary clutter"). One panel, and the panel is the list: what kind of thing at its head (Page, Board, Note, World), what there is of it under that, this Project's first. One press puts it on the Board; a tick says it
// is there, and a press on the tick takes it off again. No second window.
//   PAGE, BOARD   a Card that stands for it and opens it (the same one "A Page" in the Board's tools makes); a Page is joined to the Board too, so the top row says whose Board this is
//   NOTE          the note itself: it leaves Notes and stands here
//   WORLD         this Project's Map, Timeline, and people, each a Card that opens it; with no World yet, its one door
// Nothing is saved but what the press itself makes. Undo is the line at the foot.
import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDeskLexicon, type DeskTermId } from '../../store/deskLexicon';
import { useTheme } from '../../store/theme';
import { addPageLink, flushNow, getBoardsPinning, getDrawer, getJournalEntries, getJournalEntry, getPageLinksOf, getPairedPageId, getSystemKind, isPairedPlanBoard, pinPageToBoard, removePageLink, subscribe, unpinPageFromBoard } from '../../store/persistence';
import { partsOfDoc } from '../../reorg/partsSeam';
import { projectOfEntry } from '../../reorg/railData';
import { useProjectName } from '../../reorg/ReorgRail';
import { boardName, firstLine } from '../../store/entryText';
import { getNotes } from '../../store/notes';
import { moveCards } from '../../store/tagActs';
import { getBoardActions } from '../../store/boardSelection';
import { worldIn, worldOn } from '../../reorg/world/worldData';
import { planName } from '../PlanFlag';
import { clearOfMenu } from './useBoardBox';

type Kind = 'page' | 'board' | 'note' | 'world';
interface Row { id: string; name: string; here: boolean; near: boolean; at?: string; take: () => (() => void) | null; drop?: () => void }

const MARK: Record<Kind, ReactNode> = {
  page: <path d="M6 2.8h6.6l3.4 3.4v11H6zM12.4 3v3.5H16M8.4 10h5.2M8.4 13h5.2" />,
  board: <><rect x="2.6" y="4" width="14.8" height="12" /><path d="M5.4 7h3.6v3H5.4zM11 9.6h3.6v3H11zM9 8.5l2 2.4" /></>,
  note: <path d="M4 3.6h12v8.6l-4.2 4.2H4zM16 12h-4.4v4.4M6.6 7.2h6.8M6.6 10h4" />,
  world: <><circle cx="10" cy="10" r="7.2" /><path d="M2.8 10h14.4M10 2.8c2.6 2.2 3.4 4.6 3.4 7.2S12.6 15 10 17.2C7.4 15 6.6 12.6 6.6 10S7.4 5 10 2.8z" /></>,
};
const WORDS: Record<Kind, DeskTermId> = { page: 'importPage', board: 'importBoard', note: 'importNote', world: 'importWorld' };

export function ImportHere({ boardId }: { boardId: string }): ReactNode {
  const { t } = useDeskLexicon();
  const theme = useTheme();
  const navigate = useNavigate();
  const nameOf = useProjectName();
  const [kind, setKind] = useState<Kind>('page');
  const [query, setQuery] = useState('');
  const [tick, setTick] = useState(0);
  const [done, setDone] = useState<{ line: string; undo: () => void } | null>(null);
  useEffect(() => subscribe(() => setTick((n) => n + 1)), []);
  useEffect(() => { setDone(null); setQuery(''); }, [boardId]);

  const board = getJournalEntry(boardId), project = board ? projectOfEntry(board) : null, world = !!project && worldOn(theme);
  // a Board she has not put anything on yet has no row of its own: it is made by this press, as by a first Card
  const born = (): void => { getBoardActions()?.birth?.(); };
  const rows = useMemo<Row[]>(() => {
    const home = (e: Parameters<typeof projectOfEntry>[0]) => projectOfEntry(e);
    // here: it stands on the Board, or is joined to it from elsewhere (its own Page, a link made in the top row)
    const joined = new Set([getPairedPageId(boardId), ...getPageLinksOf(boardId).filter((l) => !l.aBoxId && !l.bBoxId).map((l) => l.bEntryId)]);
    const here = (id: string): boolean => joined.has(id) || getBoardsPinning(id).some((b) => b.id === boardId);
    const pin = (id: string, page: boolean) => (): (() => void) | null => {
      born(); flushNow();
      const made = pinPageToBoard(id, boardId, { display: true, x: clearOfMenu(0.3) });
      if (!made) return null;
      const link = page && !getPageLinksOf(boardId).some((l) => l.bEntryId === id && !l.aBoxId && !l.bBoxId) && getPairedPageId(boardId) !== id ? addPageLink(boardId, { bEntryId: id }) : null;
      return () => { unpinPageFromBoard(id, boardId); if (link) removePageLink(link.id); };
    };
    const off = (id: string) => (): void => { unpinPageFromBoard(id, boardId); for (const l of getPageLinksOf(boardId)) if (l.bEntryId === id && !l.aBoxId && !l.bBoxId) removePageLink(l.id); };
    const live = getJournalEntries().filter((e) => !e.deletedAt && !e.purgedAt && !getSystemKind(e) && e.id !== boardId).sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
    if (kind === 'page') {
      const seen = new Set<string>(), out: Row[] = [];
      for (const e of live) {
        if (e.pageType === 'board') continue;
        const p = partsOfDoc(e); if (seen.has(p.doc.id)) continue; seen.add(p.doc.id);
        const first = p.parts[0]?.id ?? e.id, there = p.parts.find((x) => here(x.id)), at = home(e);
        out.push({ id: first, name: p.doc.name || t('reorgUntitled'), here: !!there, near: at === project, at: at ? nameOf(at) : undefined, take: pin(first, true), drop: there ? off(there.id) : undefined });
      }
      return out;
    }
    if (kind === 'board') return live.filter((e) => e.pageType === 'board' && !isPairedPlanBoard(e.id)).map((e) => { const at = home(e); return { id: e.id, name: planName(e, t('cascadePlanOwnSuffix')) ?? boardName(e.text, t('reorgUntitled')), here: here(e.id), near: at === project, at: at ? nameOf(at) : undefined, take: pin(e.id, false), drop: here(e.id) ? off(e.id) : undefined }; });
    if (kind === 'note') return getNotes().filter((n) => n.box.kind === 'text').map((n) => ({ id: n.box.id, name: firstLine(n.box.text ?? '') || t('reorgUntitled'), here: false, near: true,
      take: () => { born(); flushNow(); const r = moveCards([{ boardId: n.boardId, boxId: n.box.id }], boardId); return r.n && r.undo ? () => { r.undo?.(); } : null; } }));
    if (!project) return [];
    const { boards, room } = worldIn(project, t), named = new Map(boards.map((b) => [b.id, b.name]));
    return ([['importWorldMap', room.map], ['importWorldTimeline', room.timeline], ['importWorldPeople', room.people]] as const).flatMap(([word, s]) => [s.board, ...s.others].filter((id): id is string => !!id && id !== boardId)
      .map((id, i) => ({ id, name: i === 0 ? t(word) : named.get(id) || t(word), at: i === 0 && named.get(id) && named.get(id) !== t(word) ? named.get(id) : undefined, here: here(id), near: true, take: pin(id, false), drop: here(id) ? off(id) : undefined })));
  }, [kind, boardId, project, tick]);   // eslint-disable-line react-hooks/exhaustive-deps

  const q = query.trim().toLowerCase(), found = q ? rows.filter((r) => r.name.toLowerCase().includes(q)) : rows;
  const press = (r: Row): void => {
    if (r.here) { r.drop?.(); setDone(null); return; }
    const undo = r.take();
    if (undo) setDone({ line: t('importDone').replace('{name}', r.name), undo });
  };
  const near = found.filter((r) => r.near), far = found.filter((r) => !r.near);
  const list = (items: Row[], head: string | null): ReactNode => items.length > 0 && (
    <div className="wz-imp-group">
      {head && <div className="wz-imp-head">{head}</div>}
      <ul>
        {items.map((r) => (
          <li key={r.id}>
            <button type="button" className="wz-imp-row" data-import-row={r.id} aria-pressed={r.here} aria-label={`${r.name}. ${t(r.here ? 'importTakeOff' : 'importPutOn')}`} onClick={() => press(r)}>
              <svg className="wz-imp-kind" viewBox="0 0 20 20" aria-hidden="true">{MARK[kind === 'world' ? 'board' : kind]}</svg>
              <span className="wz-imp-name">{r.name}</span>
              {r.at && !r.near && <span className="wz-imp-at">{r.at}</span>}
              {r.at && r.near && kind === 'world' && <span className="wz-imp-at">{r.at}</span>}
              <svg className="wz-imp-do" viewBox="0 0 20 20" aria-hidden="true">{r.here ? <path d="M4.5 10.5l3.6 3.6 7.4-8" /> : <path d="M10 4.5v11M4.5 10h11" />}</svg>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
  const kinds: Kind[] = world ? ['page', 'board', 'note', 'world'] : ['page', 'board', 'note'];
  const here = project ? nameOf(project) : null;
  return (
    <div className="wz-imp" data-drawn="" data-import-here={kind}>
      <div className="wz-imp-kinds" role="tablist" aria-label={t('boardEdgeBring')}>
        {kinds.map((k) => (
          <button key={k} type="button" role="tab" className="drawn-btn wz-imp-tab" data-import-kind={k} aria-selected={kind === k} data-on={kind === k ? 'true' : undefined} onClick={() => { setKind(k); setQuery(''); setDone(null); }}>
            <svg viewBox="0 0 20 20" aria-hidden="true">{MARK[k]}</svg><span>{t(WORDS[k])}</span>
          </button>
        ))}
      </div>
      {rows.length > 7 && <input type="search" className="drawn-box wz-imp-find" data-import-find="" value={query} placeholder={t('importFind')} aria-label={t('importFind')} autoComplete="off" onChange={(e) => setQuery(e.target.value)} />}
      <div className="wz-imp-list">
        {kind === 'note' || kind === 'world' ? list(found, null) : <>{list(near, here ? t('importNear').replace('{name}', here) : near.length && far.length ? t('importLoose') : null)}{list(far, near.length ? t('importFar') : null)}</>}
        {kind === 'note' && !rows.length && <button type="button" className="drawn-btn wz-imp-open" data-import-new-note="" onClick={() => document.querySelector<HTMLButtonElement>('[data-board-edge="card"]')?.click()}>{t('importNewNote')}</button>}
        {kind === 'world' && project && <button type="button" className="drawn-btn wz-imp-open" data-import-world="" onClick={() => { flushNow(); navigate(`/world/${project}`); }}>{t(rows.length ? 'importWorldOpen' : 'importWorldMake').replace('{name}', getDrawer(project)?.name ?? here ?? '')}</button>}
      </div>
      {done && <div className="wz-imp-done" role="status" data-import-done=""><span>{done.line}</span><button type="button" onClick={() => { done.undo(); setDone(null); }}>{t('graftUndo')}</button></div>}
    </div>
  );
}

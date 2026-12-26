// THE CHARACTER SCREEN'S ROOM (VISUAL-B): the same frame as the World room (the rail, the top row), "Project / World / Name" across the top, and the screen under it. Back and Escape return her to where she was.
import { useEffect, useState } from 'react';
import { Navigate, useNavigate, useParams } from 'react-router-dom';
import { DeskFrame, useDeskFrameViewport } from '../../components/DeskFrame';
import { useCascade } from '../../components/Cascade';
import { useDeskLexicon } from '../../store/deskLexicon';
import { useTheme } from '../../store/theme';
import { boardName, firstLine } from '../../store/entryText';
import { flushNow, getJournalEntry, getProject } from '../../store/persistence';
import { routeForEntry } from '../../store/routeForEntry';
import { askReturn, getWayBack } from '../../store/wayBack';
import { useWorldTrip } from '../world/worldTrip';
import { TopRail } from '../TopRail';
import CharacterScreen from './CharacterScreen';
import { placeOf } from './characterData';
import { cameFrom, characterPath, fromCharacter, leaving, screenOn, turnBeside } from './door';
import { kindOf } from './kindData';
import { closeSplit, openSplit } from '../split/splitStore';
import { useRoomSearch } from '../search/RoomSearch';

/** The screen in one column beside her Page (Split Screen): the Cast and the Family turn it in place. */
export function CharacterBeside({ boardId, cardId, pageId }: { boardId: string; cardId: string; pageId: string }) {
  if (!placeOf(boardId, cardId)) return null;
  return <CharacterScreen key={boardId} boardId={boardId} cardId={cardId} beside={pageId} onBack={closeSplit} onTurn={(to, board) => openSplit(pageId, { entryId: fromCharacter(board ?? boardId, to) })} />;
}

export default function CharacterRoom() {
  const { board = '', card = '' } = useParams();
  const theme = useTheme();
  const place = placeOf(board, card);
  if (!place || !screenOn(kindOf(place), theme)) return <Navigate to="/" replace />;
  return <Room key={board} boardId={board} cardId={card} />;
}

function Room({ boardId, cardId }: { boardId: string; cardId: string }) {
  const { t } = useDeskLexicon();
  const navigate = useNavigate();
  const framed = useDeskFrameViewport();
  const place = placeOf(boardId, cardId)!;
  const [entry] = useState(() => getJournalEntry(boardId)!);
  const project = entry.projectId ? getProject(entry.projectId) ?? undefined : undefined;
  const cascade = useCascade({ subject: { kind: 'page', entry, homeLabel: firstLine(entry.text), memberships: [], onOpenPortToBoard: () => {}, onOpenPin: () => {} }, project, navigate });
  const roomSearch = useRoomSearch(entry);   // Search opens here too (reorg/search/RoomSearch.tsx)
  const name = boardName(place.card.text ?? '', '');
  useEffect(() => () => leaving(boardId, cardId), [boardId, cardId]);
  const back = () => { turnBeside(fromCharacter(boardId, cardId)); navigate(cameFrom() ?? (place.drawerId ? `/world/${place.drawerId}` : `/page/${boardId}`)); };
  // Pages → : the Page she came to the World from, her caret where it was (the World room's own way back)
  const trip = useWorldTrip(), page = trip && trip.drawerId === place.drawerId ? getJournalEntry(trip.pageId) : null;
  const toPage = page && !page.deletedAt ? page : null;
  const goPages = () => { if (!toPage) return; flushNow(); const wb = getWayBack(); askReturn(toPage.id); navigate(wb && wb.entryId === toPage.id ? wb.route : routeForEntry(toPage)); };
  const screen = <CharacterScreen boardId={boardId} cardId={cardId} onBack={back} onTurn={(to, board) => navigate(characterPath(board ?? boardId, to), { replace: true })} />;
  return (
    <div className="desk-frame-host wz-who-host">
      <div className="chrome-fade chrome-top sprint-nav" style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: 12 }} data-reorg-top-row="true">
        <TopRail kind="view" entry={entry} boardName={<span className="wz-who-trail">{place.drawerId && <><button type="button" className="wz-who-crumb" data-who-world="" onClick={() => navigate(`/world/${place.drawerId}`)}>{t('worldRoom')}</button><span className="reorg-top-sep"> / </span></>}<span className="crumb-here" data-who-crumb="">{name}</span></span>} views={toPage ? <button type="button" className="reorg-top-back wz-who-pages" data-who-pages="" onClick={goPages}>{t('worldToPages')}</button> : null} />
      </div>
      <div className="wz-who-gap" />
      {framed ? <DeskFrame pageKind="board" strip={cascade.strip} cascadeLayers={cascade.layers} tutor={roomSearch}>{screen}</DeskFrame> : <div className="wz-who-bare">{screen}</div>}
    </div>
  );
}

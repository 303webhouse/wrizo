// THE SAME MARK ON A PERSON'S OWN SCREEN (MAPS; Fable's follow-a-person-brief-dec24.md): it opens the room with the road drawn. Shown only where the World has a road of two stops or more for them;
// her Cards are read once, a moment after the screen opens. Nothing is written.
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { worldIn, worldOn } from '../../../reorg/world/worldData';
import { useDeskLexicon } from '../../../store/deskLexicon';
import { canFollow, followingOf, roadOf } from '../../../store/followRoad';
import { useTheme } from '../../../store/theme';
import { FollowDoor } from './FollowDoor';

export default function PersonFollow({ drawerId, boardId, cardId }: { drawerId: string; boardId: string; cardId: string }) {
  const { t } = useDeskLexicon();
  const theme = useTheme();
  const navigate = useNavigate();
  const [name, setName] = useState<string | null>(null);
  useEffect(() => {
    setName(null);
    if (!worldOn(theme)) return undefined;
    const later = setTimeout(() => {
      const { boards, room } = worldIn(drawerId, t);
      if (!room.map.board || !room.timeline.board) return;
      const f = followingOf({ boards, timeline: room.timeline.board, map: room.map.board, words: { event: t('eventKind'), when: t('eventFieldWhen') } });
      const key = f.cards.get(`${boardId} ${cardId}`);
      if (key && canFollow(roadOf(f, key))) setName(f.names.get(key) ?? '');
    }, 250);
    return () => clearTimeout(later);
  }, [drawerId, boardId, cardId, theme]);   // eslint-disable-line react-hooks/exhaustive-deps
  if (name === null) return null;
  return <FollowDoor dress="wz-who-tool" name={t('followName').replace('{name}', () => name)} on={false} onPress={() => navigate(`/world/${drawerId}`, { state: { follow: { board: boardId, card: cardId } } })} />;
}

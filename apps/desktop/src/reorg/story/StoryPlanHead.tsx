import { useNavigate } from 'react-router-dom';
import { useDeskLexicon } from '../../store/deskLexicon';
import { openSplit, splitBlocked } from '../split/splitStore';
import { useStoryOn } from './storyGate';
import { sectionName, shortName, storySourceOf, undoChapter } from './sessionStory';
import { forgetMade, useStoryMade } from './storyStore';

// IN THE PLAN, above its rows (build step 3, slice S3; mockup C13): the chip "From {name}", which opens those notes beside the Page (the split view that exists), and, on the Page just made, the one Undo.

export function StoryPlanHead({ pageId, mode }: { pageId: string; mode?: string }) {
  const { t } = useDeskLexicon();
  const on = useStoryOn();
  const made = useStoryMade();
  const navigate = useNavigate();
  if (!on) return null;
  const from = storySourceOf(pageId);
  const fresh = made && made.partId === pageId ? made : null;
  if (!from && !fresh) return null;
  const blocked = splitBlocked(mode);
  // she is taken back to the notes first, so that the Page's own last words are written before they are weighed and moved
  const undo = (): void => {
    if (!fresh) return;
    forgetMade();
    navigate(`/page/${fresh.fromId}`);
    window.setTimeout(() => undoChapter(fresh), 60);
  };
  return (
    <div className="wz-story-plan">
      {from && (
        <button type="button" className="wz-story-from" data-story-from={from} disabled={!!blocked} onClick={() => openSplit(pageId, { entryId: from })}>
          {t('reorgStoryFrom').replace('{name}', () => shortName(sectionName(from)))}
        </button>
      )}
      {fresh && (
        <div className="wz-graft-undo wz-story-undo" data-story-made="">
          <span>{t('reorgStoryMade')}</span>
          <button type="button" data-story-undo="" onClick={undo}>{t('graftUndo')}</button>
        </div>
      )}
    </div>
  );
}

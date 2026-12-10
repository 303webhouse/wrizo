import { useEffect, useRef, useSyncExternalStore } from 'react';
import { createPortal } from 'react-dom';
import { useLocation, useNavigate } from 'react-router-dom';
import { useDeskLexicon } from '../../store/deskLexicon';
import { InkTip } from '../../components/ink/InkTip';
import { subscribe } from '../../store/persistence';
import { useStoryOn } from './storyGate';
import { chapterName, isSessionSection, makeChapter, sectionName } from './sessionStory';
import { askStory, closeStory, forgetMade, storyMade, useStoryBox, useStoryMade, type StoryBox } from './storyStore';

// SESSION TO STORY, ON SCREEN (build step 3, slice S3; mockup C12). The action is an ICON that names itself in a pop-up on hover and on keyboard focus (Nick, Dec 9: "make sure the new button is an icon, not
// text"): at the open Section's head, above her first line, and in the Section menu. Its press only asks; the box says what will happen and "Make Chapter" does it.

export const StoryMark = () => (
  <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
    <path d="M12 21H5V3h10l4 4v4" /><path d="M8 8h6M8 12h5" /><path d="M13 17h8M18 14l3 3-3 3" />
  </svg>
);

/** At the open Section's head: in the paper's overlay slot (outside the text's scroll box, which would clip it), in the top margin, so nothing on the page moves and no word lies under it. */
// the paper's own press (ModeStage onPaperPress) must never see this one: it would put the caret in the editor
const stop = (e: React.SyntheticEvent) => e.stopPropagation();
export function StoryButton({ entryId }: { entryId: string }) {
  const { t } = useDeskLexicon();
  const on = useStoryOn();
  const ref = useRef<HTMLDivElement>(null);
  // followed live: picking the "Session Notes" preset on this Page brings the icon with it
  const session = useSyncExternalStore(subscribe, () => on && isSessionSection(entryId));
  if (!on || !session) return null;
  return (
    <div ref={ref} className="wz-story-head mode-dissolve" onMouseDown={stop} onClick={stop}>
      <button type="button" className="wz-story-btn" data-story-open={entryId} aria-label={t('reorgStoryOpen')} data-tip={t('reorgStoryOpen')} aria-haspopup="dialog"
        onPointerDown={stop} onClick={(e) => askStory(entryId, e.currentTarget)}>
        <StoryMark />
      </button>
      <InkTip root={ref} />
    </div>
  );
}

/** The box, and the one place a chapter is made. Beside the routes (App.tsx), so it stands over any screen without moving it. */
export function StoryHost() {
  const box = useStoryBox();
  const made = useStoryMade();
  const on = useStoryOn();
  const { pathname } = useLocation();
  const asked = useRef<string | null>(null);
  const reached = useRef<string | null>(null);
  // leaving the screen the box was asked on puts it away; leaving the new Page ends the offer of Undo
  useEffect(() => {
    if (!box) { asked.current = null; return; }
    if (!on || (asked.current !== null && asked.current !== pathname)) closeStory();
    else asked.current = pathname;
  }, [box, on, pathname]);
  useEffect(() => {
    if (!made) { reached.current = null; return; }
    if (pathname === `/page/${made.partId}`) reached.current = made.partId;
    else if (reached.current === made.partId) forgetMade();
  }, [made, pathname]);
  return box && on ? <Box key={box.sectionId} box={box} /> : null;
}

function Box({ box }: { box: StoryBox }) {
  const { t } = useDeskLexicon();
  const navigate = useNavigate();
  const root = useRef<HTMLDivElement>(null);
  const go = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    const was = document.activeElement as HTMLElement | null;
    go.current?.focus();
    const key = (e: KeyboardEvent): void => {
      if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); closeStory(); return; }
      if (e.key !== 'Tab' || !root.current) return;
      const all = [...root.current.querySelectorAll<HTMLElement>('button')];
      const i = all.indexOf(document.activeElement as HTMLElement);
      e.preventDefault();
      all[e.shiftKey ? (i <= 0 ? all.length - 1 : i - 1) : (i + 1) % all.length]?.focus();
    };
    const outside = (e: PointerEvent): void => { if (root.current && e.target instanceof Node && !root.current.contains(e.target)) closeStory(); };
    window.addEventListener('keydown', key, true);
    document.addEventListener('pointerdown', outside, true);
    return () => { window.removeEventListener('keydown', key, true); document.removeEventListener('pointerdown', outside, true); if (was?.isConnected) was.focus({ preventScroll: true }); };
  }, []);

  const make = (): void => {
    const made = makeChapter(box.sectionId, t);
    if (!made) { closeStory(); return; }
    storyMade(made);
    navigate(`/page/${made.partId}`);
  };
  const name = chapterName(sectionName(box.sectionId), t('reorgStoryChapter'));
  const right = Math.max(12, Math.round(window.innerWidth - box.at.right));
  const top = Math.min(Math.round(box.at.bottom + 8), Math.max(12, window.innerHeight - 230));
  return createPortal(
    <div ref={root} className="wz-story-box" role="dialog" aria-modal="true" aria-label={t('reorgStoryTitle')} data-story-box="" style={{ right, top }} onKeyDown={stop}>
      <h2 className="wz-story-title" data-story-title="">{t('reorgStoryTitle')}</h2>
      <p className="wz-story-line" data-story-line="">{t('reorgStoryLine').replace('{name}', () => name)}</p>
      <p className="wz-story-note" data-story-note="">{t('reorgStoryNote')}</p>
      <div className="wz-story-acts">
        <button ref={go} type="button" className="wz-story-make" data-story-make="" onClick={make}>{t('reorgStoryMake')}</button>
        <button type="button" className="wz-story-cancel" data-story-cancel="" onClick={closeStory}>{t('planSecCancel')}</button>
      </div>
    </div>,
    document.body,
  );
}

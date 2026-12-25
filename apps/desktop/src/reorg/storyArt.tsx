// IN THE STORY: a small picture of each document's page, beside its name (PRESETS-B; Fable, Dec 24, in-world-documents-brief-dec24.md). Plain lines in the menu's ink.
import type { StoryKind } from '../store/storyDocs';

const PAGE: Record<StoryKind, string> = {
  letter: 'M3 1.500h16v25H3zM11 5.500h5M6 10h6M6 13h10M6 16h10M6 19h8M11 23h5',
  newspaper: 'M3 1.500h16v25H3zM5.500 5h11M5.500 7h11M7 10h8M5.500 13h4.500M5.500 16h4.500M5.500 19h4.500M5.500 22h4.500M12 13h4.500M12 16h4.500M12 19h4.500M12 22h4.500',
};

export function StoryArt({ kind }: { kind: StoryKind }) {
  return <svg className="wz-story-art" viewBox="0 0 22 28" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.2"><path d={PAGE[kind]} /></svg>;
}

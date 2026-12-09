import type { NamedKind } from '../../store/boardKind';
import type { DeskTermId } from '../../store/deskLexicon';

// The six kinds' words and marks (mockups B10a, B10b), and the series Plan's (step 4 S5).
export const KIND_WORD: Readonly<Record<NamedKind, DeskTermId>> = {
  plan: 'boardKindPlan', world: 'boardKindWorld', map: 'boardKindMap', storyboard: 'boardKindStoryboard', sources: 'boardKindSources', blank: 'boardKindBlank', 'series-plan': 'boardKindSeriesPlan',
};
export const KIND_LINE: Readonly<Record<NamedKind, DeskTermId>> = {
  plan: 'boardKindPlanLine', world: 'boardKindWorldLine', map: 'boardKindMapLine', storyboard: 'boardKindStoryboardLine', sources: 'boardKindSourcesLine', blank: 'boardKindBlankLine', 'series-plan': 'boardKindSeriesPlanLine',
};

const MARKS: Readonly<Record<NamedKind, JSX.Element>> = {
  plan: <><rect x="2.5" y="2.5" width="4" height="4" /><rect x="2.5" y="13.5" width="4" height="4" /><path d="M4.5 6.5v7M10 4.5h8M10 15.5h8" /></>,
  world: <><circle cx="10" cy="10" r="8" /><ellipse cx="10" cy="10" rx="3.5" ry="8" /><path d="M2 10h16" /></>,
  map: <path d="M2.5 4.5l5-2 5 2 5-2v13l-5 2-5-2-5 2zM7.5 2.5v13M12.5 4.5v13" />,
  storyboard: <><rect x="2" y="3.5" width="7" height="5" /><rect x="11" y="3.5" width="7" height="5" /><rect x="2" y="11.5" width="7" height="5" /><rect x="11" y="11.5" width="7" height="5" /></>,
  sources: <path d="M2.5 16.5v-13h5l2 2.5h8v10.5zM6.5 11h7" />,
  blank: <rect x="3" y="2.5" width="14" height="15" strokeDasharray="3 2.4" />,
  'series-plan': <><rect x="2.5" y="2.5" width="4" height="4" /><rect x="2.5" y="13.5" width="4" height="4" /><path d="M4.5 6.5v7M10 4.5h8M10 10h8M10 15.5h8" /></>,
};

export const KindMark = ({ kind, size = 20 }: { kind: NamedKind; size?: number }) => (
  <svg className="wz-kind-mark" viewBox="0 0 20 20" width={size} height={size} aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.3">{MARKS[kind]}</svg>
);

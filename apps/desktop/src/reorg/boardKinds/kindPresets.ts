import type { BoardDoor } from '../../components/BoardPresets';
import type { DeckRoom } from '../../decks/types';
import type { NamedKind } from '../../store/boardKind';

// THE PRESETS A KIND OFFERS FIRST (brief section 2.3): which door of a Board's Presets stands open, and which group is first in it. Sources and Blank open no door.
export const KIND_PRESETS: Readonly<Record<NamedKind, { firstDoor?: BoardDoor; leadRoom?: DeckRoom }>> = {
  plan: { firstDoor: 'story' },
  world: { firstDoor: 'story', leadRoom: 'speculative' },
  map: { firstDoor: 'visual' },
  inside: {},
  storyboard: { firstDoor: 'visual' },
  sources: {},
  blank: {},
  'series-plan': {},
};

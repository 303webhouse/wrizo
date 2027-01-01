import type { Shape } from './shapes';

// WHO KNOWS THE PRESETS' SHAPES, IF THEY ARE HERE (Fable, Jan 1, 2027). A new Project's Boards are dealt by code in the first file (reorg/projects/projectGuideActs.ts), and the shapes (decks/shapes.ts) come later, with every window that shows a
// preset's picture: they put themselves down here as they load. So a Project made from a picture has its notes where the picture shows them, and the first file carries no shape.
type Of = (id: string, n: number) => Shape | null;
let of: Of | null = null;
export const shapesCome = (fn: Of): void => { of = fn; };
/** how a new Project's Board is laid: in the preset's shape, for a window of ordinary height; undefined while no window with pictures has been open */
export const shapesHere = (): { h: number; w: number; of: Of } | undefined => (of ? { h: 0.42, w: 1600, of } : undefined);

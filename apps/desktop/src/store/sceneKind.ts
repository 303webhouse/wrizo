// STAR CHARTS AND TOWNS: THE WORD OF A KIND (MAPS; Fable, Dec 24, 1:59 pm: "saved the way a land is, with one word for its kind"). The one cheap question the Board asks of a held record, so that it knows a
// scene from a land without loading either. A scene is written with its kind at the head (studio/map/worlds/scene.ts, holdScene). Pure, and it loads nothing.
export type SceneKind = 'stars' | 'town';

/** which scene a held record is, or null for a land or for nothing */
export const sceneKind = (held: string | null | undefined): SceneKind | null => {
  const m = /^\{"v":1,"kind":"(stars|town)"/.exec(held ?? '');
  return m ? (m[1] as SceneKind) : null;
};

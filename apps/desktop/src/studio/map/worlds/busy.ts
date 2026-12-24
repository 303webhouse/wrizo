// WHERE A SCENE'S DRAWING IS BUSY (MAPS). What lies over a map (Arbor's rose and title, the names on a printed map) keeps to open ground by reading a land's heights; a scene has none, so it is given heights that
// say only where its drawing is (scene.ts, busyOf). A land passes as it is.
import { W, H, SEA, type Land } from '../../land/land';
import { busyOf, sceneOf } from './scene';

export const busied = (land: Land | null): Land | null => {
  const s = land?.scene ? sceneOf(land.scene) : null;
  return land && s ? { ...land, z: busyOf(s, W, H, SEA) } : land;
};

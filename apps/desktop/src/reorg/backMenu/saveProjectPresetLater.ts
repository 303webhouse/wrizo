import { later } from '../../components/later';

/** Save as a Preset, from a Project's own list: its window opens on a press, in its own file. */
export const SaveProjectPreset = later(12, () => import('./SaveProjectPreset').then((m) => m.SaveProjectPreset), (p) => p.onClose());

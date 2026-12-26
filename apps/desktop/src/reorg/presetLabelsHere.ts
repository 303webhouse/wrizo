import { presetLabels } from '../store/presetLabels';
import { PRESETS } from './docKinds';

presetLabels(PRESETS.map((p) => p.label));   // a Page still called by one has no name of hers yet (store/docName.ts)

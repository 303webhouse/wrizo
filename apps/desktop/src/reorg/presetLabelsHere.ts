import { presetLabels } from '../store/presetLabels';
import { deskTerm } from '../store/deskLexicon';
import { PRESETS } from './docKinds';
import { PROJECT_TYPES } from './projects/projectTypes';

presetLabels(PRESETS.map((p) => p.label));   // a Page still called by one has no name of hers yet (store/docName.ts)
presetLabels(PROJECT_TYPES.flatMap((t) => t.pages.flatMap((p) => (p.name ? [deskTerm(p.name)] : []))));   // and the names a New Project gives its Pages ("Term Paper", "World Bible"): a term paper went on being called that after she had typed its title (Fable, Dec 26)

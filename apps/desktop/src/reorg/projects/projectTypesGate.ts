import { PLANS_GATE } from '../../store/plansGate';
import { getTheme } from '../../store/theme';
import { addProjectTypes, setExtraTypesHere } from './projectTypes';
import { TABLETOP } from './projectTabletop';

// THE ONE PLACE A TYPE BEHIND THE PLAN'S SWITCH IS ADDED (build step 3, slice T1; Fable, Dec 7, 8:46 am: "behind ?plans=1: switch off, the type is in no list"). Imported for its effect by the guide's views and its
// arrival (projectGuideActs.ts); projectTypes.ts stays a plain table with nothing to read. The switch is read once at load, so the table is settled before the guide first draws.
if (PLANS_GATE) addProjectTypes([TABLETOP]);
setExtraTypesHere(() => getTheme() === 'machina');   // offered in Machina alone (Dec 16: the switch is on by default and is not itself a theme)

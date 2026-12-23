import { PLANS_GATE, plansOn } from '../../store/plansGate';
import { getTheme } from '../../store/theme';
import { addProjectBoard, addProjectTypes, setExtraTypesHere } from './projectTypes';
import { TABLETOP } from './projectTabletop';

// THE ONE PLACE A TYPE BEHIND THE PLAN'S SWITCH IS ADDED (build step 3, slice T1; Fable, Dec 7, 8:46 am: "behind ?plans=1: switch off, the type is in no list"). Imported for its effect by the guide's views and its
// arrival (projectGuideActs.ts); projectTypes.ts stays a plain table with nothing to read. The switch is read once at load, so the table is settled before the guide first draws.
if (PLANS_GATE) addProjectTypes([TABLETOP]);
// PEOPLE AND HOUSES (Fable, Dec 22, "go on B1"): a new Worldbuilding Project gets a People Board, born with the two kinds of Card. New Projects only; where Card fields are
if (PLANS_GATE) addProjectBoard('worldbuilding', { name: 'guideProjBoardTtPeople', kinds: 'people' }, 'guideProjRoomWbPeople');
if (PLANS_GATE) addProjectBoard('worldbuilding', { name: 'guideProjBoardTtPlaces', kinds: 'places' }, 'guideProjRoomWbPlaces');
setExtraTypesHere(() => plansOn(getTheme()));   // offered where Plans is on: the switch is not itself a theme

import { PLANS_GATE } from '../../store/plansGate';
import { getTheme, useTheme } from '../../store/theme';
import { addPresets, setPresetHere, SESSION_NOTES_PRESET } from '../docKinds';
import { PRESET_NOTES } from '../presetNotes';
import { PRESET_SEARCH } from '../searchWords';

// SESSION NOTES AND SESSION TO STORY ARE BEHIND THE PLAN'S SWITCH (build step 3, slices S2 and S3; Nick, Dec 9, 1:32 pm). With the switch off the "Session Notes" preset is in no list and nothing draws the action;
// a Page that already carries the kind is a plain Page. Imported for its effect by App.tsx; the switch is read once at load, so the preset list is settled before any menu first draws.
if (PLANS_GATE) addPresets([SESSION_NOTES_PRESET]);
setPresetHere('session-notes', () => getTheme() === 'machina');   // offered in Machina alone (Dec 16: the switch is on by default and is not itself a theme)
// its search words and its "?" arrive with it (Fable, Dec 9, 5:26 pm). The words are PROPOSED (no load sheet has them); the "?" is two sentences of the tabletop brief. When the switch comes off they move into the tables.
if (PLANS_GATE) {
  (PRESET_SEARCH as Record<string, readonly string[]>)['session-notes'] = ['campaign', 'tabletop', 'game master', 'session log', 'recap'];
  PRESET_NOTES['session-notes'] = { line: 'guideProjRoomTtNotes', does: 'reorgKindNoteSessionNotesDoes' };
}

/** The action and its chip are drawn here: the switch, and Machina. */
export function useStoryOn(): boolean {
  const theme = useTheme();
  return PLANS_GATE && theme === 'machina';
}

import { PLANS_GATE } from '../../store/plansGate';
import { useTheme } from '../../store/theme';
import { addPresets, SESSION_NOTES_PRESET } from '../docKinds';

// SESSION NOTES AND SESSION TO STORY ARE BEHIND THE PLAN'S SWITCH (build step 3, slices S2 and S3; Nick, Dec 9, 1:32 pm). With the switch off the "Session Notes" preset is in no list and nothing draws the action;
// a Page that already carries the kind is a plain Page. Imported for its effect by App.tsx; the switch is read once at load, so the preset list is settled before any menu first draws.
if (PLANS_GATE) addPresets([SESSION_NOTES_PRESET]);

/** The action and its chip are drawn here: the switch, and Machina. */
export function useStoryOn(): boolean {
  const theme = useTheme();
  return PLANS_GATE && theme === 'machina';
}

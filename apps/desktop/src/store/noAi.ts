// THE "NO AI" SWITCH (TUTOR-B; PANEL D6, Nick's yes Dec 1, 2:10 pm: "the No AI switch in Settings, saved with the account. When it's on, no text of hers goes to any AI, and every AI door (the
// Tutor, prompts, the walk's questions) is gone, not greyed"). One preference fact, `noAi: { on }`, in users.prefs (reorg/prefsSaved.ts: stamped, merged across her devices, saved to her
// account) and a switchless fact, so it is hers in every theme. Off is saved too, so it wins over an older "on" from another device. Absent = off.
//
// What reads it: the Tutor panel (its Feedback tab, composer, lenses and notes go, and a staged ask is ignored), the walk (its AI panel and tab go), the step "?" popover (its "more" door
// goes) and Settings (this switch). The server holds the same line (apps/server/src/noAiGate.ts): a writer who is on is answered "not configured" before any model is reached.
//
// What it does NOT take away: the writing prompts from the local deck. Those are drawn from a frozen list on her own device and send nothing (Tutor.tsx pressPreset), so they are no AI.
import { useSyncExternalStore } from 'react';
import { getPref, setPref, subscribePrefs } from '../reorg/prefsSaved';

export const NO_AI_FACT = 'noAi';

export function noAiOn(): boolean { return getPref(NO_AI_FACT)?.on === true; }
/** Her switch (Settings). */
export function setNoAi(on: boolean): void { setPref(NO_AI_FACT, { on }); }
export function useNoAi(): boolean { return useSyncExternalStore(subscribePrefs, noAiOn); }

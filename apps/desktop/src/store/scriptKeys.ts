import type { ScriptElType } from '../types';

// the frozen Tab/Enter element-cycle map; two cells are marked AMENDABLE (flip the value here and re-run scripts/harness/s1.mjs) [scriptKeys §1]

export const ENTER_MAP: Record<ScriptElType, ScriptElType> = {
  scene: 'action',
  action: 'action',
  character: 'dialogue',
  paren: 'dialogue',
  dialogue: 'action', // AMENDABLE [scriptKeys §2]
  transition: 'scene',
  shot: 'action',
  general: 'action',
};

// a stage play: after a speech comes the next name, not a direction
export function enterAfter(t: ScriptElType, form?: 'stage'): ScriptElType {
  return form && t === 'dialogue' ? 'character' : ENTER_MAP[t];
}

export const TAB_MAP: Record<ScriptElType, ScriptElType> = {
  scene: 'action',
  action: 'character',
  character: 'transition', // AMENDABLE [scriptKeys §3]
  paren: 'dialogue',
  dialogue: 'paren',
  transition: 'scene',
  shot: 'character',
  general: 'action',
};

// A STAGE PLAY'S BLANK LINE (NOMAD, Dec 26; two acts typed): after a speech the next name stands ready, and a direction there took three Tabs, twenty-four times an act. In a play Tab goes round name, direction, blackout, scene, At Rise. On the line that
// Enter gives after a direction the first Tab is the next name, as in a screenplay, and under a setting it is At Rise. `again`: this line has been turned by Tab already. A screenplay's map is untouched.
const STAGE_TAB: Partial<Record<ScriptElType, ScriptElType>> = { character: 'action', action: 'transition', transition: 'scene', scene: 'shot', shot: 'character' };
export function tabOnBlank(t: ScriptElType, form?: 'stage', again = false, above?: ScriptElType): ScriptElType {
  if (!form) return TAB_MAP[t];
  if (t === 'action' && !again) return above === 'scene' ? 'shot' : 'character';
  return STAGE_TAB[t] ?? TAB_MAP[t];
}

// SCRIPT #2: TAB_MAP is what a BLANK line becomes in place. Tab on a WRITTEN line never rewrites it: it adds this element below (Final Draft 13 User Guide 1.26.2; after a written cue, a parenthetical, 1.25.8).
export function tabAfterWritten(t: ScriptElType): ScriptElType {
  return t === 'character' ? 'paren' : TAB_MAP[t];
}

// Ctrl/Cmd+1..8 direct-set order; Shift+Tab cycles this list BACKWARD from
// the active element's current type (a plain positional walk — distinct from
// TAB_MAP, which is context-sensitive "what comes next").
export const TYPE_CYCLE: ScriptElType[] = ['scene', 'action', 'character', 'paren', 'dialogue', 'transition', 'shot', 'general'];

export function cycleBackward(t: ScriptElType): ScriptElType {
  const i = TYPE_CYCLE.indexOf(t);
  return TYPE_CYCLE[(i - 1 + TYPE_CYCLE.length) % TYPE_CYCLE.length];
}

import { WIDTH_CH, SPACE_BEFORE, widthChFor, indentChFor, alignFor, italicFor, upperFor, headLinesFor, type ScriptForm } from '../../store/scriptMetrics';
import type { ScriptElType } from '../../types';

export const GHOST_TEXT: Record<ScriptElType, string> = {
  scene: 'INT. LOCATION - DAY',
  action: 'Action.',
  character: 'CHARACTER',
  paren: '(beat)',
  dialogue: 'Dialogue.',
  transition: 'CUT TO:',
  shot: 'ANGLE ON',
  general: 'Note.',
};

// Chrome/Electron supports contentEditable="plaintext-only" (no nested HTML
// on paste/IME — exactly what a single-text-node element block wants); guard
// with a fallback to "true" for any environment that doesn't.
export const PLAINTEXT_MODE: 'plaintext-only' | true = (() => {
  if (typeof document === 'undefined') return true;
  try {
    const d = document.createElement('div');
    (d as unknown as { contentEditable: string }).contentEditable = 'plaintext-only';
    return (d as unknown as { contentEditable: string }).contentEditable === 'plaintext-only' ? 'plaintext-only' : true;
  } catch {
    return true;
  }
})();


// one frozen style object per element type and form (the precondition for StaticScriptElement's memo); vertical spacing in line units (calc(var(--script-line) * N)); the page-top rule stays in CSS, never a function of position [ScriptEditor §1]
function buildElementStyle(t: ScriptElType, form?: ScriptForm): React.CSSProperties {
  const align = alignFor(t, form);
  // a play's scene takes its space above the "SCENE n" line that stands over it (headStyle)
  const space = headLinesFor(t, form) ? 0 : SPACE_BEFORE[t];
  return {
    // HALF A PIXEL OF ROOM (SCRIPT, Dec 22): the sheet is any width now, and the browser rounds `ch` down by up to 1/64 px. A full line with a hyphen the face lacks (U+2010, U+2011: drawn by another font,
    // 0.008 px wider) then wrapped early, where the page count keeps it. Half a pixel holds it and can never admit another character (the smallest is over 7 px). script-hyphen-wrap.mjs.
    maxWidth: `calc(${widthChFor(t, form)}ch + 0.5px)`,
    marginLeft: align === 'right' ? 'auto' : `${indentChFor(t, form)}ch`,
    marginRight: align === 'right' ? 0 : undefined,
    marginTop: space > 0 ? `calc(var(--script-line) * ${space})` : 0,
    textAlign: align,
    textTransform: upperFor(t, form) ? 'uppercase' : 'none',
    ...(italicFor(t, form) ? { fontStyle: 'italic' as const } : {}),
  };
}

const made = new Map<string, React.CSSProperties>();
const kept = (key: string, make: () => React.CSSProperties): React.CSSProperties => {
  let v = made.get(key);
  if (!v) { v = Object.freeze(make()); made.set(key, v); }
  return v;
};
// A doc may carry a type this build has no row for (scriptMetrics.ts names the
// mechanism and the live example). It gets `action`'s frame, computed once.
const known = (t: ScriptElType): ScriptElType => (WIDTH_CH[t] === undefined ? 'action' : t);
export const elementStyle = (t: ScriptElType, form?: ScriptForm): React.CSSProperties => kept(`${form ?? ''}:${known(t)}`, () => buildElementStyle(known(t), form));
export const elementStyleStatic = (t: ScriptElType, form?: ScriptForm): React.CSSProperties => kept(`static:${form ?? ''}:${known(t)}`, () => ({ ...buildElementStyle(known(t), form), cursor: 'text' }));

// SCRIPT batch 2, item 2 — the page furniture of a broken speech, (MORE) and the cue with (CONT'D): set at the cue's indent and measure, in
// capitals, with no space above (it sits directly under or over the speech's own lines), and not a place to type.
export const furnitureStyle = (form?: ScriptForm): React.CSSProperties => kept(`furniture:${form ?? ''}`, () => ({ ...buildElementStyle('character', form), marginTop: 0, cursor: 'default', userSelect: 'none' }));
// a television act's name at its head and END OF it at its foot: the whole measure, centered and underlined; the foot a line under her last
export const actStyle = (foot: boolean): React.CSSProperties => kept(`act:${foot}`, () => ({ marginTop: foot ? 'var(--script-line)' : 0, textAlign: 'center', textDecoration: 'underline', textTransform: 'uppercase', whiteSpace: 'pre-wrap', cursor: 'default', userSelect: 'none' }));
// a play's "SCENE n": the scene's own space above it, then her setting directly under
export const headStyle = (form: ScriptForm): React.CSSProperties => kept(`head:${form}`, () => ({ ...buildElementStyle('scene', form), marginTop: `calc(var(--script-line) * ${SPACE_BEFORE.scene})`, cursor: 'default', userSelect: 'none' }));

// what an empty line says of itself; a play names its own
const STAGE_GHOST: Partial<Record<ScriptElType, string>> = { scene: 'A PLACE, A TIME', action: 'Stage direction.', transition: 'BLACKOUT.', shot: 'AT RISE:' };
export const ghostFor = (t: ScriptElType, form?: ScriptForm): string => (form ? STAGE_GHOST[t] : undefined) ?? GHOST_TEXT[t];

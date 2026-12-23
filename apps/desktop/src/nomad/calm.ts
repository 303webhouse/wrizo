// THE CALM BEHIND HER WORDS, AND WHEN IT LIFTS (sky spec §0d; Fable's brief S3: "the build ships both behaviours behind an in-session test switch (nothing saved)"). It stays by default. Two behaviours:
//   'pointer'  (the default) it lifts only while her pointer is off the page, showing everything behind her words, and comes back when the pointer returns or she writes;
//   'goal'     it lifts only at the goal, for a few seconds.
// The mode is in memory for this session only. The switch that picks it is S3c's (a shared panel). The letters keep their ground-coloured halo while it is lifted (styles/nomad-v1.css).
// No key listener: "she writes" is the store showing new words on her Page (nomad/progress.ts calls settle()); the pointer is read by one passive pointermove that touches the page only when the answer changes.
export type CalmMode = 'pointer' | 'goal';
const ATTR = 'data-nomad-lift';
let mode: CalmMode = 'pointer';
let lifted = false;
let timer: number | undefined;

function set(on: boolean): void {
  if (on === lifted || typeof document === 'undefined') return;
  lifted = on;
  document.documentElement.toggleAttribute(ATTR, on);
}
let held = false;   // a reveal is playing: her pointer does not cut it short
const end = (): void => { held = false; set(false); };
export const calmMode = (): CalmMode => mode;
export function setCalmMode(next: CalmMode): void { mode = next; window.clearTimeout(timer); end(); }
export const isLifted = (): boolean => lifted;
/** She wrote: the calm comes back at once. */
export function settle(): void { if (lifted) { window.clearTimeout(timer); end(); } }
/** The calm lifts for a few seconds, in either mode ("Look up", and the goal in 'goal' mode). */
export function reveal(ms = 3200): void {
  window.clearTimeout(timer);
  held = true;
  set(true);
  timer = window.setTimeout(end, ms);
}
/** The goal was reached: in 'goal' mode the calm lifts for a few seconds. */
export function liftForGoal(ms = 3200): void { if (mode === 'goal') reveal(ms); }

let started = false;
export function initCalm(): void {
  if (started || typeof document === 'undefined') return;
  started = true;
  document.addEventListener('pointermove', (e) => {
    if (held || mode !== 'pointer' || e.pointerType !== 'mouse') return;
    const t = e.target as Element | null;
    if (!document.querySelector('.mode-page, .script-sheet')) { set(false); return; }
    // off the page: not over her writing column, nor over any menu, rail or sign
    set(!t?.closest?.('.forward-only-editor, .script-sheet, .wz-sliver-panel, .wz-tutor-panel, .wz-cascade-panel, .desk-frame-strip, .desk-mode-strip, button:not(.nomad-kept-star), input, [role=dialog], [role=menu]'));
  }, { passive: true });
}

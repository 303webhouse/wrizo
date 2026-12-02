import { NOMAD_GATE } from '../store/nomadGate';

// NOMAD'S LOOK is on only on a device that asked for it (store/nomadGate.ts, ?nomad=1) AND only while Nomad is the theme: every rule in styles/nomad-v1.css sits under
// :root[data-nomad][data-theme='nomad'], so Arbor, Flux and Machina never read a line of it. The theme is read from <html data-theme> (initTheme sets it before the first render).
/** Nomad is available on this device (the gate), for the rows and tiles that show only there. */
export const nomadEnabled = (): boolean => NOMAD_GATE;
/** Nomad is the theme in force now. */
export function isNomad(): boolean {
  return NOMAD_GATE && typeof document !== 'undefined' && document.documentElement.getAttribute('data-theme') === 'nomad';
}

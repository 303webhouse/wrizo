import { FUGUE_GATE } from '../store/fugueGate';

// FUGUE'S LOOK is on only on a device the gate lets in (store/fugueGate.ts) AND only while Fugue is the theme: every rule in styles/fugue-*.css sits under :root[data-fugue], which fugue/mount.tsx writes.
// In the code the theme's id is `volant`, its first name.
/** Fugue is available on this device. */
export const fugueEnabled = (): boolean => FUGUE_GATE;
/** Fugue is the theme in force now. */
export function isFugue(): boolean {
  return FUGUE_GATE && typeof document !== 'undefined' && document.documentElement.getAttribute('data-theme') === 'volant';
}

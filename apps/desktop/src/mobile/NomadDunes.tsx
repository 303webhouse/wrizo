// NOMAD'S DUNES (MOBILE-B; Fable, Dec 26, 9:52 pm; the mock-up's shapes, foot.js dune()): they stand behind the row and nowhere else. Drawn once; mobile.css shows them for Nomad alone and gives the
// sand its colours by day and by night. Decoration only.
import type { ReactNode } from 'react';

const stop = (offset: number, name: string) => <stop offset={offset} style={{ stopColor: `var(--dune-${name})` }} />;

export function NomadDunes(): ReactNode {
  return (
    <svg className="mc-dune" viewBox="0 0 412 174" preserveAspectRatio="none" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id="mc-dune-far" x1="0" y1="0" x2="0" y2="1">{stop(0, 'far-0')}{stop(1, 'far-1')}</linearGradient>
        <linearGradient id="mc-dune-mid" x1="0.2" y1="0" x2="0" y2="1">{stop(0, 'mid-0')}{stop(0.45, 'mid-1')}{stop(1, 'mid-2')}</linearGradient>
        <linearGradient id="mc-dune-lee" x1="0" y1="0.1" x2="1" y2="0.6">{stop(0, 'lee-0')}{stop(0.75, 'lee-1')}{stop(1, 'lee-1')}</linearGradient>
        <linearGradient id="mc-dune-near" x1="0.7" y1="0" x2="0.55" y2="1">{stop(0, 'near-0')}{stop(0.5, 'near-1')}{stop(1, 'near-2')}</linearGradient>
        <filter id="mc-dune-soft" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation="3" /></filter>
      </defs>
      <path d="M0 26C60 12 118 10 176 20S300 26 412 6V174H0Z" fill="url(#mc-dune-far)" />
      <path d="M0 40C40 28 78 20 112 18C150 22 196 46 262 54S372 48 412 38V174H0Z" fill="url(#mc-dune-lee)" />
      <path d="M0 40C40 28 78 20 112 18C104 40 150 66 168 96S176 150 196 174H0Z" fill="url(#mc-dune-mid)" />
      <path d="M112 18C104 40 150 66 168 96S176 150 196 174" fill="none" style={{ stroke: 'var(--dune-rim)' }} strokeWidth="1.6" opacity="0.55" filter="url(#mc-dune-soft)" />
      <path d="M412 62C360 66 318 84 276 104S196 148 160 174H412Z" fill="url(#mc-dune-near)" />
      <path d="M412 62C360 66 318 84 276 104S196 148 160 174" fill="none" style={{ stroke: 'var(--dune-rim)' }} strokeWidth="1.4" opacity="0.4" />
    </svg>
  );
}

// THE ROOMS OF THE OTHER THREE (VISUAL-B; Fable, Dec 26, 11:51 pm; from the mock-up, ground2.js): Arbor's shadow of leaves at the top right and the lamp's warm light, Machina's thin arcs, Flux's faint grid, by
// day and by night. Behind everything, still, never pressed; Minimal View takes them away. Nomad's room is its dunes (NomadDunes.tsx). Which one shows is the look on <html> (phone-mine.css).
import type { ReactNode } from 'react';
import './phone-mine.css';
import './phone-fugue.css';

// the mock-up's own leaves: its seeded throw (ground2.js, seed 23), so they lie where Nick saw them
const BRANCH: ReadonlyArray<readonly [number, number, number]> = [[430, 6, 158], [402, 30, 150], [372, 50, 146], [346, 78, 138], [420, 88, 128], [396, 118, 122], [330, 26, 170], [300, 40, 160], [366, 104, 100], [438, 150, 118], [404, 170, 104], [268, 20, 176], [318, 70, 116], [420, 210, 96], [350, 8, 196], [388, 70, 88]];
const LEAVES: string[] = (() => {
  let seed = 23;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647, jit = (a: number) => (rnd() - 0.5) * 2 * a;
  return BRANCH.map(([x, y, a]) => `translate(${(x + jit(8)).toFixed(1)} ${(y + jit(8)).toFixed(1)}) rotate(${(a + jit(22)).toFixed(1)}) scale(${(0.92 + rnd() * 0.55).toFixed(3)})`);
})();

export function PhoneRoom(): ReactNode {
  return (
    <div className="ph-room" aria-hidden="true">
      <div className="ph-room-arbor">
        <svg viewBox="0 0 412 892" preserveAspectRatio="xMaxYMin slice">
          {LEAVES.map((at) => <path key={at} className="ph-leaf" transform={at} d="M0 0C10 -13 34 -17 58 0C34 17 10 13 0 0Z" />)}
          <path className="ph-twig" d="M440 -10C380 40 330 60 262 30" strokeWidth="4" />
          <path className="ph-twig" d="M440 60C410 110 400 150 408 214" strokeWidth="3.5" />
        </svg>
        <span className="ph-lamp" />
      </div>
      <svg className="ph-room-machina" viewBox="0 0 412 420" preserveAspectRatio="xMaxYMin meet">
        {Array.from({ length: 13 }, (_, i) => <circle key={i} cx="430" cy="-30" r={70 + i * 27} strokeWidth={i % 4 === 0 ? 1.4 : 0.8} opacity={(0.17 - i * 0.0105).toFixed(3)} />)}
      </svg>
      <span className="ph-room-flux" />
      <span className="ph-room-fugue" />
    </div>
  );
}

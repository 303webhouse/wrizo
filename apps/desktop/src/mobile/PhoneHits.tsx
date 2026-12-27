// SEARCH'S RESULTS, ON THE NEW PHONE (MOBILE-B; Fable's phone brief, Dec 26, section 5): her own lines with the word marked, and under each where it stands. A press opens the thing.
import type { ReactNode } from 'react';

/** Her line, with every place the word stands in it marked. */
function marked(line: string, word: string): ReactNode[] {
  const out: ReactNode[] = [], low = line.toLowerCase(), needle = word.trim().toLowerCase();
  let at = 0;
  for (let i = needle ? low.indexOf(needle) : -1; i >= 0; i = low.indexOf(needle, at)) {
    out.push(line.slice(at, i), <mark key={i}>{line.slice(i, i + needle.length)}</mark>);
    at = i + needle.length;
  }
  out.push(line.slice(at));
  return out;
}

export interface Hit { key: string; line: string; where: string; open: () => void }

export function PhoneHits({ q, hits }: { q: string; hits: Hit[] }): ReactNode {
  return (
    <ul className="mc-list mc-hits">
      {hits.map((h) => (
        <li key={h.key}>
          <button type="button" className="mc-hit" data-hit={h.key} onClick={h.open}>
            <span className="mc-hit-line">{marked(h.line, q)}</span>
            <span className="mc-hit-where">{h.where}</span>
          </button>
        </li>
      ))}
    </ul>
  );
}

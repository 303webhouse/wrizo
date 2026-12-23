// A PROBE, NEVER MERGED (PRESETS-B; Fable, Dec 23, today-dec23.md): three of her Boards side by side as the split's light panels, to be measured. No screen of the app: the route exists on this branch only.
import { useEffect, useReducer } from 'react';
import { useSearchParams } from 'react-router-dom';
import { getJournalEntry, subscribe } from '../store/persistence';
import { SplitBoard } from './split/SplitBoard';

export default function WorldProbe() {
  const [params] = useSearchParams();
  const ids = (params.get('b') ?? '').split(',').filter(Boolean);
  const [, bump] = useReducer((n: number) => n + 1, 0);
  useEffect(() => subscribe(bump), []);
  return (
    <div data-world-probe="" style={{ display: 'flex', gap: 8, height: '100vh', padding: 8, boxSizing: 'border-box', background: 'var(--desk-ground)' }}>
      {ids.map((id) => { const e = getJournalEntry(id); return e ? <div key={id} data-world-panel={id} style={{ flex: '1 1 0', minWidth: 0, minHeight: 0, display: 'flex', flexDirection: 'column' }}><SplitBoard entry={e} onTag={() => {}} /></div> : null; })}
    </div>
  );
}

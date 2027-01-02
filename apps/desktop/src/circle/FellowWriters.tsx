// FELLOW WRITERS (Nick, Dec 5): everybody she shares a circle with, by name, each with the state they chose. A circle that reads blind keeps its made-up names to itself, in a group of its own, with no states. No numbers, no requests, no messages.
import { useDeskLexicon } from '../store/deskLexicon';
import { Mark } from './Mark';
import type { Circle, Person } from './shapes';

export function FellowWriters({ circles }: { circles: Circle[] }) {
  const { t } = useDeskLexicon(), named = circles.filter((c) => c.names !== 'blind'), blind = circles.filter((c) => c.names === 'blind');
  const all = new Map<string, { p: Person; in: string[] }>();
  for (const c of named) for (const p of c.people) if (!p.you) { const was = all.get(p.name); if (was) was.in.push(c.name); else all.set(p.name, { p, in: [c.name] }); }
  const rows = [...all.values()].sort((a, b) => a.p.name.localeCompare(b.p.name, 'en', { sensitivity: 'base' })), say = { desk: 'circAtDesk', reading: 'circReading', talk: 'circTalk' } as const;
  return (
    <div className="wz-fellows">
      <ul>{rows.map(({ p, in: at }) => <li key={p.name}><Mark name={p.name} state={p.state} big /><span><b>{p.name}</b><small>{at.join(' · ')}</small></span>{p.state && <em>{t(say[p.state])}</em>}</li>)}</ul>
      {blind.map((c) => <section key={c.id}><h3>{c.name}<small>{t('circBlind')}</small></h3><ul>{c.people.filter((p) => !p.you).map((p) => <li key={p.id}><Mark name={p.name} big /><span><b>{p.name}</b></span></li>)}</ul></section>)}
    </div>
  );
}

import type { KeyboardEvent } from 'react';

// NOMAD N3. The Board's own control, drawn by styles/nomad-board.css (.nomad-turn) and shown in Nomad alone (components/BoardEditor.tsx). It is here and not in src/nomad because it answers keys: nothing in src/nomad listens
// for one (nomad-s1.mjs P2), and this hears them only while it has the focus, never while she types.
/** The handle that turns the selected Card: a small ring on a stem, above its top edge (or below its foot). The drag is useBoardGestures' own; the arrow keys turn it a degree at a time, fifteen with Shift. */
export function TurnHandle({ turn, below, label, onTurn }: { turn: number; below: boolean; label: string; onTurn: (deg: number) => void }) {
  const onKey = (e: KeyboardEvent) => {
    const way = e.key === 'ArrowRight' || e.key === 'ArrowUp' ? 1 : e.key === 'ArrowLeft' || e.key === 'ArrowDown' ? -1 : 0;
    if (!way || e.ctrlKey || e.metaKey || e.altKey) return;
    e.preventDefault(); e.stopPropagation();
    onTurn(turn + way * (e.shiftKey ? 15 : 1));
  };
  return (
    <div className="nomad-turn" role="slider" tabIndex={0} data-below={below ? 'true' : undefined} aria-label={label} title={label} aria-valuemin={-179} aria-valuemax={180} aria-valuenow={turn} aria-valuetext={`${turn}°`} onKeyDown={onKey} />
  );
}

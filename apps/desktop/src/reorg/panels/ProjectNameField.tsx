import { useEffect, useRef, useState } from 'react';

/** A Project's name as a field, where the name stood (Fable, Dec 26): Enter keeps it, Escape leaves it, an empty one changes nothing. */
export function ProjectNameField({ name, label, onDone }: { name: string; label: string; onDone: (next: string | null) => void }) {
  const [v, setV] = useState(name);
  const ref = useRef<HTMLInputElement>(null);
  const done = useRef(false);
  // the menu that asked gives the keyboard back to its ⋯ as it closes: the field takes it after that
  useEffect(() => { const soon = window.setTimeout(() => { ref.current?.focus(); ref.current?.select(); }, 0); return () => window.clearTimeout(soon); }, []);
  const end = (next: string | null) => { if (done.current) return; done.current = true; onDone(next); };
  return (
    <input ref={ref} type="text" className="wz-one-naming" data-project-name="" maxLength={120} autoComplete="off" aria-label={label} value={v}
      onChange={(e) => setV(e.target.value)} onBlur={() => end(v)}
      onKeyDown={(e) => {
        if (e.key !== 'Enter' && e.key !== 'Escape') return;
        e.preventDefault(); e.stopPropagation(); e.nativeEvent.stopImmediatePropagation();
        end(e.key === 'Enter' ? v : null);
      }} />
  );
}

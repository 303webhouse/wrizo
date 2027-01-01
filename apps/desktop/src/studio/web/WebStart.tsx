// THE WEB'S FIRST STEP (Nick, Dec 31: the views under "More" were "very sparse, text-heavy ... or confusing"). With fewer than two ties there is no web to draw, and until today a sentence said so on an empty desk. Her notes stand about in a ring instead: she presses one,
// then another, and they are tied, there and on the Board. At the second tie the Web itself stands. Nothing is saved but the tie, which is the same line the Board's own tool draws; where the notes stand here is not where they stand on her Board.
import { useEffect, useMemo, useRef, useState } from 'react';
import type { Box } from '../../types';
import { useDeskLexicon } from '../../store/deskLexicon';
import { noteParts } from '../../store/noteParts';

const MOST = 14;
export function WebStart({ boxes, onTie, onAdd }: { boxes: readonly Box[]; onTie: (a: string, b: string) => void; onAdd?: () => void }) {
  const { t } = useDeskLexicon();
  const notes = useMemo(() => boxes.filter((b) => b.kind === 'text' && !!b.text?.trim()).slice(0, MOST).map((b) => { const p = noteParts(b.text, true, b.head); return { id: b.id, name: p.name || p.body.split('\n')[0], body: p.name ? p.body.replace(/\s*\n\s*/g, ' ') : '', color: b.color }; }), [boxes]);
  const ties = useMemo(() => boxes.flatMap((b) => (b.kind === 'connection' && b.connA && b.connB ? [[b.connA, b.connB] as const] : [])), [boxes]);
  const [from, setFrom] = useState<string | null>(null), [to, setTo] = useState<{ x: number; y: number } | null>(null), root = useRef<HTMLDivElement>(null);
  useEffect(() => { if (!from) return; const esc = (e: KeyboardEvent) => { if (e.key === 'Escape') { e.stopPropagation(); setFrom(null); setTo(null); } }; window.addEventListener('keydown', esc, true); return () => window.removeEventListener('keydown', esc, true); }, [from]);
  // a ring, wider than it is high, begun at the top
  const at = new Map(notes.map((n, i) => { const a = -Math.PI / 2 + (2 * Math.PI * (i + 0.5)) / notes.length; return [n.id, { x: 50 + 40 * Math.cos(a), y: 50 + 41 * Math.sin(a) }]; }));
  const press = (id: string) => { if (!from) { setFrom(id); return; } if (from !== id) onTie(from, id); setFrom(null); setTo(null); };
  const name = (id: string): string => notes.find((n) => n.id === id)?.name ?? '';
  return (
    <div ref={root} className="wz-webstart" data-web-empty="" data-tying={from ? '' : undefined} onPointerMove={(e) => { if (!from || !root.current) return; const r = root.current.getBoundingClientRect(); setTo({ x: ((e.clientX - r.left) / r.width) * 100, y: ((e.clientY - r.top) / r.height) * 100 }); }} onClick={(e) => { if (e.target === e.currentTarget) { setFrom(null); setTo(null); } }}>
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
        {ties.map(([a, b]) => { const p = at.get(a), q = at.get(b); return p && q ? <line key={`${a} ${b}`} x1={p.x} y1={p.y} x2={q.x} y2={q.y} /> : null; })}
        {from && to && at.get(from) && <line data-live="" x1={at.get(from)!.x} y1={at.get(from)!.y} x2={to.x} y2={to.y} />}
      </svg>
      {notes.map((n) => (
        <button key={n.id} type="button" className="wz-webstart-note" data-web-note={n.id} aria-pressed={from === n.id} style={{ left: `${at.get(n.id)!.x}%`, top: `${at.get(n.id)!.y}%`, ...(n.color ? { ['--frame-tag' as string]: `var(--reorg-tag-${n.color}-fill, var(--reorg-tag-${n.color}-edge))` } : {}) }} onClick={() => press(n.id)}>
          <b>{n.name}</b>{n.body && <span>{n.body}</span>}
        </button>
      ))}
      <div className="wz-webstart-say" role="status">
        <h3>{notes.length < 2 ? t('webStartNone') : from ? t('webStartNow').replace('{name}', () => name(from)) : t(ties.length ? 'webStartOne' : 'webStart')}</h3>
        {notes.length < 2 ? onAdd && <button type="button" onClick={onAdd}>{t('notesNew')}</button> : !from && <p>{t('webStartSay')}</p>}
      </div>
    </div>
  );
}

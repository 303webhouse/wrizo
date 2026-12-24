import type { TreeCast } from '../store/familyTree';

// HER FAMILY TREE ON HER PAGE (TRUST; Fable, Dec 24): the family chart's own layout in the page's ink, names in plain boxes, a line only where both are in (store/familyTree.ts). One drawing, scaled to the
// words' width, never larger than its own size.
const PAD = 2;
// a name too long for its box breaks into two lines at the space nearest its middle
const linesOf = (name: string, width: number): string[] => {
  if (name.length * 8 <= width - 12 || !name.includes(' ')) return [name];
  const at = [...name.matchAll(/ /g)].map((m) => m.index).sort((a, b) => Math.abs(a - name.length / 2) - Math.abs(b - name.length / 2))[0];
  return [name.slice(0, at), name.slice(at + 1)];
};
export function TreeBody({ tree }: { tree: TreeCast }) {
  if (!tree.seats.length) return null;
  const w = tree.width + PAD * 2, h = tree.height + PAD * 2;
  // Turned, the whole goes round a quarter and reads from the bottom up, as her Map does
  return (
    <div className="wz-tree-page" data-tree-page="" data-tree-turned={tree.turned ? '' : undefined}>
      <svg viewBox={tree.turned ? `0 0 ${h} ${w}` : `0 0 ${w} ${h}`} width="100%" style={{ maxWidth: tree.turned ? h : w }} role="img" aria-label={tree.seats.map((s) => s.name).join(', ')}>
        <g transform={tree.turned ? `translate(${PAD} ${w - PAD}) rotate(-90)` : `translate(${PAD} ${PAD})`}>
        {tree.paths.map((p) => <path key={p.id} data-tree-line={p.id} d={p.d} fill="none" stroke="currentColor" strokeWidth="1.2" />)}
        {tree.seats.map((s) => (
          <g key={s.card} data-tree-seat={s.card}>
            <rect x={s.x} y={s.y} width={s.w} height={s.h} rx="3" fill="none" stroke="currentColor" strokeWidth="1" />
            <text textAnchor="middle" dominantBaseline="central" fill="currentColor" fontSize="15">
              {linesOf(s.name, s.w).map((line, i, all) => <tspan key={i} x={s.x + s.w / 2} y={s.y + s.h / 2 + (i - (all.length - 1) / 2) * 17}>{line}</tspan>)}
            </text>
          </g>
        ))}
        </g>
      </svg>
    </div>
  );
}

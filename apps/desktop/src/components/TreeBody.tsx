import type { TreeCast } from '../store/familyTree';

// HER FAMILY TREE ON HER PAGE (TRUST; Fable, Dec 24): the family chart's own layout in the page's ink, names in plain boxes, a line only where both are in (store/familyTree.ts). One drawing, scaled to the
// words' width, never larger than its own size.
const PAD = 2;
export function TreeBody({ tree }: { tree: TreeCast }) {
  if (!tree.seats.length) return null;
  const w = tree.width + PAD * 2, h = tree.height + PAD * 2;
  return (
    <div className="wz-tree-page" data-tree-page="">
      <svg viewBox={`${-PAD} ${-PAD} ${w} ${h}`} width="100%" style={{ maxWidth: w }} role="img" aria-label={tree.seats.map((s) => s.name).join(', ')}>
        {tree.paths.map((p) => <path key={p.id} data-tree-line={p.id} d={p.d} fill="none" stroke="currentColor" strokeWidth="1.2" />)}
        {tree.seats.map((s) => (
          <g key={s.card} data-tree-seat={s.card}>
            <rect x={s.x} y={s.y} width={s.w} height={s.h} rx="3" fill="none" stroke="currentColor" strokeWidth="1" />
            <text x={s.x + s.w / 2} y={s.y + s.h / 2} textAnchor="middle" dominantBaseline="central" fill="currentColor" fontSize="15" textLength={s.name.length * 8 > s.w - 12 ? s.w - 12 : undefined} lengthAdjust="spacingAndGlyphs">{s.name}</text>
          </g>
        ))}
      </svg>
    </div>
  );
}

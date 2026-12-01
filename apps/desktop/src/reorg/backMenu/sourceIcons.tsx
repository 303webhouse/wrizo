import type { SourceKind } from './sourceKinds';

// THE ICONS OF SOURCES AND OF THE PLAN'S HEAD, the Wrizors' drawings on a 24-unit grid, copied as they are from menus-build.py (sources-icons-v1.png: P['src-board'] to P['src-linked']; the Plan's full, split,
// flag and walk). Each theme draws them in its own stroke (styles/29-sources.css). Always beside words or a label, so hidden from a screen reader.

const KIND_PATHS: Record<SourceKind, string> = {
  boards: '<rect x="3" y="4" width="18" height="16" rx="1"/><rect x="6" y="7" width="5" height="4"/><rect x="13" y="7" width="5" height="3"/><rect x="13" y="12" width="5" height="5"/><rect x="6" y="13" width="5" height="4"/>',
  cards: '<rect x="5" y="6" width="14" height="13" rx="1.2"/><path d="M8 10h8M8 13h6"/><path d="M8 3.5h10.5a1.5 1.5 0 0 1 1.5 1.5v10"/>',
  documents: '<path d="M6 3h8l4 4v14H6z"/><path d="M14 3v4h4"/><path d="M9 12h6M9 15h6M9 18h4"/>',
  images: '<rect x="3.5" y="5" width="17" height="14" rx="1"/><circle cx="9" cy="10" r="1.6"/><path d="M4 17l5-4 4 3 3-2 4 3"/>',
  linked: '<path d="M7 3h7l4 4v8"/><path d="M14 3v4h4"/><path d="M7 3v8"/><path d="M11 20a3 3 0 0 1-4.2-4.2l1.6-1.6M13 14a3 3 0 0 1 4.2 4.2l-1.6 1.6M10 17l4-1"/>',
};
const PLAN_PATHS = {
  full: '<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>',
  split: '<rect x="3.5" y="5" width="17" height="14" rx="1"/><path d="M12 5v14"/>',
  flag: '<path d="M6 21V4M6 4h11l-2.5 4L17 12H6"/>',
  walk: '<path d="M8 20l2-5 3-2-1-4 3 3 3 1M10 15l-3-1M13 5.5a1.5 1.5 0 1 0 0-.1"/>',
} as const;

const draw = (paths: string, size: number, marks: Record<string, string>) => (
  <svg className="wz-src-icon" viewBox="0 0 24 24" width={size} height={size} aria-hidden="true" focusable="false" {...marks} dangerouslySetInnerHTML={{ __html: paths }} />
);

export const SourceIcon = ({ kind, size = 18 }: { kind: SourceKind; size?: number }) => draw(KIND_PATHS[kind], size, { 'data-source-icon': kind });
export const PlanIcon = ({ name, size = 18 }: { name: keyof typeof PLAN_PATHS; size?: number }) => draw(PLAN_PATHS[name], size, { 'data-plan-icon': name });

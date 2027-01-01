// A ROOM IS FURNISHED BY ITS NAME (Fable, Dec 31, 2026): she writes "Kitchen", and there is a hearth and a table in it. Worked out from the name each time and never kept; a room whose name says nothing stays empty. Every piece is made
// of blocks and rounds with a height, so the plan from above and the cut-away model are drawn from the same things. Pure.
import { dice, type Room } from './plan';

export type Stuff = 'wood' | 'stone' | 'metal' | 'cloth' | 'water' | 'fire' | 'glow' | 'green' | 'gold' | 'dark';
/** x, y: its middle, in cells; w, d: across and down (round: w is its breadth); z: how high; up: what it stands on */
export interface Piece { x: number; y: number; w: number; d: number; z: number; of: Stuff; round?: boolean; up?: number }

const USES: readonly [string, RegExp][] = [
  ['stairs', /stair|steps|ladder|lift|elevator/], ['bridge', /bridge|cockpit|helm|wheelhouse|command|control/], ['engine', /engine|reactor|boiler|machine|generator|core/], ['airlock', /airlock|dock|hatch/],
  ['throne', /throne|audience|\bkeep\b|donjon/], ['chapel', /chapel|shrine|temple|altar|sanct/], ['crypt', /crypt|tomb|grave|burial|ossuary/], ['cells', /cell|prison|brig|jail|gaol/], ['council', /hub|\bring\b|council|meeting|atrium|war room|round table/], ['treasury', /treasur|vault|hoard/],
  ['kitchen', /kitchen|galley|scullery|bakehouse/], ['mess', /mess|dining|great hall|banquet|refectory|tavern|common/], ['bed', /bed|chamber|cabin|quarters|bunk|dorm|nursery|barrack|crew/], ['study', /study|library|office|archive|records|chart|map room|school|class/],
  ['med', /med|infirm|sick|surgery|clinic|ward/], ['lab', /lab|workshop|forge|smith|still/], ['arms', /arm|guard|weapon|watch/], ['store', /store|storage|cellar|pantry|hold|cargo|larder|attic|stable|loft/],
  ['water', /well|pool|cistern|lake|spring|bath|flood|fountain|pond/], ['garden', /garden|court|yard|green|hydropon|grove/], ['parlor', /parlou?r|sitting|living|drawing|lounge|salon|solar/], ['gate', /gate|entr|porch|foyer|lobby|mouth|front/], ['tower', /tower|turret|lookout/], ['bones', /bone|\bden\b|lair|nest/], ['crystals', /crystal|\bgem|geode/], ['camp', /camp|fire ?pit|hearth/],
];
export const useOf = (name: string): string | null => { const n = name.toLowerCase(); return USES.find(([, r]) => r.test(n))?.[0] ?? null; };

export function furnish(r: Room): Piece[] {
  const use = useOf(r.name), out: Piece[] = []; if (!use) return out;
  const g = dice(r.seed), k = r.round ? 0.72 : 1, W = r.w * k, H = r.h * k, cx = r.x + r.w / 2, cy = r.y + r.h / 2, x0 = cx - W / 2 + 0.5, x1 = cx + W / 2 - 0.5, y0 = cy - H / 2 + 0.5, y1 = cy + H / 2 - 0.5, iw = x1 - x0, ih = y1 - y0;
  const b = (x: number, y: number, w: number, d: number, z: number, of: Stuff, up = 0) => { if (w > 0.15 && d > 0.15) out.push({ x, y, w, d, z, of, ...(up ? { up } : {}) }); }, c = (x: number, y: number, w: number, z: number, of: Stuff, up = 0) => out.push({ x, y, w, d: w, z, of, round: true, ...(up ? { up } : {}) });
  const table = (x: number, y: number, w: number, d: number) => { b(x, y, w, d, 0.85, 'wood'); const n = Math.max(1, Math.round(w / 1.4)); for (let i = 0; i < n; i += 1) { const sx = x - w / 2 + (w * (i + 0.5)) / n; if (y - d / 2 - 0.5 > y0) c(sx, y - d / 2 - 0.5, 0.6, 0.5, 'wood'); if (y + d / 2 + 0.5 < y1) c(sx, y + d / 2 + 0.5, 0.6, 0.5, 'wood'); } };
  const bed = (x: number, y: number) => { b(x, y, 1.5, 2.5, 0.6, 'wood'); b(x, y + 0.25, 1.36, 1.9, 0.14, 'cloth', 0.6); b(x, y - 0.92, 1, 0.46, 0.24, 'stone', 0.6); };
  const shelf = (x: number, y: number, w: number, d: number) => b(x, y, w, d, 1.9, 'wood'), crates = (n: number) => { for (let i = 0; i < n; i += 1) { const s = 0.9 + g() * 0.6, side = g(), x = side < 0.5 ? x0 + s / 2 + g() * iw * 0.3 : x1 - s / 2 - g() * iw * 0.3, y = y0 + s / 2 + g() * Math.max(0.1, ih - s); if (out.some((p) => Math.abs(p.x - x) < (p.w + s) / 2 && Math.abs(p.y - y) < (p.d + s) / 2)) continue; if (g() < 0.35) c(x, y, s, 1.1, 'wood'); else b(x, y, s, s, s * 0.9, 'wood'); } };
  const pillars = () => { if (iw > 7 && ih > 5) for (const fx of [0.24, 0.76]) for (const fy of [0.26, 0.74]) c(x0 + iw * fx, y0 + ih * fy, 0.9, 2.3, 'stone'); };
  switch (use) {
    case 'stairs': { const n = 6, d = Math.min(ih, 3), w = Math.min(iw, 4.2) / n; for (let i = 0; i < n; i += 1) b(cx - (w * n) / 2 + w * (i + 0.5), cy, w * 0.98, d, 0.3 + i * 0.3, 'stone'); break; }
    case 'bridge': for (let i = -2; i <= 2; i += 1) { const a = (i * 24 * Math.PI) / 180; b(x1 - 1.3 - (1 - Math.cos(a)) * 2.2, cy + Math.sin(a) * Math.min(ih * 0.52, 3.6), 0.8, 1.15, 0.95, 'metal'); b(x1 - 1.5 - (1 - Math.cos(a)) * 2.2, cy + Math.sin(a) * Math.min(ih * 0.52, 3.6), 0.3, 0.8, 0.14, 'glow', 0.95); } c(cx - 0.4, cy, 1, 0.7, 'cloth'); c(x1 - 3.1, cy - 1.3, 0.75, 0.6, 'cloth'); c(x1 - 3.1, cy + 1.3, 0.75, 0.6, 'cloth'); break;
    case 'engine': c(cx, cy, Math.min(iw, ih) * 0.46, 1.9, 'metal'); c(cx, cy, Math.min(iw, ih) * 0.24, 0.2, 'glow', 1.9); b(x0 + 0.5, cy, 0.9, ih * 0.7, 1.3, 'metal'); b(x1 - 0.5, cy, 0.9, ih * 0.7, 1.3, 'metal'); break;
    case 'airlock': b(cx, y0 + 0.3, iw * 0.5, 0.5, 1.6, 'metal'); b(cx, y1 - 0.3, iw * 0.5, 0.5, 0.5, 'metal'); c(cx, cy, 1.5, 0.08, 'glow'); break;
    case 'throne': b(cx, y0 + 1.1, 4.2, 2, 0.35, 'stone'); b(cx, y0 + 0.9, 1.3, 1.1, 0.7, 'gold', 0.35); b(cx, y0 + 0.45, 1.3, 0.3, 1.5, 'gold', 0.35); b(cx, y0 + 2.1 + (ih - 2.1) / 2, 1.5, ih - 2.4, 0.05, 'cloth'); pillars(); break;
    case 'chapel': b(cx, y0 + 0.9, 2.4, 1, 1, 'stone'); c(cx - 0.8, y0 + 0.9, 0.24, 0.5, 'fire', 1); c(cx + 0.8, y0 + 0.9, 0.24, 0.5, 'fire', 1); for (let y = y0 + 3; y < y1 - (ih > 7 ? 1.2 : 0.6); y += 1.3) { b(cx - iw * 0.24, y, iw * 0.34, 0.45, 0.55, 'wood'); b(cx + iw * 0.24, y, iw * 0.34, 0.45, 0.55, 'wood'); } break;
    case 'crypt': { const n = Math.max(1, Math.floor(iw / 2.4)); for (let i = 0; i < n; i += 1) { const x = x0 + (iw * (i + 0.5)) / n; b(x, y0 + 1.5, 1.15, 2.3, 0.8, 'stone'); b(x, y0 + 1.5, 0.85, 2, 0.14, 'stone', 0.8); } break; }
    case 'cells': { const n = Math.max(2, Math.floor(iw / 2.6)); for (let i = 1; i < n; i += 1) b(x0 + (iw * i) / n, y0 + ih * 0.28, 0.16, ih * 0.56, 1.9, 'metal'); for (let x = x0 + 0.3; x < x1; x += 0.55) c(x, y0 + ih * 0.56, 0.14, 1.9, 'metal'); break; }
    case 'treasury': c(cx, cy, 2.1, 0.5, 'gold'); c(cx + 1.4, cy + 0.6, 1.2, 0.3, 'gold'); c(cx - 1.2, cy + 0.8, 1, 0.24, 'gold'); b(x0 + 0.9, y0 + 0.7, 1.4, 0.9, 0.8, 'wood'); b(x1 - 0.9, y0 + 0.7, 1.4, 0.9, 0.8, 'wood'); break;
    case 'kitchen': b(cx, y0 + 0.5, Math.min(3, iw * 0.5), 1, 1.5, 'stone'); b(cx, y0 + 0.85, Math.min(1.7, iw * 0.3), 0.32, 0.5, 'fire', 0.2); table(cx, cy + ih * 0.08, Math.min(4, iw * 0.56), 1.2); shelf(x1 - 0.3, cy, 0.55, Math.min(3, ih * 0.5)); break;
    case 'mess': { const n = ih > 9 ? 2 : 1; for (let i = 0; i < n; i += 1) table(cx, y0 + (ih * (i + 0.5)) / n + 0.2, iw * 0.68, 1.3); if (iw > 9) b(x0 + 0.5, cy, 1, Math.min(3, ih * 0.4), 1.6, 'stone'); break; }
    case 'bed': { const n = iw > 8 && /quart|bunk|dorm|barrack|crew/i.test(r.name) ? Math.min(5, Math.floor(iw / 2.3)) : 1; for (let i = 0; i < n; i += 1) bed(n === 1 ? x0 + 1.1 : x0 + (iw * (i + 0.5)) / n, y0 + 1.5); if (n === 1 && iw > 4.5) { b(x1 - 0.45, y0 + 1, 0.8, 1.5, 1.6, 'wood'); table(x1 - 1.5, y1 - 1.2, 1.5, 0.9); } break; }
    case 'study': { const n = Math.max(1, Math.floor(iw / 2.2)); for (let i = 0; i < n; i += 1) shelf(x0 + (iw * (i + 0.5)) / n, y0 + 0.28, (iw / n) * 0.9, 0.5); table(cx, cy + ih * 0.02, Math.min(3, iw * 0.45), 1.3); if (/school|class/i.test(r.name)) out.length = Math.min(out.length, n + 1); break; }
    case 'med': { const n = Math.max(1, Math.min(4, Math.floor(iw / 2.6))); for (let i = 0; i < n; i += 1) { const x = x0 + (iw * (i + 0.5)) / n; b(x, y0 + 1.5, 1.2, 2.4, 0.7, 'metal'); b(x, y0 + 1.6, 1.05, 2, 0.14, 'cloth', 0.7); c(x, y0 + 0.5, 0.36, 0.18, 'glow', 0.84); } break; }
    case 'lab': b(x0 + 0.45, cy, 0.8, ih * 0.8, 1, 'metal'); b(cx + 0.3, cy, Math.min(3.4, iw * 0.46), 1.3, 1, 'wood'); c(cx - 0.3, cy, 0.4, 0.4, 'glow', 1); c(cx + 0.9, cy - 0.2, 0.3, 0.3, 'glow', 1); b(x1 - 0.9, y0 + 0.7, 1.5, 1.1, 1.3, 'stone'); b(x1 - 0.9, y0 + 1.1, 0.8, 0.3, 0.4, 'fire', 0.3); break;
    case 'arms': for (let x = x0 + 0.5; x < x1 - 0.3; x += 1.1) { b(x, y0 + 0.2, 0.7, 0.24, 1.6, 'wood'); c(x, y0 + 0.35, 0.16, 1.9, 'metal'); } table(cx, cy + ih * 0.02, Math.min(2.6, iw * 0.45), 1); break;
    case 'store': crates(Math.max(5, Math.round((iw * ih) / 6))); break;
    case 'water': { const y = cy - ih * 0.1; c(cx, y, Math.min(iw, ih) * 0.64, 0.5, 'stone'); c(cx, y, Math.min(iw, ih) * 0.5, 0.05, 'water', 0.42); break; }
    case 'garden': for (let i = 0; i < Math.round((iw * ih) / 12); i += 1) { const x = x0 + 0.6 + g() * (iw - 1.2), y = y0 + 0.6 + g() * (ih - 1.2); if (Math.hypot((x - cx) / iw, (y - cy) / ih) > 0.26) c(x, y, 0.9 + g() * 0.8, 1.1 + g() * 0.9, 'green'); } c(cx, cy, 2, 0.5, 'stone'); c(cx, cy, 1.5, 0.05, 'water', 0.42); break;
    case 'parlor': b(cx, cy, Math.min(4.6, iw * 0.6), Math.min(3.4, ih * 0.56), 0.05, 'cloth'); b(cx, cy + Math.min(1.5, ih * 0.24), 2.4, 0.9, 0.6, 'cloth'); b(cx, cy + Math.min(1.5, ih * 0.24) + 0.36, 2.4, 0.24, 1, 'cloth'); c(cx, cy - 0.1, 1, 0.5, 'wood'); b(cx, y0 + 0.4, 2, 0.8, 1.4, 'stone'); b(cx, y0 + 0.7, 1.1, 0.26, 0.4, 'fire', 0.2); break;
    case 'gate': c(x0 + 0.7, y0 + 0.7, 0.9, 1.9, 'stone'); c(x1 - 0.7, y0 + 0.7, 0.9, 1.9, 'stone'); c(x0 + 0.7, y1 - 0.7, 0.9, 1.9, 'stone'); c(x1 - 0.7, y1 - 0.7, 0.9, 1.9, 'stone'); break;
    case 'tower': for (let i = 0; i < 9; i += 1) { const a = (i * Math.PI) / 7 + 0.4; b(cx + Math.cos(a) * iw * 0.33, cy + Math.sin(a) * ih * 0.33, 1, 0.8, 0.25 + i * 0.22, 'stone'); } break;
    case 'council': { const q = Math.min(iw, ih) * 0.44, n = Math.max(6, Math.round(q * 2)); c(cx, cy, q, 0.85, 'wood'); c(cx, cy, q * 0.3, 0.12, 'glow', 0.85); for (let i = 0; i < n; i += 1) { const a = ((i + 0.5) / n) * Math.PI * 2; c(cx + Math.cos(a) * (q / 2 + 0.75), cy + Math.sin(a) * (q / 2 + 0.75), 0.66, 0.5, 'wood'); } break; }
    case 'crystals': for (let i = 0; i < 11; i += 1) { const a = g() * Math.PI * 2, d = 0.3 + g() * 0.18; c(cx + Math.cos(a) * iw * d, cy + Math.sin(a) * ih * d, 0.3 + g() * 0.4, 0.9 + g() * 1.5, i % 3 ? 'water' : 'glow'); } break;
    case 'camp': { for (let i = 0; i < 8; i += 1) { const a = (i / 8) * Math.PI * 2; c(cx + Math.cos(a) * 0.95, cy + Math.sin(a) * 0.95, 0.5, 0.3, 'stone'); } c(cx, cy, 0.9, 0.35, 'fire'); if (iw > 5 && ih > 4) for (const [dx, dy] of [[-2.1, 0.4], [2.1, -0.5]] as const) b(cx + dx, cy + dy, 1, 2.1, 0.22, 'cloth'); break; }
    case 'bones': for (let i = 0; i < 10; i += 1) b(x0 + g() * iw, y0 + g() * ih, 0.3 + g() * 0.5, 0.18, 0.12, 'stone'); c(cx, cy, Math.min(iw, ih) * 0.4, 0.18, 'dark'); break;
    default:
  }
  return out;
}

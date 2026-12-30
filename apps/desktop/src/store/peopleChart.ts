import type { Box, CardFieldDef, CardKindDef } from '../types';
import { kindsOn } from './cardKinds';
import { liveBoxes, isPurged } from './boxTombstones';
import { namesAPerson } from './keptNew';

// PEOPLE, HOUSES AND THE FAMILY CHART, THE ARITHMETIC (PRESETS-B; Fable, Dec 22; studio-people-brief-dec22.md Part A). Pure: it reads a Board's Cards and works the chart out. Nothing is guessed from a
// name, nothing is written, and the chart is never saved. No screen reads this yet.
//
// `boxes` is the Board's list AS SAVED, deleted Cards in place: that is how a gap can tell "in the Trash" from "gone". A caller that passes only live Cards gets "gone" for both.
//
// WHICH FIELD IS WHICH: the preset's fields have well-known ids, so renaming one never breaks the chart; a field she made herself counts by its name. A field she removed draws nothing, and only a link to a
// Card draws a line (typed words never do).
// WHO IS A PERSON: a Card of the Person kind, or of a kind with a parent or partner link field, or a Card some Person names as parent or partner. A House is never a person.

export type Gap = 'trash' | 'gone' | 'elsewhere';
/** A place in a row. `key` is what lines point at: the Card's id, or board/card for a Card on another Board. */
export interface Seat { key: string; card: string; gap?: Gap }
export interface SetBy { card: string; field: string }
/** One line, and the field or fields that set it. A parent line runs from the parent to the child. `across`: partners who cannot share a row. `loop`: it touches someone in a loop, who stands in no row,
 *  so nothing is drawn for it on the rows. */
export interface ChartLine { kind: 'parent' | 'partner'; from: string; to: string; set: SetBy[]; loop?: true; across?: true }
export interface ChartHouse { key: string; card: string; gap?: Gap; people: string[] }
export interface PeopleChart {
  rows: Seat[][][];      // top row first; a row is a list of sets of partners, each standing side by side
  lines: ChartLine[];
  noParent: string[];    // "No Parent Yet": everyone with no parent link, whether or not they stand in a row
  noHouse: string[];     // "No House Yet": everyone no House link names
  houses: ChartHouse[];
  loops: string[][];     // each a set of people who are one another's parents; they stand in no row until she mends it
}

type Role = 'parent' | 'partner' | 'house';
// Maps, not plain objects: a field she names "Constructor" must find nothing here
const BY_ID = new Map<string, Role>([['parent', 'parent'], ['parent2', 'parent'], ['partner', 'partner'], ['house', 'house']]);
const BY_NAME = new Map<string, Role>([['parent', 'parent'], ['other parent', 'parent'], ['partner', 'partner'], ['house', 'house']]);
const plain = (s: string): string => s.replace(/\s+/g, ' ').trim().toLowerCase();
const roleOf = (f: CardFieldDef): Role | null => (f.type !== 'link' || f.to === 'page' ? null : BY_ID.get(f.id) ?? BY_NAME.get(plain(f.name)) ?? null);
const isKind = (kindId: string | undefined, kind: CardKindDef | undefined, word: 'person' | 'house'): boolean => kindId === word || (!!kind && (word === 'person' ? namesAPerson(kind.name) : plain(kind.name) === word));

export function peopleChart(boxes: readonly Box[], boardId: string): PeopleChart {
  const all = boxes as Box[];
  const stored = new Map(all.map((b) => [b.id, b]));
  const cards = liveBoxes(all).filter((b) => b.kind === 'text');
  const live = new Map(cards.map((c) => [c.id, c]));
  const at = new Map(cards.map((c, i) => [c.id, i]));
  const kinds = new Map(kindsOn(all).map((k) => [k.id, k]));
  const roles = new Map<string, Map<string, Role | null>>();   // kind id -> field id -> role (null: the field says nothing here, or was removed)
  for (const [id, kind] of kinds) roles.set(id, new Map(kind.fields.map((f) => [f.id, f.hidden ? null : roleOf(f)])));
  const isHouse = (c: Box): boolean => isKind(c.cardKind, kinds.get(c.cardKind ?? ''), 'house');

  /** The links a Card holds that the chart reads. A well-known id still counts where its kind's definition is missing. */
  const linksOf = (c: Box): { role: Role; field: string; e: string; b: string }[] => {
    const out: { role: Role; field: string; e: string; b: string }[] = [];
    for (const [field, v] of Object.entries(c.fields ?? {})) {
      const known = roles.get(c.cardKind ?? '')?.get(field);
      const role = known === undefined ? BY_ID.get(field) : known;
      if (role && typeof v === 'object' && v && v.b) out.push({ role, field, e: v.e, b: v.b });
    }
    return out;
  };

  // who is a person
  const people = new Set<string>();
  const queue: Box[] = [];
  const admit = (c: Box | undefined): void => { if (c && !people.has(c.id) && !isHouse(c)) { people.add(c.id); queue.push(c); } };
  for (const c of cards) {
    const kind = kinds.get(c.cardKind ?? '');
    const family = [...(roles.get(c.cardKind ?? '')?.values() ?? [])].some((r) => r === 'parent' || r === 'partner');
    if (isKind(c.cardKind, kind, 'person') || family || linksOf(c).some((l) => l.role !== 'house')) admit(c);
  }
  for (let i = 0; i < queue.length; i += 1) for (const l of linksOf(queue[i])) if (l.role !== 'house' && l.e === boardId) admit(live.get(l.b));

  // a link's far end: a Card here, or a gap that says why not
  const farEnd = (l: { e: string; b: string }): Seat => {
    const here = l.e === boardId;
    if (here && live.has(l.b)) return { key: l.b, card: l.b };
    const was = stored.get(l.b);
    return { key: here ? l.b : `${l.e}/${l.b}`, card: l.b, gap: !here ? 'elsewhere' : was && was.deletedAt && !isPurged(was) ? 'trash' : 'gone' };
  };
  const gaps = new Map<string, Seat & { order: number }>();   // the gaps that take a place in a row: a parent's or a partner's, never a House's

  // the lines, and the Houses' people
  const lines = new Map<string, ChartLine>();
  const houses = new Map<string, ChartHouse>();
  for (const c of cards) if (isHouse(c)) houses.set(c.id, { key: c.id, card: c.id, people: [] });
  const draw = (kind: ChartLine['kind'], from: string, to: string, set: SetBy): void => {
    const id = `${kind} ${from} ${to}`;
    const line = lines.get(id);
    if (line) line.set.push(set); else lines.set(id, { kind, from, to, set: [set] });
  };
  for (const c of cards) {
    if (!people.has(c.id)) continue;
    for (const l of linksOf(c)) {
      if (l.role === 'house') {
        const h = farEnd(l);
        const house = houses.get(h.key) ?? { key: h.key, card: h.card, ...(h.gap ? { gap: h.gap } : {}), people: [] as string[] };
        if (!house.people.includes(c.id)) house.people.push(c.id);
        houses.set(h.key, house);
        continue;
      }
      if (l.role === 'partner' && l.e === boardId && l.b === c.id) continue;   // one is not one's own partner
      const other = l.e === boardId ? live.get(l.b) : undefined;
      if (other && isHouse(other)) continue;
      const far = farEnd(l);
      if (far.gap && !gaps.has(far.key)) gaps.set(far.key, { ...far, order: (at.get(c.id) as number) + 0.5 });
      if (l.role === 'parent') draw('parent', far.key, c.id, { card: c.id, field: l.field });
      else {
        // a partner line runs from the earlier Card, whichever of the two set it
        const first = (at.get(c.id) as number) <= (gaps.get(far.key)?.order ?? (at.get(far.key) as number));
        draw('partner', first ? c.id : far.key, first ? far.key : c.id, { card: c.id, field: l.field });
      }
    }
  }
  const drawn = [...lines.values()];
  const parentLines = drawn.filter((l) => l.kind === 'parent');
  const parented = new Set(parentLines.map((l) => l.to));
  const noParent = cards.filter((c) => people.has(c.id) && !parented.has(c.id)).map((c) => c.id);

  // who stands in a row: everyone with a line, and the gaps
  const order = new Map<string, number>();
  for (const l of drawn) for (const key of [l.from, l.to]) if (!order.has(key)) order.set(key, gaps.get(key)?.order ?? (at.get(key) as number));
  const keys = [...order.keys()].sort((a, b) => (order.get(a) as number) - (order.get(b) as number) || (a < b ? -1 : 1));
  const below = new Map<string, string[]>(keys.map((k) => [k, []]));
  for (const l of parentLines) below.get(l.from)?.push(l.to);

  // loops: sets of people each reachable from the other through parents (Tarjan, without recursion so a very long line cannot overflow)
  const comp = new Map<string, number>();
  const comps: string[][] = [];
  const seen = new Map<string, number>(), low = new Map<string, number>(), held: string[] = [];
  let tick = 0;
  for (const start of keys) {
    if (seen.has(start)) continue;
    const walk: [string, number][] = [[start, 0]];
    while (walk.length) {
      const top = walk[walk.length - 1];
      const [key, next] = top;
      if (next === 0 && !seen.has(key)) { seen.set(key, tick); low.set(key, tick); tick += 1; held.push(key); }
      const child = (below.get(key) as string[])[next];
      if (child !== undefined) {
        top[1] = next + 1;
        if (!seen.has(child)) walk.push([child, 0]);
        else if (!comp.has(child)) low.set(key, Math.min(low.get(key) as number, seen.get(child) as number));
        continue;
      }
      walk.pop();
      if (walk.length) { const up = walk[walk.length - 1][0]; low.set(up, Math.min(low.get(up) as number, low.get(key) as number)); }
      if (low.get(key) !== seen.get(key)) continue;
      const set: string[] = [];
      let k: string;
      do { k = held.pop() as string; set.push(k); comp.set(k, comps.length); } while (k !== key);
      comps.push(set.sort((a, b) => (order.get(a) as number) - (order.get(b) as number)));
    }
  }
  const looped = new Set<number>(comps.map((s, i) => (s.length > 1 || (below.get(s[0]) as string[]).includes(s[0]) ? i : -1)).filter((i) => i >= 0));
  const loops = [...looped].map((i) => comps[i]).sort((a, b) => (order.get(a[0]) as number) - (order.get(b[0]) as number));
  // people in a loop leave the rows (Fable, Dec 22): every line that touches one is marked, and whoever else it joins stands where a founder would. Her fields stay as she filled them
  const gone = new Set(loops.flat());
  for (const l of drawn) if (gone.has(l.from) || gone.has(l.to)) l.loop = true;
  const shown = drawn.filter((l) => !l.loop);
  const seated = keys.filter((k) => !gone.has(k) && (!gaps.has(k) || shown.some((l) => l.from === k || l.to === k)));   // a gap holds a place only where a line is drawn to it

  // partners share a row: their sets are joined, unless one stands above the other, when the line is kept and marked
  const head = comps.map((_, i) => i);
  const find = (i: number): number => { while (head[i] !== i) { head[i] = head[head[i]]; i = head[i]; } return i; };
  const down: number[][] = comps.map(() => []);
  for (const l of shown) if (l.kind === 'parent') down[comp.get(l.from) as number].push(comp.get(l.to) as number);
  const reaches = (from: number, goal: number): boolean => {
    const todo = [from], met = new Set([from]);
    while (todo.length) {
      for (const c of down[todo.pop() as number]) {
        const n = find(c);
        if (n === goal) return true;
        if (!met.has(n)) { met.add(n); todo.push(n); }
      }
    }
    return false;
  };
  const partners = shown.filter((l) => l.kind === 'partner');
  for (const l of partners) {
    const a = find(comp.get(l.from) as number), b = find(comp.get(l.to) as number);
    if (a === b) continue;
    if (reaches(a, b) || reaches(b, a)) { l.across = true; continue; }
    head[b] = a;
    for (const c of down[b]) down[a].push(c);
  }

  // rows: each set one row below its lowest parent; then, from the bottom up, pulled down to stand just above its own highest child
  const groups = [...new Set(seated.map((k) => find(comp.get(k) as number)))];
  const kids = new Map<number, Set<number>>(groups.map((g) => [g, new Set(down[g].map(find).filter((c) => c !== g))]));
  const waiting = new Map<number, number>(groups.map((g) => [g, 0]));
  for (const set of kids.values()) for (const c of set) waiting.set(c, (waiting.get(c) as number) + 1);
  const topo = groups.filter((g) => !waiting.get(g));
  const level = new Map<number, number>(groups.map((g) => [g, 0]));
  for (let i = 0; i < topo.length; i += 1) for (const c of kids.get(topo[i]) as Set<number>) {
    level.set(c, Math.max(level.get(c) as number, (level.get(topo[i]) as number) + 1));
    waiting.set(c, (waiting.get(c) as number) - 1);
    if (!waiting.get(c)) topo.push(c);
  }
  for (let i = topo.length - 1; i >= 0; i -= 1) {
    const mine = [...(kids.get(topo[i]) as Set<number>)];
    if (mine.length) level.set(topo[i], Math.min(...mine.map((c) => level.get(c) as number)) - 1);
  }

  // within a set, partners side by side: walked from an end, so someone with two partners stands between them
  const mates = new Map<string, string[]>(keys.map((k) => [k, []]));
  for (const l of partners) if (!l.across) { mates.get(l.from)?.push(l.to); mates.get(l.to)?.push(l.from); }
  const members = new Map<number, string[]>(groups.map((g) => [g, []]));
  for (const k of seated) members.get(find(comp.get(k) as number))?.push(k);
  const beside = (set: string[]): string[] => {
    const out: string[] = [], done = new Set<string>();
    for (const start of [...set.filter((k) => (mates.get(k) as string[]).length <= 1), ...set]) {
      const todo = [start];
      while (todo.length) {
        const k = todo.pop() as string;
        if (done.has(k)) continue;
        done.add(k); out.push(k);
        for (const m of [...(mates.get(k) as string[])].reverse()) if (!done.has(m)) todo.push(m);
      }
    }
    return out;
  };

  // order along a row: under one's parents, else the order the Cards are in
  const above = new Map<string, string[]>(keys.map((k) => [k, []]));
  for (const l of shown) if (l.kind === 'parent') above.get(l.to)?.push(l.from);
  const rows: Seat[][][] = [];
  const spot = new Map<string, number>();
  const depth = groups.length ? Math.max(...level.values()) + 1 : 0;
  const onRow: number[][] = Array.from({ length: depth }, () => []);
  for (const g of groups) onRow[level.get(g) as number].push(g);
  for (const row of onRow) {
    const lead = (g: number): number => {
      const xs = (members.get(g) as string[]).flatMap((k) => above.get(k) as string[]).map((p) => spot.get(p)).filter((x): x is number => x !== undefined);
      return xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : Number.MAX_SAFE_INTEGER;
    };
    const leads = new Map(row.map((g) => [g, lead(g)]));
    row.sort((a, b) => (leads.get(a) as number) - (leads.get(b) as number) || (order.get((members.get(a) as string[])[0]) as number) - (order.get((members.get(b) as string[])[0]) as number));
    let x = 0;
    rows.push(row.map((g) => beside(members.get(g) as string[]).map((key): Seat => {
      spot.set(key, x); x += 1;
      const gap = gaps.get(key);
      return { key, card: gap?.card ?? key, ...(gap ? { gap: gap.gap } : {}) };
    })));
  }

  const listed = [...houses.values()];
  const housed = new Set(listed.flatMap((h) => h.people));
  const noHouse = cards.filter((c) => people.has(c.id) && !housed.has(c.id)).map((c) => c.id);
  return { rows, lines: drawn, noParent, noHouse, houses: [...listed.filter((h) => !h.gap), ...listed.filter((h) => h.gap)], loops };
}

/** A House's people in the order the Houses view draws them: by the number in Born (her own words, "Ledger 389"), and as the Cards are where Born has none. */
export function byBorn(ids: readonly string[], bornOf: (id: string) => string | undefined): string[] {
  const year = (id: string): number => { const n = /\d+/.exec(bornOf(id) ?? ''); return n ? Number(n[0]) : Number.POSITIVE_INFINITY; };
  return ids.map((id, i) => ({ id, i, y: year(id) })).sort((a, b) => (a.y === b.y ? a.i - b.i : a.y < b.y ? -1 : 1)).map((x) => x.id);
}

export interface PlaceSizes { box: number; mate: number; gap: number }
/** Where each seat stands along its row (Fable, Dec 22, 5:32 pm: "children stand centred under their parents' line ... a row shifts only to make room"). The rows and their order are the arithmetic's; this only
 *  places them, in px: a box's width, the space between partners, the least space between two sets. Each row wants its sets under their parents and over their children; sets that would overlap move as one. */
export function placeRows(rows: readonly Seat[][][], lines: readonly ChartLine[], s: PlaceSizes): { x: Map<string, number>; width: number } {
  interface Held { keys: string[]; w: number; x: number }
  const held: Held[][] = rows.map((row) => { let x = 0; return row.map((set) => { const w = set.length * s.box + (set.length - 1) * s.mate; const g = { keys: set.map((q) => q.key), w, x }; x += w + s.gap; return g; }); });
  const parents = new Map<string, string[]>(), kids = new Map<string, string[]>();
  for (const l of lines) if (l.kind === 'parent' && !l.loop) { parents.set(l.to, [...(parents.get(l.to) ?? []), l.from]); kids.set(l.from, [...(kids.get(l.from) ?? []), l.to]); }
  const centre = new Map<string, number>();
  const settle = (row: Held[]): void => { for (const g of row) g.keys.forEach((k, i) => centre.set(k, g.x + i * (s.box + s.mate) + s.box / 2)); };
  held.forEach(settle);
  const mean = (a: number[]): number => a.reduce((t, n) => t + n, 0) / a.length;
  const middle = (keys: readonly string[]): number | null => { const xs = keys.map((k) => centre.get(k)).filter((n): n is number => n !== undefined); return xs.length ? mean(xs) : null; };
  // the row as near to where each set wants to be as the order and the gap allow; a set with no wish of its own stays beside its neighbour
  const place = (row: Held[], wish: (number | null)[]): void => {
    const want = wish.map((w) => w);
    for (let i = 1; i < row.length; i += 1) if (want[i] === null && want[i - 1] !== null) want[i] = (want[i - 1] as number) + row[i - 1].w + s.gap;
    for (let i = row.length - 2; i >= 0; i -= 1) if (want[i] === null && want[i + 1] !== null) want[i] = (want[i + 1] as number) - s.gap - row[i].w;
    const blocks: { from: number; sum: number; n: number; w: number; off: number[] }[] = [];
    row.forEach((g, i) => {
      let b = { from: i, sum: want[i] ?? g.x, n: 1, w: g.w, off: [0] };
      while (blocks.length) {
        const a = blocks[blocks.length - 1];
        if (a.sum / a.n + a.w + s.gap <= b.sum / b.n) break;
        const shift = a.w + s.gap;
        a.sum += b.sum - shift * b.n; a.n += b.n; a.off.push(...b.off.map((o) => o + shift)); a.w += s.gap + b.w;
        blocks.pop(); b = a;
      }
      blocks.push(b);
    });
    for (const b of blocks) b.off.forEach((o, j) => { row[b.from + j].x = b.sum / b.n + o; });
    settle(row);
  };
  // under the parents' line: a set's members who have parents, on average
  const underParents = (row: Held[]): void => place(row, row.map((g) => {
    const shifts = g.keys.map((k) => { const at = middle(parents.get(k) ?? []); return at === null ? null : at - (centre.get(k) as number); }).filter((n): n is number => n !== null);
    return shifts.length ? g.x + mean(shifts) : null;
  }));
  // over the children: for each set of parents this set belongs to, its line over the middle of their children
  const overChildren = (row: Held[]): void => place(row, row.map((g) => {
    const families = new Map<string, { of: string[]; children: string[] }>();
    for (const k of g.keys) for (const child of kids.get(k) ?? []) {
      const of = [...(parents.get(child) as string[])].sort(), id = JSON.stringify(of), family = families.get(id) ?? { of, children: [] };
      if (!family.children.includes(child)) family.children.push(child);
      families.set(id, family);
    }
    const shifts = [...families.values()].map((f) => (middle(f.children) as number) - (middle(f.of) as number));
    return shifts.length ? g.x + mean(shifts) : null;
  }));
  for (let pass = 0; pass < 8; pass += 1) {
    for (let r = 1; r < held.length; r += 1) underParents(held[r]);
    for (let r = held.length - 2; r >= 0; r -= 1) overChildren(held[r]);
  }
  for (let r = 1; r < held.length; r += 1) underParents(held[r]);
  if (held.length > 1) overChildren(held[0]);   // the top row has nobody above it: it can stand exactly over its children
  const x = new Map<string, number>();
  const lefts = held.flat().map((g) => g.x);
  const zero = lefts.length ? Math.min(...lefts) : 0;
  let width = 0;
  for (const g of held.flat()) { g.keys.forEach((k, i) => x.set(k, g.x - zero + i * (s.box + s.mate))); width = Math.max(width, g.x - zero + g.w); }
  return { x, width };
}

// TRUST step C: THE DASHBOARD'S FLOOR, STRICT (Nick's floor B, the default of Dec 11, 5:40 pm; Fable, Dec 13, 1:07 am F2: "G minus 4 or more of G, with TRUST's conditions: always G minus 4; G shown and 5 or more; one G per week's tiles; partitions merged, never half hidden; 'under 5' where G minus 4 is under 5").
// A PURE FUNCTION: no database, no clock. Given how many writers did a thing (count) and how many writers are in the group it is counted among (group, which the dashboard shows beside it), it says what the dashboard may be told. Held by apps/desktop/scripts/harness/dash-floor.mjs.
//   a group under five tells nothing ("under 5");  a true 0 in a group of five or more reads "none";  a count of 1 to 4 reads "under 5";
//   a count of 5 or more is told exactly when the REST of the group (group less count) is 0 or 5 or more ("everyone" when 0);
//   when the REST is 1 to 4 the exact count would give the rest away by subtraction, so it reads "the group less 4, or more of the group", but only if that bound is itself 5 or more, else "under 5".
// The bound is ALWAYS the group less four, never the group less the true rest, so it says only "the rest is 1 to 4", which is exactly what "under 5" on the rest already says.
const SHOW_FROM = 5;
const FLOOR_GAP = 4;

export type FloorKind = 'none' | 'under5' | 'exact' | 'atleast';
export interface FloorResult { kind: FloorKind; value: number | null; of: number | null; words: string }

const under5: FloorResult = { kind: 'under5', value: null, of: null, words: 'under 5' };
const exact = (value: number, of: number): FloorResult => ({ kind: 'exact', value, of, words: String(value) });

export function dashFloor(count: number, group: number): FloorResult {
  if (!Number.isInteger(count) || !Number.isInteger(group) || count < 0 || count > group) return under5;
  if (group < SHOW_FROM) return under5;
  if (count === 0) return { kind: 'none', value: 0, of: group, words: 'none' };
  if (count >= 1 && count <= 4) return under5;
  const rest = group - count;
  if (rest === 0 || rest >= SHOW_FROM) return exact(count, group);
  const bound = group - FLOOR_GAP;
  if (bound < SHOW_FROM) return under5;
  return { kind: 'atleast', value: group - FLOOR_GAP, of: group, words: `${bound} or more of ${group}` };
}

/** A partition of one group (the writers who wrote on one day, two or three, four or more: they add up to the group). A part that would hide is MERGED with its neighbour, never shown with one hidden (the others would give it away by subtraction). Each result says which of the original parts it covers. */
export function dashFoldParts(parts: number[], group: number): { groupHidden: boolean; parts: (FloorResult & { covers: number[] })[] } {
  if (group < SHOW_FROM || parts.some((p) => !Number.isInteger(p) || p < 0) || parts.reduce((a, p) => a + p, 0) !== group) {
    return { groupHidden: true, parts: [{ ...under5, covers: parts.map((_, i) => i) }] };
  }
  let cells = parts.map((count, i) => ({ count, covers: [i] }));
  // MERGE-BEGIN
  for (;;) {
    const at = cells.findIndex((c) => c.count >= 1 && c.count <= 4);
    if (at < 0) break;
    if (cells.length === 1) return { groupHidden: true, parts: [{ ...under5, covers: cells[0].covers }] };
    const left = at > 0 ? cells[at - 1] : null;
    const right = at < cells.length - 1 ? cells[at + 1] : null;
    const into = left && (!right || left.count >= right.count) ? at - 1 : at + 1;
    const [lo, hi] = into < at ? [into, at] : [at, into];
    cells = [...cells.slice(0, lo), { count: cells[lo].count + cells[hi].count, covers: [...cells[lo].covers, ...cells[hi].covers] }, ...cells.slice(hi + 1)];
  }
  // MERGE-END
  return { groupHidden: false, parts: cells.map((c) => ({ ...dashFloor(c.count, group), covers: c.covers })) };
}

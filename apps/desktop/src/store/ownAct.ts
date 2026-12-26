// CTRL + Z AFTER A REPLACE OR A RENAME (Fable, Dec 25). Replace All and Rename Everywhere are one press over many Sections, and their own Undo lived in the panel that made them: with the panel shut it was gone, and Ctrl + Z in her words took
// back what she had TYPED before it, the replaced words left standing. Such an act is held here, in memory, for as long as this window is open: where the words of the Page she is on stand exactly as the act left them, Ctrl + Z takes the whole
// act back, in every Section it touched, and Ctrl + Y does it again. What she has written since is taken back first, by her Page's own Undo. Nothing is saved.
export interface OwnAct {
  /** a Page it touched -> its words before the act, and after it */
  before: Readonly<Record<string, string>>;
  after: Readonly<Record<string, string>>;
  /** false: something it wrote has changed since, and nothing was done */
  undo: () => boolean;
  redo: () => boolean;
}
const KEPT = 10;
let acts: { act: OwnAct; done: boolean }[] = [];

export function noteOwnAct(act: OwnAct): void { acts = [...acts.filter((x) => x.done), { act, done: true }].slice(-KEPT); }
/** The panel's own Undo took it back. */
export function noteTakenBack(act: OwnAct): void { acts = acts.map((x) => (x.act === act ? { act, done: false } : x)); }

/** Her Ctrl + Z ('undo') or Ctrl + Y ('redo') on this Page, its words as they stand: true when it was the last act that answered it. */
export function stepOwnAct(page: string, words: () => string, way: 'undo' | 'redo'): boolean {
  const undone = acts.findIndex((x) => !x.done);
  const at = way === 'undo' ? (undone < 0 ? acts.length : undone) - 1 : undone;
  const held = acts[at];
  if (!held) return false;
  const stands = (way === 'undo' ? held.act.after : held.act.before)[page];
  if (stands === undefined || stands !== words()) return false;
  if (!held.act[way]()) return false;
  acts = acts.map((x, i) => (i === at ? { act: x.act, done: way === 'redo' } : x));
  return true;
}

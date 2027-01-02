import { withoutTrack } from './track';
import type { PageSettings } from '../types';
import { wholePageSettings } from './wholePageSettings';
import { withoutMarks } from './carryMarks';
import { REORG } from '../reorg/flag';

// the writer's default page dress: the per-page value lives on the entry, this file holds the per-user default, one shape; local first (read synchronously at birth), the server is the durable copy [pageDefaults §1]

const KEY = 'writer-studio-page-defaults';

let defaults: PageSettings | null = readLocal();
const listeners = new Set<() => void>();
const notify = () => listeners.forEach(l => l());

function readLocal(): PageSettings | null {
  if (typeof localStorage === 'undefined') return null;
  try {
    const raw = localStorage.getItem(KEY);
    // ITEM 114 — stripped on the way in too, so a mirror written by an older
    // build cannot re-dress births on this one.
    return raw ? dressOnly(JSON.parse(raw) as PageSettings) : null;
  } catch { return null; }
}

function writeLocal(v: PageSettings | null): void {
  if (typeof localStorage === 'undefined') return;
  try {
    if (v) localStorage.setItem(KEY, JSON.stringify(v));
    else localStorage.removeItem(KEY);
  } catch { /* quota/private-mode — the in-memory value still governs */ }
}

// the page's KIND is not dress: stripped at the door, so "Set as my default" on a Research page never makes every future page Research [pageDefaults §2]
function dressOnly(v: PageSettings | null): PageSettings | null {
  if (!v) return v;
  // PAGE TEMPLATES - the template is the same kind of fact as the kind: "Set as my default" on an Outline page must not make every
  // future page an Outline. Found in S0 by reading every writer of pageSettings, before the key existed.
  // BIG PROJECTS STEP 3 (3c) - the cards a page hides from its Grafts are that page's own choice: "Set as my default" on one page must not
  // carry its hidden list into every future page (the item-114 trap, closed at the door).
  // REORG PHASE 3 - a Part's name, level, colour and length limit are facts about THAT Part, never dress (the same trap, closed at the door).
  const { kind, styleGuide, template, hiddenPlanCards, name, level, color, nomadSky, own, ownGone, menuType, middleTab, menuShown, walk, lengthLimit, builds, ...dress } = v as PageSettings & Record<string, unknown>;
  void menuType; void middleTab; void menuShown;   // the type is a fact about THIS page (Fable, Dec 22), as its style guide is
  void kind; void styleGuide; void template; void hiddenPlanCards; void name; void level; void color; void lengthLimit; void nomadSky; void own; void ownGone; void builds;
  delete (dress as Record<string, unknown>).lineNumbers;   // a poem's line numbers are a fact about THIS page (store/verse.ts), never dress
  delete (dress as Record<string, unknown>).export;   // the Export window's memory (Nick, Dec 21; reorg/exportMemory.ts) is a fact about THIS page, never dress
  delete (dress as Record<string, unknown>).scriptForm;   // a stage play is a fact about THIS page: "Set as my default" on a play must not make the next Page one
  return withoutTrack(withoutMarks(dress as PageSettings));   // and no kept copy of them (TRUST, Track Changes)   // her marks (Marks tip 0) are about THESE words: "Set as my default" on a marked Page must never put them on every future page (the strip lives in carryMarks.ts: this road names no `marks`, as the egress census wants)
}

// A PAGE BORN NOW starts at the size whose lines hold about as many letters as a page of Word's (Times New Roman at 12: about 97; a Google Doc in Arial at 11 the same), in its theme's own letters (Nick, Jan 1, 2027; it was 11 in every
// theme, where a line of Arbor's Garamond held 123): 14 in Arbor (94), 13 in Flux (99), 12 in Machina (101), Nomad and Fugue (95). A page that already exists keeps its size (an absent one reads PAGE_SIZE_DEFAULT, 12), so nothing is
// rewritten; `born` says that the size is where the app began it and no pick of hers (fileSize, below); the writer's own default dress comes first, with its own size if it set one, else the app's floor (PAGE_SETTINGS_FALLBACK) [pageDefaults §3]
const BORN_SIZE: Readonly<Record<string, number>> = { plateau: 14, flux: 13, machina: 12, nomad: 12, volant: 12 };
const NO_THEME = 11;   // (read where no theme stands: a check in Node)
/** What her files set this Page in: the size she picked. undefined where she has picked none, and a file then takes its own, Word's 12: 14 in Arbor's Garamond is the SCREEN's twelve (94 letters a line, as a file's Times at 12 has 97), and a
 *  manuscript in 14 points is no one's wish (Fable, Jan 2, 2027). A Page from before that day has no `born`, and prints in its own size as it did. */
export const fileSize = (s?: Pick<PageSettings, 'size' | 'born'> | null): number | undefined => (s?.size !== undefined && s.size === s.born ? undefined : s?.size);
// the theme is read off the document (data-theme at the desk, data-dress on the phone), as the flag is read off the URL: this file imports no react and no theme store
const themeHere = (): string => (typeof document === 'undefined' ? '' : document.documentElement.getAttribute('data-theme') ?? document.documentElement.getAttribute('data-dress') ?? '');
export const newPageSize = (theme: string = themeHere()): number => BORN_SIZE[theme] ?? NO_THEME;
/** The size a Page begins at here, and that it is where it began. */
export const bornSize = (): Pick<PageSettings, 'size' | 'born'> => { const at = newPageSize(); return at === NO_THEME ? { size: at } : { size: at, born: at }; };
export function bornPageSettings(): PageSettings {
  const d = defaults;
  return { ...wholePageSettings(d), ...(d?.size === undefined ? bornSize() : {}) };   // (a size she set with "Set as my default" comes with the rest of it, a pick or not as it was)
}

/** Synchronous read, for the birth path. Null when the writer has never
 *  chosen defaults — the caller then leaves pageSettings absent entirely. */
export function getUserPageDefaults(): PageSettings | null {
  return defaults && wholePageSettings(defaults);   // whole, so no Page born of them is partial; nothing saved is rewritten
}

/** Set (or clear) the writer's defaults. Local first so the next page born
 *  uses them immediately; the server call is fire-and-forget for durability. */
export function setUserPageDefaults(input: PageSettings | null): void {
  const next = dressOnly(input);   // ITEM 114 — the kind never enters this store
  defaults = next;
  writeLocal(next);
  notify();
  void fetch('/api/page-defaults', {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify({ pageDefaults: next }),
  }).catch(() => { /* offline: the local copy stands, boot re-pulls */ });
}

// THE REORG'S CHECK (reorg-top-rail.mjs D1): the door itself, read through a window seam that exists only under the switch
if (REORG && typeof window !== 'undefined') {
  (window as unknown as { wrizoPageDefaultsDress?: typeof dressOnly }).wrizoPageDefaultsDress = dressOnly;
}

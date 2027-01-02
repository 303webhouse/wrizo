import { useEffect, useState } from 'react';
import { useTheme, type ThemeId } from './theme';
import { reorgFor } from '../reorg/flag';
import { ARBOR_CANVAS } from './lexicon/overrides/arbor';
import { oneWordsFor } from './lexicon/overrides/oneWords';

// TH1 Slice 1 — lexicon projection (canon §5). Display projection ONLY: data,
// schema, routes, sync, and search keep the canonical nouns below forever — a
// search for "drawer" must still work under any theme. This module maps a
// canonical term ID to the CURRENT theme's display string, falling through to
// the canonical noun when the active theme has no override (an unknown theme
// id, or a theme that hasn't claimed this term yet).
export type TermId =
  | 'page' | 'shelf' | 'drawer' | 'binder' | 'box' | 'board' | 'notebook'
  | 'journal' | 'plan' | 'milestone' | 'freewrite' | 'home' | 'voicewall'
  | 'publish' | 'script';

// pluralization is not algorithmic: every term carries two forms, and an override may supply either [themeLexicon §1]
export interface TermForms { one: string; many: string }

// The canonical noun IS Plateau's display string — Plateau is the default
// theme, so its lexicon entry is the identity map (canon §5's "Canonical"
// column). NOTE 'freewrite'.one reads "Free write" (no hyphen) to match the
// one live call site (JournalEntry's mode tab) byte-for-byte — the canon
// doc's "Free-write" is the concept name, not a pinned literal; flagged in
// the ship report, not "fixed" on either side. 'publish'.many mirrors .one
// ("Publish") — it's an action label, not a count noun.
const CANONICAL: Record<TermId, TermForms> = {
  // "Page" is grammatically plural here; Flux's override is untouched [themeLexicon §2]
  page: { one: 'Pages', many: 'Pages' },
  shelf: { one: 'Shelf', many: 'Shelves' },
  drawer: { one: 'Drawer', many: 'Drawers' },
  binder: { one: 'Binder', many: 'Binders' },
  box: { one: 'Box', many: 'Boxes' },
  board: { one: 'Board', many: 'Boards' },
  notebook: { one: 'Notebook', many: 'Notebooks' },
  journal: { one: 'Journal', many: 'Journals' },
  plan: { one: 'Plan', many: 'Plans' },
  milestone: { one: 'Milestone', many: 'Milestones' },
  freewrite: { one: 'Free write', many: 'Free writes' },
  home: { one: 'Home', many: 'Homes' },
  voicewall: { one: 'Voice Wall', many: 'Voice Walls' },
  publish: { one: 'Publish', many: 'Publish' },
  script: { one: 'Script', many: 'Scripts' },
};

// Themes register overrides here — a Partial of a Partial, so a theme may
// override just .one, just .many, or neither, and fall through per-field to
// canonical. Flux (canon §5 / flux-foundations.md §3.4): 'page' and 'box'
// keep the canonical's own plural-shaped-noun pattern ('Docs'/'Nodes' as the
// natural .many, an English-singularized .one for symmetry — the canon
// table doesn't pin a singular form for these, so 'Doc'/'Node' are this
// module's own construction); 'script' is intentionally absent (unchanged,
// "already dual-natured" per the canon).
const OVERRIDES: Partial<Record<ThemeId, Partial<Record<TermId, Partial<TermForms>>>>> = {
  // ARBOR'S CANVAS (Nick, Nov 14; reorg-word-changes.md 4a): Arbor's surface is Canvas - its first override, so the default stays Board underneath
  // (flag 4). On with the redesign (off only under the test-only ?arbor2=0) - lexicon/overrides/arbor.ts holds its strings and the switch.
  ...(ARBOR_CANVAS ? { plateau: { board: { one: 'Canvas', many: 'Canvases' } } } : {}),
  flux: {
    page: { one: 'Doc', many: 'Docs' },
    drawer: { one: 'Drive', many: 'Drives' },
    binder: { one: 'Cartridge', many: 'Cartridges' },
    box: { one: 'Node', many: 'Nodes' },
    board: { one: 'Circuit', many: 'Circuits' },
    notebook: { one: 'Deck', many: 'Decks' },
    journal: { one: 'Log', many: 'Logs' },
    plan: { one: 'Circuit', many: 'Circuits' },   // FLUX V2: the mode strip's door reads CIRCUITS (was Schematic)
    milestone: { one: 'Checkpoint', many: 'Checkpoints' },
    freewrite: { one: 'Wire In', many: 'Wire-ins' },
    home: { one: 'Safehouse', many: 'Safehouses' },
    voicewall: { one: 'Firewall', many: 'Firewalls' },
    // "Uplink" keeps Flux's circuit register without colliding with the board-connection word "Link" [themeLexicon §4]
    publish: { one: 'Uplink', many: 'Uplink' }, // a verb/label, mirrors Plateau's own .many=.one shape
  },
  // Machina's register; not overridden on purpose: 'plan' (already Machina's word), 'script', and 'notebook' (Machina's Notebook is the journal word) [themeLexicon §5]
  machina: {
    page: { one: 'Doc', many: 'Docs' },
    drawer: { one: 'Project', many: 'Projects' },
    binder: { one: 'Folder', many: 'Folders' },
    box: { one: 'Block', many: 'Blocks' },
    // the reorg (?reorg=1 only; reorg-word-changes.md 2a, Nick Nov 14): Machina's surface is Board, written out so it never falls through
    board: reorgFor('machina') ? { one: 'Board', many: 'Boards' } : { one: 'Plan', many: 'Plans' },
    journal: { one: 'Notebook', many: 'Notebooks' },
    milestone: { one: 'Deliverable', many: 'Deliverables' },
    freewrite: { one: 'Sprint', many: 'Sprints' },
    home: { one: 'HQ', many: 'HQ' },
    voicewall: { one: 'Compliance', many: 'Compliance' },
    publish: { one: 'Finalize', many: 'Finalize' },
  },
};

function resolveTheme(theme: ThemeId | undefined): ThemeId {
  if (theme) return theme;
  if (typeof document === 'undefined') return 'plateau';
  return (document.documentElement.getAttribute('data-theme') as ThemeId | null) ?? 'plateau';
}

// THE ONE SET OF WORDS (Nick, Nov 30; lexicon/overrides/oneWords.ts holds the one switch): while it is on, these nouns read the same in every theme and the
// theme forms above wait, undeleted. Arbor's "page" stays the canonical Pages/Pages; Flux and Machina take Page/Pages for their Doc/Docs.
const ONE_FORMS: Partial<Record<TermId, TermForms>> = {
  drawer: { one: 'Project', many: 'Projects' },
  board: { one: 'Board', many: 'Boards' },
  journal: { one: 'Journal', many: 'Journals' },
  plan: { one: 'Plan', many: 'Plans' },
  freewrite: { one: 'Free write', many: 'Free writes' },
  publish: { one: 'Publish', many: 'Publish' },
  box: { one: 'Note', many: 'Notes' },   // what stands on a Board is a Note (Nick, Dec 31), in Flux's foot too (Jan 2; "Cards" since Dec 4, "Nodes" before)
};
const oneForms = (theme: ThemeId, term: TermId): TermForms | undefined =>
  (!oneWordsFor(theme) ? undefined : term === 'page' && theme !== 'plateau' ? { one: 'Page', many: 'Pages' } : ONE_FORMS[term]);

export function formsFor(theme: ThemeId, term: TermId): TermForms {
  const override = oneForms(theme, term) ?? OVERRIDES[theme]?.[term];
  return {
    one: override?.one ?? CANONICAL[term].one,
    many: override?.many ?? CANONICAL[term].many,
  };
}

export function t(term: TermId, theme?: ThemeId): string {
  return formsFor(resolveTheme(theme), term).one;
}

export function tMany(term: TermId, theme?: ThemeId): string {
  return formsFor(resolveTheme(theme), term).many;
}

// Reactive accessors — re-render on a theme switch (TH2 wires the pref UI).
export function useLexicon(): { t: (term: TermId) => string; tMany: (term: TermId) => string } {
  const theme = useTheme();
  const [, setTick] = useState(0);
  useEffect(() => { setTick(n => n + 1); }, [theme]);
  return {
    t: (term: TermId) => formsFor(theme, term).one,
    tMany: (term: TermId) => formsFor(theme, term).many,
  };
}

// Test/inspection seam (the resumeVocab.ts / wrizoVocab pattern) — the
// harness reads term->string projections directly rather than scraping DOM
// text for every surface.
if (typeof window !== 'undefined') {
  (window as unknown as { wrizoLexicon?: unknown }).wrizoLexicon = { t, tMany, CANONICAL_TERMS: Object.keys(CANONICAL) };
}

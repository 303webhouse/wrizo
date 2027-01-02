// The sheet's dimension: what a page IS as paper, as opposed to its face+size, which is its VOICE. One shape serves both the per-page value and the per-user default, because "set as my default" is a copy of the open page's settings; two shapes would drift. Below it, the page's declared kind and the style guide, as PLACEHOLDERS: they render and persist per page, and nothing downstream is wired yet; what isn't built doesn't render. NOT named `PageKind`: `DeskFrame.pageKind` already means which SURFACE renders ('prose' | 'screenplay' | 'board'); this is what the writer DECLARES the page to be. Zero schema: both keys ride `journal_entries.page_settings` jsonb as optional, absent-never-null members of PageSettings, so an untouched page is byte-identical and reads `undefined` -> the defaults here. No column, no migration, no backfill. [index §1]
import type { KeptSky } from '../store/keptSky';
import type { Stored } from '../store/marks';
export type PageKindSetting = 'normal' | 'screenplay' | 'research';
export type StyleGuide = 'mla' | 'apa' | 'chicago' | 'ap';

// preselected: Normal is the page's kind until the writer says otherwise, and MLA is the style guide on Research's FIRST reveal. Read through `?? PAGE_KIND_DEFAULT`, never written at birth: writing them would dirty every page that never asked. [index §2]
export const PAGE_KIND_DEFAULT: PageKindSetting = 'normal';
export const STYLE_GUIDE_DEFAULT: StyleGuide = 'mla';

// ITEM 207 — a page's own typeface and size. `face` is how a face reaches the page: 'bundled' ships with the app,
// 'named' is installed-first with a bundled metric-compatible fallback (Times New Roman -> Tinos, Arial -> Arimo),
// 'device' and 'file' are the writer's own additions (207b/207c - the shape is reserved, nothing writes them yet).
export type FaceGeneric = 'serif' | 'sans-serif' | 'monospace';
export type FaceSource = 'bundled' | 'named' | 'device' | 'file';
export interface StoredFace {
  name: string;
  generic: FaceGeneric;
  source: FaceSource;
  fallback?: string;
}

// Proofing: the writer's dictionary, dialect and ignore blob. One nullable jsonb column, `users.proofing`, on `users.page_defaults`' recipe: per WRITER, not per page, so it is neither `pageSettings` nor a second tenant of `page_defaults` (that column is the starting DRESS; proofing is a different concept). [index §3]

/**
 * harper's five, and only these five — the design's §3, read from the document
 * rather than remembered. (A first draft of the shape report wrote `en-NZ` from
 * memory; the fifth is INDIAN.)
 */
export type ProofingDialect = 'en-US' | 'en-GB' | 'en-AU' | 'en-CA' | 'en-IN';

// the default, changeable and never prompted for [index §4]
export const PROOFING_DEFAULT_DIALECT: ProofingDialect = 'en-US';

// A removed word's tombstone expires after this many days (compaction, not a cap). Named rather than inlined because the consequence is a behaviour a reader should be able to find: a device offline longer than this can bring a removed word back. [index §5]
export const PROOFING_TOMBSTONE_DAYS = 180;

/**
 * One word in the personal dictionary. `display` keeps the writer's own casing
 * while the MAP KEY is lower-cased for matching — two facts, so two fields.
 * `removedAt` is a TOMBSTONE, never a delete: a bare list cannot converge across
 * devices, and dropping the entry outright would let the other device's older
 * add win and resurrect it.
 */
export interface ProofingWord {
  display: string;
  addedAt: string;
  removedAt?: string;
}

export interface ProofingRecord {
  dialect: ProofingDialect;
  /**
   * ⚠ AN AMENDMENT TO THE APPROVED SHAPE, and it exists because the round-trip
   * proof caught a real defect. The approved record had no stamp on its scalars,
   * so the merge could only say "the incoming value wins when non-empty" — which
   * means THE SERVER'S EXISTING DIALECT ALWAYS BEAT A LOCAL CHANGE, and a writer
   * could never save one. K4 of item204-proofing-roundtrip-proof.mjs is that bug.
   *
   * A scalar cannot converge without a clock, exactly as `words` cannot. So the
   * dialect carries its own stamp and merges LATER-WINS, the same rule the word
   * set already uses. Optional, so a record written before this reads unchanged
   * (an absent stamp loses to a present one, which is the right way round: the
   * device that stamped it is the one that chose).
   */
  dialectAt?: string;
  /** Keyed LOWER-CASED. An LWW-element-set: merged per key by the later stamp. */
  words: Record<string, ProofingWord>;
  /** harper's own exported ignore list, OPAQUE. Never merged per key. */
  ignored: string;
  /** The engine version that wrote `ignored`, so a future engine can drop it. */
  engine: string;
  /** Same clock, same reason, for the ignore blob. */
  ignoredAt?: string;
}

export interface PageSettings {
  margins: 'normal' | 'narrow' | 'wide';
  lineSpacing: number;
  pageNumbers: { on: boolean; placement: 'bottom-center' | 'bottom-right' | 'top-right' };
  headers: { on: boolean; text: string };
  footers: { on: boolean; text: string };
  // optional and ABSENT (never null) on every page that never chose, which keeps an older row byte-identical. Not in PAGE_SETTINGS_FALLBACK below: the fallback is the app's DRESS floor, and a page's kind is not its dress; readers default through PAGE_KIND_DEFAULT / STYLE_GUIDE_DEFAULT. [index §6]
  kind?: PageKindSetting;
  styleGuide?: StyleGuide;
  // ITEM 207 — absent, never null, on every page that never chose (read through the defaults: the theme's face, 11 pt).
  // NOT added to PAGE_SETTINGS_FALLBACK, for the reason kind and styleGuide are not. `size` is the number of POINTS.
  face?: StoredFace;
  size?: number;
  // the size the app began this Page at (store/pageDefaults.ts): while `size` is still that number she has picked none, and her files take Word's 12. Absent on every Page from before Jan 2, 2027, whose files keep its own size.
  born?: number;
  // PAGE TEMPLATES (docs/plans/page-templates.md) - which lens draws this page's text: an Outline, a Bibliography or a Title Page.
  // Absent, never null, on every page that never chose (Blank takes no setting; a Screenplay is `pageType: 'script'`). The TEXT is the
  // truth and the template only a lens, so losing this key leaves a readable Draft page. NOT dress: like `kind` it is a fact about THIS
  // page, so store/pageDefaults.ts strips it from the per-user default.
  template?: PageTemplate;
  // A STAGE PLAY (Fable, Dec 24; Nick's yes, 1:54 pm): the one fact that makes a script Section a play's. Absent on a screenplay. A fact about THIS page, never dress: store/pageDefaults.ts strips it.
  scriptForm?: 'stage';
  // THE VERSE PAGE (PRESETS 19; Fable, Dec 24; store/verse.ts): line numbers in the margin of a Poem's page. Absent means off, never null. Written by the Page Settings switch on a Poem (Nick's yes, Dec 24, 5:12 pm).
  lineNumbers?: true;
  // BIG PROJECTS STEP 3 (3c) - the plan-board cards this page HIDES from its Grafts list (box ids on its plan board; the cards stay on the
  // board). A type only: the existing whole-blob page_settings jsonb carries it (schema change: none). A fact about THIS page, never dress:
  // store/pageDefaults.ts strips it from the per-user default. Stale ids are pruned on read (store/grafts.ts), never written back.
  hiddenPlanCards?: string[];
  // REORG PHASE 3 (the Parts, src/reorg/parts.ts; Fable's saved-data ruling Nov 19: saved to the ACCOUNT, no migration - the whole-blob page_settings jsonb carries them). All ABSENT, never null, on every page that never chose; none is dress:
  // store/pageDefaults.ts strips them, so "Set as my default" on one Part never names, colours or limits every future page.
  name?: string;                                          // a Part's own name; absent, its first few words stand in
  level?: number;                                         // 0 to 2: how far under the Part above it sits (Act, then Scene); the reader clamps it
  color?: string;                                         // a token name from reorg/parts.ts PART_COLORS, never a hex
  lengthLimit?: { unit: 'words' | 'characters'; max: number };   // the writer's own ceiling for this Part
  // THE GUIDE WALK (Nov 25): a LOOSE page is its own Doc, so her place in the walk is kept here (a made Doc keeps it in docSettings). Absent = not walking. A fact about THIS page, never dress.
  walk?: { stepId: string };
  // HER KEPT GOALS (Nomad S4; Fable, Dec 1 9:31 pm): one small record a finished goal, and the stamp of "Clear the sky" (store/keptSky.ts merges two copies). Absent = none. A fact about THIS page, never dress.
  nomadSky?: KeptSky;
  // A SECTION'S OWN CHOICE (POLISH, Dec 19; store/ownKeys.ts): per-key stamps, `own` for the keys she set in Section Settings and `ownGone` for those she sent back to the Page's. Absent = none. A fact about THIS Section, never dress.
  own?: Record<string, string>;
  ownGone?: Record<string, string>;
  // THE EXPORT WINDOW'S MEMORY ON A LOOSE PAGE (Nick, Dec 21; reorg/exportMemory.ts; a made Doc keeps the same two in docSettings.export): her last way out and a file name she typed. Absent until she chooses. Never dress.
  // `picks` and `author`: what she picked for her files under Whole Document, and the author she typed (Nick, Dec 26, 2:41 am).
  // `cover`: her book's cover, the name of a stored picture of hers (reorg/keptCover.ts; Fable, Dec 26).
  export?: { last?: string; name?: string; comments?: true; picks?: import('../reorg/docFormat').DocFormat; author?: string; cover?: string };
  // A SECTION FROM HER WORLD (TRUST, Dec 24; store/worldSections.ts, joined across devices by store/carryBuilds.ts): which Board it reads and her presses, never the words it shows. Nick's yes of Dec 23,
  // 4:08 pm. Absent on every other Page. A fact about THIS Section, never dress: store/pageDefaults.ts strips it from the per-user default.
  // TRACK CHANGES (TRUST, Dec 24; store/track.ts; Nick's yes, 1:54 pm): her words as they stood when she turned it on or last accepted, and that day's date (the day alone). Absent: never on. Empty: turned off.
  track?: { at?: string; words?: string };
  builds?: { kind: 'characters' | 'places' | 'timeline' | 'map' | 'tree' | 'glossary'; board: { id: string; at: string }; order?: { by: 'first' | 'az'; at: string }; cards?: Record<string, { who?: { in: boolean; at: string }; show?: Partial<Record<'line' | 'portrait' | 'house' | 'born' | 'alsoCalled' | 'fullName' | 'said' | 'means' | 'whose', { on: boolean; at: string }>>; held?: Partial<Record<'line' | 'portrait' | 'house' | 'born' | 'alsoCalled' | 'fullName' | 'said' | 'means' | 'whose', { mine: string; was?: string; at: string }>> } | undefined>; own?: { v: boolean; at: string }; look?: { v: 'ink' | 'board'; at: string }; stands?: { v: 'upright' | 'turned'; at: string }; title?: { v: string; at: string } };
  // HER MARKS (Marks tip 0, Dec 23; store/marks.ts, joined across devices by store/carryMarks.ts): her highlights and the remarks on them, kept BESIDE the words, by id. Absent until she makes one. A fact about THESE words, never dress: pageDefaults strips it, a split Part does not inherit it.
  marks?: Stored[];
}

export type PageTemplate = 'outline' | 'title' | 'bibliography' | 'letter' | 'newspaper' | 'log' | 'telegram';   // the last four: in-world documents (PRESETS-B, Dec 24; store/storyDocs.ts)

// The app's own floor, used wherever a page carries no settings and no user
// default exists. Deliberately the values the app already renders today, so
// M2 changes nothing visually until a writer opens PAGE SETUP and chooses.
export const PAGE_SETTINGS_FALLBACK: PageSettings = {
  margins: 'normal',
  lineSpacing: 1.6,
  pageNumbers: { on: false, placement: 'bottom-center' },
  headers: { on: false, text: '' },
  footers: { on: false, text: '' },
};

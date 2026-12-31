import type { StoryKind } from '../store/storyDocs';
import { PRESET_TYPE, type PageType } from './pageTypes';
import type { PageSettings } from '../types';
import { PAGE_SETTINGS_FALLBACK } from '../types';
import { getJournalEntry, getProject, isAutoSet, saveJournalEntry, saveProject } from '../store/persistence';
import { createEmptyScriptDoc } from '../store/scriptDoc';
import { serializeScriptDoc } from '../store/scriptText';
import { ensureDoc, markPlayPart, newPart, partsOfDoc, renamePart, setPartTemplate } from './parts';
import { dropOwnStyleGuide, setDocSetting, menuTypeOf, styleGuideOf } from './docSettings';
import { buildsOf } from '../store/worldSections';
import { keptOf, rememberExport } from './exportMemory';
import type { DocFormat } from './docFormat';
import {
  BORN_GUIDE, PRESETS, followStyle, pageSetupFor, parseQuickNames, placeSpecial, planPreset, presetParts, quickPreset, specialName, specialOf, specialTemplate,
  type DocStyle, type PageSetupPatch, type Preset, type SpecialKind,
} from './docKinds';

// THE DOC'S KIND MENU, ITS ACTS (Fable, Nov 20, 4:15 pm; the approved draft claude/wrizors/kind-menu-presets-draft.md). The menu (reorg/DocKindMenu.tsx, ARBOR's shell) calls these three; each is built on the Parts layer (parts.ts) and the Doc's own
// column (docSettings.ts), and the words and rules they follow are docKinds.ts. THE LAWS: no act writes a word, ink or a card (they write names, templates, order, Page Setup keys and the Doc's record); no act moves a Part she
// already has (a new Part goes after hers, never in among them but where a Special Part belongs); and an act that finds its work already done writes nothing.

function patchSetup(entryId: string, setup: PageSetupPatch): boolean {
  const e = getJournalEntry(entryId);
  if (!e || e.pageType === 'script' || e.pageType === 'board') return false;
  const cur = (e.pageSettings ?? {}) as unknown as Record<string, unknown>;
  const want = setup as unknown as Record<string, unknown>;
  const changes = Object.keys(want).filter(k => JSON.stringify(cur[k]) !== JSON.stringify(want[k]));
  if (!changes.length) return false;
  const base = { ...PAGE_SETTINGS_FALLBACK, ...e.pageSettings } as unknown as Record<string, unknown>;   // what the Page shows, never her saved Default
  for (const k of changes) base[k] = JSON.parse(JSON.stringify(want[k]));
  saveJournalEntry({ ...e, pageSettings: base as unknown as PageSettings });
  return true;
}

const styleOf = (entryId: string): DocStyle => styleGuideOf(entryId) ?? 'none';
// BORN WITH A PICK OF THE EXPORT WINDOW ON: her ordinary pick, which she turns off there; nothing says which preset it was. What is read from paper goes out To Read Aloud (Fable, Dec 27, 4:05); what a paper or a
// site runs under a name goes out with one (Fable, Dec 30: PRESETS-B's table, the six journalism kinds close only for want of a byline): the name itself is hers to type there, and until she has, nothing of it shows.
const READ_ALOUD: ReadonlySet<string> = new Set(['speech', 'toast', 'eulogy', 'sermon', 'wedding-vows']);
const SIGNED: ReadonlySet<string> = new Set(['news-story', 'feature', 'op-ed', 'profile', 'investigation', 'column']);
function bornWith(entryId: string, pick: 'aloud' | 'byline'): void {
  const picks: DocFormat = { ...keptOf(entryId).picks };
  if (picks[pick] === undefined) rememberExport(entryId, { picks: { ...picks, [pick]: true } });
}

export type StyleResult = { ok: true; setUp: number; renamed: number } | { ok: false; reason: 'unknown' };
/**
 * STYLE GUIDE: the Doc's own style guide is saved to its record (None clears it); the Page Setup the style sets is written onto each of the Doc's Parts (None leaves the Doc's Page Setup untouched); a Part still wearing one of
 * the style guides' own words for the sources Part (Works Cited, References, Bibliography, Sources) takes this one's. It never re-words her text.
 */
export function applyStyleGuide(entryId: string, style: DocStyle): StyleResult {
  const e = getJournalEntry(entryId);
  if (!e) return { ok: false, reason: 'unknown' };
  setDocSetting(entryId, { styleGuide: style === 'none' ? null : style });
  const set = e.projectId ? getProject(e.projectId) : null;
  const made = !!set && !isAutoSet(set) && partsOfDoc(set.id).some(p => p.id === entryId);   // a Drawer's own set holds loose pages: none of them is another's Section
  const parts = made && set ? partsOfDoc(set.id) : [];
  const ids = made ? parts.map(p => p.id) : [entryId];
  if (style === 'none') for (const id of ids) dropOwnStyleGuide(id);
  const setup = pageSetupFor(style);
  let setUp = 0;
  if (setup) for (const id of ids) if (patchSetup(id, setup)) setUp += 1;
  let renamed = 0;
  for (const p of parts) {
    if (!p.named) continue;
    const next = followStyle(p.name, style);
    if (next !== p.name && renamePart(p.id, next)) renamed += 1;
  }
  if (made && set) bringFirstPage(set.id, style);
  return { ok: true, setUp, renamed };
}

/** A GUIDE PICKED LATER BRINGS WHAT IT NEEDS (Fable, Dec 27, 5:30; the text Nick approved Nov 20: a guide changes the Parts): under MLA a Heading Block at the head, under APA and Chicago a Title Page, empty. The one the
 * last guide brought becomes it while it holds no word; a page she has written on stays as it is, and a script's Sections are never touched. A Page with no Sections keeps to itself (its own first-page buttons offer the layout). */
function bringFirstPage(docId: string, style: DocStyle): void {
  const want = style === 'mla' ? 'Heading Block' : style === 'apa' || style === 'chicago' ? 'Title Page' : null;
  const parts = partsOfDoc(docId);
  if (!want || parts.length < 2 || parts.some((p) => p.kind === 'script')) return;
  const front = parts.find((p) => specialOf({ id: p.id, name: p.named ? p.name : '', template: p.template }) === 'title');
  if (front) {
    if (front.words === 0 && front.named && /^(title page|heading block)$/i.test(front.name.trim()) && front.name.trim() !== want) renamePart(front.id, want);
    return;
  }
  const id = newPart(docId, { afterId: null, name: want, template: specialTemplate('title'), level: 0 });
  const setup = pageSetupFor(style);
  if (id && setup) patchSetup(id, setup);
}

export type SpecialResult = { ok: true; id: string; made: boolean } | { ok: false; reason: 'unknown' | 'no-doc' | 'no-sources' };
/** SPECIAL PART: one click adds the Part in its right place, named by the style guide, as a template where it is one (Title Page, Bibliography); a Part already there is found, not made twice. AP has no sources Part. */
export function addSpecialPart(entryId: string, kind: SpecialKind): SpecialResult {
  const e = getJournalEntry(entryId);
  if (!e) return { ok: false, reason: 'unknown' };
  const style = styleOf(entryId);
  const name = specialName(kind, style);
  if (name === null) return { ok: false, reason: 'no-sources' };
  const doc = ensureDoc(entryId);
  if (!doc.ok) return { ok: false, reason: 'no-doc' };
  const plan = placeSpecial(partsOfDoc(doc.docId).map(p => ({ id: p.id, name: p.named ? p.name : '', template: p.template })), kind, menuTypeOf(entryId) === 'story');
  if (plan.existing) return { ok: true, id: plan.existing, made: false };
  const id = newPart(doc.docId, { afterId: plan.afterId, name, template: specialTemplate(kind), level: 0 });
  if (!id) return { ok: false, reason: 'no-doc' };
  const setup = pageSetupFor(style);
  if (setup) patchSetup(id, setup);
  return { ok: true, id, made: true };
}

/** AN IN-WORLD DOCUMENT (PRESETS-B, Dec 24; store/storyDocs.ts): a Section of its own after the one she is on, wearing its kind; an empty plain Section takes it instead of making another. */
export function addStorySection(entryId: string, kind: StoryKind, name: string): SpecialResult {
  const e = getJournalEntry(entryId);
  if (!e) return { ok: false, reason: 'unknown' };
  const doc = ensureDoc(entryId);
  if (!doc.ok) return { ok: false, reason: 'no-doc' };
  const here = partsOfDoc(doc.docId).find((p) => p.id === entryId);
  if (here && !here.template && !(e.text ?? '').trim()) return setPartTemplate(entryId, kind) ? { ok: true, id: entryId, made: false } : { ok: false, reason: 'no-doc' };
  const id = newPart(doc.docId, { afterId: here ? entryId : null, name, template: kind, level: here?.level ?? 0 });
  return id ? { ok: true, id, made: true } : { ok: false, reason: 'no-doc' };
}

/** A SECTION FROM HER WORLD (TRUST, Dec 24; store/worldSections.ts): one of each kind a Doc, at the front after the Special Parts that lead it (the brief: "after the Title Page and Contents"); the Timeline at the
 *  back, before the sources. It is made with no words: what it shows is worked out from the Board and from what the other Sections say. */
export function addWorldSection(entryId: string, kind: 'characters' | 'places' | 'timeline' | 'map' | 'tree' | 'glossary', boardId: string, name: string): SpecialResult {
  if (!getJournalEntry(entryId)) return { ok: false, reason: 'unknown' };
  const doc = ensureDoc(entryId);
  if (!doc.ok) return { ok: false, reason: 'no-doc' };
  const parts = partsOfDoc(doc.docId);
  const have = parts.find((p) => buildsOf(getJournalEntry(p.id))?.kind === kind);
  if (have) return { ok: true, id: have.id, made: false };
  let afterId: string | null = null;
  for (const p of parts) {
    const s = specialOf({ id: p.id, name: p.named ? p.name : '', template: p.template });
    // characters and the map: after the Special Parts that lead, the map before the characters; the timeline: after every Part before the first sources, and before her Index
    const map = kind === 'characters' && buildsOf(getJournalEntry(p.id))?.kind === 'map';
    if (kind === 'timeline' || kind === 'places' || kind === 'tree' || kind === 'glossary' ? s !== 'sources' && s !== 'index' : (s && s !== 'sources' && s !== 'appendix' && s !== 'index') || map) afterId = p.id; else break;   // Places stand at the back
  }
  const id = newPart(doc.docId, { afterId, name, template: null, level: 0 });
  if (!id) return { ok: false, reason: 'no-doc' };
  const setup = pageSetupFor(styleOf(entryId));
  if (setup) patchSetup(id, setup);
  const made = getJournalEntry(id);
  if (made) saveJournalEntry({ ...made, pageSettings: { ...PAGE_SETTINGS_FALLBACK, ...made.pageSettings, builds: { kind, board: { id: boardId, at: new Date().toISOString() } } } });
  return { ok: true, id, made: true };
}

/** THE BIO, AS A SECTION OF ITS OWN (the brief: "A copy of that Page's words, without her comments and marks"), after the Characters Section; an ordinary Section from then on, with nothing linking it back. */
export function addBioSection(castId: string, bioId: string, name: string): SpecialResult {
  const bio = getJournalEntry(bioId), doc = ensureDoc(castId);
  if (!bio || !doc.ok) return { ok: false, reason: 'unknown' };
  const id = newPart(doc.docId, { afterId: castId, name, template: null, level: 0 });
  if (!id) return { ok: false, reason: 'no-doc' };
  const made = getJournalEntry(id);
  if (made) saveJournalEntry({ ...made, text: bio.text ?? '' });   // her words alone: comments and highlights are kept beside a Page's words, never in them
  return { ok: true, id, made: true };
}

export type PresetResult = { ok: true; made: string[]; reused: string | null } | { ok: false; reason: 'unknown' | 'no-doc' | 'unknown-preset' | 'wrong-kind' };
/**
 * PRESET: its Parts are added to the Doc, empty and named, and the style guide's Page Setup is set on them. In an empty Doc they BECOME the Doc (its one empty Part is the first); in a Doc with words they go AFTER hers,
 * and nothing of hers moves or changes. A screenplay preset is for a Screenplay Doc and a standard one for any other; the other way round is refused.
 */
/** `asked`: the style she is about to set (the Guide's Start, a paper asked for by its style): a preset with a list of its own under it makes that list. */
export function applyPreset(entryId: string, presetId: string, asked?: DocStyle): PresetResult {
  const preset = PRESETS.find(p => p.id === presetId);
  if (!getJournalEntry(entryId)) return { ok: false, reason: 'unknown' };
  if (!preset) return { ok: false, reason: 'unknown-preset' };
  return applyPresetOf(entryId, preset, asked);
}

/**
 * A STAGE PLAY'S PRESET (SCRIPT, Dec 24): Characters and Setting are ordinary Sections, the Title Page a Title Page, and the rest a play's script Sections. In an empty Doc its one empty script Section stays the script
 * (it takes the first act's name, never "Title Page") and the ordinary Sections go ahead of it; in a Doc with words everything goes after hers and nothing of hers changes.
 */
function applyPlay(docId: string, preset: Preset): PresetResult {
  const plain = (name: string) => !!preset.play?.plain.includes(name);
  const plan = planPreset(preset, 'none', partsOfDoc(docId).map(p => ({ id: p.id, name: p.named ? p.name : '', words: p.words, template: p.template })));
  const names = presetParts(preset, 'none');
  const seed = () => {
    const script = createEmptyScriptDoc();
    for (let i = 1; i < (preset.play?.scenes ?? 1); i++) script.scenes.push(createEmptyScriptDoc().scenes[0]);
    return { script, text: serializeScriptDoc(script) };
  };
  const hers = plan.reuse, first = hers ? names.find(n => !plain(n)) : undefined;
  if (hers && first) {
    renamePart(hers, first);
    markPlayPart(hers);
    const e = getJournalEntry(hers);   // empty, or she would not be here: the scenes a one-act opens with
    if (e && (preset.play?.scenes ?? 1) > 1) saveJournalEntry({ ...e, ...seed() });
  }
  const made: string[] = [];
  let prev: string | null = hers ? null : plan.after;
  for (const name of names) {
    if (hers && name === first) { prev = hers; continue; }
    const s = specialOf({ id: '', name, template: null });
    const id = newPart(docId, { afterId: prev, name, template: s ? specialTemplate(s) : null, level: 0, seed: plain(name) ? undefined : seed() });
    if (!id) break;
    if (!plain(name)) markPlayPart(id);
    made.push(id);
    prev = id;
  }
  return { ok: true, made, reused: hers };
}

/** The type a preset leaves on its Page: none for Blank and for a script, which is a script by its structure. */
export function typeOfPreset(presetId: string): Exclude<PageType, 'blank' | 'script'> | null {
  const type = PRESET_TYPE[presetId];
  return type && type !== 'blank' && type !== 'script' ? type : null;
}

/**
 * QUICK PRESET (PRESETS-B item 14, Nov 25): her own list of Part names, added exactly as a preset's are (the same act below: empty Parts, named; in an empty Doc they become the Doc, in a Doc with words they go after hers). The list is her words typed
 * into the one field and is NOT kept: no preset is stored, no name is remembered, and nothing is written but the Parts. The kind follows the Doc (a Screenplay Doc gets screenplay Parts). An empty list writes nothing.
 */
export function applyQuickPreset(entryId: string, text: string): PresetResult {
  const e = getJournalEntry(entryId);
  if (!e) return { ok: false, reason: 'unknown' };
  const names = parseQuickNames(text);
  if (!names.length) return { ok: true, made: [], reused: null };
  const doc = ensureDoc(entryId);
  if (!doc.ok) return { ok: false, reason: 'no-doc' };
  const isScreenplay = getProject(doc.docId)?.kind === 'screenplay' || e.pageType === 'script';
  return applyPresetOf(entryId, quickPreset(names, isScreenplay ? 'screenplay' : 'standard'));
}

function applyPresetOf(entryId: string, preset: Preset, asked?: DocStyle): PresetResult {
  const e = getJournalEntry(entryId);
  if (!e) return { ok: false, reason: 'unknown' };
  const doc = ensureDoc(entryId);
  if (!doc.ok) return { ok: false, reason: 'no-doc' };
  const isScreenplay = getProject(doc.docId)?.kind === 'screenplay' || e.pageType === 'script';
  if ((preset.kind === 'screenplay') !== isScreenplay) return { ok: false, reason: 'wrong-kind' };
  if (preset.play) return applyPlay(doc.docId, preset);
  const hadWords = partsOfDoc(doc.docId).some(p => p.words > 0);   // read before the preset adds its own: it adds none
  // a paper is born with its guide (docKinds.ts BORN_GUIDE): only on a Page with no words and no guide yet, and never over one she asked for
  const born = asked === undefined && !hadWords && !styleGuideOf(entryId) ? BORN_GUIDE[preset.id] : undefined;
  const style = asked ?? born ?? styleOf(entryId);
  const plan = planPreset(preset, style, partsOfDoc(doc.docId).map(p => ({ id: p.id, name: p.named ? p.name : '', words: p.words, template: p.template })));
  const setup = preset.kind === 'standard' ? pageSetupFor(style) : null;
  const tplOf = (name: string) => { const s = specialOf({ id: '', name, template: null }); return s ? specialTemplate(s) : null; };
  const made: string[] = [];
  // a Screenplay Doc's new Parts are screenplay pages (an empty script each), as its own pages are
  const seed = () => { const script = createEmptyScriptDoc(); return preset.kind === 'screenplay' ? { script, text: serializeScriptDoc(script) } : undefined; };
  if (plan.reuse && plan.firstName) {
    renamePart(plan.reuse, plan.firstName);
    const t = tplOf(plan.firstName);
    if (t) setPartTemplate(plan.reuse, t);
    if (setup) patchSetup(plan.reuse, setup);
  }
  // one first page: a Doc that has its Title Page or Heading Block is not given a second by the preset's own list
  const headed = partsOfDoc(doc.docId).some((p) => specialOf({ id: p.id, name: p.named ? p.name : '', template: p.template }) === 'title');
  let prev = plan.after;
  for (const name of headed ? plan.add.filter((n) => specialOf({ id: '', name: n, template: null }) !== 'title') : plan.add) {
    const id = newPart(doc.docId, { afterId: prev, name, template: tplOf(name), level: 0, seed: seed() });
    if (!id) break;
    if (setup) patchSetup(id, setup);
    made.push(id);
    prev = id;
  }
  // Session Notes: the one preset that says what the Doc IS, so the action at its Sections' head can know it (a new value of the Doc's kind; Nick, Dec 9)
  const set = preset.docKind ? getProject(doc.docId) : null;
  if (set && preset.docKind) saveProject({ ...set, kind: preset.docKind });
  // a preset of the app's gives the Page its type (Fable, Dec 22, 8:10 pm; INK's table): her menus follow the door she used. A preset never takes a type away (8:58 pm): it gives one to an empty Page, or to a Page
  // that has none; on a Page with words of hers and a type it adds its Sections and leaves the type alone (Page Settings' Type row changes it). Blank and script give none; her typed list is not in the table
  const type = typeOfPreset(preset.id);
  if (type && (!hadWords || !menuTypeOf(entryId))) setDocSetting(entryId, { menuType: type });
  if (born) setDocSetting(entryId, { styleGuide: born });
  if (!hadWords && READ_ALOUD.has(preset.id)) bornWith(entryId, 'aloud');
  if (!hadWords && SIGNED.has(preset.id)) bornWith(entryId, 'byline');
  return { ok: true, made, reused: plan.reuse };
}

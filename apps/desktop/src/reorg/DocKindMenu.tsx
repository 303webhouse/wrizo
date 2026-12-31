import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import type { KeyboardEvent as ReactKeyboardEvent } from 'react';
import type { JournalEntry, StyleGuide } from '../types';
import { useDeskLexicon } from '../store/deskLexicon';
import { flushNow, getJournalEntry, getProject, subscribe } from '../store/persistence';
import { applyPreset, applyQuickPreset, addSpecialPart, addStorySection, addWorldSection } from './docKindActs';
import { STORY_KINDS, type StoryKind } from '../store/storyDocs';
import { useNavigate } from 'react-router-dom';
import { routeForEntry } from '../store/routeForEntry';
import { wantPartFocus } from './partFocus';
import { StoryArt } from './storyArt';
import { projectOfEntry } from './railData';
import { worldIn } from './world/worldData';
import { castOf } from '../store/cast';
import { eventsOf } from '../store/worldTimeline';
import { heldLand, placeSign } from '../store/placeSigns';
import { kindedCards } from '../store/storyBible';
import { liveBoxes } from '../store/boxTombstones';
import { PRESETS, QUICK_MAX, parseQuickNames, presetHere, specialName, type DocStyle, type PresetGroup, type SpecialKind } from './docKinds';
import { PRESET_NOTES } from './presetNotes';
import { PresetNoteButton } from './PresetNote';
import { menuTypeOf, styleGuideOf } from './docSettings';

// ONE PLUS (the menu review, piece F; Nick's yes, Dec 25): "Sections has one +, with the special ones and From a Preset behind it." The Presets button on the heading and the Special Sections button are
// gone (rule 5: "Presets" and "Special Sections" stop being door words). Where a New button stands (New Section, New Scene) this is the small mark beside it; where none does (Revise) it is the + itself.
// The history of what it replaces:
// TWO DOORS IN PLACE OF THE KIND BOX (Fable, Dec 22, 8:26 pm; picture 09; round 2 section 6): PRESETS is a button on the Sections heading, SPECIAL SECTIONS a button beside New Section; the box that wore the
// Doc's kind is gone, the Style Guide lives on the Text tab (./StyleSection.tsx on a Paper and an Article, ./StyleGuideRow.tsx in Page Settings elsewhere), and the old Presets list at the foot of Text goes for
// every Page (./frontTabs.ts), so the page's own shapes are the first group of Presets in every theme. What follows is the history of the box these two replace.
// THE DOC'S KIND AT THE HEAD OF THE PARTS TAB (the Team B restyle, slice 2; Nick, Nov 20, 1A: "the head of the Front menu's PARTS tab shows the
// Doc's kind ... the head is a toggle menu"; Decision 1: Research is a Standard Doc with a preset, so the kinds today are Standard and Screenplay;
// the stage menus, draft 3: "At the head in BUILD and EDIT: the Doc's kind. It opens Style Guide (MLA · APA · Chicago · AP), Presets, Page Setup
// and Special Parts"; Fable's cut: "its menu holds what exists today"). Every act is one that exists: the style guide is the page's own setting
// through the host's act (the Front menu's); Page Setup is today's zone; a Special Part is INK's newPart with today's template, in its place (a
// Title Page first, a Bibliography last); Presets are today's templates for the Part she is on. The menu drops down inside the drawer: the page
// never moves.
// THE ACTS ARE INK'S (Fable, Nov 20, 4:15 pm; the approved draft claude/wrizors/kind-menu-presets-draft.md): Style Guide is the DOC's own (None, MLA, APA, Chicago, AP: saved in its record, its Page Setup set on every Part, the sources
// Part named by the style); Special Parts are six, each in its right place; Presets are the draft's 18 (the Parts, empty and named, in an empty Doc or after hers). Every act is reorg/docKindActs.ts; this file is the shell and the words. Escape closes it and gives the focus back; a press outside closes it.

/** What the page's host used to lend the menu (today's per-page style guide and templates). Kept so the host's call stays as it is; the acts are the Doc's own now (docKindActs.ts) and read none of it,
 *  but the TEMPLATES (bug #116): in Arbor the Front menu takes them off FORMAT because they live here, so on a prose page this menu offers the host's own rows and acts. */
export interface DocMenuHost {
  styleGuide?: StyleGuide;
  onPickStyleGuide?: (next: StyleGuide) => void;
  templates?: { key: string; label: string; selected?: boolean; onApply: () => void }[];
}
const STORY_NAME: Record<StoryKind, 'storyLetter' | 'storyNewspaper' | 'storyLog' | 'storyTelegram'> = { letter: 'storyLetter', newspaper: 'storyNewspaper', log: 'storyLog', telegram: 'storyTelegram' };
/** A New row the caller lends the list (a script's New Act). */
export interface DocMenuExtra { key: string; label: string; attrs: Record<string, string>; run: () => void }
const SPECIALS: readonly SpecialKind[] = ['title', 'abstract', 'toc', 'ack', 'sources', 'appendix', 'index'];
// a story is offered a book's pages, in a book's order (Fable, Dec 26)
const BOOK_SPECIALS: readonly SpecialKind[] = ['title', 'copyright', 'dedication', 'epigraph', 'toc', 'ack', 'about', 'sources', 'appendix', 'index'];
const GROUPS: readonly PresetGroup[] = ['academic', 'business', 'web', 'creative', 'everyday', 'screenplay', 'stage'];
/** her Page's own family first, as in the Plan's list: a story's opened on Academic (Fable, Dec 25) */
const LEAD_GROUP: Readonly<Record<string, PresetGroup>> = { paper: 'academic', work: 'business', article: 'web' };
const groupsFor = (kind: string | null): readonly PresetGroup[] => { const lead = LEAD_GROUP[kind ?? ''] ?? 'creative'; return [lead, ...GROUPS.filter((g) => g !== lead)]; };
const GROUP_WORD = { academic: 'reorgPresetGroupAcademic', business: 'reorgPresetGroupBusiness', web: 'reorgPresetGroupWeb', creative: 'reorgPresetGroupCreative', stage: 'reorgPresetGroupStage', everyday: 'reorgPresetGroupEveryday', screenplay: 'reorgPresetGroupScreenplay' } as const;

export function DocKindMenu({ entry, host, beforeWrite, alone, extra, without }: { entry: JournalEntry; docId: string | null; host?: DocMenuHost; beforeWrite: () => void; /** no New button stands beside it */ alone?: boolean; extra?: DocMenuExtra[]; /** special ones not to offer: a script that has its Title Page */ without?: SpecialKind[] }) {
  const { t } = useDeskLexicon();
  const [open, setOpen] = useState(false);
  // From a Preset turns down inside the list, and is shut again each time the list opens
  const [presets, setPresets] = useState(false);
  // a script's row stands at the foot of its list: with little room under it the list opens upward
  const [up, setUp] = useState(false);
  // QUICK PRESET (item 14): the one field's text lives here and nowhere else (never stored); it is gone when the Presets list closes
  const [quickOpen, setQuickOpen] = useState(false);
  const [quickText, setQuickText] = useState('');
  const wrap = useRef<HTMLDivElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);
  // a real script only: an ordinary Page's stored 'screenplay' label never made it one (Fable, Dec 22)
  const screenplay = entry.pageType === 'script';
  // a letter or a ship's log out of the story is no part of a paper, of work or of an article (Fable, Dec 31)
  const type = menuTypeOf(entry.id), tells = !screenplay && type !== 'paper' && type !== 'work' && type !== 'article';
  // a preset that gives its Page a kind of its own ("Session Notes") is not offered on a screenplay Project: the new kind would take the screenplay away (Fable, Dec 9)
  const keepsKind = !!entry.projectId && getProject(entry.projectId)?.kind === 'screenplay';
  const close = (focus: boolean) => { setOpen(false); if (focus) toggle.current?.focus(); };

  useEffect(() => { if (!open) setPresets(false); if (!open || !presets) { setQuickOpen(false); setQuickText(''); } }, [open, presets]);
  useEffect(() => {
    if (!open) return;
    const press = (e: PointerEvent) => { if (wrap.current && !wrap.current.contains(e.target as Node)) setOpen(false); };
    document.addEventListener('pointerdown', press, true);
    return () => document.removeEventListener('pointerdown', press, true);
  }, [open]);

  // bug #116: the host's own ready-made rows, on a PROSE page (an empty page takes one in place; a page with words opens a new page). Not on a screenplay, and not its Screenplay row on prose: each would be
  // the one-click kind change Nick's 1A retired (Fable, Nov 23, 7:28 pm). In every theme now that the Text tab's list is gone (it was Arbor's and Flux's alone: frontKindHead).
  const templates = !screenplay ? (host?.templates ?? []).filter((r) => r.key !== 'screenplay') : [];
  // the Doc's own style guide (its record, else the page's own), followed live: it names the sources Part
  const guide: DocStyle = useSyncExternalStore(subscribe, () => styleGuideOf(entry.id) ?? 'none');
  const act = (run: () => void) => { beforeWrite(); run(); flushNow(); close(true); };
  // an in-world document is for writing in: she goes to it (her move, so the menu keeps its place)
  const navigate = useNavigate();
  const story = (kind: StoryKind) => act(() => {
    const made = addStorySection(entry.id, kind, t(STORY_NAME[kind]));
    const target = made.ok && made.id !== entry.id ? getJournalEntry(made.id) : null;
    if (target) { flushNow(); wantPartFocus(target.id); navigate(routeForEntry(target)); }
  });
  // FROM YOUR WORLD (TRUST, Dec 24; store/worldSections.ts): only what her Project has a Board for, and never on a Script
  const fromWorld = ((): { people: { id: string; n: number } | null; time: { id: string; n: number } | null; map: { id: string; n: number } | null; sites: { id: string; n: number } | null; words: { id: string; n: number } | null } => {
    const scope = open && !screenplay ? projectOfEntry(entry) : null;
    if (!scope) return { people: null, time: null, map: null, sites: null, words: null };
    const { boards, room } = worldIn(scope, t);
    const people = boards.find((b) => b.id === room.people.board), time = boards.find((b) => b.id === room.timeline.board);
    // a Map is offered once its Board has a land to draw; its count is the places that stand on it
    const chart = boards.find((b) => b.id === room.map.board), land = chart ? liveBoxes(chart.boxes) : [];
    const places = land.filter((x) => { const sign = placeSign(land, x); return !!sign && sign.kind !== 'words'; }).length;
    // Places are read from the Board that holds the most of her Place Cards (the Map's, or one she keeps them on)
    // the Glossary is read from the Board that holds the most of her Word Cards
    const words = boards.map((b) => ({ id: b.id, n: kindedCards(b).filter((c) => c.kind === 'word').length })).filter((x) => x.n > 0).sort((a, b) => b.n - a.n)[0] ?? null;
    const sites = boards.map((b) => ({ id: b.id, n: castOf(b, [], {}, [b], new Set(), 'place').length })).filter((x) => x.n > 0 && kindedCards(boards.find((b) => b.id === x.id)!).some((c) => c.kind === 'place')).sort((a, b) => b.n - a.n)[0] ?? null;
    return { people: people ? { id: people.id, n: castOf(people, []).length } : null, time: time ? { id: time.id, n: eventsOf(liveBoxes(time.boxes), { event: t('eventKind'), when: t('eventFieldWhen') }).length } : null, map: chart && heldLand(land) ? { id: chart.id, n: places } : null, sites, words };
  })();
  const peopleBoard = fromWorld.people, timeBoard = fromWorld.time, mapBoard = fromWorld.map, placeBoard = fromWorld.sites, wordBoard = fromWorld.words;

  // (shut, its button lets Esc go on to the menu it stands in: it took every Esc after the first, and she could not get back to her words by the keys. NOMAD, Dec 26)
  const onKey = (e: ReactKeyboardEvent) => { if (e.key === 'Escape' && open) { e.preventDefault(); e.stopPropagation(); close(true); } };
  const word = t('partsMore');
  return (
    <div className="reorg-dockind" data-door="more" data-up={up ? '' : undefined} ref={wrap} onKeyDown={onKey}>
      <button type="button" ref={toggle} className="reorg-dockind-btn" data-doc-menu-item="special" aria-haspopup="true" aria-expanded={open ? 'true' : 'false'} aria-label={word} title={word}
        onClick={() => { setUp(window.innerHeight - (toggle.current?.getBoundingClientRect().bottom ?? 0) < 260); setOpen((o) => !o); }}>
        <span aria-hidden="true">{alone ? '+' : '▾'}</span>
      </button>
      {open && (
        <div className="reorg-dockind-menu" data-doc-menu="" data-drawn="" role="group" aria-label={word}>
          <div className="reorg-dockind-item">
                <div className="reorg-dockind-sub" data-doc-sub="special">
                  {extra?.map((x) => <button key={x.key} type="button" {...x.attrs} onClick={() => act(x.run)}>{x.label}</button>)}
                  {(menuTypeOf(entry.id) === 'story' ? BOOK_SPECIALS : SPECIALS).filter((k) => (!screenplay || k === 'title') && !without?.includes(k) && specialName(k, guide) !== null).map((k) => (
                    <button key={k} type="button" data-special-pick={k} onClick={() => act(() => { addSpecialPart(entry.id, k); })}>{specialName(k, guide)}</button>
                  ))}
                  {/* IN THE STORY (PRESETS-B, Dec 24): Sections that look like things out of the story, each a small picture of its page and its name */}
                  {tells && <div className="reorg-dockind-world" data-story-head="">{t('storyGroup')}</div>}
                  {tells && STORY_KINDS.map((k) => (
                    <button key={k} type="button" className="reorg-dockind-story" data-story-pick={k} onClick={() => story(k)}>
                      <StoryArt kind={k} /><span>{t(STORY_NAME[k])}</span>
                    </button>
                  ))}
                  {(mapBoard || peopleBoard || timeBoard || placeBoard || wordBoard) && <div className="reorg-dockind-world" data-world-head="">{t('worldFrom')}</div>}
                  {mapBoard && (
                    <button type="button" data-world-pick="map" onClick={() => act(() => { addWorldSection(entry.id, 'map', mapBoard.id, t('worldMapName')); })}>
                      <span>{t('worldMapName')}</span><span className="reorg-dockind-count">{(mapBoard.n === 1 ? t('worldPlacesOne') : t('worldPlacesMany')).replace('{n}', String(mapBoard.n))}</span>
                    </button>
                  )}
                  {peopleBoard && (
                    <button type="button" data-world-pick="characters" onClick={() => act(() => { addWorldSection(entry.id, 'characters', peopleBoard.id, t('worldCharacters')); })}>
                      <span>{t('worldCharacters')}</span><span className="reorg-dockind-count">{(peopleBoard.n === 1 ? t('worldPeopleOne') : t('worldPeopleMany')).replace('{n}', String(peopleBoard.n))}</span>
                    </button>
                  )}
                  {placeBoard && (
                    <button type="button" data-world-pick="places" onClick={() => act(() => { addWorldSection(entry.id, 'places', placeBoard.id, t('worldPlacesName')); })}>
                      <span>{t('worldPlacesName')}</span><span className="reorg-dockind-count">{(placeBoard.n === 1 ? t('worldPlacesOne') : t('worldPlacesMany')).replace('{n}', String(placeBoard.n))}</span>
                    </button>
                  )}
                  {peopleBoard && peopleBoard.n > 1 && (
                    <button type="button" data-world-pick="tree" onClick={() => act(() => { addWorldSection(entry.id, 'tree', peopleBoard.id, t('worldTreeName')); })}>
                      <span>{t('worldTreeName')}</span><span className="reorg-dockind-count">{t('worldPeopleMany').replace('{n}', String(peopleBoard.n))}</span>
                    </button>
                  )}
                  {wordBoard && (
                    <button type="button" data-world-pick="glossary" onClick={() => act(() => { addWorldSection(entry.id, 'glossary', wordBoard.id, t('worldGlossary')); })}>
                      <span>{t('worldGlossary')}</span><span className="reorg-dockind-count">{(wordBoard.n === 1 ? t('worldWordsOne') : t('worldWordsMany')).replace('{n}', String(wordBoard.n))}</span>
                    </button>
                  )}
                  {timeBoard && (
                    <button type="button" data-world-pick="timeline" onClick={() => act(() => { addWorldSection(entry.id, 'timeline', timeBoard.id, t('worldTimeline')); })}>
                      <span>{t('worldTimeline')}</span><span className="reorg-dockind-count">{(timeBoard.n === 1 ? t('worldEventsOne') : t('worldEventsMany')).replace('{n}', String(timeBoard.n))}</span>
                    </button>
                  )}
                </div>
              {/* the foot, under the list's one line: what fills the Page that is open (rule 5) */}
              <button type="button" className="reorg-dockind-from" data-doc-kind="" aria-expanded={presets ? 'true' : 'false'} onClick={() => setPresets((o) => !o)}>
                <span>{t('partsFromPreset')}</span><span className="reorg-dockind-caret reorg-turn" data-turned={presets ? '' : undefined} aria-hidden="true">›</span>
              </button>
              {presets && (
                <div className="reorg-dockind-sub" data-doc-sub="presets">
                  {/* QUICK PRESET (PRESETS-B item 14; words PROPOSED): the top of the list. Her own Part names, one per line, added the way a preset's are; the list is not kept. */}
                  <button type="button" data-quick-preset="" aria-expanded={quickOpen ? 'true' : 'false'} onClick={() => setQuickOpen((o) => !o)}>{t('reorgQuickPreset')}</button>
                  {quickOpen && (() => {
                    const names = parseQuickNames(quickText);
                    const add = () => { if (names.length) act(() => { applyQuickPreset(entry.id, quickText); }); };
                    return (
                      <div className="reorg-dockind-quick" data-quick-form="" role="group" aria-label={t('reorgQuickPreset')}>
                        <label className="reorg-dockind-quick-label" htmlFor="reorg-quick-names">{t('reorgQuickPresetLabel')}</label>
                        <textarea id="reorg-quick-names" className="reorg-dockind-quick-field" data-quick-names="" rows={4} autoFocus value={quickText} placeholder={t('reorgQuickPresetPlaceholder')}
                          onChange={(e) => setQuickText(e.target.value)}
                          onKeyDown={(e) => { if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') { e.preventDefault(); add(); } }} />
                        <div className="reorg-dockind-quick-note" data-quick-note="">{t('reorgQuickPresetHint')}</div>
                        <div className="reorg-dockind-quick-note" data-quick-count="" aria-live="polite">{names.length === QUICK_MAX ? t('reorgQuickPresetMax').replace('{n}', String(QUICK_MAX)) : t(names.length === 1 ? 'reorgQuickPresetOne' : 'reorgQuickPresetMany').replace('{n}', String(names.length))}</div>
                        <div className="reorg-dockind-quick-act">
                          <button type="button" data-quick-add="" disabled={names.length === 0} onClick={add}>{t('reorgQuickPresetAdd')}</button>
                          <button type="button" data-quick-cancel="" onClick={() => setQuickOpen(false)}>{t('reorgQuickPresetCancel')}</button>
                        </div>
                      </div>
                    );
                  })()}
                  {templates.length > 0 && (
                    <div className="reorg-dockind-group" data-doc-sub="templates" role="group" aria-label={t('railTemplates')}>
                      {templates.map((r) => (
                        <button key={r.key} type="button" data-template={r.key} aria-pressed={r.selected ? 'true' : 'false'} onClick={() => act(r.onApply)}>{r.label}</button>
                      ))}
                    </div>
                  )}
                  {groupsFor(menuTypeOf(entry.id)).filter((g) => PRESETS.some((p) => p.group === g && (p.kind === 'screenplay') === screenplay)).map((g) => (
                    <div key={g} className="reorg-dockind-group" data-preset-group={g} role="group" aria-label={t(GROUP_WORD[g])}>
                      <div className="reorg-dockind-grouphead">{t(GROUP_WORD[g])}</div>
                      {PRESETS.filter((p) => p.group === g && presetHere(p.id) && !(p.docKind && keepsKind)).map((p) => {
                        const pick = <button key={p.id} type="button" data-preset-pick={p.id} onClick={() => act(() => { applyPreset(entry.id, p.id); })}>{p.label}</button>;
                        // the new presets carry a "?" (presetNotes.ts); the live ones stay as they were, a lone button
                        const note = PRESET_NOTES[p.id];
                        return note ? <span key={p.id} className="reorg-dockind-prow" data-preset-row={p.id}>{pick}<PresetNoteButton id={p.id} name={p.label} note={note} /></span> : pick;
                      })}
                    </div>
                  ))}
                </div>
              )}
          </div>
        </div>
      )}
    </div>
  );
}

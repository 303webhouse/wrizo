import { askTemplates } from './templateAsk';
import { specialOf } from './docKinds';
import { fillsItself } from '../store/fillsItself';
import { buildsOf, buildsWorld } from '../store/worldSections';
import { TimelineShows } from './TimelineShows';
import { MapShows } from './MapShows';
import { TreeShows } from './TreeShows';
import { styleGuideOf } from './docSettings';
import { citeRuns, joinNotes } from '../store/citeMarks';
import { citeNoteWords, sourceCards } from '../store/citePrinter';
import { titleOffers } from '../store/titleTemplates';
import { layoutStyleFor } from '../store/references';
import { useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore, type CSSProperties, type KeyboardEvent as ReactKeyboardEvent } from 'react';
import type { DragEvent } from 'react';
import { closeContextMenu, openContextMenu, useOpenContextMenu, type ContextMenuItem } from '../store/contextMenu';
import { InkTip } from '../components/ink/InkTip';
import { useStoryOn } from './story/storyGate';
import { isSessionSection } from './story/sessionStory';
import { askStory } from './story/storyStore';
import { MoveMark, TrashMark } from './menuMarks';
import { WhatShows } from './WhatShows';
import { SHOW_SECTIONS } from './worldDoor';
import { requestDelete } from '../store/deleteGate';
import { isUndoKey, noteOpen, setTrashNote, useTrashNote, whenOpen } from './trashNote';
import { useNavigate } from 'react-router-dom';
import type { JournalEntry } from '../types';
import { useDeskLexicon } from '../store/deskLexicon';
import { flushNow, getJournalEntry, isAutoSet, isUnborn, removePageLink, softDeleteEntry, subscribe } from '../store/persistence';
import { useUnborn } from '../components/UnbornSurface';
import { routeForEntry } from '../store/routeForEntry';
import { unbornHref } from '../store/unbornPage';
import { partsOfDoc, type PartRow } from './partsSeam';
import { wantPartFocus } from './partFocus';
import { markersIn, readNotes, type NoteKind } from './footnotes';
import { putNotesBack, switchSections, type NoteTexts } from './noteActs';
import { pageTypeStyle } from '../store/fontRoster';
import { wantNote } from './noteJump';
import { bringInSightSoon } from './inSight';
import { movingToSection, NEW_SECTION, takeSectionName, wantSectionName } from './menuCarry';
import {
  ensureDoc, isPartColor, joinPart, movePart, orderShape, partById, partsOfDoc as inkPartsOf, putBackParts, restoreOrder, runOf, setPartColor, setPartLevel, trashFacts, trashToken, undoJoin, undoSplit, MAX_PART_LEVEL, PART_COLORS,
  type JoinToken, type OrderShape, type PartColor, type SplitToken,
} from './parts';
import { SceneList, isSceneDrag, readSceneDrag } from './SceneList';
import { BoardScene } from './BoardScene';
import { plansOn } from '../store/plansGate';
import { useTheme } from '../store/theme';
import { adoptOpenScript, goOpenScript, wantJump } from './search/openScript';
import { openedScenes, rememberScenes } from './sceneFold';
import { moveScene, sectionScenes, undoSceneMove, type SceneMove } from '../store/scriptScenes';
import { scriptFormOf } from '../store/scriptMetrics';
import { scenePages } from '../store/scriptWhole';
import { useSceneHere } from '../store/scriptHere';
import { assetDragFromDoc, assetTitle, connectAssetToPart, isAssetDrag, readAssetDrag } from './assetConnect';
import { bandAt, isPartDrag, makeDrop, planDrop, DWELL_MS, PART_DRAG, type Band, type DropKind, type Refusal } from './partDrag';
import { SLOT_WORD, slotLetter } from './colourSlots';
import { ColourPicker } from './ColourPicker';
import { customVars, useDocScheme } from './colourScheme';
import { assetCountOf } from './partAssets';
import { titleHere } from './sectionAskHere';
import { focusAssetsPart } from './backMenu/assetsFocus';
import { DocKindMenu, type DocMenuHost } from './DocKindMenu';
import { HeadTool } from './edge/PageEdge';

// THE FRONT MENU'S PARTS TAB (plan step 3.2; the prototype's frontMenu PARTS rows, frame P2-13A). Every Part of the Doc she is in, in her order
// (reorg/partsSeam.ts over INK's reorg/parts.ts): its number, its colour tag (its slot's letter on its colour; no colour, an empty place of the
// same size), its name (or its first words), its words, the one she is on marked, and a Part one or two levels in drawn further in. A row opens
// that Part the way every list in the app opens a page (save, then go), so the left rail's return chip brings her back. A one-Part Doc lists its
// one Part ("Part 1", Fable's ruling A, Nov 14).
//
// #150 (Nick, Nov 28): a movable row has one grip at its left edge; it is dragged by the grip too, or moved from the keyboard with Alt+Up and Alt+Down (in BUILD, Alt+Right and Alt+Left nest
// and unnest); each of those moves, and a drag's, is undone from the line that says it.
//
// THE TOOLS (Fable, Nov 19 9:20 pm; what each stage offers is the stage table, accepted as drawn on Nick's walk, Nov 20): SPRINT "New part" only;
// BUILD "New part", "Split here" and each row's menu (up, down, in, out, join, colour); EDIT "Split here" and each row's menu without the levels.
// No `stage` (the top rail's drop) is the plain list. Every write is INK's (reorg/parts.ts): nothing here writes a word itself. "New part" opens a
// fresh page filed last in the Doc and stores nothing until her first word (PB1); on a page that is not yet a Doc of its own, INK's ensureDoc
// makes it one first. "Split here" is the host's (it owns the caret and her unsaved words). A split or a join can be undone from the line under
// the tools while she stays here (INK's undo refuses when either side changed since).

/** The route state a join of the open Part travels in: the id of the Part to join onto the page that receives it. */
export const REORG_JOIN_STATE = 'reorgJoinPart';

const fill = (s: string, vals: Record<string, string | number>): string => s.replace(/\{(\w+)\}/g, (m, k: string) => (k in vals ? String(vals[k]) : m));

export type PartsStage = 'sprint' | 'build' | 'edit';
/** How far from a row's left edge a press counts as the brass bar's (the bar is 3px; a finger's or a pointer's slack around it). */
const BAR_ZONE = 10;
/** What the host lends the list: its own flush (her unsaved words reach the store before a write that touches them) and, on a prose page,
 *  the split at her caret. */
export interface PartsHost {
  flush: () => void;
  /** `moved`: a screenplay's split cuts at a scene, and says the slugline the new Part starts with */
  splitHere?: () => { ok: true; token: SplitToken; moved?: string } | { ok: false; why: 'caret' | 'text' };
  /** a screenplay: a blank scene heading at the open Section's end, with her caret in it */
  newScene?: () => void;
}

// THE TEAM B RESTYLE (slice 1, Nov 20): a Part's colour is a SLOT (Fable's ruling; INK's PART_COLORS), named by Machina's tags (Outline, Pale, Blue,
// Yellow, Mid, Solid: reorg/colourSlots.ts SLOT_WORD, the Assets tab's own names) and drawn by the same tokens; its tag reads the SLOT's letter
// ("a label first, the colour second", Nick, Nov 11), so a Part and its assets read as one thread.

// THE TEAM B RESTYLE (slice 2, Nov 20): in BUILD and EDIT the Doc's kind heads the tab (./DocKindMenu.tsx); "New Part" stays the zone's one main
// act, and Split, Move, Merge and Nest / Unnest for the Part she is on sit in "Structure", closed by default (1D; the row menus keep them too, "also
// in the Structure section"); the Part she is on wears the brass bar only on a default colour (1C; all six slots are the defaults until the picker
// arrives) and its tile's tint when it has one; each Part with assets carries its link badge (Decision 2), the count of its Assets tab's rows, which
// POLISH wires to open the Assets tab at that Part.
/** Whether an empty Section has buttons to offer: a Title Page whose style guide has templates, or a sources Section whose style keeps a list. */
function offersTemplates(p: { id: string; name: string }): boolean {
  const special = specialOf({ id: p.id, name: p.name, template: partById(p.id)?.template ?? null });
  const style = styleGuideOf(p.id) ?? 'none';
  return special === 'title' ? titleOffers(style).length > 0 : special === 'sources' && !!layoutStyleFor(style);
}

/** A Section's words, "93 words", or "Not begun", as the rail's list says it (Fable, Dec 26: a list says no zeros): in Nomad's small menu the number alone (nomad-walk.css), so its name has the room; said whole to a screen reader and under the pointer. */
function PartWords({ n, said, none = '' }: { n: number; said: string; none?: string }) {
  if (n === 0) return <span className="reorg-parts-words" data-none=""><span className="reorg-parts-words-w">{none}</span></span>;
  const i = said.indexOf(String(n));
  return i !== 0 ? <span className="reorg-parts-words">{said}</span> : <span className="reorg-parts-words" aria-label={said} title={said}>{n}<span className="reorg-parts-words-w">{said.slice(String(n).length)}</span></span>;
}

export function PartsList({ entry, beforeLeave, stage = null, host, docMenu, foot }: { entry: JournalEntry; beforeLeave?: () => void; stage?: PartsStage | null; host?: PartsHost; docMenu?: DocMenuHost; /** the list under the crumb ends with New Section (Fable, Dec 25) */ foot?: boolean }) {
  const { t } = useDeskLexicon();
  const storyOn = useStoryOn();
  const navigate = useNavigate();
  // follows the store (a rename in the top rail, a pull, a tool's write), never her keystrokes: the signature changes only with what the list draws
  useSyncExternalStore(subscribe, () => {
    const latest = getJournalEntry(entry.id) ?? entry;
    return partsOfDoc(latest).parts.map((p) => `${p.id}:${titleHere(p.id) ?? ''}:${p.name}:${p.words}:${p.level}:${p.color ?? ''}:${assetCountOf(p.id)}:${stage && p.kind === 'script' ? JSON.stringify(sectionScenes(p.id)) : ''}:${stage === 'build' || stage === 'edit' ? JSON.stringify(readNotes(getJournalEntry(p.id)?.text ?? '').notes) : ''}`).join('\u0001');
  });
  const [structOpen, setStructOpen] = useState(false);
  const theme = useTheme();
  const [boarding, setBoarding] = useState<{ sectionId: string; sceneId: string } | null>(null);   // Board This Scene's window
  const latest = getJournalEntry(entry.id) ?? entry;
  const { doc, parts, here } = partsOfDoc(latest);
  const ctx = useOpenContextMenu();   // a row's menu is the one right-click (rowMenu below)
  const pressedOpen = useRef<string | null>(null);   // the ⋯ pressed while its own menu stood: that press shuts it
  const foldRef = useRef<HTMLSpanElement>(null);      // the Structure fold's four moves, the same
  // COLOUR B (Nick, Nov 21 3:30 pm): the picker, open on one Part (./ColourPicker.tsx); the scheme, in memory (./colourScheme.ts)
  const [picker, setPicker] = useState<{ id: string; at: { left: number; top: number } } | null>(null);
  const scheme = useDocScheme(entry.id);
  const openPicker = (id: string, el: Element) => { const r = el.getBoundingClientRect(); closeContextMenu(); setPicker({ id, at: { left: Math.round(r.left), top: Math.round(r.bottom + 4) } }); };
  const [said, setSaid] = useState<string | null>(null);
  const sceneHere = useSceneHere(entry.id);
  const [undo, setUndo] = useState<{ kind: 'split'; token: SplitToken } | { kind: 'join'; token: JoinToken } | { kind: 'order'; shape: OrderShape } | { kind: 'scene'; token: SceneMove } | { kind: 'notes'; texts: NoteTexts } | null>(null);
  const [notesOpen, setNotesOpen] = useState(true);
  const listRef = useRef<HTMLElement>(null);

  const menus = stage === 'build' || stage === 'edit';
  const canNew = stage === 'sprint' || stage === 'build';
  const canSplit = (stage === 'build' || stage === 'edit') && !!host?.splitHere;
  const docId = doc.set && !isAutoSet(doc.set) ? doc.set.id : null;
  const save = () => { if (host) host.flush(); else flushNow(); };
  const trashNote = useTrashNote(docId);   // the line after a Section went to the Trash (./trashNote.ts); it outlives this list when the page swaps
  const say = (s: string | null, u: typeof undo = null) => { setSaid(s); setUndo(u); setTrashNote(null); };

  const open = (id: string) => {
    if (id === latest.id) return;
    const target = getJournalEntry(id);
    if (!target) return;
    // the top rail's drop hands in the host's flush (her typing first); the Front menu's tab needs none (the press there blurs the editor)
    if (beforeLeave) beforeLeave(); else save();
    wantPartFocus(id);   // her own move: the Part that opens takes her caret (reorg/partFocus.ts, bug R1)
    navigate(routeForEntry(target));
  };
  // AN ASSET ONTO A PART (reorg/assetConnect.ts): a row takes a drag of the Assets tab's own type and nothing else; the line below the list says
  // what happened (role status), with Undo when a connection was made. The list grows inside the drawer: the page never moves.
  const [over, setOver] = useState<string | null>(null);
  const [line, setLine] = useState<{ text: string; undo?: () => void } | null>(null);
  useEffect(() => { setLine(null); setOver(null); }, [latest.id]);
  const partWord = (p: { n: number; name: string }) => (parts.length > 1 ? (p.name || t('reorgUntitled')) : fill(t('reorgPartN'), { n: p.n }));
  const onOver = (id: string) => (e: DragEvent) => {
    if (sceneOver(id, e)) return;
    if (partOver(id, e)) return;
    if (!isAssetDrag(e.dataTransfer)) return;
    e.preventDefault();
    e.dataTransfer.dropEffect = 'link';
    if (over !== id) setOver(id);
  };
  const onDrop = (p: PartRow) => (e: DragEvent) => {
    setOver(null);
    if (sceneDrop(p, e)) return;
    if (partDrop(p, e)) return;
    if (!isAssetDrag(e.dataTransfer)) return;
    e.preventDefault();
    const asset = readAssetDrag(e.dataTransfer);
    if (!asset) return;
    const vals = { title: assetTitle(asset) || t('reorgUntitled'), part: partWord(p) };
    // from the Doc's own list, her own Part is a real connection too (her Part's list is not where it came from)
    const r = connectAssetToPart(p.id, asset, assetDragFromDoc(e.dataTransfer) ? undefined : latest.id);
    if (r.made === 'link') { const id = r.linkId; setLine({ text: fill(t('reorgConnectedLine'), vals), undo: () => { removePageLink(id); } }); }
    else setLine({ text: fill(t(r.made === 'already' ? 'reorgAlreadyConnected' : 'reorgConnectRefused'), vals) });
  };
  const refusal = (reason: string) => t(reason === 'carries' ? 'reorgPartJoinCarries' : reason === 'not-text' ? 'reorgPartJoinScript' : 'reorgPartJoinNo');
  // DRAG TO MOVE, MERGE AND NEST (reorg plan v2.1 §3b, ARBOR item 1; ./partDrag.ts): a row is dragged in BUILD and EDIT on a Doc of its own; the
  // row under the pointer names the act (data-drop, and its words for nest, merge and a refusal) and the release makes it through INK's acts.
  // Nesting is BUILD's (the row menu's In / Out are); a merge arms only on a dwell. The drawer holds the list: the page never moves.
  const canDrag = menus && !!docId;
  const dragRef = useRef<string | null>(null);
  // THE HANDLE (P2, Nick's word; Fable, Nov 21 12:10 am): a Part is dragged by its tile, or by the brass bar on the Part she is on; the rest of the row
  // stays for clicking and renaming. The bar is the row's ::before (no element of its own), so the press is read where it lands: on the tile, or within
  // BAR_ZONE of the row's left edge on the Part she is on. A drag begun anywhere else is cancelled before it starts.
  const armRef = useRef<string | null>(null);
  const onRowPress = (p: PartRow, on: boolean) => (e: React.PointerEvent<HTMLButtonElement>) => {
    const onTile = !!(e.target as Element).closest?.('.reorg-parts-tag, [data-row-grip]');
    const onBar = on && e.clientX - e.currentTarget.getBoundingClientRect().left < BAR_ZONE;
    armRef.current = canDrag && (onTile || onBar) ? p.id : null;
  };
  // THE MERGE ASKS FIRST (Nick, Nov 21 12:07 am; claude/wrizors/machina-drag-parts-words.md): a release that would merge writes nothing; it opens a small
  // confirm under the tools, and only its Merge makes the join (re-read then, so a stale ask can only do what a fresh drop would).
  const [ask, setAsk] = useState<{ from: string; target: string; part: string; into: string } | null>(null);
  const askGo = useRef<HTMLButtonElement>(null);
  useEffect(() => { setAsk(null); }, [latest.id]);
  useEffect(() => { if (ask) askGo.current?.focus(); }, [ask]);
  const dwellRef = useRef<{ id: string; since: number; armed: boolean } | null>(null);
  const [drop, setDrop] = useState<{ id: string; kind: DropKind; why?: Refusal } | null>(null);
  const clearDrag = () => { dragRef.current = null; dwellRef.current = null; setDrop(null); };
  const readBand = (e: DragEvent): Band => { const r = (e.currentTarget as HTMLElement).getBoundingClientRect(); return bandAt(e.clientY, r.top, r.height); };
  const onDragStart = (p: PartRow) => (e: DragEvent) => {
    const armed = armRef.current === p.id;
    armRef.current = null;
    if (!canDrag || !armed) { e.preventDefault(); return; }
    e.dataTransfer.setData(PART_DRAG, p.id);
    e.dataTransfer.effectAllowed = 'move';
    dragRef.current = p.id; dwellRef.current = null;
    closeContextMenu();
  };
  // the pointer's dwell on one row's middle: armed once it has held there DWELL_MS (a real drag sends dragover every few tens of ms while it holds)
  const dwell = (id: string, band: Band): boolean => {
    if (band !== 'middle') { dwellRef.current = null; return false; }
    const now = performance.now(), d = dwellRef.current;
    if (!d || d.id !== id) { dwellRef.current = { id, since: now, armed: false }; return false; }
    if (!d.armed && now - d.since >= DWELL_MS) d.armed = true;
    return d.armed;
  };
  const partOver = (id: string, e: DragEvent): boolean => {
    const from = dragRef.current;
    if (!from || !docId || !isPartDrag(e.dataTransfer)) return false;
    const band = readBand(e);
    const plan = planDrop(inkPartsOf(docId), from, id, band, dwell(id, band), stage === 'build');
    if (plan.kind !== 'none' && plan.kind !== 'no') { e.preventDefault(); e.dataTransfer.dropEffect = 'move'; }
    else e.dataTransfer.dropEffect = 'none';
    if (plan.kind === 'none') { if (drop) setDrop(null); return true; }
    if (!drop || drop.id !== id || drop.kind !== plan.kind || drop.why !== plan.why) setDrop({ id, kind: plan.kind, why: plan.why });
    return true;
  };
  const partDrop = (p: PartRow, e: DragEvent): boolean => {
    const from = dragRef.current;
    if (!from || !docId || !isPartDrag(e.dataTransfer)) return false;
    e.preventDefault();
    const band = readBand(e);
    const held = band === 'middle' && !!dwellRef.current && dwellRef.current.id === p.id && dwellRef.current.armed;
    const moved = parts.find((x) => x.id === from);
    clearDrag();
    if (!moved) return true;
    // a refusal is said and writes nothing: not even her own flush runs for it
    const plan = planDrop(inkPartsOf(docId), from, p.id, band, held, stage === 'build');
    if (plan.kind === 'none') return true;
    if (plan.kind === 'no') { say(plan.why === 'deep' ? fill(t('reorgDragNestNo'), { part: p.name || t('reorgUntitled') }) : refusal(plan.why ?? 'unknown')); return true; }
    if (plan.kind === 'merge') { say(null); setAsk({ from, target: p.id, part: moved.name || t('reorgUntitled'), into: p.name || t('reorgUntitled') }); return true; }
    save();
    const shape = orderShape(docId);
    const r = makeDrop(docId, from, p.id, band, held, stage === 'build', latest.id);
    flushNow();
    const name = (x: PartRow) => x.name || t('reorgUntitled');
    if (r.done === 'moved') say(fill(t('reorgDragMoved'), { part: name(moved) }), { kind: 'order', shape });
    else if (r.done === 'nested') say(fill(t('reorgDragNested'), { part: name(moved), target: name(p) }), { kind: 'order', shape });
    // tsconfig is strict:false, so r.done does not narrow the union: the refusal is read by its presence
    else { const why = (r as { why?: Refusal }).why; if (why) say(why === 'deep' ? fill(t('reorgDragNestNo'), { part: name(p) }) : refusal(why)); }
    return true;
  };
  const mergeNow = () => {
    const a = ask;
    setAsk(null);
    if (!a || !docId) return;
    save();
    const r = makeDrop(docId, a.from, a.target, 'middle', true, stage === 'build', latest.id);
    flushNow();
    if (r.done === 'merged') { adoptOpenScript(r.token.keepId); say(fill(t('reorgDragMerged'), { part: a.part, target: a.into }), { kind: 'join', token: r.token }); }
    else if (r.done === 'merge-open') { const target = getJournalEntry(a.target); if (target) { movingToSection(target.id); navigate(routeForEntry(target), { state: { [REORG_JOIN_STATE]: a.from } }); } }
    else { const why = (r as { why?: Refusal }).why; say(why === 'deep' ? fill(t('reorgDragNestNo'), { part: a.into }) : refusal(why ?? 'unknown')); }
  };
  const dropWords = (p: PartRow): string | null => {
    if (!drop || drop.id !== p.id) return null;
    const part = p.name || t('reorgUntitled');
    if (drop.kind === 'nest') return fill(t('reorgDragNest'), { part });
    if (drop.kind === 'merge') return fill(t('reorgDragMerge'), { part });
    if (drop.kind === 'no') return drop.why === 'deep' ? fill(t('reorgDragNestNo'), { part }) : refusal(drop.why ?? 'unknown');
    return null;
  };
  // THE NEW SECTION (Nick, Dec 17): the blank page takes the place of the open one, the Front menu stays as it was (the same note a move between Sections leaves), and the new Section's row,
  // last in the list, takes the caret for its name. Nothing is written until her first word (PB1); the name rides the address (`pn`) and is written with that word.
  const unborn = useUnborn(latest.id);
  const mineNow = !!unborn && isUnborn(latest.id) && parts[here - 1]?.id === latest.id && parts.length > 1;
  const nameRef = useRef<HTMLInputElement>(null);
  const [draftName, setDraftName] = useState<string | null>(null);
  useEffect(() => {
    if (!mineNow || !canNew || !takeSectionName()) return;
    nameRef.current?.focus();
    // the page that opens settles its own focus a few frames later (and the carried menu with it): the name takes it back, for as long as nothing has been typed on the page
    const timers = [100, 250, 500, 900].map((ms) => window.setTimeout(() => {
      const blank = (document.querySelector('.forward-only-editor') as HTMLElement | null)?.innerText.trim() === '';
      if (document.activeElement !== nameRef.current && blank) nameRef.current?.focus();
    }, ms));
    return () => timers.forEach((x) => window.clearTimeout(x));
  }, []);
  const alive = useRef(true);   // a row that is leaving (she opened another Section) says nothing more to the address
  useEffect(() => () => { alive.current = false; }, []);
  const settleName = (v: string, toPage: boolean) => {
    if (!alive.current) return;
    const name = v.replace(/\s+/g, ' ').trim().slice(0, 120);
    setDraftName(null);
    if (unborn && name !== (unborn.descriptor.partName ?? '')) navigate(unbornHref({ ...unborn.descriptor, partName: name }), { replace: true });
    if (toPage) document.querySelector<HTMLElement>('.forward-only-editor')?.focus();
  };
  // `asks`: whether the new Section's row takes the keyboard for its name. From under the crumb it does not (Fable, Dec 25): no row stands there to ask in, and the wish would wait and take her keyboard later
  const fresh = (asks: unknown = true) => {
    if (mineNow) { nameRef.current?.focus(); return; }   // she is on the new Section already: the name is what is left to say
    save();
    let into = docId;
    if (!into) {
      const r = ensureDoc(latest.id);
      if (!r.ok) { say(t('reorgPartsNewNo')); return; }
      into = r.docId;
      flushNow();
    }
    movingToSection(NEW_SECTION); if (asks !== false) wantSectionName();
    // `partName: ''` is the door that files a Part at the END of the Doc when it is born (store/unbornPage.ts birth: placeAtEnd), never sorted among the others by creation time
    navigate(unbornHref({ binderId: into, structure: latest.pageType === 'script' ? 'screenplay' : null, partName: '' }));   // SCRIPT #5: a new Part follows the page she is on
  };
  // AFTER SPLIT THE SECTION SHE IS ON IS IN SIGHT (Fable, Dec 26: it is the very moment she looks there): the list alone is moved, never her page
  const showHere = () => bringInSightSoon(() => listRef.current?.querySelector('[data-part-row].is-here'));
  // and as the list opens, or she goes to another Section by its foot, her row is in sight
  useEffect(() => { showHere(); }, [entry.id]);
  const split = () => {
    if (!host?.splitHere) return;
    const r = host.splitHere();
    // tsconfig is strict:false, so `!r.ok` does not narrow the union: each refusal's field is read by its presence
    if (!r.ok) { say(t(('why' in r ? r.why : 'text') === 'caret' ? 'reorgPartsSplitCaret' : 'reorgPartsSplitNo')); return; }
    const moved = 'moved' in r ? r.moved : undefined;
    say(moved === undefined ? fill(t('reorgPartsSplitDone'), { n: here + 1 }) : fill(t('reorgDragMoved'), { part: moved || t('reorgUntitled') }), { kind: 'split', token: r.token });
    showHere();
  };
  const run = (i: number): [number, number] => runOf(parts.map((p) => p.level), i);
  const move = (p: PartRow, by: -1 | 1) => {
    if (!docId) return;
    const [s] = run(p.n - 1);
    save();
    movePart(docId, p.id, s + by);
    flushNow();
    closeContextMenu();
  };
  const level = (p: PartRow, by: -1 | 1) => {
    if (!docId) return;
    save();
    setPartLevel(docId, p.id, p.level + by);
    flushNow();
    closeContextMenu();
  };
  // #150 - THE KEYBOARD'S MOVE: the same writes as the row menu's, said with where the row now is, and undone from that line
  const keepFocus = useRef<string | null>(null);
  // the folds she set on this visit; without one, the Section she is in is open and another is open when she opened it before (./sceneFold.ts)
  const [folds, setFolds] = useState<ReadonlyMap<string, boolean>>(() => new Map());
  useEffect(() => { setFolds(new Map()); }, [latest.id]);
  const sceneKeep = useRef<string | null>(null);
  useLayoutEffect(() => {
    if (!sceneKeep.current) return;
    listRef.current?.querySelector<HTMLElement>(`[data-scene="${CSS.escape(sceneKeep.current)}"]`)?.focus();
    sceneKeep.current = null;
  });
  useLayoutEffect(() => {
    if (!keepFocus.current) return;
    listRef.current?.querySelector<HTMLElement>(`[data-part-row="${CSS.escape(keepFocus.current)}"]`)?.focus();
    keepFocus.current = null;
  });
  const rowKey = (p: PartRow) => (e: ReactKeyboardEvent<HTMLLIElement>) => {
    if (mineNow && p.id === latest.id) return;   // the new Section has no menu and no moves until it has a word
    // the menu key and Shift+F10 open the row's one menu, the same list as its three dots (Nick, Dec 1: one menu, not two)
    if (menus && (e.key === 'ContextMenu' || (e.shiftKey && e.key === 'F10'))) { e.preventDefault(); e.stopPropagation(); const r = e.currentTarget.getBoundingClientRect(); rowMenu(p, p.n - 1, r.left + 24, r.bottom); return; }
    if (!canDrag || !e.altKey || e.ctrlKey || e.metaKey || !/^Arrow(Up|Down|Left|Right)$/.test(e.key)) return;
    e.preventDefault();
    e.stopPropagation();
    const nesting = e.key === 'ArrowLeft' || e.key === 'ArrowRight';
    if (nesting && stage !== 'build') return;
    const [s, end] = run(p.n - 1);
    if (e.key === 'ArrowUp' && s === 0) return;
    if (e.key === 'ArrowDown' && end >= parts.length) return;
    save();
    const shape = orderShape(docId as string);
    if (nesting) setPartLevel(docId as string, p.id, p.level + (e.key === 'ArrowRight' ? 1 : -1));
    else movePart(docId as string, p.id, s + (e.key === 'ArrowUp' ? -1 : 1));
    flushNow();
    const now = orderShape(docId as string);
    const at = now.findIndex((x) => x.id === p.id);
    if (JSON.stringify(now) === JSON.stringify(shape)) return;
    keepFocus.current = p.id;
    closeContextMenu();
    say(nesting ? fill(t('reorgRowLevel'), { n: now[at].level + 1 }) : fill(t('reorgRowMoved'), { n: at + 1, total: now.length }), { kind: 'order', shape });
  };
  const join = (p: PartRow) => {
    save();
    closeContextMenu();
    // the Part she is on: deleting the open page while it is mounted lets the page's own not-found guard send her to the Desk. INK's refusals
    // are read first; then she goes to the Part above CARRYING the join (route state), and that page runs it once it has mounted, when this one
    // is gone (pages/PageEditor.tsx, REORG_JOIN_STATE): it adopts the joined words through #76
    if (p.id === latest.id) {
      const me = partById(p.id), above = parts[p.n - 2] ? getJournalEntry(parts[p.n - 2].id) : null;
      if (!me || !above || p.n < 2) { say(refusal('unknown')); return; }
      if (me.carries) { say(refusal('carries')); return; }
      if ((me.kind === 'script') !== (above.pageType === 'script')) { say(refusal('not-text')); return; }
      movingToSection(above.id); navigate(routeForEntry(above), { state: { [REORG_JOIN_STATE]: p.id } });
      return;
    }
    const r = joinPart(p.id);
    if (!r.ok) { say(refusal('reason' in r ? r.reason : 'unknown')); return; }
    flushNow();
    adoptOpenScript(r.token.keepId);   // an open screenplay takes the joined lines now (no-op for any other page)
    say(fill(t('reorgPartsJoinDone'), { n: p.n - 1 }), { kind: 'join', token: r.token });
  };
  // TRASH A SECTION (Nick, Dec 21: "We need a way to delete sections"): the Trash, never gone for good; its subsections go with it; it asks first (the delete gate's own dialog, with the name, the words and how many sit under it);
  // the Doc's only Section cannot go from here. When it is the Section she is on, she is taken to the one above (the one below when it was first) the way a move between Sections goes, and then it is trashed, so the page never sits on a Page in the Trash.
  const onlyRun = (a: number, b: number): boolean => b - a >= parts.length;
  const trash = (p: PartRow) => {
    closeContextMenu();
    const f = trashFacts(p.id);
    if (!docId || !f) return;
    if (f.run.length >= parts.length) { say(t('reorgPartTrashOnly')); return; }
    const words = fill(t(f.words === 1 ? 'reorgWordsOne' : 'reorgWordsMany'), { n: f.words });
    const wasOnIt = f.run.includes(latest.id);
    const s = parts.findIndex((x) => x.id === f.run[0]);
    const target = wasOnIt ? (parts[s - 1] ?? parts[s + f.run.length]) : null;
    requestDelete(() => {
      void (async () => {
        save();
        const te = target ? getJournalEntry(target.id) : null;
        // the Section she is on: she goes to its neighbour first, and it is trashed once that page is the open one
        if (te) { movingToSection(te.id); const open = whenOpen(te.id); navigate(routeForEntry(te)); await open; }
        const r = trashToken(p.id);
        if (!r.ok) { say(t('reorgPartTrashOnly')); return; }
        r.token.ids.forEach((rid) => softDeleteEntry(rid));
        flushNow();
        setSaid(null); setUndo(null);
        setTrashNote({ token: r.token, text: fill(t(r.token.nested ? 'reorgPartTrashedNested' : 'reorgPartTrashed'), { name: r.token.name, n: r.token.nested }) });
      })();
    }, { title: fill(t(f.nested ? 'reorgPartTrashAskNested' : 'reorgPartTrashAsk'), { name: f.name, words, n: f.nested }) });
  };
  // this list is drawn for the page that is open now: whatever waited for it can go on
  useEffect(() => { noteOpen(latest.id); }, [latest.id]);
  const putBack = () => {
    if (!trashNote) return;
    save();
    const ok = putBackParts(trashNote.token);
    flushNow();
    say(t(ok ? 'reorgPartPutBackDone' : 'reorgPartPutBackNo'));
  };
  // WHILE THE LINE STANDS, CTRL + Z IS ITS PUT IT BACK (TRUST; Fable, Dec 25, 4:36 pm); once she has written, it is her words' undo again
  const putBackRef = useRef(putBack);
  putBackRef.current = putBack;
  useEffect(() => {
    if (!trashNote) return undefined;
    const key = (e: KeyboardEvent) => { if (!isUndoKey(e) || trashNote.wrote) return; e.preventDefault(); e.stopPropagation(); putBackRef.current(); };
    document.addEventListener('keydown', key, true);
    return () => document.removeEventListener('keydown', key, true);
  }, [trashNote]);
  const colour = (p: PartRow, c: PartColor | null) => { setPartColor(p.id, c); flushNow(); closeContextMenu(); };
  // A ROW'S MENU IS THE ONE RIGHT-CLICK (TRUST; Fable, Dec 25, 8:17 am: its ⋯ opened a small row of signs): every act its word and its sign, Trash alone at the foot. It answers to the names the row's own menu
  // had (data-part-menu, data-part-act, data-part-colour, data-part-trash). What opens at the row (her own colour, Session to Story) stands by its ⋯.
  const rowMenu = (p: PartRow, i: number, x: number, y: number): void => {
    const [s, e] = run(i);
    const cap = i === 0 ? 0 : Math.min(MAX_PART_LEVEL, parts[i - 1].level + 1);
    const shown = parts.length > 1 ? p.name || t('reorgUntitled') : fill(t('reorgPartN'), { n: p.n });
    const act = (id: string) => ({ 'data-part-act': id });
    const atRow = (go: (el: HTMLElement) => void) => () => { window.setTimeout(() => { const el = listRef.current?.querySelector<HTMLElement>(`[data-part-more="${CSS.escape(p.id)}"]`); if (el) go(el); }, 0); };
    const items: ContextMenuItem[] = [
      { label: t('rowActOpen'), onSelect: () => open(p.id), group_: 'open', icon: 'open' },
      storyOn && isSessionSection(p.id) ? { label: t('reorgStoryOpen'), onSelect: atRow((el) => askStory(p.id, el)), group_: 'make', icon: 'page', data: act('story') } : null,
      p.words === 0 && offersTemplates(p) ? { label: t('templShow'), onSelect: () => { askTemplates(p.id); open(p.id); }, group_: 'make', icon: 'preset', data: act('templates') } : null,   // her way back to an empty Special Section's buttons (components/TitleTemplates.tsx)
      { label: t('reorgPartUp'), onSelect: () => move(p, -1), disabled: !docId || s === 0, group_: 'change', icon: 'up', data: act('up') },
      { label: t('reorgPartDown'), onSelect: () => move(p, 1), disabled: !docId || e >= parts.length, group_: 'change', icon: 'down', data: act('down') },
      stage === 'build' ? { label: t('reorgPartIn'), onSelect: () => level(p, 1), disabled: !docId || p.level >= cap, group_: 'change', icon: 'indent', data: act('in') } : null,
      stage === 'build' ? { label: t('reorgPartOut'), onSelect: () => level(p, -1), disabled: !docId || p.level === 0, group_: 'change', icon: 'outdent', data: act('out') } : null,
      { label: t('reorgPartJoin'), onSelect: () => join(p), disabled: i === 0, group_: 'change', icon: 'section', data: act('join') },
      { group: t('reorgPartColour'), word: t('reorgPartColour'), icon: 'swatch', picks: [
        { id: 'none', label: t('reorgPartColourNone'), colour: 'none', checked: !p.color && !p.hex, onSelect: () => colour(p, null) },
        ...PART_COLORS.map((c) => ({ id: c as string, label: t(SLOT_WORD[c]), colour: c as string, checked: p.color === c, onSelect: () => colour(p, c) })),
        // her own colour's picker opens at the row's own left, clear of the Page (the ⋯ stands at the Page's edge)
        { id: 'own', label: t('reorgColourOpen'), mark: '+', data: act('colour'), onSelect: () => { window.setTimeout(() => { const row = listRef.current?.querySelector(`[data-part-row="${CSS.escape(p.id)}"]`); if (row) openPicker(p.id, row); }, 0); } },
      ] },
      { label: t('reorgTrash'), onSelect: () => trash(p), disabled: !docId, group_: 'trash', icon: 'trash', hint: onlyRun(s, e) ? t('reorgPartTrashOnly') : undefined, data: { 'data-part-trash': '', ...(onlyRun(s, e) ? { 'aria-disabled': 'true' } : {}) } },
    ];
    openContextMenu(x, y, items, fill(t('reorgPartMenu'), { part: shown }), { 'data-part-menu': p.id });
  };
  const back = () => {
    if (!undo) return;
    save();
    const done = undo.kind === 'split' ? undoSplit(undo.token) : undo.kind === 'join' ? undoJoin(undo.token) : undo.kind === 'scene' ? undoSceneMove(undo.token) : undo.kind === 'notes' ? putNotesBack(undo.texts) : !!docId && restoreOrder(docId, undo.shape);
    flushNow();
    if (done && (undo.kind === 'split' || undo.kind === 'join')) adoptOpenScript(undo.kind === 'split' ? undo.token.sourceId : undo.token.keepId);
    say(t(done ? 'reorgPartsUndone' : 'reorgPartsUndoNo'));
  };

  // THE FOOTNOTES FOLD (TRUST, Dec 22; menus-r2-09): every note of every Section, in the order their marks stand; one switch turns them all; a press goes to one. Nothing new is saved: labels in her words.
  // where the guide is Chicago, each cite is a note too (Fable, Dec 23, 5:02 am, option C): its words stand here in order with hers, in full the first time and short after. They are not edited here
  const sources = menus && parts.length && layoutStyleFor(styleGuideOf(parts[0].id) ?? 'none') === 'chicago' ? sourceCards() : null;
  const cited = new Set<string>();
  const notes = !menus ? [] : parts.filter((p) => p.kind !== 'script').flatMap((p) => {
    const r = readNotes(getJournalEntry(p.id)?.text ?? '');
    const face = pageTypeStyle(getJournalEntry(p.id)?.pageSettings?.face, undefined).fontFamily;   // her note reads in its Section's own face, as on the page
    const at = (label: string) => { const m = new RegExp(String.raw`(?<!\\)\[\^${label}\]`).exec(r.body); return m ? m.index : r.body.length; };
    const hers = r.notes.map((n) => ({ part: p.id, face, ...n, at: at(n.label), cite: false }));
    let k = -1;   // cites side by side are one row, and a press goes to their one number, which stands on the last
    const theirs = sources ? citeRuns(r.body).map((run) => {
      const text = joinNotes(run.map((c) => { const later = cited.has(c.id); cited.add(c.id); return citeNoteWords(sources, c.id, c.page, later, t); }));
      k += run.length;
      return { part: p.id, face, label: `@${k}`, endnote: false, text, at: run[0].start, cite: true };
    }) : [];
    return [...hers, ...theirs].sort((x, y) => x.at - y.at);
  });
  const own = notes.filter((n) => !n.cite), allFoot = own.every((n) => !n.endnote), allEnd = own.length > 0 && own.every((n) => n.endnote);
  const switchTo = (to: NoteKind) => {
    save();   // her unsaved words reach the store first
    const texts = switchSections(parts.filter((p) => p.kind !== 'script').map((p) => p.id), to);
    if (texts.length) say(t(to === 'endnote' ? 'reorgNotesNowEnd' : 'reorgNotesNowFoot'), { kind: 'notes', texts });
  };
  const goNote = (part: string, label: string) => { wantNote(part, label); open(part); };   // open() is a no-op for the Section she is in

  // SCRIPT batch 3, item 14: the scenes of each screenplay Section, under its row, in the Front menu's tab (the top rail's drop stays the plain list)
  const scenes = new Map(stage ? parts.filter((p) => p.kind === 'script').map((p) => [p.id, sectionScenes(p.id)] as const) : []);
  // the page each scene starts on, in the whole script (the PDF's pages)
  const atPage = scenes.size ? scenePages(latest.id) : null;
  const pageOf = (scene: string): string => { const n = atPage?.get(scene); return n ? fill(t('reorgScenePage'), { n }) : ''; };
  // A SCREENPLAY'S SCENES TAB (the Wrizors' menus-r2 02; Fable, Dec 23): the head counts scenes, each Section reads as an act with its count, every scene has its number through the whole script
  const scriptList = !!stage && latest.pageType === 'script';
  const numbers = new Map<string, number>();
  // (a play's are numbered within their act, as its page says SCENE 1. NOMAD, Dec 26)
  for (const p of parts) { const from = scriptFormOf(getJournalEntry(p.id)) === 'stage' ? numbers.size : 0; for (const r of scenes.get(p.id) ?? []) numbers.set(r.id, numbers.size + 1 - from); }
  const scenesWords = (n: number) => (n ? fill(t(n === 1 ? 'storyBibleScene' : 'storyBibleScenes'), { n }) : t('scriptNoScenes'));
  // her Title Page's door at the tab's foot, only while the script has none (Fable, Dec 23): the same act Special Sections does
  const scripts = parts.filter((p) => p.kind === 'script');
  const opened = scenes.size ? openedScenes() : null;
  const unfolded = (sectionId: string): boolean => folds.get(sectionId) ?? (sectionId === latest.id || !!opened?.has(sectionId));
  const fold = (sectionId: string) => {
    const open = !unfolded(sectionId);
    rememberScenes(sectionId, open);
    setFolds((was) => new Map(was).set(sectionId, open));
  };
  const goScene = (sectionId: string, sceneId: string) => {
    if (sectionId === latest.id) { goOpenScript(sectionId, sceneId); return; }
    wantJump(sectionId, sceneId);
    open(sectionId);
  };
  const sceneMove = (from: string, scene: string, to: string, before: string | null, title: string) => {
    save();
    const token = moveScene(from, scene, to, before);
    if (!token) return;
    if (to !== from) setFolds((was) => new Map(was).set(to, true));   // the Section it went into opens to show it
    sceneKeep.current = scene;
    say(fill(t('reorgDragMoved'), { part: title }), { kind: 'scene', token });
  };
  // a scene dropped on a Section's own row goes to that Section's end (the way into one with no scenes yet)
  const takesScene = (id: string, e: DragEvent): boolean => menus && isSceneDrag(e.dataTransfer) && scripts.some((s) => s.id === id);
  const sceneOver = (id: string, e: DragEvent): boolean => {
    if (!takesScene(id, e)) return false;
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    if (over !== id) setOver(id);
    return true;
  };
  const sceneDrop = (p: PartRow, e: DragEvent): boolean => {
    if (!takesScene(p.id, e)) return false;
    e.preventDefault();
    const d = readSceneDrag(e.dataTransfer);
    if (d) sceneMove(d.from, d.scene, p.id, null, d.title);
    return true;
  };

  const tools = canNew;
  // Structure: the acts for the Part she is on, the row menu's own (move, level, join) and the host's split
  const hp = parts[here - 1];
  const [hs, he] = hp ? run(here - 1) : [0, 0];
  const hcap = here <= 1 ? 0 : Math.min(MAX_PART_LEVEL, parts[here - 2].level + 1);
  // WHAT SHOWS (./WhatShows.tsx): on a Section from her world the tab is that Section's own tools, until she goes back to the list
  const [listFor, setListFor] = useState<string | null>(null);
  useEffect(() => { const show = () => setListFor(null); window.addEventListener(SHOW_SECTIONS, show); return () => window.removeEventListener(SHOW_SECTIONS, show); }, []);   // sent to this Section's tools (reorg/worldDoor.ts): the list it was shut to opens again
  const hereRow = parts.find((p) => p.id === latest.id);
  if (menus && docId && hereRow && listFor !== latest.id && buildsWorld(latest)) {
    const [s, e] = run(hereRow.n - 1);
    const tools = { entry: latest, onBack: () => setListFor(latest.id), canUp: s > 0, canDown: e < parts.length, onUp: () => move(hereRow, -1), onDown: () => move(hereRow, 1), onTrash: () => trash(hereRow) };
    return (
      <section ref={listRef} className="reorg-parts" data-reorg-parts aria-label={fill(t('reorgPartsOf'), { name: doc.name || t('reorgUntitled') })}>
        {buildsOf(latest)?.kind === 'timeline' ? <TimelineShows {...tools} /> : buildsOf(latest)?.kind === 'map' ? <MapShows {...tools} /> : buildsOf(latest)?.kind === 'tree' ? <TreeShows {...tools} /> : <WhatShows {...tools} sections={parts.map((p) => ({ id: p.id, name: p.name || t('reorgUntitled') }))} />}
      </section>
    );
  }

  // a script that has its Title Page is not offered another (as the foot's button went once there was one)
  const hasTitle = scriptList && parts.some((p) => getJournalEntry(p.id)?.pageSettings?.template === 'title');
  return (
    <section ref={listRef} className="reorg-parts" data-reorg-parts data-script-scenes={scriptList ? '' : undefined} data-one-act={scriptList && parts.filter((p) => p.kind === 'script').length === 1 ? '' : undefined} aria-label={fill(t('reorgPartsOf'), { name: doc.name || t('reorgUntitled') })}>
      {/* ONE PLUS (the menu review, piece F): her list is what she came for. The heading's line holds the word on the left and + with its mark on the right, so with forty chapters the + is never at the end of the list
          (Fable, Dec 25, 2:23 am); New Section or New Scene at a press, the special ones and From a Preset behind the mark (./DocKindMenu.tsx). Revise has no New Section: the mark is the + there */}
      <div className="reorg-parts-headrow">
        {scriptList ? <div className="reorg-parts-head">{t('scriptScenesCol')} {numbers.size > 0 && <span data-scenes-total="">{numbers.size}</span>}</div> : <div className="reorg-parts-head">{t('sectionsHeading')}</div>}
        {/* where the menu has its own head (the Edge), the + and its mark stand in it beside the ×, and the small word below goes (Fable, Dec 25, 3:47 am); Nomad has no such head and keeps them here */}
        {(tools || menus) && (
          <HeadTool side="left"><div className="reorg-head-add" data-parts-tools={scriptList ? undefined : ''} data-scenes-foot={scriptList ? '' : undefined}>
            {scriptList && tools && host?.newScene && <button type="button" className="reorg-parts-tool" data-scene-new="" title={t('scriptNewScene')} onMouseDown={(e) => e.preventDefault()} onClick={() => host.newScene?.()}><span aria-hidden="true">+</span> <span className="reorg-sr">{t('scriptNewScene')}</span></button>}
            {!scriptList && tools && canNew && <button type="button" className="reorg-parts-tool" data-parts-new title={t('reorgPartsNew')} onClick={fresh}><span aria-hidden="true">+</span> <span className="reorg-sr">{t('reorgPartsNew')}</span></button>}
            {menus && <DocKindMenu entry={latest} docId={docId} host={docMenu} beforeWrite={save} alone={!tools || (scriptList ? !host?.newScene : !canNew)} without={hasTitle ? ['title'] : undefined}
              extra={scriptList && tools && canNew ? [{ key: 'act', label: t('scriptNewAct'), attrs: { 'data-parts-new': '' }, run: fresh }] : undefined} />}
          </div></HeadTool>
        )}
      </div>
      {ask && (
        <div className="reorg-parts-ask" data-parts-ask="" role="alertdialog" aria-labelledby="reorg-parts-ask-q"
          onKeyDown={(e) => { if (e.key === 'Escape') { e.stopPropagation(); setAsk(null); } }}>
          <span id="reorg-parts-ask-q">{fill(t('reorgDragMergeAsk'), { part: ask.part, target: ask.into })}</span>
          <button type="button" ref={askGo} className="reorg-parts-tool" data-ask-merge="" onClick={mergeNow}>{t('reorgDragMergeGo')}</button>
          <button type="button" className="reorg-parts-tool" data-ask-cancel="" onClick={() => setAsk(null)}>{t('reorgDragMergeCancel')}</button>
        </div>
      )}
      {said && (
        <div className="reorg-parts-said" data-parts-said role="status">
          <span data-row-said="">{said}</span>
          {undo && <button type="button" className="reorg-parts-undo" data-parts-undo data-row-undo="" onClick={back}>{t('reorgPartsUndo')}</button>}
        </div>
      )}
      {trashNote && (
        <div className="reorg-parts-said" data-parts-said data-trash-said="" role="status">
          <span data-row-said="">{trashNote.text}</span>
          <button type="button" className="reorg-parts-undo" data-trash-undo="" onClick={putBack}>{t('reorgPartPutBack')}</button>
        </div>
      )}
      {scriptList && numbers.size === 0 && parts.length === 1 && <p className="reorg-scenes-none" data-scenes-none="">{t('scriptNoScenes')}</p>}
      <ol className="reorg-parts-list" data-parts-drag={canDrag ? '' : undefined}>
        {parts.map((p, i) => {
          const on = p.n === here;
          const titled = titleHere(p.id);   // a FAQ's question, a story's or an essay's title: her first words name the row, its count in gray till then
          const label = titled || p.name || t('reorgUntitled');
          const shown = parts.length > 1 ? label : fill(t('reorgPartN'), { n: p.n });
          const menuOpen = ctx?.data?.['data-part-menu'] === p.id;
          const assets = assetCountOf(p.id);
          return (
            <li key={p.id} className={canDrag ? 'wz-grip-row' : undefined} data-part-li={p.id} data-part-level={p.level} onContextMenu={menus && !(mineNow && p.id === latest.id) ? (e) => { e.preventDefault(); rowMenu(p, i, e.clientX, e.clientY); } : undefined} data-drop={drop && drop.id === p.id ? drop.kind : undefined} style={{ ['--part-level' as string]: p.level, ['--grip-at' as string]: `${p.level * 14}px` } as CSSProperties} onKeyDown={rowKey(p)}>
              {mineNow && p.id === latest.id ? (
                // THE NEW SECTION'S ROW: a place to say its name, not a button (nothing is written yet, so nothing here opens, moves or joins)
                <div className="reorg-parts-row is-here" data-part-row={p.id} data-new-section="" aria-current="true"
                  data-here-bar={scheme === 'default' ? 'brass' : undefined}>
                  <span className="reorg-parts-num">{p.n}</span>
                  <span className="reorg-parts-tag" aria-hidden="true"></span>
                  <input data-curls="page" ref={nameRef} type="text" className="reorg-parts-name reorg-parts-name-input" data-section-name="" maxLength={120} autoComplete="off"
                    value={draftName ?? p.name} placeholder={t('reorgUntitled')} aria-label={fill(t('reorgTopRename'), { name: t('reorgUntitled') })}
                    onChange={(e) => setDraftName(e.target.value)} onBlur={(e) => settleName(e.target.value, false)}
                    onKeyDown={(e) => { if (e.key === 'Enter' || e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); settleName(e.currentTarget.value, true); } }} />
                  <PartWords n={0} said={fill(t('reorgWordsMany'), { n: 0 })} />
                </div>
              ) : (
              <button type="button" className={`reorg-parts-row${on ? ' is-here' : ''}${over === p.id ? ' is-drop' : ''}`} data-part-row={p.id} data-not-act={scriptList && p.kind !== 'script' ? '' : undefined} aria-current={on ? 'true' : undefined}
                data-here-bar={on && scheme === 'default' && !p.hex && (!p.color || isPartColor(p.color)) ? 'brass' : undefined} data-tint={on && p.hex ? 'hex' : on && p.color ? p.color : undefined}
                style={p.hex ? (customVars(p.hex) as CSSProperties) : undefined}
                onDoubleClick={(e) => { const tile = (e.target as Element).closest?.('.reorg-parts-tag'); if (tile) { e.preventDefault(); openPicker(p.id, tile); } }}
                onClick={() => open(p.id)} onDragOver={onOver(p.id)} onDrop={onDrop(p)}
                onDragLeave={(e) => { if (e.currentTarget.contains(e.relatedTarget as Node)) return; if (over === p.id) setOver(null); if (drop && drop.id === p.id) setDrop(null); }}
                draggable={canDrag ? true : undefined} onPointerDown={onRowPress(p, on)} onDragStart={onDragStart(p)} onDragEnd={clearDrag}
                aria-keyshortcuts={canDrag ? (stage === 'build' ? 'Alt+ArrowUp Alt+ArrowDown Alt+ArrowRight Alt+ArrowLeft' : 'Alt+ArrowUp Alt+ArrowDown') : undefined}>
                {canDrag && <span className="wz-row-grip" data-row-grip="" title={t('reorgRowGrip')} aria-hidden="true" />}
                <span className="reorg-parts-num">{p.n}</span>
                <span className="reorg-parts-tag" data-part-tag data-colour={p.color ?? undefined} data-colour-hex={p.hex ?? undefined} aria-hidden="true">{p.color ? slotLetter(p.color) : ''}</span>
                <span className="reorg-parts-name" data-counted={titled === '' ? '' : undefined}>{shown}</span>
                {/* a script's list says each script's scenes (SCRIPT); any other list its words, short in a narrow menu (NOMAD) */}
                {scriptList
                  ? <span className="reorg-parts-words" data-n={p.kind === 'script' ? scenes.get(p.id)?.length ?? 0 : undefined} title={p.kind === 'script' ? scenesWords(scenes.get(p.id)?.length ?? 0) : undefined}>{p.kind === 'script' ? scenesWords(scenes.get(p.id)?.length ?? 0) : ''}</span>
                  : fillsItself(getJournalEntry(p.id)) ? <span className="reorg-parts-words reorg-parts-builds" data-builds="">{t('refsBuildsItself')}</span>   // her sources, a contents, the index, one from her world: no words of hers to count
                  : <PartWords n={p.words} said={fill(t(p.words === 1 ? 'reorgWordsOne' : 'reorgWordsMany'), { n: p.words })} none={t('olNotBegun')} />}
              </button>
              )}
              {dropWords(p) && <span className="reorg-parts-droplabel" data-drop-label="" aria-hidden="true">{dropWords(p)}</span>}
              {assets > 0 && (
                // the link badge (Decision 2): its count, and a press that opens the Assets tab at this Part (reorg/backMenu/assetsFocus.ts)
                <button type="button" className="reorg-parts-assets" data-part-assets={p.id} aria-label={fill(t(assets === 1 ? 'reorgPartAssetsOne' : 'reorgPartAssetsMany'), { n: assets })}
                  title={fill(t(assets === 1 ? 'reorgPartAssetsOne' : 'reorgPartAssetsMany'), { n: assets })} onClick={() => focusAssetsPart(p.id)}>
                  <span aria-hidden="true">⛓</span> {assets}
                </button>
              )}
              {menus && !(mineNow && p.id === latest.id) && (
                <button type="button" className={`reorg-parts-more${menuOpen ? ' is-open' : ''}`} data-part-more={p.id} aria-expanded={menuOpen}
                  aria-label={fill(t('reorgPartMore'), { part: shown })} title={fill(t('reorgPartMore'), { part: shown })}
                  onPointerDown={() => { pressedOpen.current = menuOpen ? p.id : null; }}
                  onClick={(ev) => { const shut = menuOpen || pressedOpen.current === p.id; pressedOpen.current = null; if (shut) { closeContextMenu(); return; } const r = ev.currentTarget.getBoundingClientRect(); rowMenu(p, i, r.left, r.bottom + 2); }}>
                  <span aria-hidden="true">⋯</span>
                </button>
              )}
              {(scenes.get(p.id)?.length ?? 0) > 0 && (
                // a line of its own under the row, never on it: at 1366 the drawer is so narrow that anything else on the row takes the Section's name away
                <button type="button" className="reorg-scene-fold" data-scene-fold={p.id} aria-expanded={unfolded(p.id) ? 'true' : 'false'}
                  aria-label={fill(t('reorgScenesOf'), { name: shown })} title={fill(t('reorgScenesOf'), { name: shown })} onClick={() => fold(p.id)}>
                  <span aria-hidden="true"><span className="reorg-turn" data-turned={unfolded(p.id) ? '' : undefined}>›</span><span className="reorg-scene-fold-n"> {scenes.get(p.id)!.length}</span></span>
                </button>
              )}
              {(scenes.get(p.id)?.length ?? 0) > 0 && (unfolded(p.id) || (scriptList && scripts.length === 1)) && (() => {
                const at = scripts.findIndex((s) => s.id === p.id), prev = at > 0 ? scripts[at - 1] : null, next = scripts[at + 1] ?? null;
                return <SceneList sectionId={p.id} rows={scenes.get(p.id)!} label={fill(t('reorgScenesOf'), { name: shown })} untitled={t('reorgUntitled')} grip={t('reorgRowGrip')} canMove={menus}
                  prev={prev ? { id: prev.id } : null} next={next ? { id: next.id, first: scenes.get(next.id)?.[0]?.id ?? null } : null} onGo={goScene} pageOf={pageOf} {...(scriptList && menus && plansOn(theme) ? { onBoard: (sectionId: string, sceneId: string) => setBoarding({ sectionId, sceneId }), boardWord: t('sceneBoardDoor') } : {})} numberOf={scriptList ? (id) => numbers.get(id) ?? 0 : undefined} here={scriptList ? sceneHere : null} onMove={sceneMove} />;
              })()}
            </li>
          );
        })}
      </ol>
      {notes.length > 0 && (
        <div className="wz-notes" data-notes="">
          <button type="button" className="wz-notes-fold" data-notes-fold="" aria-expanded={notesOpen ? 'true' : 'false'} onClick={() => setNotesOpen((o) => !o)}>
            <span className="reorg-parts-head">{t(allEnd ? 'reorgNotesEnd' : 'reorgNotesFoot')} <span className="wz-notes-count">{notes.length}</span></span><span className="reorg-parts-structure-fold reorg-turn" data-turned={notesOpen ? '' : undefined} aria-hidden="true">›</span>
          </button>
          {notesOpen && (
            <>
              {own.length > 0 && <div className="wz-notes-switch mode-seg" role="group">
                <button type="button" className={`reorg-parts-tool${allFoot ? ' on' : ''}`} data-notes-to="footnote" aria-pressed={allFoot} onMouseDown={(e) => e.preventDefault()} onClick={() => switchTo('footnote')}>{t('reorgNotesFoot')}</button>
                <button type="button" className={`reorg-parts-tool${allEnd ? ' on' : ''}`} data-notes-to="endnote" aria-pressed={allEnd} onMouseDown={(e) => e.preventDefault()} onClick={() => switchTo('endnote')}>{t('reorgNotesEnd')}</button>
              </div>}
              <ol className="wz-notes-list">
                {notes.map((n, i) => (
                  <li key={`${n.part}:${n.label}`}>
                    <button type="button" className="reorg-parts-tool wz-note-row" data-note-row={i} onMouseDown={(e) => e.preventDefault()} onClick={() => goNote(n.part, n.label)}>
                      <span className="wz-note-num">{i + 1}</span><span className="wz-note-words" style={{ fontFamily: n.face ?? 'var(--font-prose)' }}>{n.text.trim() || t('reorgNotesEmpty')}</span>
                    </button>
                  </li>
                ))}
              </ol>
            </>
          )}
        </div>
      )}
      {/* the foot, under the menu's one line: what she does to the list rarely */}
      {menus && hp && !mineNow && (
        <div className="reorg-parts-structure" data-parts-structure="">
          <button type="button" className="reorg-parts-structure-btn" data-parts-structure-toggle="" aria-expanded={structOpen ? 'true' : 'false'}
            onClick={() => setStructOpen((o) => !o)}>
            <span>{t('reorgPartsStructure')}</span><span className="reorg-parts-structure-fold reorg-turn" data-turned={structOpen ? '' : undefined} aria-hidden="true">›</span>
          </button>
          <div className="reorg-parts-structure-body" hidden={!structOpen}>
            {canSplit && (
              // a press keeps her caret where it is: the button never takes the focus from the page on the way down
              <button type="button" className="reorg-parts-tool" data-parts-split data-structure-act="split" onMouseDown={(e) => e.preventDefault()} onClick={split}>{t('reorgPartsSplit')}</button>
            )}
            <span className="reorg-structure-moves" ref={foldRef}>
              <button type="button" className="reorg-parts-tool reorg-part-move" data-structure-act="up" data-tip={t('reorgPartUp')} aria-label={t('reorgPartUp')} disabled={!docId || hs === 0} onClick={() => move(hp, -1)}><MoveMark way="up" /></button>
              <button type="button" className="reorg-parts-tool reorg-part-move" data-structure-act="down" data-tip={t('reorgPartDown')} aria-label={t('reorgPartDown')} disabled={!docId || he >= parts.length} onClick={() => move(hp, 1)}><MoveMark way="down" /></button>
              {stage === 'build' && <button type="button" className="reorg-parts-tool reorg-part-move" data-structure-act="in" data-tip={t('reorgPartIn')} aria-label={t('reorgPartIn')} disabled={!docId || hp.level >= hcap} onClick={() => level(hp, 1)}><MoveMark way="in" /></button>}
              {stage === 'build' && <button type="button" className="reorg-parts-tool reorg-part-move" data-structure-act="out" data-tip={t('reorgPartOut')} aria-label={t('reorgPartOut')} disabled={!docId || hp.level === 0} onClick={() => level(hp, -1)}><MoveMark way="out" /></button>}
              <button type="button" className="reorg-parts-tool reorg-part-trash" data-structure-trash="" data-tip={onlyRun(hs, he) ? t('reorgPartTrashOnly') : t('reorgTrash')} aria-label={onlyRun(hs, he) ? `${t('reorgTrash')}. ${t('reorgPartTrashOnly')}` : t('reorgTrash')} aria-disabled={onlyRun(hs, he) ? 'true' : undefined} disabled={!docId} onClick={() => trash(hp)}><TrashMark /></button>
            </span>
            <InkTip root={foldRef} />
            <button type="button" className="reorg-parts-tool" data-structure-act="join" disabled={here <= 1} onClick={() => join(hp)}>{t('reorgPartJoin')}</button>
          </div>
        </div>
      )}
      {picker && (() => { const pp = parts.find((x) => x.id === picker.id); if (!pp) return null;
        return <ColourPicker key={pp.id} partId={pp.id} partName={pp.name || fill(t('reorgPartN'), { n: pp.n })} current={pp.hex ?? pp.color} at={picker.at} onClose={() => setPicker(null)} />; })()}
      {boarding && <BoardScene sectionId={boarding.sectionId} sceneId={boarding.sceneId} onClose={() => setBoarding(null)} />}
      {/* where she counts her Sections she can add the next: the same act as the + in the left menu */}
      {foot && !scriptList && <button type="button" className="reorg-parts-newfoot" data-parts-new="" onMouseDown={(e) => e.preventDefault()} onClick={() => fresh(false)}><span aria-hidden="true">+</span> {t('reorgPartsNew')}</button>}
      <div className="reorg-parts-live" role="status">
        {line && (
          <div className="reorg-parts-line" data-reorg-connect-line="">
            <span data-line-text="">{line.text}</span>
            {line.undo && <button type="button" data-line-undo="" onClick={() => { line.undo?.(); setLine(null); }}>{t('graftUndo')}</button>}
          </div>
        )}
      </div>
    </section>
  );
}

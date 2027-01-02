import { FluxBoardFrame, FluxCardCoord } from './FluxReadouts';
import { onCardWanted, takeCard } from '../reorg/cardJump';
import { MenuIcon } from './menu/MenuIcon';
import { ThemeIcon } from './ThemeIcon';
import { liveBoxes, tombstone } from '../store/boxTombstones';
import { withCardText } from '../store/textMarks';
import { tickedLine, toggleTick, untick } from '../store/tickLines';
import { forgetBoardPlace, keepPlace, takePlace } from './board/tagDoor';
import { openContextMenu, type ContextMenuItem } from '../store/contextMenu';
import { requestDelete } from '../store/deleteGate';
import { publishBoardSnapshot, registerBoardActions } from '../store/boardSelection';
import { Fragment, Suspense, lazy, useEffect, useLayoutEffect, useRef, useState, useMemo } from 'react';
import { DRAWER_MIN, closeDrawer, useStandingHands } from '../store/menusDrawers';
import { createPortal } from 'react-dom';
import { useLocation, useNavigate } from 'react-router-dom';
import { boardName, fullBoardName, plainLines, firstLine } from '../store/entryText';
import { goneForGood } from './goneForGood';
import {
  getJournalEntry, saveBoardBoxes, flushNow, getDrawer, getProject,
  patchJournalEntry, getBoardsConnecting, generateId, createLooseHomePage, pinPageToBoard,
  getSystemKind, reconcileSystemBoard, restoreTogether, getJournalEntryIncludingDeleted, subscribe, projectGoneWith, restoreWholeProject,
  stashDeletedBoxes, restoreDeletedBox, restoreSame, purgeDeletedBox, getTombstonedBox,
  purgeEntry, emptyTrash, getDeletedEntries, getTrashedCards,
  getPairedPageId,
  getFirstPlanPageId,
  setPinDisplayed, toggleEntryLink, isCardLinkedToEntry, livePinFor, getLinkPeersByCard, addPageLink,
  boardNestChain, pinAspectFor, saveJournalEntry } from '../store/persistence';
import { SURVEY_DRAG_TYPE } from './CascadeSurvey';
import { useBoardMode, lastShownBeforeWalk } from '../store/boardMode';
import { StoryboardProjection, OutlineProjection } from './BoardProjection';
import { withLanes } from '../store/boardStructure';
import { BeginningsRow, type BeginningDoor } from './BeginningsRow';
import { useUnborn } from './UnbornSurface';
import { unbornHref, decodeDeckAnswers, birth, mintUnbornId, readDescriptor } from '../store/unbornPage';
import { sceneOfCard } from '../store/sceneBoard';
import { wantJump } from '../reorg/search/openScript';
import type { HelpLanding } from '../decks/helpMeChoose';
import { darkSheetInk, renderStroke } from '../store/ink';
import { notePasteBlocked, shadowAllows, extractIncomingText } from '../store/voiceWall';
import { getSelectionOffsets, getCaretOffset, setCaretOffset, setSelectionOffsets } from '../store/caretOffset';
import { applyFormat, formatShortcutAction, applyFontPick, fontFaceAt, clearFontSpans, applySizePick, fontSizeAt, clearSizeSpans, type FormatAction } from '../store/draftFormat';
import { decorateEditorFor, decorateMarkdownForCard, readEditorPlainText, revealAtCaret } from '../store/draftDecoration';
import { attachHiddenMarkEditing, hiddenMarkEditingFor } from '../store/hiddenMarksEditing';
import { placeCaret } from '../store/hiddenMarksDom';
import { applyEmDash, findEmDashTrigger } from '../store/emDash';
import { classifyEditKind, createTextUndoStack, type EditKind, type TextUndoStack } from '../store/textUndo';
import { useWayBack } from './useWayBack';
import { useChromeDissolve } from './useChromeDissolve';
import { useLexicon } from '../store/themeLexicon';
import { useDeskLexicon, deskTerm } from '../store/deskLexicon';
import type { DeskTermId } from '../store/lexicon/terms';
import { describePageHome, boardDrawerLine } from '../store/pageHome';
import { routeForEntry } from '../store/routeForEntry';
import { useCascade } from './Cascade';
import { PortToBoardSheet } from './PortToBoardSheet';
import { PinToBoardSheet } from './PinToBoardSheet';
import { ExistingPagePicker } from './ExistingPagePicker';
import { canStandOn, newSame, otherBoards, putOnBoard, takeOffBoard } from '../store/sameNote';
import { isLocked, looseOf, withLock } from '../store/noteLock';
import { besideIt, blankLike, copyOf } from '../store/noteCopy';
import { laid, lies, type Lay } from '../store/noteOrder';
import { Sliver, type SliverContent } from './Sliver';
import { Tutor } from './Tutor';
import { useActionToast } from './ActionToast';
import { SaveBoardPreset } from '../reorg/backMenu/SaveBoardPreset';
import { PresetPicker } from '../reorg/backMenu/PresetPicker';
import { makeBoardFromPreset, useMyBoardPresets } from '../reorg/backMenu/myBoardPresets';
import { askNew, closeBoardAsk } from '../reorg/newWindow/newAsk';
import { BoardNew } from '../reorg/newWindow/BoardNew';
import { backPath } from '../reorg/world/worldTrip';
import { BackBox } from '../reorg/BackBox';
import { useBoardPictures } from './board/useBoardPictures';
import { isPictureCard, useTraceOver } from './board/useTraceOver';
import { useBoardHand } from './board/useBoardHand';
import type { PageFaceSubject } from './PageFace';
import { DeskFrame, useDeskFrameViewport } from './DeskFrame';
import { TopRail, useReorgTop } from '../reorg/TopRail';
import { journalMove } from '../store/notes';
import { DeckWizard } from './DeckWizard';
import { DECKS } from '../decks/library';
import { StepHelp } from './StepHelp';
import { Walk } from './Walk';
import { GraftPicker, type CameFrom } from './GraftPicker';
import { planWriteThis } from '../store/writePlace';
import { ShowAs } from './ShowAs';
import { BookFlip, BookThumbs } from './BookViews';
import { hasKinds } from '../store/cardTable';
import { kindsOn, fieldsOfKind } from '../store/cardKinds';
import { cardHeight, placeKindId, CARD_W } from '../store/studioFind';
import { sameLine } from '../store/mapLines';
import { PeopleChartView, type Beside } from '../reorg/PeopleChartView';
import { webOn } from '../studio/web/hands';
import { CardTable } from '../reorg/CardTable';
import { kindOf, homeViewOf, isDeck, withHomeView, doorHome, namedKindOf, openingViewOf, withNamedKind, KIND_VIEW, type BoardView, type NamedKind } from '../store/boardKind';
import { useBoardKinds } from '../reorg/boardKinds/useBoardKinds';
import { KindChip } from '../reorg/boardKinds/KindChip';
import { projectOf } from '../store/seriesPlan';
import { hasMadeDoc } from '../reorg/docSettings';
import { KIND_PRESETS } from '../reorg/boardKinds/kindPresets';
import { addPlacement, viewsFor, walkOrder, setWalkPos } from '../store/walk';
import { useTheme } from '../store/theme';
import { drawsNorth, lookInForce, trueLook } from '../studio/map/looks/names';
import { atlasLook, atlasOn } from '../studio/atlas/gate';
import type { AtlasSheet } from '../studio/atlas/Atlas';
import type { InsideKind } from '../studio/inside/plan';
import { cardSizes, cardSizeVars } from '../store/boardCardSize';
import { BoardFaceMark, boardFaces, boardMeanings, faceFits } from '../reorg/boardFace';
import { getNotebookPages } from '../store/persistence';
import { greyToShow, bodyIsEmpty, pagesOfPlace, kindled, isLit, withLit } from '../store/guided';
import { fitDealtRows } from '../decks/rowFit';
import { CARD_H } from '../decks/layout';
import { DeckGaps } from './DeckGaps';
import { useDeckRewards } from './useDeckRewards';
import { KindleMark, LitMark } from './Walk';
import { GoalCelebration } from './WritingIncentives';
import { addChildren, sceneDoorFor, childTitleOf, childQuestionOf } from '../store/childSteps';
import { graftTo } from '../store/grafts';
import { usePlace } from '../store/usePlace';
import { sectionsOf } from '../store/place';
import { materializeDeck } from '../decks/engine';
import { SHAPE_W, shapeOf } from '../decks/shapes';
import type { DeckDefinition, DeckAnswers } from '../decks/types';
import { VISUAL_PRESETS, visualArrival, visualRowOf, visualRowsFor, type VisualRow } from '../decks/visual';
import { dealParts, herPlans, herScenes, herSections, missingParts, PART_SHEETS } from '../store/dealPages';
import { PEOPLE_PRESET, PLACES_PRESET, type KindsRow } from '../decks/people';
import { WORLD_PRESETS } from '../decks/worldKinds';
import { withWorldKind } from '../store/worldKinds';
import { pressBack } from '../store/presetUndo';
import { withPeopleKinds, withPlaces, hasPlaceCard } from '../store/peopleKinds';
import { armStartHere, getStartHereCardId, noteDealtCardEdited } from '../store/deckHint';
import type { JournalEntry, Box, Project, SheetShape, StoredFace, Stroke } from '../types';
import type { InkPen } from './InkStratum';
import { InkLayer } from './ink/InkLayer';
import { SheetPopup } from './board/SheetPopup';
import { SheetDot } from './board/SheetDot';
import { PictureSwatch, type PictureSource } from './ink/PictureSwatch';
import { fileUrl } from '../store/files';
import { swatchHomeOf } from '../store/inkSwatchHome';
import { BoardLetterWords } from './board/BoardLetters';
import { dropBlankNotes, newSheet, notesOf, sheetOf, withNotes } from '../store/inkSheet';
import { sheetBefore } from '../store/boardSheets';
import { PlayBoard } from './animatic/PlayBoard';
import { useShelfCardLines } from '../reorg/panels/shelfCard';
import { ownName } from '../reorg/pageHead';
import { useReorgPiece } from '../reorg/themeGate';
import { openExportWindow } from '../reorg/exportDoor';
import { goesOut } from '../store/boardGoesOut';
import { isNomad } from '../nomad/flag';
import { NEW_LAND } from '../nomad/newLand';
import { NomadThread } from '../nomad/thread';
import { ArrowBar, ArrowLine, isArrow, nextHead } from './board/Arrows';
import { BoardEdge, CARD_DRAG } from './board/BoardEdge';
import { openMenuAt } from '../store/menusDrawers';
import { CardLines, cardLook, ShapeStrip } from '../nomad/cardShapes';
import { cardsOnDrawings } from '../store/onDrawing';
import { TurnHandle } from './board/CardTurnHandle';
import { canShape, canTurn, cardTurnOf, drawnShape, drawnTurn, handlePoint, keptOnBoard, SHAPE_ASPECT, turnedCorners, withCardShape, withCardTurn, type CardShape } from '../store/cardShape';
import { shapeWidthPx, shapeLeastPx } from './board/shapeFit';
import { boardInkWanted, clearBoardInk, requestBoardInk } from './ink/boardInkIntent';
import { INK_DEFAULT_PEN } from '../store/ink';
import { TypeControl } from './TypeControl';
import { cardTypeStyle, ensureFaceLoaded } from '../store/fontRoster';
import { SIZE_DEFAULT } from '../store/fontSize';

import { registerFlush } from '../store/flushRegistry';
import { AUTOSAVE_MS, LONG_PRESS_MS, MOUSE_DRAG_THRESHOLD, TOUCH_CANCEL_THRESHOLD, MIN_TEXT_W, MIN_INK_W, MIN_TEXT_H, MIN_PIN_W, MIN_PIN_H, MEASURE_TOLERANCE_PX, naturalPx, VIEWPORT_MIN_PX, CANVAS_MIN_W, BOARD_MAX_Y, BOARD_BREATHING_ROOM, ADD_CARD_GAP, NEW_CARD_H, noteLeast, NOTE_SIZES, newCardW, groupMembers, maxBottom, boxesOverlap, notecardExcerpt } from './board/geometry';
import { BoardInkBox, BoardPinBox, BoardTextBox, NoteDrawn } from './board/BoardBoxes';
import { BoardCardPopup } from './board/BoardCardPopup';
import { CardBox, type NoteActs, type NoteSize } from './board/NoteWindow';
import { noteIsNow, ownKinds, withNoteIs } from '../store/noteIs';
import { noteParts, noteWords } from '../store/noteParts';
import { noteIsPage, noteStays, pageFromNote, withPageInPlace } from '../store/notePage';
import { PresetGround, shapedSets } from './board/PresetGround';
import { PresetGuide } from './board/PresetGuide';
import { CardFacts, CardKindPanel, CardFace, faceKind, useFieldsSetUp } from '../reorg/CardFields';
import { WhereSaidOnCard } from '../reorg/WhereSaid';
import { TimelineView } from '../reorg/timeline/TimelineView';
import { holdsEvents as holdsEventCards, ofEvents, setWhenOfLine, withEventMoved, withNewEvent } from '../store/eventKind';
import { LeftOpenRow } from '../reorg/LeftOpenRow';
import { plansOn } from '../store/plansGate';
import { boardDoors } from '../reorg/backMenu/builtInDoors';
import { pageCalled, planName } from './PlanFlag';

/** A builder can still have the die on a Board: localStorage 'wrizo-die' = '1' (the checks of what is in the tray press it there). Read here: studio/dice reaches no storage and no store (studio-dice-unit D5b, D6). */
const dieBuilders = (): boolean => { try { return localStorage.getItem('wrizo-die') === '1'; } catch { return false; } };
const BOARD_H_LOOKS: readonly string[] = ['machina', 'plateau', 'flux', 'volant'];

export { BoardCardPopup } from './board/BoardCardPopup';
import { useBoardMeasure } from './board/useBoardMeasure';
import { useBoardBox, clearOfMenu, freeInView } from './board/useBoardBox';
import { notesIn } from '../store/notesGate';
import { cardMatches, filtering, isCard, NO_FILTER, tagsOnCards, type BoardFilter } from '../store/boardFilter';
import { BoardFilterRow } from './board/BoardFilter';
import { useBoardSave } from './board/useBoardSave';
import { useBoardTakes } from './board/useBoardTakes';
import { useBoardReflow } from './board/useBoardReflow';
import { useRailLinkDrag } from './board/useRailLinkDrag';
import { useBoardGestures } from './board/useBoardGestures';
import { useBoardKeys } from './board/useBoardKeys';
import type { LastAction } from './board/geometry';
import { useCardKeys, type LineHands } from './board/useCardKeys';
import { LINKABLE, movedBy } from './board/cardKeys';

const GUIDE_ROOM = 190;   // what the guide at a preset's foot takes of the Board (board/PresetGuide.tsx), and the air over it
// FLUX3 S1 - the Schema Live view's two mount points (src/flux3/): the layer and readouts in the board frame, a node record on each card; both render only under ?flux3=1 in Flux
import { FLUX3 } from '../flux3/flag';
import { REORG } from '../reorg/flag';
import { PresetsMenu } from '../reorg/backMenu/PresetsMenu';
import { reorgFor, themeHas } from '../reorg/themeGate';
import { presetBoxes } from '../reorg/backMenu/planPresetOps';
import { docOfPage, partOfRow } from '../reorg/backMenu/planPart';
import { getBoardScale, useBoardScale } from '../flux3/boardZoom';
import { heldLand, planPlaces, signBox } from '../store/placeSigns';
import { useRoomTurns } from '../studio/map/useRoomTurns';
import { placesOn } from '../store/peoplePickers';
import { FluxSchema } from '../flux3/FluxSchema';
import { BoardZoom } from './BoardZoom';
import { BoardZoomOut } from './BoardZoomOut';
import { useMapLand } from '../store/useMapLand';
import { sceneKind } from '../store/sceneKind';
import type { Trying } from '../studio/map/DrawTray';
import type { Brush } from '../studio/map/BrushPicture';
import { DiceDoor } from '../studio/dice/DiceDoor';
import { useDiceHost, cardAside } from './board/useDiceHost';
import { useFacesKeeper } from '../studio/faces/askFaces';
import { STUDIO_GATE } from '../store/studioGate';
import { NorthMark, NotPlacedBand, placeChip, placeFacts } from '../reorg/backMenu/StudioFeedback';
import { InterviewOnCard, useSitting } from '../reorg/backMenu/InterviewOnCard';
import { linkTarget } from '../reorg/CardFields';
import { FluxNodeRecord } from '../flux3/FluxNodeRecord';
import { FluxRoomGround } from '../flux3/FluxRoomGround';   // S4b L1: the circuit ground across the room (a box behind the framed host's content)
import { colourPicks } from '../reorg/menuMarks';
import { isColourSlot, type ColourSlot } from '../reorg/colourSlots';
import { readClipboardData } from '../store/clipboard';
import { docCalled } from '../store/docName';
import { namesAPerson } from '../store/keptNew';

const InsideView = lazy(() => import('../studio/inside/InsideView'));   // the rooms of one place, drawn from this Board's own notes and ties
const Atlas = lazy(() => import('../studio/atlas/Atlas'));   // the new map, over a Map Board (MAPS): loaded only when one is opened
const MapLand = lazy(() => import('../studio/map/MapLand'));   // a Map Board's land: its drawing is loaded only where one is kept
const PlaceSign = lazy(() => import('./board/PlaceSign'));   // a place on that land stands as a sign and a name (PRESETS-B)
const MapRuler = lazy(() => import('../studio/map/MapRuler'));   // and its ruler, only on a Map
const HowLong = lazy(() => import('../studio/map/howlong/HowLong'));   // and, with the Ruler in hand, how long the way takes (MAPS)
const TerrainTray = lazy(() => import('../studio/map/TerrainTray'));   // and Randomize Terrain
const DrawTray = lazy(() => import('../studio/map/DrawTray'));
const MapStrip = lazy(() => import('../studio/map/MapStrip'));   // and the Map's tools, on its left edge
const SHAPE_BRUSHES = ['land', 'water', 'raise', 'lower', 'woods', 'marsh', 'clear'] as const;   // and Draw Terrain's brushes
const MapLooks = lazy(() => import('../studio/map/looks/MapLooks'));   // and, once it keeps a land, 2D, 3D and Look (MAPS)
const WebView = lazy(() => import('../studio/web/WebView'));   // the Web, one more view of a Board (VISUAL-B)

// J4 — the Board: a canvas of positioned boxes (I2/I3 realized). Boxes only
// ever arrive via a port (J4 Slice 2) or, AB4 S2/S5, a pin (a membership
// card) or the sliver's own "Add card" tool — this editor selects, moves,
// resizes, groups/ungroups, edits text in place, and removes.
//
// AB4 — the Wall. S2 adds a 'page-pin' box kind (a membership card
// referencing a page by id, never a copy — BoardPinBox below always reads
// the referenced entry LIVE). S3 adds a 'connection' box kind (a hairline
// between two other cards' ids) — see the `Box` interface's own header
// comment in types/index.ts for the full zero-schema reasoning on why a
// connection is stored as a plain element of the SAME `boxes` array rather
// than a new field or a restructured column. S4 extends corner-drag resize
// to page-pin cards and wires double-click travel with a guaranteed way
// back (a `location.state.fromBoardId` chip on the target surface — see
// JournalEntry.tsx/PageEditor.tsx/ScriptEditor.tsx's own matching comment,
// mirroring the F2 warm-start precedent for one-shot navigation signals).
// S5 finally wires the cascade (strip/cascadeLayers) and the sliver (Add
// card, Connect toggle) — BoardEditor declares `pageKind="board"` instead
// of the standing `pageKind="prose"` placeholder a prior ticket flagged.

const NO_STROKES: Stroke[] = [];   // VISUAL 2.1: a Sheet with nothing drawn yet, the same list each render

export function BoardEditor({ id }: { id: string }) {
  const navigate = useNavigate();
  const location = useLocation();
  const { t } = useDeskLexicon();
  // B1 — a genuine defect found live while repairing this ticket's own
  // harness suite (j5.mjs): JournalEntry.tsx's single-page "Add to…" MOVES
  // verb carries its one-shot confirmation as router history state
  // (`{ actionToast }`) targeting '/journal', consumed by whichever
  // component mounts there next. Journal.tsx used to read it (its own
  // now-deleted effect); the Board never did — App.tsx's JournalBoardGate
  // now passes the state through the bridge, and this is the ONE-SHOT
  // consume-and-replace pattern Journal.tsx's own retired effect used,
  // reproduced verbatim (toast.show, then replace history so a later
  // back/refresh never re-shows it).
  const actionToast = useActionToast();
  useEffect(() => {
    const state = location.state as { actionToast?: string } | null;
    if (state?.actionToast) {
      actionToast.show(state.actionToast);
      navigate(location.pathname + location.search, { replace: true });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const initialEntry = getJournalEntry(id);
  // B1 S1/S3 — a plain, cheap, per-render check (persistence.ts's own
  // getSystemKind): every system-board guard in this component (S2's
  // reconcile effect, S3's arrange-never-author restrictions, S4's Restore
  // row) branches on this ONE value. A genuinely ordinary Board's own
  // behavior is untouched by every one of those branches (S3's own "User
  // Boards are untouched by this slice" law).
  const systemKind = getSystemKind(initialEntry);
  const isSystemBoard = !!systemKind && systemKind !== 'notes';   // Notes is hers to write on: its Cards are made, changed and deleted like any Board's
  // AB1 S1 — DeskFrame owns the viewport at >=1100px only; below that this
  // renders its exact pre-AB1 markup. No mode strip on Board (Trellis-side
  // by design — matches w1.mjs's existing "board never gets mode tabs"
  // assertion), so DeskFrame mounts here with no modeStrip prop.
  const framed = useDeskFrameViewport();
  // THE REORG'S TOP RAIL: on only under ?reorg=1 in Machina (reorg/TopRail.tsx); off, this header is byte-for-byte what it was
  const reorgTop = useReorgTop();
  // AB1 S3 — the vanishing law, generalized to Board too. A Board has no
  // live pen-stroke authoring (J4: ink boxes only ever arrive via a port,
  // never drawn here), but committing text inside a selected text box IS
  // real keydown/words-producing input (the brief's own S3 wording: "any
  // words-producing input (keydown, pen stroke) dissolves every non-page
  // zone together" does not carve Board out) — wired here the same way
  // ScriptEditor wires its own dissolve: mounted unconditionally (so its
  // begin/endSession bookkeeping is uniform) but only ever triggered when
  // framed, since Board had no dissolve engine at all before this ticket.
  const boardDissolve = useChromeDissolve({ surface: 'board', editorSelector: '.board-canvas' });

  // non-null only while this board has no row yet: the first box writes the row; a titled board is born at once [BoardEditor §20]
  const unborn = useUnborn(id);
  const unbornRef = useRef(unborn);
  unbornRef.current = unborn;

  // a system board, the Notes Board and a page's paired Plan board take no part in the way-back (the slot keeps the page's own departure); decided once per mount [BoardEditor §21]
  const [participatesInWayBack] = useState(() => !systemKind && !getPairedPageId(id));
  // W2 - THE WALK'S CARET: a card written in the Walk is a writing surface, so "Write this" (and any departure from the Walk) keeps the caret in the card for the way back. Only while the Walk's card editor is mounted; every other board
  // view still hands this hook neither element nor offset, as before. The step itself and the view are the Deck's own device-local memory (setWalkPos, boardMode).
  const walkEditor = () => document.querySelector<HTMLElement>('.walk-card .board-popup-editor');
  useWayBack({ entryId: id, participatesInWayBack, editorEl: walkEditor, applyCaret: offset => { const el = walkEditor(); if (el) setCaretOffset(el, offset); } });

  // BM1 S3/S8 — the board's own mode, persisted per board (client-local, zero
  // schema, the FX9 family). A system Board is never a projection surface —
  // its cards are DERIVED, not a writer's plan — so it stays forced OPEN and
  // never shows the mode bar (keeping every system-board harness byte-identical,
  // and the bar's PAGE → door meaningless there). The flip preserves this: the
  // mode is read back from the store on every mount, so a round trip lands on
  // the same face (S8's "mode survives a round trip").

  const [boxes, setBoxes] = useState<Box[]>(() => liveBoxes(initialEntry?.boxes));
  // W1 (the Walk, board kinds and "Show as"; store/boardKind.ts): the board's KIND and HOME VIEW are read from its own board-meta (`boxes`, so a Preset-born deal that has not been saved yet already reads as a Deck). The view SHOWN is the
  // device-local "last shown as", else the home view, else Open - and only ever one of the views this kind OFFERS (a Board: Open / Storyboard / Outline / Walk; a Book - the Journal: Flip / Thumbnails; a Deck on a narrow screen: only the Walk;
  // Trash and the Shelf: Open, no choice). Switching a view writes nothing to the board.
  const theme = useTheme();
  const boardKind = kindOf({ boxes });
  // THE KINDS SHE CHOOSES (step 4 S1): with them on, a kind says how the Board opens and which Presets stand first
  const kinds = useBoardKinds() && !isSystemBoard && boardKind !== 'book';
  const namedKind = namedKindOf({ boxes });
  // a Page's first Plan has no kind saved and is a Plan all the same (Fable, Dec 9): its chip says so, and nothing is written
  const firstPlan = kinds && !!getFirstPlanPageId(id);
  const chipKind: NamedKind = firstPlan && namedKind === 'blank' ? 'plan' : namedKind;
  const [openedAsMap] = useState(() => kinds && namedKind === 'map');   // a Map opens as a drawing surface
  // A BOARD OF EVENTS OPENS ON ITS LINE (Fable, Dec 26; reorg/timeline/), told once as it opens: an ordinary Board given its first event does not turn under her hands
  const timeHere = kinds && framed && boardKind === 'board' && holdsEventCards(boxes, t('eventKind'));
  const [opensOnTime] = useState(() => timeHere && ofEvents(boxes, t('eventKind')) && !openedAsMap);
  const homeOwn = kinds ? openingViewOf({ boxes }) : homeViewOf({ boxes });
  const homeView = opensOnTime && (homeOwn === 'open' || boxes.some((b) => b.deckStep?.deck === 'timeline')) ? 'time' : homeOwn;
  const narrowBoard = !framed;
  const deckBoard = isDeck({ boxes });
  const [boardModeRaw, setBoardModeRaw] = useBoardMode(id, homeView);
  // A BOARD'S PLAN (the reorg, behind ?reorg=1 in Machina: the Outline view is the Plan): the Presets control loads a starting shape as ordinary rows, and a row wears its grey prompt (Box.planHint) until a Part under it has words
  // (the Part is a page of the board's own Doc that the row's card is linked to: reorg/backMenu/planPart.ts). Off the switch, or in another theme, the Outline is what it was.
  const planPresets = reorgFor(theme) && themeHas('back', theme) && !isSystemBoard;   // reorgFor: the switch-over's Machina-only default (Fable, Nov 21, 9:40 pm)
  const planRowHint = (b: Box): string => (b.planHint && !partOfRow(id, b.id, docOfPage(id))?.written ? b.planHint : '');
  // THE TABLE (G22b; ?plans=1, Machina): one more view of a Board of her own that has a kind of Card, never on a narrow screen
  const tableHere = plansOn(theme) && !isSystemBoard && !narrowBoard && boardKind === 'board' && hasKinds(boxes);
  // THE PEOPLE CHART (Part C): one more view where a Board holds the Person kind, read from the Board, never saved; in every theme that has Plans (Fable, Dec 22, 7:32 pm: "the chart in the other three themes")
  const chartHere = tableHere && kindsOn(boxes).some((k) => k.id === 'person' || namesAPerson(k.name));
  // the Web (VISUAL-B, Dec 24): a Board of hers with two Cards or more; a Map draws its own
  const webHere = webOn(theme) && !isSystemBoard && !narrowBoard && boardKind === 'board' && namedKind !== 'map' && boxes.filter((b) => b.kind === 'text').length >= 2;
  const offeredViews: BoardView[] = isSystemBoard && boardKind !== 'book' ? ['open'] : [...viewsFor(boardKind, narrowBoard, deckBoard), ...(tableHere ? ['table' as const] : []), ...(chartHere ? ['chart' as const] : []), ...(webHere ? ['web' as const] : []), ...(timeHere ? ['time' as const] : [])];
  // VISUAL 1a.3: a Board reached by "Draw on a Board" opens on its canvas for this visit (her kept "shown as" is not written)
  const [inkArrival, setInkArrival] = useState(() => openedAsMap || boardInkWanted(id));
  const boardMode: BoardView = inkArrival && offeredViews.includes('open') ? 'open' : offeredViews.includes(boardModeRaw) ? boardModeRaw : offeredViews.includes(homeView) ? homeView : offeredViews[0];
  const setBoardMode = (m: BoardView) => { setInkArrival(false); setBoardModeRaw(m, boardMode); };
  // choosing a kind writes the kind and shows the Board its way; no Card is touched
  const pickKind = (k: NamedKind) => {
    if (k === chipKind) return;
    setBoxes((prev) => withNamedKind(prev, k, generateId));
    const view = KIND_VIEW[k];
    if (view && offeredViews.includes(view)) setBoardMode(view);
  };
  // a card added in the Walk: the Walk lands on it
  const [boardFor, setBoardFor] = useState<{ box: Box; el: HTMLElement } | null>(null);   // "Add to: Board": the note, and where the list of her Boards hangs
  const [placeFor, setPlaceFor] = useState<{ box: Box; el: HTMLElement } | null>(null);   // W2 "Place a page...": the card and the door it was pressed on (the picker anchors under it)
  const [, setPlacedTick] = useState(0);   // a page was placed: the rail's leaf for the card is read again
  const [walkJumpId, setWalkJumpId] = useState<string | null>(null);   // LIVE boxes only: a deleted card is a tombstone in storage, carried through every save by saveBoardBoxes
  const [selectedId, setSelectedId] = useState<string | null>(null);
  // A FILTER ON THIS BOARD (T5; ?notes=1, Machina): in memory only, never saved; closing the row puts the Board back as it was. Cards that do not match dim where they stand (data-filtered-out).
  const [filterOpen, setFilterOpen] = useState(false);
  const [filter, setFilter] = useState<BoardFilter>(NO_FILTER);
  const [filterOnly, setFilterOnly] = useState(false);
  const filterHere = notesIn(theme) && !isSystemBoard;
  const filterAll = filterHere ? boxes.filter(isCard) : [];
  const filterCards = filterAll.filter(b => !(b.kind === 'page-pin' && b.onCanvas === false));   // what stands on the canvas: what is counted and gathered
  const dimmed = filterHere && filterOpen && filtering(filter) ? new Set(filterAll.filter(b => !cardMatches(b, filter)).map(b => b.id)) : null;
  useEffect(() => { if (dimmed && selectedId && dimmed.has(selectedId)) setSelectedId(null); }, [filter, filterOpen]);   // eslint-disable-line react-hooks/exhaustive-deps -- a Card that dims loses its selection
  useEffect(() => { if (filterOnly) setSelectedId(null); }, [filterOnly]);
  useEffect(() => { if (boardMode === 'table' || boardMode === 'chart' || boardMode === 'web' || boardMode === 'time') { setSelectedId(null); setSelectedConnectionId(null); } }, [boardMode, selectedId]);   // the Delete key has nothing to take while the Table shows
  // the Card that stands beside the chart goes when the chart does
  const [chartAt, setChartAt] = useState<Beside | null>(null);
  const wasChartRef = useRef(false);
  useEffect(() => { const drawn = boardMode === 'chart' || boardMode === 'web' || boardMode === 'time'; if (wasChartRef.current && !drawn) setPopupBoxId(null); wasChartRef.current = drawn; }, [boardMode]);
  useEffect(() => { setFilterOnly(false); }, [filterCards.length]);   // a Card made or removed while gathered: back to the Board, where it can be seen
  const deleteHeldRef = useRef(false);   // the Delete key never takes a dimmed Card
  // VISUAL 1a.3 - DRAWING ON A BOARD. The ink is the Board row's own `strokes` (the field a page's ink already uses: no new field, no migration), normalised by the Board's width as its cards are.
  // The pen is in hand only on the canvas view of an ordinary, framed Board; any other view puts it down. Session only, like a page's.
  const [cameToDraw] = useState(() => openedAsMap || boardInkWanted(id));
  // A MAP OPENS ON ITS LAND WITH THE PEN AWAY, ITS MENU SHUT (Nick, Dec 25: the menus, piece I): its tools stand in the strip on its left edge, and the pen is one of them. A Board she was sent to
  // draw on still comes with the pen.
  const startedInInk = cameToDraw && !openedAsMap;
  useEffect(() => { clearBoardInk(id); }, [id]);
  const [boardInstrument, setBoardInstrument] = useState<'text' | 'ink'>(startedInInk ? 'ink' : 'text');
  const exportOn = useReorgPiece('uplink');   // where a theme has the Export window
  const reorgFrontOn = useReorgPiece('front');   // the switch off (tests only), a Board's drawer stays exactly as it was
  const canInk = reorgFrontOn && framed && !isSystemBoard && boardMode === 'open';
  // THE MENU BUILD, PIECE H (Dec 25; Machina first): the Board's tools on its edges, its views as words, its lines kept in sight
  const boardH = (BOARD_H_LOOKS.includes(theme) || (NEW_LAND && theme === 'nomad')) && reorgFrontOn && framed && !isSystemBoard && boardKind !== 'book';   // Nomad keeps its old doors until the new land is on (nomad/newLand.ts)
  const holdsLand = boardH && (namedKind === 'map' || heldLand(boxes) !== '');
  const eventKinds = boardH ? new Set(['event', ...kindsOn(boxes).filter((k) => k.name.trim().toLowerCase() === 'event').map((k) => k.id)]) : null;
  const holdsEvents = !!eventKinds && boxes.some((b) => !!b.cardKind && eventKinds.has(b.cardKind) && !b.deletedAt);
  const holdsFamily = boardH && boxes.some((b) => !b.deletedAt && ['parent', 'parent2', 'partner'].some((f) => !!b.fields?.[f]));
  const lineRef = useRef<LineHands>({ wait: false });
  const [lineWaits, setLineWaits] = useState(false);
  lineRef.current.done = () => setLineWaits(false);
  const pictureFile = useRef<HTMLInputElement>(null);
  // the Line is put down by its own square, by Esc, and by taking any other tool
  const lineDown = () => { lineRef.current.wait = false; setLineWaits(false); connectEndRef.current?.(); };
  useEffect(() => {
    if (!lineWaits) return;
    const esc = (e: KeyboardEvent) => { if (e.key === 'Escape') { lineRef.current.wait = false; setLineWaits(false); } };
    window.addEventListener('keydown', esc, true);
    return () => window.removeEventListener('keydown', esc, true);
  }, [lineWaits]);
  const inkNow: 'text' | 'ink' = canInk ? boardInstrument : 'text';
  useEffect(() => { if (!canInk) setBoardInstrument('text'); }, [canInk]);
  // ONE TOOL AT A TIME (Fable, Dec 23, 7:24 pm): a Map's ruler (and what comes after it) is taken up by putting the pen down, and taking the pen puts it away
  // And the pen comes back to her hand when the tool is put away (Fable, 7:30 pm: she measures, and the pen is still in her hand)
  const [mapTool, setMapTool] = useState<'ruler' | 'draw' | null>(null);
  const penWas = useRef(false);
  // In the Board's frame the menu and the pen go together: her Map's Pen opens Ink beside the strip, as Draw does on a Board (there is no handle left to open it by)
  const takePen = () => { if (!(boardH && openMenuAt('ink'))) setBoardInstrument('ink'); };
  const takeMapTool = (tool: 'ruler' | 'draw' | null) => {
    lineDown();   // her Map's tools are "any other tool" to an armed Line, as the Board's are
    setMapTool(tool);
    if (tool) { penWas.current = inkNow === 'ink'; setBoardInstrument('text'); } else if (penWas.current) { penWas.current = false; takePen(); }
  };
  useEffect(() => { if (inkNow === 'ink') { setMapTool(null); penWas.current = false; } }, [inkNow]);
  const [mapBrush, setMapBrush] = useState<Brush>('land');   // the brush her Map's strip has taken up (studio/map/MapStrip.tsx)
  const [mapColumn, setMapColumn] = useState<Brush>('land');   // whose column is open: the brush, or with Clear in her hand the one it was taken in
  const pickBrush = (b: Brush) => { setMapBrush(b); if (b !== 'clear') setMapColumn(b); };
  useEffect(() => { if (inkNow === 'ink') setSelectedId(null); }, [inkNow]);   // no card stays selected under the pen (Delete would remove it)
  const [boardStrokes, setBoardStrokes] = useState<Stroke[]>(() => initialEntry?.strokes ?? []);
  const [boardPen, setBoardPen] = useState<InkPen>(INK_DEFAULT_PEN);
  const [boardEraser, setBoardEraser] = useState(false);
  const boardInkRef = useRef<HTMLDivElement>(null);
  const madeNotesRef = useRef<{ id: string; group: string } | null>(null);   // VISUAL 2.1: the notes card an open Sheet may make
  const [boardSheetH, setBoardSheetH] = useState(0);
  // FX4 S5 — the card popup (inline contenteditable editing RETIRES whole):
  // the id of the text card currently open in BoardCardPopup, or null. The
  // board itself blurs+dims behind it (the mockup's own treatment) while
  // open.
  const [popupBoxId, setPopupBoxId] = useState<string | null>(null);
  const fieldsSetUp = useFieldsSetUp();   // a kind's list of fields beside the opened Card: shut until she presses (reorg/CardFields.tsx)
  const [besideSection, setBesideSection] = useState<string | null>(null);   // the Sheet's dot opened it with its Section beside (board/SheetDot.tsx)
  // B3 S3 — door 2: the Board's own Add flow gains "From a deck…" beside
  // its existing options. `deckWizardOpen` mounts DeckWizard.tsx (opt-in,
  // ONLY on this click — the anti-solicitation law S1 binds); the wizard's
  // own last act (onDeal) materializes the chosen deck's cards PURELY
  // in-memory (materializeDeck, decks/engine.ts) against this component's
  // own live `boxes` (boxesRef.current, not a fresh store read) and appends
  // them via the SAME setBoxes path any other card creation already uses —
  // BoardEditor's own existing debounced autosave effect persists them,
  // exactly like onAddCard above. A direct saveBoardBoxes call here instead
  // would race that same debounced autosave (the harness seeding/flushNow
  // race this project has already diagnosed once, generalized) — see
  // decks/engine.ts's own header comment for the full reasoning.
  const [deckWizardOpen, setDeckWizardOpen] = useState(() => !!unborn?.descriptor.deck);
  const [savePresetOpen, setSavePresetOpen] = useState(false);   // MY PRESETS: this Board's shape into a preset (under ?plans=1)
  const [myBoardsOpen, setMyBoardsOpen] = useState(false);   // her Board presets, from this Board's Presets
  // A Board's Presets stands in New's window (reorg/newWindow/BoardNew.tsx; Fable, Dec 25, 7:49 am). `fromNew`: the wizard up now was sent from there, so its way back is there too, and `help` opens it on the Guide
  // `deck=library` on the address asks for the list itself (the old Boards pop-out's All Presets): New's window does not stand in for it there
  const [fromNew, setFromNew] = useState<{ help: boolean } | null>(() => (unborn?.descriptor.deck && unborn.descriptor.deck !== 'library' ? { help: false } : null));
  const myBoardCount = useMyBoardPresets().length;
  useEffect(() => () => closeBoardAsk(id), [id]);
  // W3 - From my pages' picker reads the writer's CURRENT PLACE (the Drawer she is in, or the Journal), so it works on a board that does not exist yet; the cards it deals are grafted once the board's row does
  // (a graft needs the row: an unborn board is born by its first box, in the effect below the autosave).
  const place = usePlace();
  const pendingGraftsRef = useRef<{ boxId: string; entryId: string }[]>([]);
  // BIG PROJECTS step 2 - a PRESET on the Boards tab opens a new board with its deck's wizard already running: the deck id rides the address (descriptor.deck), is read once while
  // the board is unborn, and is dropped when the wizard closes (so a later Templates press opens the library as it always did).
  const [startDeckId, setStartDeckId] = useState<string | null>(() => unborn?.descriptor.deck ?? null);
  // W4 - the librarian's pre-answered deal questions ride the address with the deck id (store/unbornPage.ts deckAnswers)
  const [startAnswers] = useState(() => decodeDeckAnswers(unborn?.descriptor.deckAnswers ?? null));
  // TOOLS #9 - Q3's landing for the librarian's pick: from the address (a pick made in the Boards pop-out) or told by the wizard's own "Begin" (a pick made inside it). Applied ONCE, by the deal that follows;
  // dropped when the wizard closes. `walkHelpId` is the one-shot for "a little": the first dealt card whose "?" the Walk opens once, then forgets (nothing stored).
  const landingRef = useRef<HelpLanding | null>(unborn?.descriptor.landing ?? null);
  const [walkHelpId, setWalkHelpId] = useState<string | null>(null);
  // B3 S1 — the "Start Here" hint's own id (store/deckHint.ts, keyed per
  // board, never schema). Read fresh on every mount of THIS board (the
  // lazy initializer re-runs whenever `id` changes — PageEditor.tsx's own
  // delegation already keys BoardEditor by id, so navigating to a
  // DIFFERENT board is a genuine remount, not a stale carry-over).
  const [startHereCardId, setStartHereCardId] = useState<string | null>(() => getStartHereCardId(id));
  // W5 (gaps, rewards, Lit) - ONLY on a Deck. The Deck's steps are the Walk's order; `kindled()` (store/guided.ts) is the single gate. The rewards hook decides and times the moments (store/deckRewards.ts);
  // Lit is the writer's own mark (`lit` on the card's box) and never counts, never completes, never celebrates.
  const deckSteps = deckBoard ? walkOrder(boxes) : [];
  const deckKindled = new Set(deckSteps.filter(b => kindled(id, b, boxes)).map(b => b.id));
  const deckLit = new Set(deckSteps.filter(b => isLit(b)).map(b => b.id));
  // a SUB-STEP (a card nested under a step by `parentId`) is walked and begun on its own, but the gaps line names MAIN steps only and a Deck completes when every main step is kindled (children never block it)
  const deckMain = deckSteps.filter(b => !b.parentId);
  // THE GUIDE AT A PRESET'S FOOT (board/PresetGuide.tsx), on the Board's own view: the step she has chosen, else the one the guide is on, else the first with nothing in it
  const [guideOff, setGuideOff] = useState(false), [guideId, setGuideId] = useState<string | null>(null), guideFresh = useRef(false);
  // (on the Storyboard and the Outline too: the same steps, one after another, with the same questions)
  const shapes = (boardMode === 'open' || boardMode === 'storyboard' || boardMode === 'outline') && !isSystemBoard && boxes.some((b) => b.deckStep) ? shapedSets(boxes) : [], shaped = boardMode === 'open' && shapes.length > 0;
  const guideSteps = shapes.find((x) => x.some((b) => b.id === selectedId)) ?? shapes.find((x) => x.some((b) => b.id === guideId)) ?? shapes[shapes.length - 1] ?? [];
  const guided = shapes.length > 0 && !guideOff && !popupBoxId && !deckWizardOpen && !narrowBoard, stepsDone = new Set(shapes.flat().filter((b) => kindled(id, b, boxes)).map((b) => b.id));
  const guideNow = !guided ? null : guideSteps.find((b) => b.id === selectedId)?.id ?? guideSteps.find((b) => b.id === guideId)?.id ?? guideSteps.find((b) => !stepsDone.has(b.id))?.id ?? guideSteps[0]?.id ?? null;
  // off the Board the step the guide is on is brought to the middle of what she sees, clear of the guide itself
  useEffect(() => { if (guideNow && boardMode !== 'open') document.querySelector(`[data-sb-card="${CSS.escape(guideNow)}"], [data-outline-row="${CSS.escape(guideNow)}"]`)?.scrollIntoView({ block: 'center', inline: 'nearest' }); }, [guideNow, boardMode]);
  const deckRewards = useDeckRewards(id, deckBoard, deckSteps.map(b => b.id), deckKindled, deckMain.map(b => b.id));
  const [walkCurId, setWalkCurId] = useState<string | null>(null);
  const [canUndo, setCanUndo] = useState(false);
  // FX8 S3 — a small, read-only flag for the card-body cursor's own
  // `grab` -> `grabbing` swap during an actual active move-drag (CC's own
  // disclosed call, not required by the ticket — a static `grab` throughout
  // would have been acceptable too). Set true ONLY in `beginMove` below
  // (the real "past the 6px threshold, genuinely moving" phase — never
  // `pending`/`resizing`/`threadDrag`) and cleared in `finish` on every
  // gesture end (commit OR cancel alike). This does NOT touch the
  // selection/drag/threshold state machine itself — `phase` and its
  // transitions are completely unchanged; this is purely an additional,
  // read-only mirror of one of its existing transitions, the same shape
  // `threadArmedFrom` already uses to drive `data-thread-armed` in the JSX.
  const [isDragging, setIsDragging] = useState(false);
  // FX4 S4 — the board canvas's own both-axis resize: a persisted override
  // riding the 'board-meta' box (types/index.ts). null on either axis means
  // "never resized" — auto-fit exactly as every pre-FX4 board already did
  // (the wrapper's own measured width; a content-driven height), so an
  // existing board with no board-meta element behaves byte-identically.
  const boardMetaInitial = (initialEntry?.boxes ?? []).find(b => b.kind === 'board-meta');
  const [canvasOverrideW, setCanvasOverrideW] = useState<number | null>(boardMetaInitial?.canvasW ?? null);
  const [canvasOverrideH, setCanvasOverrideH] = useState<number | null>(boardMetaInitial?.canvasH ?? null);
  // FX4 S6 — the handle-drag thread gesture, replacing AB4's connect-mode
  // toggle whole: double-clicking the brass resize handle on a selected
  // card arms a thread-drag FROM that card (threadArmedFrom); the very next
  // pointer-down/move/up anywhere on the canvas draws a live preview line
  // and, on release, mints a hairline if it lands inside a DIFFERENT card,
  // or cancels on release over empty board / Escape. The underlying
  // 'connection' Box creation/storage below is UNCHANGED from AB4 — only
  // the gesture that triggers it is new.
  const [threadArmedFrom, setThreadArmedFrom] = useState<string | null>(null);
  // BIG PROJECTS STEP 3 (3a): connection mode entered from the graft KNOB - the knob is the origin circle, so the corner square does not morph
  const [connectFromKnob, setConnectFromKnob] = useState(false);
  // connection mode: threadArmedFrom is the card whose corner square was double- or right-clicked; these are the rest of its render state (the card under the arm, the flash after a link or unlink) [BoardEditor §22]
  const [connectTarget, setConnectTarget] = useState<string | null>(null);
  const [connectFlash, setConnectFlash] = useState<{ a: string; b: string; off: boolean; line: boolean } | null>(null);
  const connectEndRef = useRef<(() => void) | null>(null);
  const armTipRef = useRef<SVGCircleElement | null>(null);
  const [selectedConnectionId, setSelectedConnectionId] = useState<string | null>(null);
  // AB4 S2 — the Page face's sending sheets (Port, Pin) — Board never had
  // these before that ticket (S5's own "every surface carries the same
  // chrome system" closing line). B2 S4 — Move/Copy (AddToSheet, `addOpen`)
  // RETIRES here: superseded by the Places panel (PlacesPanel.tsx, mounted
  // inside CascadePanels.tsx's PagePanel), the SAME store paths, reached
  // through the Page category exactly as before.
  const [portOpen, setPortOpen] = useState(false);
  const [pinOpen, setPinOpen] = useState(false);
  const shelfLines = useShelfCardLines(initialEntry);   // what a Page's Card on the Shelf offers (B2 S2's "Pin to a Board" is one of its lines)
  const swatchReturn = useRef<HTMLElement | null>(null);   // where focus was when the card's menu opened: the swatch window gives it back
  const [swatchPicture, setSwatchPicture] = useState<PictureSource | null>(null);   // INK I3: a Photo Card's picture, open in the swatch window (only its colour is kept)
  // B2 S5 — the board-side "Existing page…" door (ExistingPagePicker.tsx).
  const [existingPageOpen, setExistingPageOpen] = useState<false | 'beginConnectPage' | 'boardEdgePage'>(false);   // the word of the door she pressed heads the window

  const boxesRef = useRef(boxes);
  // ITEM 207 - a card that wears a non-eager face fetches it when the board opens (or when a card arrives wearing one).
  const cardFaceNames = boxes.map(b => b.fontFace?.name ?? '').filter(Boolean).sort().join('|');
  useEffect(() => { cardFaceNames.split('|').forEach(n => { if (n) void ensureFaceLoaded(n); }); }, [cardFaceNames]);
  boxesRef.current = boxes;
  const selectedIdRef = useRef(selectedId);
  // Delete / Backspace on a selected card removes it (the "Remove" row is gone) - the key handler is a [] effect, so it calls the current render's removeSelected through this ref
  const removeSelectedRef = useRef<() => void>(() => {});
  const removeConnectionRef = useRef<(connId: string) => void>(() => {});
  const addConnectionRef = useRef<(a: string, b: string, had?: Pick<Box, 'arrow' | 'word'>) => string | null>(() => null);
  // CONNECTOR-B: a thumbnail dropped on the board becomes a LINKED COPY - the pointer effect (a []-ish effect) reaches the board's state through this
  const linkedCopyRef = useRef<(entryId: string, x: number, y: number) => void>(() => {});
  const [linkTick, setLinkTick] = useState(0);
  const undoRef = useRef<() => void>(() => {});
  // the right-click menus are built from this render's state; the pointer effect (a []-ish effect) reaches them through this ref
  const ctxActionsRef = useRef<{ card: (x: number, y: number, boxId: string) => void; board: (x: number, y: number) => void; hand: (x: number, y: number) => void }>({ card: () => {}, board: () => {}, hand: () => {} });
  selectedIdRef.current = selectedId;
  const popupBoxIdRef = useRef(popupBoxId);
  const { traced, tracedRef, toggleTrace } = useTraceOver(id);
  popupBoxIdRef.current = popupBoxId;
  // THE MENU KEY ON A SELECTED CARD (Nick, Dec 1, "defaults"; Fable, Dec 1 10:19 pm: "the menu key opens the SELECTED card's menu"): a card cannot take the focus, so the key reads the selection. The menu key and Shift+F10 open the
  // card's menu (the same list as its right-click and its three dots) beside the card; while a card's own pop-up is open, or she is typing in a field, the key is left alone.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'ContextMenu' && !(e.shiftKey && e.key === 'F10')) return;
      if (popupBoxIdRef.current || (e.target as HTMLElement | null)?.closest?.('input, textarea, select, [contenteditable="true"]')) return;
      const sel = selectedIdRef.current;
      const el = sel ? canvasRef.current?.querySelector<HTMLElement>(`.board-box[data-box-id="${sel}"]`) : null;
      if (!sel || !el) return;
      const r = el.getBoundingClientRect();
      e.preventDefault(); e.stopPropagation();
      ctxActionsRef.current.card(r.left + 12, r.bottom, sel);
    };
    document.addEventListener('keydown', onKey, true);
    return () => document.removeEventListener('keydown', onKey, true);
  }, []);
  // click-to-create: a click on empty board makes a card, a click-drag sizes it first; refs, because the canvas's native pointer listeners must read the current answer [BoardEditor §23]
  const createAllowedRef = useRef(false);
  createAllowedRef.current = !isSystemBoard && boardMode === 'open';
  const ghostRef = useRef<HTMLDivElement | null>(null);
  const freshEmptyIdsRef = useRef<Set<string>>(new Set());
  // the starters' fade (BeginningsRow): the first press anywhere on the board dismisses them; a board that gets cards and later empties again starts them fresh
  const [startersFaded, setStartersFaded] = useState(false);
  const threadArmedFromRef = useRef(threadArmedFrom);
  threadArmedFromRef.current = threadArmedFrom;
  const selectedConnectionIdRef = useRef(selectedConnectionId);
  selectedConnectionIdRef.current = selectedConnectionId;
  const lastActionRef = useRef<LastAction>(null);
  const lastSavedRef = useRef(boxes);
  const measureEls = useRef<Map<string, HTMLDivElement>>(new Map());
  // the box being resized now: the auto-grow effect skips it mid-drag, so the pointer alone sets w/h, and the content floor is reconciled once when the drag ends [BoardEditor §24]
  const activeResizeIdRef = useRef<string | null>(null);
  // BUG 32c - the text cards the writer has acted on in THIS visit (an edit that changed the words, or a resize). Only these - and the dealt row they sit in - are ever fitted DOWN to their content; a card the writer has not acted on keeps its size, so a plain open shrinks nothing. Never stored.
  const touchedRef = useRef<Set<string>>(new Set());
  // when the last resize or move ended, so the canvas's double-click can tell a gesture's own second click from a request to edit [BoardEditor §25]
  const lastGestureEndRef = useRef(0);
  // FX4 S6 — the live thread-drag preview line's own endpoint, updated
  // imperatively on pointermove (the same "don't trigger a React render on
  // every move" discipline JournalEntry.tsx's own eraser ring already uses)
  // — only the ARM/DISARM transitions (threadArmedFrom itself) go through
  // React state, since those are rare, discrete events.
  const previewLineRef = useRef<SVGLineElement | null>(null);
  // FX4 S4 — the canvas resize handle's own drag-start snapshot (plain
  // React pointer events + native setPointerCapture, not the delegated
  // canvas pointer-effect above — a separate, independent gesture on a
  // different element).
  const canvasResizeStartRef = useRef<{ x: number; y: number; w: number; h: number } | null>(null);

  const canvasRef = useRef<HTMLDivElement | null>(null);
  // SEVERAL CARDS IN HER HAND (board/useBoardHand.ts): the thin box drawn over the ground, and what she holds
  const handBoxRef = useRef<HTMLDivElement | null>(null);
  const hand = useBoardHand({ boxesRef, setBoxes, selectedId, selectedIdRef, setSelectedId, canvasRef, tracedRef, popupBoxIdRef, removeRef: removeSelectedRef, lastActionRef, setCanUndo });
  const wrapRef = useRef<HTMLDivElement | null>(null);

  const project: Project | null = initialEntry?.projectId ? getProject(initialEntry.projectId) : null;
  const drawer = project?.drawerId ? getDrawer(project.drawerId) : null;

  // AB4 S5 — star/tag mutations + the Page face's subject, mirroring
  // JournalEntry.tsx/PageEditor.tsx/ScriptEditor.tsx's own patch-based
  // closures exactly (all four now share the identical shape). `initialEntry`
  // is re-read fresh every render (a plain call above, not useState — this
  // file's existing "no cached snapshot" discipline), so `.starred`/`.tags`
  // stay live across repeated toggles.
  const toggleStar = () => { if (!initialEntry) return; patchJournalEntry(id, initialEntry.text, { starred: !initialEntry.starred }); flushNow(); };
  const addTag = (tag: string) => {
    if (!initialEntry) return;
    const tags = initialEntry.tags ?? [];
    if (!tags.includes(tag)) patchJournalEntry(id, initialEntry.text, { tags: [...tags, tag] });
    flushNow();
  };
  const removeTag = (tag: string) => {
    if (!initialEntry) return;
    patchJournalEntry(id, initialEntry.text, { tags: (initialEntry.tags ?? []).filter(t => t !== tag) });
    flushNow();
  };

  // AB4 S5 — the cascade, replacing the standing "Board was never wired
  // into the cascade" gap (CD2's own note). `useCascade` is a HOOK: it must
  // run unconditionally, before the `if (!initialEntry) return null` guard
  // below (Rules of Hooks) — a harmless placeholder entry covers the
  // split-second `initialEntry` is genuinely null; nothing ever reads it,
  // since the component returns null right after this hook zone in that
  // case.
  const pinnedBoardTitles = initialEntry ? getBoardsConnecting(initialEntry.id).map(b => b.title) : [];
  const { homeLabel: describedHomeLabel, memberships } = describePageHome(
    initialEntry ?? { id, text: '', projectId: null, createdAt: '', updatedAt: '' },
    project,
    pinnedBoardTitles,
  );
  // describePageHome knows nothing of system boards, so their home label comes from the lexicon here (trash, shelf, journal) [BoardEditor §26]
  const homeLabel = systemKind
    ? t(systemKind === 'notes' ? 'drawerPlaceNotes' : systemKind === 'trash' ? 'boardHomeLabelTrash' : systemKind === 'shelf' ? 'boardHomeLabelShelf' : 'boardHomeLabelJournal')
    : describedHomeLabel;
  // B1 S3 — a system Board's own home/membership is never alterable via the
  // Page face's generic sending grammar: filing it into a project would
  // break S1's own "no project home" invariant; Pin is explicitly named
  // forbidden by the brief ("may NOT ... pin the system Board anywhere").
  // Pin stays an inert no-op here — the SAME "present but does nothing"
  // treatment S3 already gives hand-delete on a derived card, applied
  // consistently to the board's own Page face rather than hidden
  // (PageFace.tsx itself stays completely unchanged, shared by every
  // surface). Move/Copy retired whole (B2 S4 — superseded by the Places
  // panel, which is a Page-category concern, not a per-host one — nothing
  // to guard here anymore). Port to a Board is left untouched: it only
  // ever COPIES text elsewhere, never touches this board's own home, so
  // nothing to guard.
  const pageFaceSubject: PageFaceSubject = {
    kind: 'page',
    entry: initialEntry ?? { id, text: '', projectId: null, createdAt: '', updatedAt: '' },
    homeLabel,
    memberships,
    onToggleStar: toggleStar,
    onAddTag: addTag,
    onRemoveTag: removeTag,
    onOpenPortToBoard: () => setPortOpen(true),
    onOpenPin: systemKind ? () => {} : () => setPinOpen(true),
  };
  const cascade = useCascade({ subject: pageFaceSubject, project, navigate });

  const { containerWidthPx, widthMeasured, availHeightPx } = useBoardMeasure({ wrapRef, boardMode, framed });
  // FX4 S4 — the effective page width every normalized box coordinate
  // converts against: the persisted override once the writer has dragged
  // the canvas wider/narrower, else the wrap's own natural (auto-fit)
  // width — byte-identical to pre-FX4 in the untouched case.
  const pageWidthPx = canvasOverrideW != null ? Math.max(canvasOverrideW, CANVAS_MIN_W) : containerWidthPx;

  const areaRef = useRef<HTMLDivElement | null>(null);
  const { boardBox } = useBoardBox({ areaRef, narrows: boardMode === 'open', framed });
  // the brushes' column stands beside the map and covers none of it: the Board's area gives it the room, as it does a drawer (two pictures of 85 or 145, their gap and its own padding)
  // in Nomad the Board runs to the window's edge, where her right menu's handle lies: room is left for it past the column
  const brushColumnPx = mapTool === 'draw' && namedKind === 'map' && boardMode === 'open' ? (window.innerWidth >= 1900 ? 321 : 194) + (theme === 'nomad' ? 52 : 0) : 0;

  useBoardSave({ systemKind, id, setBoxes, lastSavedRef, boxes, unbornRef, boxesRef, pendingGraftsRef, unborn, freshEmptyIdsRef });
  useBoardTakes({ id, off: isSystemBoard, setBoxes, boxesRef, lastSavedRef });

  useBoardReflow({ pageWidthPx, theme, widthMeasured, touchedRef, boxes, activeResizeIdRef, measureEls, lastSavedRef, setBoxes, popupBoxId });

  const measureRef = (boxId: string, el: HTMLDivElement | null) => {
    if (el) measureEls.current.set(boxId, el);
    else measureEls.current.delete(boxId);
  };

  // FIT TO TEXT: drops sizedByHand and fits the card to its content on the reflow's own floors; a dealt deck's rows follow (rowFit) [BoardEditor §29]
  const fitCard = (boxId: string) => {
    const el = measureEls.current.get(boxId);
    if (!el || pageWidthPx <= 0) return;
    touchedRef.current.add(boxId);
    setBoxes(prev => {
      const next = prev.map(b => {
        if (b.id !== boxId || b.kind !== 'text') return b;
        const { sizedByHand: _s, ...rest } = b; void _s;
        const shape = drawnShape(b), aspect = shape && SHAPE_ASPECT[shape];
        if (shape && aspect) { const w = shapeWidthPx(el, shape, shapeLeastPx(shape), pageWidthPx) / pageWidthPx; return keptOnBoard({ ...rest, w, h: w * aspect }, BOARD_MAX_Y); }   // Nomad's shapes keep their proportions
        return { ...rest, h: Math.max(naturalPx(el), (b.shaped ? MIN_TEXT_H : b.deckStep ? CARD_H : noteLeast(b.w)) * pageWidthPx) / pageWidthPx };
      });
      return fitDealtRows(prev, next);
    });
  };

  const commitText = (boxId: string, text: string) => {
    if (isLocked(boxesRef.current.find((b) => b.id === boxId))) return;
    if (boxesRef.current.some(b => b.id === boxId && b.text !== text)) touchedRef.current.add(boxId);   // BUG 32c: an edit that changed the words - the card is now fitted to them
    if (framed) boardDissolve.noteWrite(); // AB1 S3 — see the hook's mount comment above
    setBoxes(prev => prev.map(b => (b.id === boxId ? withCardText(b, text) : b)));
    // B3 S1 — "vanishes the FIRST time the writer edits ANY dealt card's
    // content" (R6, as this brief's own S1 fences it): a genuine text
    // commit is exactly that edit. noteDealtCardEdited itself no-ops
    // unless a hint is currently active AND boxId is part of the deal it
    // was armed for, so this is safe to call on every commit, dealt card
    // or not. Re-reading (rather than unconditionally clearing local
    // state) keeps this component honest about storage's own truth.
    noteDealtCardEdited(id, boxId);
    setStartHereCardId(getStartHereCardId(id));
  };

  // ITEM 207 - a card's own face and size: the same functional setBoxes every card edit uses, touching this Box only.
  const commitType = (boxId: string, patch: { fontFace?: StoredFace; fontSize?: number }) => {
    if (patch.fontFace) void ensureFaceLoaded(patch.fontFace.name);
    // a fontFace patch of `undefined` CLEARS the card's face (the key goes; absent = Default), it never stores an empty one [BoardEditor §30]
    setBoxes(prev => prev.map(b => {
      if (b.id !== boxId) return b;
      const next = { ...b, ...patch };
      if ('fontFace' in patch && !patch.fontFace) delete next.fontFace;
      return next;
    }));
  };

  // W5 - LIT: the writer marks a step finished, or takes the mark back (the same door both ways). It stamps the card's `updatedAt` so the newer mark or unmark wins a sync merge; it touches nothing else and
  // celebrates nothing (the rewards hook never sees it: Lit changes no kindled set).
  const toggleLit = (box: Box) => {
    if (framed) boardDissolve.noteWrite();
    setBoxes(prev => withLit(prev, box.id, !isLit(box), new Date().toISOString()));
  };
  // W5 - a name on the gaps line: in the Walk the card comes up; in Open the board scrolls to it and focuses it (the card's own editor, else the card).
  const jumpToGap = (boxId: string) => {
    if (boardMode === 'walk') { setWalkJumpId(boxId); return; }
    setSelectedId(boxId);
    const el = canvasRef.current?.querySelector<HTMLElement>(`.board-box[data-box-id="${boxId}"]`);
    if (!el) return;
    el.scrollIntoView({ block: 'center', inline: 'nearest' });
    if (!el.hasAttribute('tabindex')) el.setAttribute('tabindex', '-1');
    el.focus({ preventScroll: true });
  };

  const snapshot = (ids: readonly string[], fields: NonNullable<LastAction>['fields'], tick?: NonNullable<LastAction>['tick'], stamp?: true) => {
    lastActionRef.current = { before: boxesRef.current, ids, fields, ...(tick ? { tick } : {}), ...(stamp ? { stamp } : {}) };
    setCanUndo(true);
  };

  // NOMAD N3 - THE SHAPE. A circle, a triangle and a hexagon are drawn as small as her words allow (a Card she sized by hand keeps at least her width); a square is the Card's own box. None gives back the size the Card had before
  // its first shape in this visit, unless she has sized it since. One change of shape is one Undo.
  const beforeShape = useRef(new Map<string, { w: number; h: number; hand: boolean; set: number }>());
  const pickShape = (boxId: string, shape: CardShape | null) => {
    const b = boxesRef.current.find(x => x.id === boxId), el = measureEls.current.get(boxId);
    if (!b || !el || pageWidthPx <= 0) return;
    const next = withCardShape(boxesRef.current, boxId, shape, new Date().toISOString());
    if (next === boxesRef.current) return;
    let was = beforeShape.current.get(boxId);
    if (was && b.sizedByHand && (!was.hand || Math.abs(b.w - was.set) > 1e-6)) was = undefined;   // she sized the shape herself: that size is hers
    const from = was ?? { w: b.w, h: b.h, hand: !!b.sizedByHand, set: b.w };
    const aspect = shape && SHAPE_ASPECT[shape];
    const w = shape && aspect ? shapeWidthPx(el, shape, from.hand ? from.w * pageWidthPx : shapeLeastPx(shape), pageWidthPx) / pageWidthPx : from.w;
    if (shape) beforeShape.current.set(boxId, { ...from, set: w }); else beforeShape.current.delete(boxId);
    snapshot([boxId], ['cardShape', 'x', 'y', 'w', 'h', 'sizedByHand'], undefined, true);
    setBoxes(next.map(x => (x.id === boxId ? keptOnBoard({ ...x, w, h: aspect ? w * aspect : from.h }, BOARD_MAX_Y) : x)));
  };
  // a turn by the arrow keys, from the handle; by hand it is useBoardGestures' own
  const turnCard = (boxId: string, deg: number) => {
    const next = withCardTurn(boxesRef.current, boxId, deg, new Date().toISOString());
    if (next === boxesRef.current) return;
    snapshot([boxId], ['cardTurn', 'x', 'y'], undefined, true);
    setBoxes(next.map(x => (x.id === boxId ? keptOnBoard(x, BOARD_MAX_Y - BOARD_BREATHING_ROOM) : x)));
  };

  // T6: a press on a tick box turns that line's mark over in her words, as one step Ctrl+Z undoes. Not fitted again: ticking is not writing.
  const tickCard = (boxId: string, line: number) => {
    const had = boxesRef.current.find(b => b.id === boxId)?.text ?? '';
    const after = toggleTick(had, line);
    if (after === had) return;
    snapshot([boxId], [], tickedLine(after, line));   // no field is put back whole: words written since the tick stay
    setBoxes(prev => prev.map(b => (b.id === boxId ? withCardText(b, after) : b)));
  };

  // a chip on a Card is a door to its tag's view
  const openTag = (tag: string) => { flushNow(); navigate(`/tags/${encodeURIComponent(tag)}`, { state: { fromId: id } }); };
  // where she was on this Board is put back when she returns, whichever way she left it (board/tagDoor.ts); a Card she asked for by name comes first. Read as she leaves, while the Board still stands (a layout effect's cleanup)
  useEffect(() => { const at = location.state as { openCardId?: string } | null; if (at?.openCardId) forgetBoardPlace(id); return takePlace(id, () => canvasRef.current); }, [id]);   // eslint-disable-line react-hooks/exhaustive-deps
  useLayoutEffect(() => () => keepPlace(id, canvasRef.current), [id]);

  // never the whole list from before: a Card added since stays, and so do words written since (board-undo-keeps)
  const undo = () => {
    const la = lastActionRef.current;
    if (!la) return;
    if (la.land) {   // the land goes back by its own act, newer than what it undoes (studio/map/record.ts)
      const back = la.land(boxesRef.current, new Date().toISOString());
      setBoxes(back);
      lastSavedRef.current = boxesRef.current;
      saveBoardBoxes(id, back);
      lastActionRef.current = null;
      setCanUndo(false);
      return;
    }
    const now = new Map(boxesRef.current.map(b => [b.id, b]));
    const had = new Set(la.before.map(b => b.id));
    // the ids this Undo brings BACK: named to the save, which otherwise keeps a tombstone standing against a stale view of its card
    const restoredIds = la.fields === 'gone' ? la.ids.filter(x => !now.has(x)) : [];
    const putBack = (box: Box, was: Box): Box => {
      if (la.fields === 'gone' || !la.ids.includes(box.id)) return box;
      const out = { ...box } as unknown as Record<string, unknown>;
      for (const f of la.fields) { if (was[f] === undefined) delete out[f]; else out[f] = was[f]; }
      if (la.stamp) out.updatedAt = new Date().toISOString();
      return out as unknown as Box;
    };
    const next = [
      ...la.before.filter(b => now.has(b.id) || restoredIds.includes(b.id)).map(b => putBack(now.get(b.id) ?? b, b)),
      ...boxesRef.current.filter(b => !had.has(b.id)),
    ];
    const tick = la.tick;
    const back = tick ? next.map(b => (la.ids.includes(b.id) ? withCardText(b, untick(b.text ?? '', tick)) : b)) : next;
    setBoxes(back);
    lastSavedRef.current = boxesRef.current; // force the autosave effect to see a change
    const went = restoredIds.map((x) => getTombstonedBox(id, x));
    saveBoardBoxes(id, back, restoredIds);
    for (const b of went) if (b?.same) restoreSame(id, b);   // it comes back to the other Boards it went from
    lastActionRef.current = null;
    setCanUndo(false);
  };
  undoRef.current = undo;

  const selectedBox = boxes.find(b => b.id === selectedId) ?? null;
  const selectedGroup = selectedBox ? groupMembers(boxes, selectedBox.groupId) : [];
  const selectedIds = new Set(hand.hand.length ? hand.hand : selectedGroup.length > 0 ? selectedGroup.map(b => b.id) : selectedBox ? [selectedBox.id] : []);
  hand.around(boardMode === 'open' && inkNow !== 'ink' && !filterOnly, dimmed);
  deleteHeldRef.current = !!dimmed && [...selectedIds].some(i => dimmed.has(i));
  const canResize = !!selectedBox && !selectedBox.groupId;
  // NOMAD N3: her own Cards turn, one at a time; not a group, a held picture or a system Board's derived Cards, and not while she is drawing
  const canTurnNow = canResize && theme === 'nomad' && !isSystemBoard && !traced.includes(selectedBox!.id) && inkNow !== 'ink';

  const ungroup = () => {
    if (!selectedBox?.groupId) return;
    const gid = selectedBox.groupId;
    snapshot(boxesRef.current.filter(b => b.groupId === gid).map(b => b.id), ['groupId']);
    setBoxes(prev => prev.map(b => (b.groupId === gid ? { ...b, groupId: undefined } : b)));
  };

  // a removed card takes its hairlines in one undo snapshot; inert on a system board (its cards are derived); a deleted card is a tombstone (deletedAt), saved first so a fresh card is in storage to stamp [BoardEditor §31]
  const removeSelected = () => {
    if (!selectedIds.size) return;
    if (isSystemBoard) return;
    const idsToRemove = new Set(looseOf(boxesRef.current, [...selectedIds]));   // a locked one stays
    if (!idsToRemove.size) { actionToast.show(t('noteLockedSay')); return; }
    snapshot(boxesRef.current.filter(b => idsToRemove.has(b.id) || (b.kind === 'connection' && (idsToRemove.has(b.connA ?? '') || idsToRemove.has(b.connB ?? '')))).map(b => b.id), 'gone');
    saveBoardBoxes(id, boxesRef.current);
    stashDeletedBoxes(id, [...idsToRemove]);
    setBoxes(prev => prev.filter(b => {
      if (idsToRemove.has(b.id)) return false;
      if (b.kind === 'connection' && (idsToRemove.has(b.connA ?? '') || idsToRemove.has(b.connB ?? ''))) return false;
      return true;
    }));
    lastSavedRef.current = boxesRef.current;
    setSelectedId(null);
    actionToast.show(`${hand.hand.length ? t('boardHandDeleted').replace('{n}', String(idsToRemove.size)) : t('toastCardDeleted')}  ·  Ctrl+Z`);
  };

  // every way to delete a card - the menu's Delete, the Delete / Backspace key - goes through ONE gate (store/deleteGate.ts): "Send to Trash?" unless the writer has turned asking off
  // (a system board's cards are derived, so a Delete there is the same quiet no-op as ever - it must not even ask)
  removeSelectedRef.current = () => {
    if (isSystemBoard) return;
    if (!looseOf(boxesRef.current, [...selectedIds]).length) { removeSelected(); return; }   // nothing to ask about
    if (hand.hand.length < 2) { const one = boxesRef.current.find((b) => selectedIds.has(b.id)), also = one ? otherBoards(id, one) : []; requestDelete(removeSelected, also.length ? { note: t('sameTrashSay').replace('{name}', () => also.map((a) => a.name || t('noteThisBoard')).join(', ')) } : undefined); return; }
    // several are asked for once, and only where one of them holds words; the ask says how many
    if (boxesRef.current.some((b) => selectedIds.has(b.id) && !!b.text?.trim())) requestDelete(removeSelected, { title: t('boardHandTrashAsk').replace('{n}', String(selectedIds.size)) });
    else removeSelected();
  };
  removeConnectionRef.current = (connId: string) => removeConnection(connId);
  // BIG PROJECTS STEP 3: the Grafts picker's same-board pick (and its Undo) makes the SAME connection box the corner gesture makes
  addConnectionRef.current = (a: string, b: string, had?: Pick<Box, 'arrow' | 'word'>) => {
    const cur = boxesRef.current;
    if (a === b || !cur.some(x => x.id === a) || !cur.some(x => x.id === b)) return null;
    if (cur.some(x => x.kind === 'connection' && ((x.connA === a && x.connB === b) || (x.connA === b && x.connB === a)))) return null;
    const conn: Box = { id: generateId(), kind: 'connection', x: 0, y: 0, w: 0, h: 0, z: cur.reduce((m, x) => Math.max(m, x.z), 0) + 1, connA: a, connB: b, ...(had?.arrow ? { arrow: had.arrow } : {}), ...(had?.word ? { word: had.word } : {}) };
    setBoxes(prev => [...prev, conn]);
    return conn.id;
  };

  // ---- CONNECTOR-B: the Grafts / Links tab (the right drawer) reads the open board through a small seam ----
  useEffect(() => { publishBoardSnapshot({ boardId: id, boxes, selectedId }); }, [id, boxes, selectedId]);
  useEffect(() => {
    registerBoardActions({ birth: () => { if (unbornRef.current) unbornRef.current.birthWith({ boxes: boxesRef.current }); }, removeConnection: (connId) => removeConnectionRef.current(connId), addConnection: (a, b, had) => addConnectionRef.current(a, b, had) });
    return () => { registerBoardActions(null); publishBoardSnapshot(null); };
  }, []);
  // a link made or removed anywhere redraws this board's footers
  useEffect(() => subscribe(() => setLinkTick(n => n + 1)), []);

  // ---- CONNECTOR-B: drag a rail thumbnail onto the board -> a LINKED COPY (a card made from the page or board, already tied to its original by a link record) ----
  linkedCopyRef.current = (entryId: string, cx: number, cy: number) => {
    if (isSystemBoard) return;
    const entry = getJournalEntryIncludingDeleted(entryId);
    const cv = canvasRef.current;
    if (!entry || !cv || entryId === id) return;
    const cr = cv.getBoundingClientRect(), W = cr.width || pageWidthPx;
    const w = 0.26, h = 0.14;
    const x = Math.min(Math.max((cx - cr.left) / W, 0), Math.max(1 - w, 0));
    const y = Math.min(Math.max((cy - cr.top) / W, 0), Math.max(BOARD_MAX_Y - BOARD_BREATHING_ROOM - h, 0));
    const words = entry.pageType === 'board' ? ((entry.text ?? '').trim().split('\n')[0] || 'Untitled board') : (entry.text ?? '').trim().slice(0, 800);
    const maxZ = boxesRef.current.reduce((m, b) => Math.max(m, b.z), 0);
    const box: Box = { id: generateId(), kind: 'text', x, y, w, h, z: maxZ + 1, text: words };
    const next = [...boxesRef.current, box];
    setBoxes(next);
    saveBoardBoxes(id, next);                       // the card exists in storage before the record that names it
    lastSavedRef.current = next;
    addPageLink(id, { aBoxId: box.id, bEntryId: entryId });
    setSelectedId(box.id);
  };
  useRailLinkDrag({ canvasRef, linkedCopyRef, threadArmedFromRef, popupBoxIdRef, id });
  // a picture dropped or pasted from outside (Fable, Dec 4, 11:12 am): the Add Photo Card
  const pictureDrop = useBoardPictures({ id, canvasRef, wrapRef, createAllowedRef, popupBoxIdRef, setBoxes, say: (line) => actionToast.show(t(line)), tell: (n, of) => actionToast.show(t('boardPictureSome').replace('{n}', String(n)).replace('{of}', String(of))) });

  // AB4 S3 — thread deletion: confirm-free (a thread is cheap; re-drawing is
  // one gesture, the brief's own words).
  const removeConnection = (connId: string) => {
    snapshot([connId], 'gone');
    setBoxes(prev => prev.filter(b => b.id !== connId));
    setSelectedConnectionId(null);
  };

  // ARROWS (components/board/Arrows.tsx): her head and her word on a line. A run of typing is one Undo.
  const wordRun = useRef<string | null>(null);
  useEffect(() => { wordRun.current = null; }, [selectedConnectionId]);
  const setArrow = (connId: string, patch: Pick<Box, 'arrow' | 'word'>, typing = false) => {
    if (!typing || wordRun.current !== connId) snapshot([connId], ['arrow', 'word'], undefined, true);
    wordRun.current = typing ? connId : null;
    const at = new Date().toISOString();
    setBoxes(prev => prev.map(b => {
      if (b.id !== connId) return b;
      const out: Box = { ...b, ...patch, updatedAt: at };
      if (!out.arrow) delete out.arrow;
      if (!out.word) delete out.word;
      return out;
    }));
  };

  // B1 S4 — Restore, the Trash Board's own selected-card action (a plain
  // button, the FX5 action-row precedent — "restore is a plain button, say
  // so": no confirmation, no undo entry, no special fidelity claim beyond a
  // click). Clears deletedAt via persistence.ts's restoreEntry and nothing
  // else — this component never touches the underlying entry's own
  // projectId/shelved/origin. The card's own removal from THIS board isn't
  // done here by hand: it happens through the SAME reconcile subscription
  // (above) that put it here in the first place — restoreEntry's own save
  // fires notify(), which re-runs reconcileSystemBoard, which finds the
  // restored page no longer deletedAt-bearing and drops its stale card —
  // one mechanism, not two. Deselecting here only prevents the action row
  // from pointing at a card that's about to disappear.
  const restoreSelected = (entryId: string) => {
    restoreTogether(entryId);   // a Page the bin took whole comes back whole (Fable, Dec 25)
    setSelectedId(null);
    flushNow();
  };

  // AB4 S5 — "Add card," the sliver's other hand tool: a blank text card,
  // dropped below the current content and opened straight into edit mode
  // (the anti-Canva guard still holds — content + position only; this just
  // adds ONE new way content can start, alongside a port and a pin).
  // FX4 S5 — "opens it straight into edit mode" now means the popup
  // (inline editing retired whole).
  // THE TIMELINE'S THREE ACTS (reorg/timeline/TimelineView.tsx): each writes what a Board already holds. A new event opens with her caret in its WORDS, as every other Card does (Fable, Dec 26); Tab
  // takes her on to its When (board/BoardCardPopup.tsx). A move and a When are one Undo each.
  const addEvent = (after: string | null) => {
    const card = generateId();
    const next = withNewEvent(boxesRef.current, { after, id: card, say: t, now: new Date().toISOString() });
    boxesRef.current = next;
    setBoxes(next); setPopupBoxId(card);
  };
  const moveEvent = (card: string, after: string | null) => { snapshot(boxesRef.current.map((b) => b.id), ['seq', 'laneId'], undefined, true); setBoxes((prev) => withEventMoved(prev, card, after)); };
  const writeWhen = (cards: readonly string[], words: string) => { snapshot(cards, ['fields', 'cardKind'], undefined, true); setBoxes((prev) => setWhenOfLine(prev, cards, words, t, new Date().toISOString())); };
  /** where a thing she adds stands on the open Board: the first free place in what she sees of it; on the new map the map says (studio/atlas), as this canvas lies out of sight under it. Null: under all her Cards */
  const atlasSpot = useRef<((w: number, h: number) => { x: number; y: number }) | null>(null);
  const whereSheLooks = (w: number, h: number): { x: number; y: number } | null => (boardMode !== 'open' || holdsEvents ? null : atlasSpot.current ? atlasSpot.current(w, h) : freeInView(boxesRef.current, boardStrokes, w, h));
  const onAddCard = () => {
    if (boardMode === 'time') { addEvent(walkOrder(boxesRef.current).at(-1)?.id ?? null); return; }   // on the line a new Card is what happens next
    // where she is looking, else under her Cards; a Timeline's order is where its events stand, so there it always goes last
    const w = newCardW(boxesRef.current, pageWidthPx);   // as wide as the last one made here (board/geometry.ts)
    const free = whereSheLooks(w, NEW_CARD_H);
    const y = free ? free.y : maxBottom(boxesRef.current) + ADD_CARD_GAP;
    const maxZ = boxesRef.current.reduce((m, b) => Math.max(m, b.z), 0);
    // W1 - ADDING FOLLOWS THE VIEW SHOWN: Open places a card at a position; Storyboard, Outline and the Walk append it to the order (`seq`, after the last).
    const placement = addPlacement(boardMode, boxesRef.current);
    const box: Box = { id: generateId(), kind: 'text', x: free ? free.x : clearOfMenu(w), y, w, h: NEW_CARD_H, z: maxZ + 1, text: '', ...(placement.mode === 'append' ? { seq: placement.seq } : {}) };
    setBoxes(prev => [...prev, box]);
    setSelectedId(box.id);
    if (boardMode === 'walk') setWalkJumpId(box.id);
    // BG1 S1 — "opens it straight into edit mode" is an OPEN-canvas fact: the
    // popup (BoardCardPopup) is mounted inside `boardBody`, which only the OPEN
    // projection renders. BG1's row puts New Card in STORYBOARD and OUTLINE too,
    // where arming the popup would set a state nothing can render and then spring
    // it open on the next flip back to OPEN. Those two projections have their own
    // card affordances (OUTLINE edits text inline; STORYBOARD orders), so the card
    // simply arrives there.
    // (Fable, Dec 25: it arrived as "Untitled" with no way to write in it, her place still on the button. The Storyboard holds the Card's window now, and in the Plan and the Walk her place is in the new one.)
    if (boardMode === 'open' || boardMode === 'table' || boardMode === 'chart' || boardMode === 'web' || boardMode === 'storyboard') setPopupBoxId(box.id);
    const into = boardMode === 'outline' ? `[data-outline-input="${box.id}"]` : boardMode === 'walk' ? '.walk-card [contenteditable], .walk-card textarea' : '';
    if (into) requestAnimationFrame(() => requestAnimationFrame(() => document.querySelector<HTMLElement>(into)?.focus()));
    if (!free && boardMode === 'open') showFrom(box.id);
  };

  // A NOTE MADE FROM THE STORYBOARD OR THE OUTLINE (components/board/StoryRows.tsx): last in its row. On the Board it stands beside the one before it, and begins a new line of notes where that one has no room left
  const addNoteIn = (laneId: string, text = ''): string => {
    const w = newCardW(boxesRef.current, pageWidthPx), now = boxesRef.current, maxZ = now.reduce((m, b) => Math.max(m, b.z), 0), placement = addPlacement('storyboard', now);
    const last = now.filter((b) => b.kind === 'text').reduce<Box | null>((m, b) => (!m || (b.seq ?? 0) >= (m.seq ?? 0) ? b : m), null), x = last ? last.x + last.w + ADD_CARD_GAP : 0;
    const clear = !!last && x + w <= 0.97 && !now.some((b) => b.w > 0 && b.x < x + w && b.x + b.w > x && b.y < last.y + NEW_CARD_H && b.y + b.h > last.y);
    const box: Box = { id: generateId(), kind: 'text', x: clear ? x : clearOfMenu(w), y: clear ? last!.y : maxBottom(now) + ADD_CARD_GAP, w, h: NEW_CARD_H, z: maxZ + 1, text, ...(placement.mode === 'append' ? { seq: placement.seq } : {}), ...(laneId ? { laneId } : {}) };
    setBoxes((prev) => [...prev, box]);
    return box.id;
  };

  // New page card: a real loose page, pinned here in one act; the pin is APPENDED to this component's live boxes (never replaced by the store's copy), so the unmount save neither erases it nor drops unsaved cards [BoardEditor §33]
  const onAddPageCard = () => {
    const page = createLooseHomePage();
    // made from a Board of a Project, it is that Project's (Fable, Dec 25, 10:55)
    if (project) saveJournalEntry({ ...page, projectId: project.id, origin: 'project' });
    // PW1 S3 — BOARD-SIDE: the writer pressed a door ON THIS CANVAS asking for
    // a card here, so the card appears here. Arrangement they authored.
    const updated = pinPageToBoard(page.id, id, { display: true });
    const pin = liveBoxes(updated?.boxes).find(b => b.kind === 'page-pin' && b.entryId === page.id);
    if (pin) {
      const free = whereSheLooks(pin.w, pin.h);   // where she was looking, as a new Card
      const next = [...boxesRef.current, free ? { ...pin, ...free } : pin];
      setBoxes(next);
      boxesRef.current = next;
    }
    navigate(`/page/${page.id}`);
  };

  // A PAGE SHE PLACES SHOWS AT ONCE AND STAYS: the picker writes the pin to the store, and this editor holds its own cards, so the pin is appended to them (as New page card does
  // above); without it nothing drew until the Board was opened again, and the next save from here wrote the old cards back over the pin.
  const onPagePlaced = (board: JournalEntry | null, pageId: string) => {
    const pin = liveBoxes(board?.boxes).find(b => b.kind === 'page-pin' && b.entryId === pageId);
    if (!pin || boxesRef.current.some(b => b.id === pin.id)) return;
    const free = whereSheLooks(pin.w, pin.h);   // where she is looking, as a new Card
    const next = [...boxesRef.current, free ? { ...pin, ...free } : pin];
    setBoxes(next);
    boxesRef.current = next;
    if (!free && boardMode === 'open') showFrom(pin.id);
  };

  // B3 S3 — door 2's own click: opt-in, only ever reached by the writer's
  // own click on the sliver's "From a deck…" row (see sliverContent below —
  // absent whole on a system Board, the same law onAddCard/onAddPageCard/
  // onAddExistingPage already carry).
  // NOMAD: one layer at a time (Nick, Dec 17, 8:22 pm: the Presets "confuse the User since the first step of options remains on the screen"): the Front menu that held this row closes through
  // its own path as the Presets open (nomad-presets-one.mjs). The other themes keep today's behaviour; PRESETS-B owns theirs.
  const onAddFromDeck = () => { closeDrawer('tools'); openBoardNew(); };   // the Board's menu closes under Presets, in every theme (Fable, Dec 22)

  // BG1 S1 — "New Lane," STORYBOARD's own door. The lane-append mechanism
  // already existed (BoardProjection.tsx's own `addLane`) but was unreachable
  // from an EMPTY storyboard: that projection returns its empty line before it
  // renders the add-lane button, so a board with no cards had no way to lay a
  // lane at all. Lifted here, unchanged in substance (the board-meta `lanes[]`
  // registry via withLanes — the FX4 board-meta precedent, zero schema), and
  // passed DOWN to the projection so exactly one lane-append exists in the
  // codebase rather than two that can drift. Written through the functional
  // updater so it reads the live boxes, matching every other mutation here.
  const inkFirst = useRef<string | null>(null);
  const onAddLane = () => {
    setBoxes(prev => {
      const lanes = prev.find(b => b.kind === 'board-meta')?.lanes ?? [];
      return withLanes(prev, [...lanes, { id: generateId(), title: `${t('boardLaneDefault')} ${lanes.length + 1}` }], generateId);
    });
  };

  // B3 S1 — the wizard's own last act, landed here: materialize purely
  // in-memory against the LIVE boxes (boxesRef.current), append via the
  // same setBoxes path every other card creation already uses, arm the
  // Start Here hint on the freshly dealt set's own first card. No
  // navigation — "ends on the dealt board" and the writer is already on
  // it (door 2's whole point: dealing onto THIS board, alongside whatever
  // already lives there).
  // PRESETS-B - A VISUAL PRESET lands the same way: only the NEW pieces, appended, so hers are untouched. The Board is shown as its canvas (never the Walk a deck is born into); no home view, hint or landing.
  // ONE MAP (Fable, Dec 24, next wave two 1a): Visual's Map is New Board's Map Board, its two buttons waiting. A Board with nothing on it becomes that Map; one that holds anything is left as it is and a
  // Map Board is made where this one lives, with one tap back.
  const arriveNamed = (named: 'map' | 'inside') => {
    landingRef.current = null;
    const bare = !boxesRef.current.some((b) => b.kind !== 'board-meta' && !b.deletedAt && !b.purgedAt) && !boardStrokes.some((s) => !s.eraser);
    if (bare) {
      const next = withNamedKind(boxesRef.current, named, generateId);
      boxesRef.current = next;
      setBoxes(next);
      if (unbornRef.current) unbornRef.current.birthWith({ boxes: next });
      setBoardMode('open');
      if (named === 'map') setBoardInstrument('ink');
      return;
    }
    const where = project ? { binderId: project.id } : { origin: initialEntry?.origin === 'journal' ? 'journal' as const : 'loose' as const };
    flushNow();
    const born = birth(mintUnbornId(), readDescriptor(unbornHref({ ...where, kind: 'board' }).split('?')[1] ?? ''), { boxes: withNamedKind([], named, generateId) });
    flushNow();
    if (named === 'map') requestBoardInk(born.id);
    navigate(routeForEntry(born), { state: { fromBoardId: id, fromBoardTitle: title, backHere: true } });
  };
  // DEAL FROM HER PAGES (store/dealPages.ts): her Project's Sections, or her screenplay's scenes, and those of them with no Sheet on this Board yet
  const herPages = (scenes: boolean) => {
    const drawer = project?.drawerId;
    const parts = drawer ? (scenes ? herScenes : herSections)(drawer, t('reorgUntitled')) : [];
    return { parts, missing: missingParts(parts, boxesRef.current, scenes) };
  };
  const plansHere = () => (project?.drawerId ? herPlans(project.drawerId, t('reorgUntitled')) : []);
  const arriveVisual = (row: VisualRow, answers: DeckAnswers) => {
    if (row.preset === 'map' || row.preset === 'inside') { arriveNamed(row.preset); return; }
    if (answers.sure === 'no') return;
    if (answers.pages === 'hers' || answers.frames === 'hers') {
      const made = dealParts(herPages(row.preset === 'storyboard').missing, PART_SHEETS[row.preset], boxesRef.current, boardStrokes, new Date().toISOString(), generateId);
      if (!made.length) return;
      const next = [...boxesRef.current, ...made];
      boxesRef.current = next;
      setBoxes(next);
      landingRef.current = null;
      setBoardMode('open');
      showFrom(made[0].id);
      return;
    }
    const plans = row.preset === 'beats' ? plansHere() : [];
    const rows = (plans.find((p) => p.id === answers.plan) ?? plans[0])?.rows;
    const { boxes: newBoxes, strokes: newStrokes } = visualArrival(row, answers, boxesRef.current, boardStrokes, deskTerm, generateId, rows);
    const next = [...boxesRef.current, ...newBoxes];
    boxesRef.current = next;
    if (newStrokes.length) persistBoardStrokes([...boardStrokes, ...newStrokes]);   // an unborn Board is born with the cards and the lines together
    setBoxes(next);
    landingRef.current = null;
    setBoardMode('open');
    if (newBoxes[0]) showFrom(newBoxes[0].id);   // under her Cards the new sheets were out of sight, and the press seemed to do nothing (Fable, Dec 25)
  };

  // A DEAL LANDS AT THE BOARD'S LEFT, which the open Front menu covers on a Board whose menus open inward: the menu shuts, so she sees what she dealt
  const showDealt = () => { if (document.querySelector('.desk-frame-stage--board[data-menus-inward]')) closeDrawer('tools'); };
  // dealt UNDER her Cards it may be out of sight: the Board's own view (never the page around it) is brought to the set's highest Card
  const showFrom = (boxId: string) => requestAnimationFrame(() => requestAnimationFrame(() => {
    const wrap = wrapRef.current, el = canvasRef.current?.querySelector(`.board-box[data-box-id="${boxId}"]`);
    if (wrap && el) wrap.scrollTop += el.getBoundingClientRect().top - wrap.getBoundingClientRect().top - 24;
  }));
  // ONE UNDO takes back what a press of a kinds preset brought, unless she has written in it since (store/presetUndo.ts); read BEFORE the Board's cards are changed
  const keepPress = (after: Box[]) => { lastActionRef.current = { before: boxesRef.current, ids: [], fields: [], land: pressBack(boxesRef.current, after) }; setCanUndo(true); };
  // THE BLANK CARD a new Board opens with is not hers till she writes in it (useBoardSave): a Preset takes its place, so no empty Card stays among the Preset's, and none pushes them down the Board
  const dropSpare = () => {
    const spare = new Set(boxesRef.current.filter((b) => b.kind === 'text' && !b.text?.trim() && freshEmptyIdsRef.current.has(b.id)).map((b) => b.id));
    if (!spare.size) return;
    spare.forEach((x) => freshEmptyIdsRef.current.delete(x));
    boxesRef.current = boxesRef.current.filter((b) => !spare.has(b.id));
    setBoxes((prev) => prev.filter((b) => !spare.has(b.id)));
    setSelectedId((cur) => (cur && spare.has(cur) ? null : cur));
  };
  const onDeckDealt = (deck: DeckDefinition, answers: DeckAnswers) => {
    const visual = visualRowOf(deck.id);
    if (!(visual && answers.sure === 'no')) dropSpare();
    if (visual) { arriveVisual(visual, answers); showDealt(); return; }
    if (deck.id === PEOPLE_PRESET.id || deck.id === PLACES_PRESET.id) {
      // People and Houses, and Places, add kinds of Card and no Card, so nothing on the Board shows it: the line after says what happened (a Board that has them is left as it was)
      const placing = deck.id === PLACES_PRESET.id;
      const next = (placing ? withPlaces : withPeopleKinds)(boxesRef.current, deskTerm, new Date().toISOString());
      const added = next !== boxesRef.current;
      showDealt();
      landingRef.current = null;
      if (added) { keepPress(next); boxesRef.current = next; setBoxes(next); }
      actionToast.show(t(placing ? (added ? 'placesPresetDone' : 'placesPresetHeld') : (added ? 'peoplePresetDone' : 'peoplePresetHeld')));
      return;
    }
    const world = WORLD_PRESETS.find((r) => r.id === deck.id);
    if (world) {
      // Rules, Canon, Factions: the kind and ONE empty Card of it, under what stands there, opened where this view can open one; a Board that has both is left as it was (store/worldKinds.ts)
      const newW = newCardW(boxesRef.current, pageWidthPx);
      const at = { id: generateId(), x: clearOfMenu(newW), y: maxBottom(boxesRef.current) + ADD_CARD_GAP, w: newW, h: NEW_CARD_H };
      const made = withWorldKind(boxesRef.current, world.which, deskTerm, new Date().toISOString(), at);
      showDealt();
      landingRef.current = null;
      if (made.next !== boxesRef.current) { keepPress(made.next); boxesRef.current = made.next; setBoxes(made.next); }
      if (made.card) { setSelectedId(made.card); showFrom(made.card); if (boardMode === 'open' || boardMode === 'table' || boardMode === 'chart') setPopupBoxId(made.card); }
      actionToast.show(t((made.card ? `${world.which}PresetDone` : `${world.which}PresetHeld`) as DeskTermId));
      return;
    }
    const result = materializeDeck(deck, answers, boxesRef.current, boardStrokes, pageWidthPx > 0 && areaRef.current ? { h: Math.max(300, areaRef.current.clientHeight - GUIDE_ROOM) / pageWidthPx, w: SHAPE_W, of: shapeOf } : undefined);
    if (result.dealtIds.length === 0) return;   // W3: nothing dealt (the page step offers no empty deal; this is the belt)
    showDealt();
    // W3 - From my pages: each dealt card is to be GRAFTED to its page through the ordinary Grafts path - queued here, made by the effect below once the cards are on a board whose row exists.
    pendingGraftsRef.current = [...pendingGraftsRef.current, ...result.grafts];
    // W1 - a Preset (an UNBORN board whose address carries a deck) is born a DECK: its home view is the Walk, written with the first cards in the one birth. A deal onto an EXISTING board never touches that board's view.
    const presetBorn = !!unbornRef.current?.descriptor.deck;
    const dealtBoxes = result.boxes;   // ONE read of the deck result's boxes (box-tombstones T11 counts raw `.boxes` readers; the ternary below used to read it twice)
    setBoxes(prev => { const next = [...prev, ...dealtBoxes]; return presetBorn ? withHomeView(next, doorHome('preset').homeView, generateId) : next; });
    setGuideOff(false); setGuideId(result.firstCardId); guideFresh.current = true;   // the guide asks its first question
    armStartHere(id, result.firstCardId, result.dealtIds);
    setStartHereCardId(result.firstCardId);
    if (result.underTop) showFrom(result.underTop);
    // TOOLS #9 - Q3's landing, if the librarian made this deal: "everything" shows the board as Open; the Walk landings show it in the Walk (a Preset is born in it already; an existing board is shown in it only
    // if it offers the Walk), and "a little" also opens the first step's "?" once. This is the writer's own "last shown as" (store/boardMode.ts), never the board's home view - nothing new is stored.
    const landing = landingRef.current;
    landingRef.current = null;
    if (!landing && presetBorn && kinds && framed && dealtBoxes.some((b) => b.deckStep?.deck === 'timeline')) setBoardMode('time');   // a Timeline lands on its line, its questions along it
    if (landing) {
      if (landing.view === 'open') setBoardMode('open');
      else {
        if (!presetBorn && offeredViews.includes('walk')) setBoardMode('walk');
        if (landing.helpOpen && (presetBorn || offeredViews.includes('walk')) && result.firstCardId) setWalkHelpId(result.firstCardId);
      }
    }
    // PICKED FROM THE WALK, she is stepped to the first new Card, as "Add Card" does there (Fable, Dec 10); a deal that shows the Board as Open leaves the Walk's place alone
    if (boardMode === 'walk' && landing?.view !== 'open' && result.firstCardId) setWalkJumpId(result.firstCardId);
  };

  // AB4 S4 — double-click travel from a page-pin card, "the board is one
  // Back away." `state.fromBoardId` is the guarantee: JournalEntry.tsx/
  // PageEditor.tsx/ScriptEditor.tsx's own framed nav row reads it and renders
  // a "‹ Back to the board" chip beside Done — the exact F2 warm-start
  // precedent for a one-shot `navigate(..., { state })` signal, applied to
  // routing instead of a landing glow. Framed-only by construction (every
  // target surface's chip only renders in ITS OWN framed branch).
  // FX5 S3 — generalized to any entryId (not just a page-pin's own
  // `entryId` field): a PORTED text card's own `sourceEntryId` (provenance,
  // AB4/FX4's existing field — "Provenance travels on every box") gets the
  // SAME quiet travel affordance now, since the brief's own S3(b) asks for
  // "a quiet 'open' affordance via the existing double-click travel" on a
  // page-representing card's face — this is that mechanism, reused rather
  // than reinvented, for the second box kind that also represents a page.
  const travelToEntry = (entryId: string | undefined) => {
    if (!entryId) return;
    const target = getJournalEntry(entryId);
    if (!target) return;
    flushNow();
    navigate(routeForEntry(target), { state: { fromBoardId: id, fromBoardTitle: title } });
  };
  const travelToPin = (box: Box) => travelToEntry(box.entryId);
  // what a double press on a Card does: a ported Card travels to its source, a Card or a Sheet opens, a Page card travels
  // a script's Names asked for one Card (TUTOR-B): it is selected, brought into view and opened, once, on arrival
  useEffect(() => {
    const want = (location.state as { openCardId?: string } | null)?.openCardId;
    const box = want ? boxesRef.current.find((b) => b.id === want) : undefined;
    if (!box) return undefined;
    setSelectedId(box.id);
    const frame = requestAnimationFrame(() => { canvasRef.current?.querySelector(`[data-box-id="${box.id}"]`)?.scrollIntoView({ block: 'nearest' }); openCard(box); });
    return () => cancelAnimationFrame(frame);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const openCard = (box: Box) => {
    if (box.kind === 'text' && box.sourceEntryId) {
      // a scene's heading Card lands on the scene, not only on the script (Fable, Dec 24, next wave two 1d)
      const scene = sceneOfCard(box, boxesRef.current);
      if (scene) wantJump(scene.sectionId, scene.sceneId);
      travelToEntry(box.sourceEntryId);
    } else if (box.kind === 'text' || sheetOf(box)) { setSelectedId(box.id); setPopupBoxId(box.id); }
    else if (box.kind === 'page-pin') travelToPin(box);
  };

  useBoardGestures({ handRef: hand.ops, handBoxRef, plainBox: systemKind === 'shelf' || systemKind === 'trash', framed, lineRef, canvasRef, previewLineRef, armTipRef, id, boxesRef, threadArmedFromRef, setThreadArmedFrom, setConnectFromKnob, setConnectTarget, setSelectedConnectionId, setConnectFlash, setBoxes, popupBoxIdRef, setSelectedId, ctxActionsRef, pageWidthPx, ghostRef, freshEmptyIdsRef, setPopupBoxId, setIsDragging, activeResizeIdRef, lastActionRef, setCanUndo, lastGestureEndRef, measureEls, touchedRef, setStartersFaded, selectedIdRef, createAllowedRef, connectEndRef, boardMode, tracedRef });

  const openCardRef = useRef(openCard); openCardRef.current = openCard;
  const inCardsRef = useRef(false); inCardsRef.current = boardMode === 'open';
  useCardKeys({ heldRef: hand.ops, inCardsRef, choose: (cardId) => { setSelectedConnectionId(null); setSelectedId(cardId); }, allowedRef: createAllowedRef, popupBoxIdRef, selectedIdRef, threadArmedFromRef, boxesRef, setBoxes, lineRef, lastActionRef, setCanUndo, canvasRef, openRef: openCardRef });   // the arrows choose a Card, Enter opens it; Alt and the arrows move the chosen Card; a line's other end by keys
  useBoardKeys({ deleteHeldRef, popupBoxIdRef, threadArmedFromRef, connectEndRef, selectedConnectionIdRef, setSelectedConnectionId, selectedIdRef, setSelectedId, removeConnection, undoRef, removeSelectedRef });

  // a Card pressed in Find is opened here, once the Board has its boxes (reorg/cardJump.ts); and at once when the find was pressed on the Board she is on
  useEffect(() => {
    let t = 0;
    const open = () => {
      const wanted = takeCard(id);
      if (!wanted) return;
      window.clearTimeout(t);
      t = window.setTimeout(() => { const box = boxesRef.current.find((b) => b.id === wanted); if (box) openCard(box); }, 120);
    };
    open();
    const off = onCardWanted(open);
    return () => { off(); window.clearTimeout(t); };
  }, [id]);   // eslint-disable-line react-hooks/exhaustive-deps

  // Harness inspection seam (matches the wrizoNotebook/wrizoVocab convention).
  useEffect(() => {
    (window as unknown as { wrizoBoard?: unknown }).wrizoBoard = () => boxesRef.current;
    return () => { delete (window as unknown as { wrizoBoard?: unknown }).wrizoBoard; };
  }, []);

  // the rename state lives with the other hooks, above the early return: hooks below `if (!initialEntry) return null` would change the hook count between renders [BoardEditor §46]
  const [renaming, setRenaming] = useState(false);
  const [nameDraft, setNameDraft] = useState('');
  // VISUAL 1a.3: the drawer follows the Board's own saved height (Fable): the visible Board is the wrap, whatever she has re-sized it to (the observer hears every change of it). Above the early return, as every hook is
  useEffect(() => {
    const wrap = wrapRef.current;
    if (inkNow !== 'ink' || !wrap || typeof ResizeObserver === 'undefined') return;
    const read = () => setBoardSheetH(wrap.offsetHeight);
    const ro = new ResizeObserver(read);
    ro.observe(wrap);
    read();
    return () => ro.disconnect();
  }, [inkNow, !!initialEntry]);

  // STUDIO's dice (TUTOR-B): what the tray at the Board's foot may read of this Board and write into it. A hook, so it stands above the early return.
  // the dice tray's being open, and the Card that opened at the side of it (useDiceHost.ts, cardAside)
  const [diceOpen, setDiceOpen] = useState(false);
  const asideRef = useRef<{ id: string; at: ReturnType<typeof cardAside> }>({ id: '', at: null });
  const [rewrites, setRewrites] = useState(0);
  const [sitting, changeSitting] = useSitting(popupBoxId);   // Interview's questions and answers, for the Card that is open
  // a Card already open when the tray comes up moves beside it too, and keeps its whole height (its Silhouettes row asks for the tray)
  useEffect(() => {
    if (!diceOpen || !popupBoxId || asideRef.current.at) return undefined;
    let tries = 0, frame = 0;
    const look = () => { const at = cardAside(wrapRef.current); if (at) { asideRef.current = { id: popupBoxId, at }; setRewrites((n) => n + 1); } else if ((tries += 1) < 90) frame = requestAnimationFrame(look); };
    frame = requestAnimationFrame(look);   // the tray is fetched on its first press: it is looked for until it stands
    return () => cancelAnimationFrame(frame);
  }, [diceOpen, popupBoxId]);
  const [tryLand, setTryLand] = useState<string | null>(null);   // a land she is trying on: shown, never saved
  const [drawing, setDrawing] = useState<Trying | null>(null);   // the land and its woods under her brush, until she lifts and they are kept
  const strokesRef = useRef<Stroke[]>([]);   // her pen's strokes as they are now, for a brush's Undo
  strokesRef.current = boardStrokes;
  const [terrainOpen, setTerrainOpen] = useState(false);   // Randomize Terrain's tray
  useRoomTurns(terrainOpen || mapTool === 'draw');   // a turn of the room draws the Board again, and so the trays' small pictures (MAPS)
  const boardZoomNow = useBoardScale();   // a place's sign keeps its size on the screen (part F)
  const mapLand = useMapLand({ boxes, boxesRef, setBoxes, kept: (back) => { lastActionRef.current = { before: boxesRef.current, ids: [], fields: [], land: back }; setCanUndo(true); } });
  // WHERE 3D STANDS THE GROUND UP (Ink and Wash, Hex, Flux: studio/map/follow/lift.ts), a brush, a line, a name or the ruler is laid on it flat, so that her stroke lands where she points; her
  // saved view is untouched, and it stands up again by itself as she puts the tool away (Fable, Dec 25, 2:20 am)
  const mapLifts = ['ink', 'hex', 'flux'].includes(lookInForce(mapLand.tried ?? mapLand.look, theme));
  const mapView = mapLifts && (mapTool !== null || inkNow === 'ink') ? undefined : mapLand.view;
  const onLand = mapLand.held !== '' ? planPlaces(boxes, pageWidthPx, boardZoomNow, lookInForce(mapLand.tried ?? mapLand.look, theme)) : null;   // a place on the land is a sign and a name (PRESETS-B; a few ms for two hundred)
  // THE NEW MAP (MAPS; studio/atlas): over a Map Board whose look it draws. Today's tools and drawing stand aside whole while it does
  const [sceneAsk, setSceneAsk] = useState<'stars' | 'town' | null>(null);   // she asked for a star chart or a town from the new map's tray: today's rollers of those stand until one is kept, or put away
  const atlas = atlasOn() && namedKind === 'map' && !isSystemBoard && boardMode === 'open' && sceneAsk === null && tryLand === null && drawing === null && !sceneKind(mapLand.held) ? atlasLook(trueLook(mapLand.tried ?? mapLand.look, theme)) : null;
  // AN INSIDE (studio/inside): the Board's notes as the rooms of one place, over the Board as the map is. What kind of place, and whether it is seen cut away, stand on the Board's own line
  const inside = namedKind === 'inside' && !isSystemBoard && boardMode === 'open', insideMeta = inside ? boxes.find((b) => b.kind === 'board-meta')?.inside : undefined;
  useEffect(() => { if (inside && !popupBoxId) setSelectedId(null); }, [inside, popupBoxId]);   // its rooms are chosen in the drawing: a window that shuts leaves nothing chosen behind it
  const seeInside = (s: { of?: string; view?: '2d' | '3d' }) => setBoxes((prev) => prev.map((b) => (b.kind === 'board-meta' ? { ...b, inside: { of: s.of ?? b.inside?.of ?? 'house', ...((s.view ?? (b.inside?.view ? '3d' : '2d')) === '3d' ? { view: '3d' as const } : {}) }, updatedAt: new Date().toISOString() } : b)));
  const [atlasSheet, setAtlasSheet] = useState<AtlasSheet | null>(null);   // the flat sheet over the new map's land, while her ruler is in hand
  const atlasShot = useRef<((bare?: boolean) => Promise<HTMLCanvasElement | null>) | null>(null);
  /** her act on the new map, kept: one Undo through the Board's own. What it put in the Trash is saved there and leaves the Board's sheet */
  const keepMap = (done: { boxes: Box[]; strokes: Stroke[]; undo: (later: { boxes: Box[]; strokes: Stroke[] }, now: string) => { boxes: Box[]; strokes: Stroke[] } }) => {
    const gone = done.boxes.filter((b) => b.deletedAt);
    const put = (boxes: Box[], strokes: Stroke[], back: string[]) => {
      const live = liveBoxes(boxes), changed = strokes.length !== strokesRef.current.length || strokes.some((x, i) => x !== strokesRef.current[i]);
      boxesRef.current = live;
      if (!unbornRef.current && (back.length || live.length !== boxes.length)) saveBoardBoxes(id, boxes, back);
      if (changed) { strokesRef.current = strokes; persistBoardStrokes(strokes); }
      return live;
    };
    lastActionRef.current = { before: boxesRef.current, ids: [], fields: [], land: (now, at) => {
      const r = done.undo({ boxes: now.concat(gone.filter((g) => !now.some((b) => b.id === g.id))), strokes: strokesRef.current }, at);
      return put(r.boxes, r.strokes, gone.map((g) => g.id));
    } };
    setCanUndo(true);
    setBoxes(put(done.boxes, done.strokes, []));
  };
  // the offers fade at the first press on the Board; a Map with no land again, or with its tray shut, offers afresh
  useEffect(() => { setStartersFaded(false); }, [mapLand.held === '', terrainOpen]);
  // no brushes over a star chart or a town (MAPS), however it came back
  useEffect(() => { if (mapTool === 'draw' && sceneKind(mapLand.held)) takeMapTool(null); }, [mapTool, mapLand.held]);
  const diceHost = useDiceHost({ id, t, boardMode, spot: atlasSpot, fieldsOn: plansOn(theme), boxes, boxesRef, setBoxes, lastSavedRef, selectedId, canvasRef, wrapRef, putAway: () => { lastActionRef.current = null; setCanUndo(false); } , wrote: (boxId) => { if (asideRef.current.id === boxId) setRewrites((n) => n + 1); }, showCard: (boxId) => { setSelectedId(boxId); if (boardMode === 'open' || boardMode === 'table' || boardMode === 'chart') setPopupBoxId(boxId); } });
  useFacesKeeper(isSystemBoard ? undefined : diceHost.keep, id, setBoxes);   // Faces, asked for from Find on this Board, keeps here

  // a Person's Portrait and a House's mark at the left of their Cards (reorg/boardFace.tsx): read once for the Board's Cards as they stand, never at a drag's every frame
  const faces = useMemo(() => boardFaces(boxes, id), [boxes, id]);
  const meanings = useMemo(() => boardMeanings(boxes), [boxes]);
  const onDrawing = useMemo(() => (theme === 'nomad' ? cardsOnDrawings(liveBoxes(boxes)) : null), [boxes, theme]);   // Nomad's Cards have no paper: by night their words take the day's ink on a drawing's cream

  // the Card a Board opens with stands chosen and shut: a press, Enter or a letter opens it (Fable, Dec 25: a Board opens as a Board)
  const [bornBlank, setBornBlank] = useState<string | null>(null);
  useEffect(() => {
    if (!bornBlank) return;
    if (popupBoxId || selectedId !== bornBlank) { setBornBlank(null); return; }
    canvasRef.current?.querySelector<HTMLElement>(`[data-box-id="${bornBlank}"]`)?.focus({ preventScroll: true });
    const key = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey || e.key === ' ' || (e.key !== 'Enter' && e.key.length !== 1)) return;
      if (document.activeElement?.closest?.('input, textarea, select, [contenteditable="true"], button, a, [role="dialog"]')) return;
      e.preventDefault(); e.stopPropagation();
      if (e.key !== 'Enter') setBoxes((prev) => prev.map((b) => (b.id === bornBlank ? { ...b, text: e.key } : b)));   // her first letter is the Card's first letter
      setBornBlank(null); setPopupBoxId(bornBlank);
    };
    // her press is read here: the canvas takes the pointer for a move, so the Card hears no click. A drag is still a move
    let at: { x: number; y: number } | null = null;
    // a press on the land beside it, and the empty Card goes, as a Card closed still empty does
    const goes = () => { if (!freshEmptyIdsRef.current.delete(bornBlank)) return; setBoxes((prev) => prev.filter((b) => b.id !== bornBlank || (b.kind === 'text' && !!b.text?.trim()))); setSelectedId((cur) => (cur === bornBlank ? null : cur)); setBornBlank(null); };
    const down = (e: PointerEvent) => { const t = e.target as Element; at = e.button === 0 && t.closest?.(`[data-box-id="${bornBlank}"]`) && !t.closest('button') ? { x: e.clientX, y: e.clientY } : null;
      if (e.button === 0 && !!t.closest && !!wrapRef.current?.contains(t) && !t.closest('[data-box-id], button, input, a, [role="menu"], [role="dialog"]')) window.setTimeout(goes, 0); };
    const up = (e: PointerEvent) => { if (at && Math.hypot(e.clientX - at.x, e.clientY - at.y) < 6) window.setTimeout(() => { setBornBlank(null); setPopupBoxId(bornBlank); }, 0); at = null; };
    window.addEventListener('keydown', key, true); window.addEventListener('pointerdown', down, true); window.addEventListener('pointerup', up, true);
    return () => { window.removeEventListener('keydown', key, true); window.removeEventListener('pointerdown', down, true); window.removeEventListener('pointerup', up, true); };
  }, [bornBlank, popupBoxId, selectedId]);   // eslint-disable-line react-hooks/exhaustive-deps
  const bornCardRef = useRef<(() => void) | null>(null), bornDone = useRef(false);
  useEffect(() => { if (!bornDone.current) bornCardRef.current?.(); });
  if (!initialEntry) return null;

  // FX4 S4 — "minimums = content extents": the canvas can never be dragged
  // shorter than what the current layout actually needs; the persisted
  // override (once set) can only make it TALLER than that floor, never
  // shorter. contentMinHeightPx is the SAME formula the pre-FX4 auto-height
  // always used — byte-identical when canvasOverrideH is null.
  // FX17 S2 (SV21) — THE BOARD REACHES ITS FLOOR. Measured before the change,
  // at the 1366x768 leg: the stage ended at y=722 and the wrap at y=683, so 39px
  // of granted room went unused and the board visibly "stopped short". The cause
  // is that the canvas's floor was a FIXED CONSTANT (VIEWPORT_MIN_PX, 560) while
  // the wrap carries `maxHeight` rather than `height` — so with little content
  // the wrap shrink-wrapped to 560 and simply declined the room FX13 had already
  // measured for it. FX13 computed the room; nothing spent it.
  //
  // So the floor becomes the ROOM, when the room is known: availHeightPx is the
  // stage's own remaining height (see its effect above). Legacy (<1100px, no
  // DeskFrame) has no stage, availHeightPx stays null, and the constant floor is
  // kept — that path is byte-identical to pre-FX17.
  //
  // This deliberately does NOT reintroduce the S1 loop, and the reason is
  // structural rather than tuned: `avail` is measured from the STAGE's bottom
  // minus the WRAP's TOP, and observed on the stage (FX13's own guard, whose
  // comment states the wrap's height can never feed back into it). The stage is
  // `flex:1; min-height:0`, sized by the flex column and not by this content, and
  // the wrap's TOP does not move when its own height changes. So canvas height
  // depends on the room, and the room does not depend on the canvas height —
  // an acyclic edge, unlike S1's width<->height cycle. Re-verified empirically on
  // the frame clock all the same, because that is this ticket's standard.
  // The border term, and why it is not a fudge: `availHeightPx` is the wrap's
  // OUTER height (it is applied as `maxHeight`, and the wrap is border-box), so
  // the content box it actually offers is 2px smaller — 1px of border top and
  // bottom, declared on the wrap's own inline style below. Flooring the canvas at
  // the outer height therefore overflowed by exactly 2px and left the board with
  // a permanent, pointless 2px scroll (measured: scrollHeight 599 vs clientHeight
  // 597). A board that always has something to scroll has not reached its floor.
  // Subtracting the border here — rather than measuring the wrap's clientHeight —
  // keeps the dependency acyclic: clientHeight would shrink when a HORIZONTAL
  // scrollbar appeared, which is the same feedback shape S1 just closed on the
  // other axis, and would have re-opened it.
  const WRAP_BORDER_PX = 2;
  const contentMinHeightPx = Math.max(
    (tryLand ?? mapLand.held) || mapTool === 'draw' ? pageWidthPx / 1.6 : 0,   // a land, kept, tried or being drawn, is all on the sheet
    (maxBottom(boxes) + 0.08) * pageWidthPx,
    availHeightPx != null ? availHeightPx - WRAP_BORDER_PX : VIEWPORT_MIN_PX,
  );
  const canvasHeightPx = canvasOverrideH != null ? Math.max(canvasOverrideH, contentMinHeightPx) : contentMinHeightPx;
  // B1 — a system Board never has a project (S1), so the pre-B1 fallback
  // ('/journal') would send BOTH system Boards' own "Done" to the SAME
  // place — harmlessly circular for the Journal Board itself, but genuinely
  // WRONG for the Trash Board (it would land on the Journal Board instead
  // of anywhere sensible). Home ('/') is the correct, uniform fallback for
  // a page with no project and no natural "up" — the exact same reasoning
  // PageEditor.tsx's own backTo already applies to a loose-origin page.
  const backTo = project ? `/project/${project.id}` : systemKind ? '/' : '/journal';
  // ITEM 133 — one derivation (store/entryText.ts's boardName), not this file's
  // own third reading of the same field.
  // a Page's own Board with no name of its own is called by its Page's, as every list calls it
  const title = planName(initialEntry, t('cascadePlanOwnSuffix')) ?? boardName(initialEntry.text, 'Untitled');
  // in the top row a Page's own Board goes by the Page's name alone: what it is stands after it (reorg/TopRail.tsx, BoardTop)
  const pairedPage = !initialEntry.text.trim() ? getPairedPageId(initialEntry.id) : null, pagePaired = pairedPage ? getJournalEntry(pairedPage) : null;
  const topTitle = pagePaired && !pagePaired.deletedAt ? pageCalled(pagePaired) : title;
  // ITEM 133 — commit through the EXISTING store path. `patchJournalEntry`
  // takes the current text and the changes, so the rename is an ordinary edit
  // of an ordinary field; nothing here is a naming-specific pipe.
  const commitRename = () => {
    const next = nameDraft.trim();
    setRenaming(false);
    if (!next) return;                       // empty reverts: the old name stands
    const live = getJournalEntry(id);
    if (!live || next === fullBoardName(live.text, 'Untitled')) return;   // #69: against the whole stored name, not the 60-character cut
    patchJournalEntry(id, next, {});
  };


  // connection and board-meta boxes are never positioned cards; a page-pin with onCanvas === false is withheld from the wall (absence means displayed, so older pins still render) [BoardEditor §47]
  const visibleBoxes = boxes.filter(b => b.kind !== 'connection' && b.kind !== 'board-meta'
    && !(b.kind === 'page-pin' && b.onCanvas === false));
  const connections = boxes.filter(b => b.kind === 'connection');
  const sorted = visibleBoxes.slice().sort((a, b) => a.z - b.z);
  // ARROWS: a line with a head or a word is drawn all the time, and so is the one she has chosen outside connection mode; only between Cards that stand on the Board
  const standing = new Map(sorted.map((b) => [b.id, b]));
  const ends = (c: Box) => { const a = standing.get(c.connA ?? ''), b = standing.get(c.connB ?? ''); return a && b ? [a, b] as const : null; };
  // Flux's circuit already keeps a plain line in sight (flux3/FluxSchema.tsx): no second one is drawn over it there
  const arrows = connections.filter((c) => (isArrow(c) || (boardH && theme !== 'flux') || (c.id === selectedConnectionId && threadArmedFrom == null)) && !!ends(c));
  const chosen = selectedConnectionId ? connections.find((c) => c.id === selectedConnectionId && !!ends(c)) : undefined;
  const rectPx = (b: Box) => ({ x: b.x * pageWidthPx, y: b.y * pageWidthPx, w: b.w * pageWidthPx, h: b.h * pageWidthPx });
  const arrowName = (c: Box) => {
    const [a, b] = ends(c)!, name = (x: Box) => (x.text ?? '').trim().split('\n')[0]!.slice(0, 60);
    const [from, to] = c.arrow === 'a' ? [b, a] : [a, b];
    return t('arrowName').replace('{from}', () => name(from)).replace('{to}', () => name(to)) + (c.word ? `, ${c.word}` : '');
  };

  // BG1 S1 — the board's beginnings. One door table, read per mode; the row
  // itself is BeginningsRow.tsx, shared with the page (S3's "one grammar").
  //
  // System boards (Journal/Shelf/Trash) render NO row — the same absent-not-
  // disabled law every Add-family control on this surface already carries (a
  // system board's cards are DERIVED; there is nothing here for a writer to
  // begin). Their declarative empty lines stay exactly as they were.
  //
  // A paired plan board is an ordinary board and takes OPEN's row through this
  // same table — no plan-board branch exists or should.
  //
  // No Import/Upload door: the Reference Seal doesn't exist yet, and a door
  // that opens on nothing is the dead end this ticket removes.
  const beginningDoors: BeginningDoor[] = isSystemBoard ? [] : (
    boardMode === 'storyboard'
      ? [
          { key: 'loadDeck', label: t('beginLoadDeck'), onOpen: onAddFromDeck },
          { key: 'newLane', label: t('beginNewLane'), onOpen: onAddLane },
          { key: 'newCard', label: t('beginNewCard'), onOpen: onAddCard },
        ]
      : boardMode === 'outline'
        ? []   // its waiting line is the beginning (components/BoardProjection.tsx), and the star among the tools opens every preset
        : [
            // an empty Map offers its land first (Fable, Dec 23, 8:05 pm)
            ...(namedKind === 'map' ? [{ key: 'terrain' as const, label: t('terrainDoor'), onOpen: () => setTerrainOpen(true) }, { key: 'draw' as const, label: t('drawDoor'), onOpen: () => { pickBrush('land'); takeMapTool('draw'); } }] : []),
            // BIG PROJECTS step 2: New Card, Templates, Connect Pages - NO New Page on a board (a page is made from the Pages tab; this door's old act is parked below, verbatim):
            //   (the New Page door: label beginNewPageCard, handler onAddPageCard - still the sliver's own tool)
            { key: 'newCard', label: t('beginNewCard'), onOpen: onAddCard },
            { key: 'loadDeck', label: t('beginLoadDeck'), onOpen: onAddFromDeck },
            { key: 'connectPage', label: t('beginConnectPage'), onOpen: () => setExistingPageOpen('beginConnectPage') },
          ]
  );

  // FX5 S4 (c) — the quiet layer icon: appears only on a SELECTED card that
  // genuinely overlaps at least one sibling (boxesOverlap, module-level).
  // A single toggle, the existing z field only (no new schema): if the
  // selected card is already at/above the FRONT of its own overlap group,
  // one click sends it BEHIND the whole group's back; otherwise one click
  // brings it above the group's own front.
  const overlapPeers = selectedBox ? visibleBoxes.filter(b => b.id !== selectedBox.id && boxesOverlap(selectedBox, b)) : [];
  const isOverlapping = overlapPeers.length > 0;
  const sendingToBack = isOverlapping && selectedBox!.z >= Math.max(...overlapPeers.map(p => p.z));
  const toggleLayer = () => {
    if (!selectedBox || overlapPeers.length === 0) return;
    const peerZs = overlapPeers.map(p => p.z);
    const nextZ = sendingToBack ? Math.min(...peerZs) - 1 : Math.max(...peerZs) + 1;
    snapshot([selectedBox.id], ['z']);
    setBoxes(prev => prev.map(b => (b.id === selectedBox.id ? { ...b, z: nextZ } : b)));
  };

  // the card menu leads with the conditional actions (Ungroup, Edit copy, Restore, Pin to a Board…), then a separator and Delete; a right-click on empty board offers New Card and Delete board [BoardEditor §48]
  const openCardMenu = (x: number, y: number, boxId: string) => {
    const box = boxesRef.current.find(b => b.id === boxId);
    if (!box || box.kind === 'connection' || box.kind === 'board-meta') return;
    const items: ContextMenuItem[] = [];
    swatchReturn.current = document.activeElement as HTMLElement | null;
    if (!isSystemBoard) items.push({ label: t('rowActOpen'), onSelect: () => openCard(box) });
    // ONE LIST FOR A NOTE (Nick, Dec 31 and Jan 1): open · what is made from it · how it looks and lies · off this Board, or thrown away. What is off for a locked note is not in its list.
    const shut = isLocked(box), worded = box.kind === 'text' && !isSystemBoard, onMap = namedKind === 'map';
    // the line comes out of this Card: a press on another joins them, or the arrows and Enter (board/useCardKeys.ts)
    const joinCard: ContextMenuItem[] = !atlas && boardMode === 'open' && createAllowedRef.current && LINKABLE.has(box.kind) && boxesRef.current.some((b) => b.id !== box.id && LINKABLE.has(b.kind)) ? [{ label: t('addToNote'), group_: 'make', icon: 'note', data: { 'data-add-to': 'note' }, onSelect: () => lineRef.current.from?.(box.id) }] : [];
    if (worded && !shut) items.push({ label: t('noteExpand'), group_: 'open', icon: 'page', onSelect: () => { const now = boxesRef.current.find((b) => b.id === box.id); if (!now) return; freshEmptyIdsRef.current.delete(now.id); expandNote(now); } });
    if (!isSystemBoard) items.push({ label: t('menuDuplicate'), group_: 'make', icon: 'copy', onSelect: () => copyCardHere(box.id) });
    if (worded) items.push(...(onMap ? [] : [{ label: t('menuDuplicateLike'), group_: 'make' as const, icon: 'blank' as const, onSelect: () => newLike(box.id) }]),
      { label: t('menuAddTo'), group_: 'make', icon: 'add', more: [...joinCard,
        { label: t('addToPage'), group_: 'make', icon: 'page', data: { 'data-add-to': 'page' }, onSelect: () => { const el = (atlas ? document.querySelector<HTMLElement>(`[data-atlas] [data-id="${CSS.escape(box.id)}"]`) : null) ?? standOf(box.id); if (el) setPlaceFor({ box, el }); } },   // (on the new map a place is drawn, and today's box lies elsewhere, out of sight)
        { label: t('addToBoard'), group_: 'make', icon: 'board', data: { 'data-add-to': 'board' }, onSelect: () => { const el = standOf(box.id) ?? canvasRef.current; if (el) setBoardFor({ box, el }); } }] });
    else items.push(...joinCard.map((j) => (j && 'onSelect' in j ? { ...j, label: t('menuConnectTo'), icon: 'connect' as const } : j)));
    if (worded && !shut) items.push({ ...colourPicks(t, isColourSlot(box.color) ? box.color : null, !box.color, (c) => colourCard(box.id, c)), word: t('reorgColour'), icon: 'swatch' });
    if (worded && !shut && !onMap && boardMode === 'open' && namedKind !== 'inside') items.push({ label: t('noteSize'), group_: 'change', icon: 'size', more: (['s', 'm', 'l', 'fit'] as const).map((k) => ({ label: t(({ s: 'noteSizeS', m: 'noteSizeM', l: 'noteSizeL', fit: 'noteSizeFit' } as const)[k]), group_: 'change' as const, checked: noteSizeNow(box) === k, onSelect: () => sizeNote(box.id, k) })) });
    if (!isSystemBoard && !shut && !onMap && boardMode === 'open' && namedKind !== 'inside') items.push(...layLines([box.id]));
    if (!isSystemBoard && !onMap && box.kind !== 'page-pin') items.push({ label: t(shut ? 'menuUnlock' : 'menuLock'), group_: 'change', icon: shut ? 'unlock' : 'lock', onSelect: () => lockThem([box.id], !shut) });
    if (sheetOf(box) && !isSystemBoard) items.push({ label: t('boardSheetOpen'), onSelect: () => setPopupBoxId(box.id) });
    if (box.groupId && !shut) items.push({ label: t('ctxUngroup'), onSelect: ungroup });
    // Trace Over puts the pen in her hand, since tracing is drawing, and says itself with the pencil like every line here (the walk, Dec 25)
    if (isPictureCard(box) && !isSystemBoard) items.push({ label: t(traced.includes(box.id) ? 'boardTraceStop' : 'boardTraceOver'), icon: 'edit', onSelect: () => { const starts = !traced.includes(box.id); toggleTrace(box.id); if (starts && canInk) { setSelectedId(null); takePen(); } } });
    if (isPictureCard(box) && !isSystemBoard && box.file) { const ref = box.file; items.push({ label: t('inkPictureMake'), onSelect: () => { void fileUrl(ref).then((url) => setSwatchPicture(url ? { url } : { failed: true }), () => setSwatchPicture({ failed: true })); } }); }
    if (box.kind === 'text' && box.sourceEntryId) items.push({ label: t('boardEditCopy'), onSelect: () => setPopupBoxId(box.id) });
    // W5 - the writer's finished-mark, on a Deck's text cards: "Mark lit" / "Unmark" (Flux [LOCK] / [UNLOCK]) - the same door as the Walk's, last of the card's own acts
    if (deckBoard && box.kind === 'text' && !isSystemBoard) items.push({ label: isLit(box) ? t('walkUnlit') : t('walkLit'), onSelect: () => toggleLit(box) });
    if (systemKind === 'trash' && box.kind === 'page-pin' && box.entryId) items.push({ label: t('boardRestore'), onSelect: () => restoreSelected(box.entryId!) });
    // a Card whose Project went with it can bring back everything that went at that moment (Fable, Dec 26)
    const went = systemKind === 'trash' && box.kind === 'page-pin' && box.entryId ? projectGoneWith(box.entryId) : null;
    if (went) items.push({ label: t('restoreAllOf').replace('{name}', () => went.name), group_: 'open', icon: 'restore', onSelect: () => { restoreWholeProject(went.id); setSelectedId(null); flushNow(); } });
    if (systemKind === 'trash' && box.trashedFrom) {
      const from = box.trashedFrom;
      items.push({ label: t('boardRestore'), onSelect: () => { restoreDeletedBox(from.boardId, from.boxId); setSelectedId(null); flushNow(); actionToast.show(t('toastCardRestored')); } });
    }
    if (systemKind === 'shelf' && box.kind === 'page-pin' && box.entryId) items.push(...shelfLines.one(box.entryId, () => openCard(box)));   // the Page's own list, as its row in the rail has it
    const deletable = !isSystemBoard && !shut;
    // a Page that stands here only leaves the Board: the Page itself is where it was. A note leaves it for her Notes, or for the other Boards it stands on
    const pinned = box.kind === 'page-pin' && !isSystemBoard, leaves = worded && !shut && !onMap && !box.deckStep && (!!box.text?.trim() || !!box.strokes?.length || !!box.file);
    const purgeable = systemKind === 'trash' && !!box.trashedFrom;
    // DELETE FOR GOOD: a trashed PAGE or board, like a trashed card, can now be deleted for good from Trash - and it always asks
    const purgeablePage = systemKind === 'trash' && box.kind === 'page-pin' && !!box.entryId && !box.trashedFrom;
    if (items.length > 0 && (deletable || purgeable || purgeablePage)) items.push(null);
    if (leaves) items.push({ label: t('noteOff'), group_: 'trash', icon: 'out', onSelect: () => takeOff(box.id) });
    if (deletable) items.push(pinned ? { label: t('noteOff'), group_: 'trash', icon: 'out', onSelect: () => takeOff(box.id) } : { label: t('ctxDelete'), onSelect: () => removeSelectedRef.current() });
    // Trash only: a permanent delete of a trashed CARD leaves an id-only marker. It always asks - it is the one delete that cannot be undone.
    if (purgeable) items.push({ label: t('ctxDeleteForGood'), onSelect: () => requestDelete(() => { purgeDeletedBox(box.trashedFrom!.boardId, box.trashedFrom!.boxId); setSelectedId(null); flushNow(); }, { ...goneForGood.one(t, box.text), always: true }) });
    if (purgeablePage) items.push({ label: t('ctxDeleteForGood'), onSelect: () => requestDelete(() => { purgeEntry(box.entryId!); setSelectedId(null); flushNow(); }, { ...goneForGood.one(t, getJournalEntryIncludingDeleted(box.entryId!)?.text), always: true }) });
    openContextMenu(x, y, items);
  };
  // a Card's color, as a slot, through the Board's own state (reorg/assetColour.ts writes the same field from elsewhere): one Undo takes it back
  const colourCard = (boxId: string, c: ColourSlot | null) => colourCards([boxId], c);
  const colourCards = (all: readonly string[], c: ColourSlot | null) => {
    const ids = looseOf(boxesRef.current, all); if (!ids.length) return;
    const now = new Date().toISOString();
    snapshot(ids, ['color'], undefined, true);
    setBoxes((prev) => prev.map((b) => { if (!ids.includes(b.id)) return b; const { color: _old, ...rest } = b; void _old; return c ? { ...rest, color: c, updatedAt: now } : { ...rest, updatedAt: now }; }));
  };
  // SEVERAL (board/useBoardHand.ts): the list on one of them. Its first line says how many and is not a press.
  const colourWorn = (cards: Box[]): ColourSlot | null => (cards.every((b) => b.color === cards[0]?.color) && isColourSlot(cards[0]?.color) ? (cards[0].color as ColourSlot) : null);
  const putBoxes = (next: Box[]) => { boxesRef.current = next; setBoxes(next); };
  const copyCards = (ids: readonly string[]) => {
    const before = boxesRef.current, now = new Date().toISOString(), groups = new Map<string, string>(), top = before.reduce((m, x) => Math.max(m, x.z), 0);
    const copies = before.filter((b) => ids.includes(b.id)).sort((a, b) => a.z - b.z).map((b, i) => {
      const copy: Box = copyOf(b, generateId(), { x: b.x, y: b.y }, top + 1 + i, now);
      if (b.groupId) { if (!groups.has(b.groupId)) groups.set(b.groupId, generateId()); copy.groupId = groups.get(b.groupId); }
      return copy;
    });
    const made = new Set(copies.map((b) => b.id));
    putBoxes(movedBy([...before, ...copies], made, 0.02, 0.02));   // all a little down and along, their places to each other kept
    lastActionRef.current = { before, ids: [...made], fields: [], land: (cur) => cur.filter((b) => !made.has(b.id)) };
    setCanUndo(true);
    hand.ops.current.take([...made]);
  };
  const groupCards = (ids: readonly string[]) => {
    const gid = generateId(), now = new Date().toISOString();
    snapshot(ids, ['groupId'], undefined, true);
    putBoxes(boxesRef.current.map((b) => (ids.includes(b.id) ? { ...b, groupId: gid, updatedAt: now } : b)));
    hand.ops.current.take(ids);
  };
  const ungroupCards = (ids: readonly string[]) => {
    const now = new Date().toISOString();
    snapshot(ids, ['groupId'], undefined, true);
    putBoxes(boxesRef.current.map((b) => { if (!ids.includes(b.id) || !b.groupId) return b; const { groupId: _g, ...rest } = b; void _g; return { ...rest, updatedAt: now }; }));
    hand.ops.current.take(ids);
  };
  const openHandMenu = (x: number, y: number) => {
    const ids = hand.ops.current.ids(), cards = boxesRef.current.filter((b) => ids.includes(b.id));
    const count: ContextMenuItem = { label: t('boardHandCount').replace('{n}', String(ids.length)), group_: 'open', disabled: true, onSelect: () => {} };   // (it heads the list, with a line under it)
    if (systemKind === 'shelf') { openContextMenu(x, y, [count, ...shelfLines.several(cards.flatMap((b) => (b.entryId ? [b.entryId] : [])))]); return; }
    if (systemKind === 'trash') {
      const each = (card: (from: NonNullable<Box['trashedFrom']>) => void, page: (entryId: string) => void) => (): void => { for (const b of cards) { if (b.trashedFrom) card(b.trashedFrom); else if (b.entryId) page(b.entryId); } hand.ops.current.clear(); flushNow(); };
      openContextMenu(x, y, [count, { label: t('boardRestore'), onSelect: each((f) => restoreDeletedBox(f.boardId, f.boxId), restoreTogether) }, null,
        { label: t('ctxDeleteForGood'), onSelect: () => requestDelete(each((f) => purgeDeletedBox(f.boardId, f.boxId), (entryId) => { purgeEntry(entryId); }), { ...goneForGood.many(t, cards.map((b) => (b.trashedFrom ? null : getJournalEntryIncludingDeleted(b.entryId ?? '') ?? null))), always: true }) }]);
      return;
    }
    if (isSystemBoard) return;
    const free = looseOf(boxesRef.current, ids), worded = cards.filter((b) => b.kind === 'text' && !isLocked(b));
    const loose = cards.filter((b) => !b.groupId).length;
    const items: ContextMenuItem[] = [
      count,
      ...(worded.length ? [{ ...colourPicks(t, colourWorn(worded), worded.every((b) => !b.color), (c) => colourCards(worded.map((b) => b.id), c)), word: t('reorgColour'), icon: 'swatch' as const }] : []),
      { label: t('menuDuplicate'), group_: 'make', icon: 'copy', onSelect: () => copyCards(ids) },
      ...(boardMode === 'open' && free.length ? layLines(free) : []),
      { label: t(free.length ? 'menuLock' : 'menuUnlock'), group_: 'change', icon: free.length ? 'lock' : 'unlock', onSelect: () => lockThem(free.length ? free : ids, free.length > 0) },
      ...(loose >= 2 ? [{ label: t('boardGroup'), group_: 'change' as const, onSelect: () => groupCards(ids) }] : cards.some((b) => b.groupId) ? [{ label: t('ctxUngroup'), group_: 'change' as const, onSelect: () => ungroupCards(ids) }] : []),
      null,
      ...(free.length ? [{ label: t('ctxDelete'), onSelect: () => removeSelectedRef.current() }] : []),
    ];
    openContextMenu(x, y, items);
  };
  // DUPLICATE: the same Card again, at its side where there is room; it takes no line and no group with it. DUPLICATE SETTINGS: a blank note of the same make (store/noteCopy.ts). Each is one Undo
  const putMade = (made: Box) => {
    lastActionRef.current = { before: boxesRef.current, ids: [], fields: [], land: (cur) => cur.filter((b) => b.id !== made.id) };
    setCanUndo(true);
    setBoxes((prev) => [...prev, made]);
    setSelectedId(made.id);
    requestAnimationFrame(() => requestAnimationFrame(() => standOf(made.id)?.scrollIntoView({ block: 'nearest', inline: 'nearest' })));
  };
  const topZ = (): number => boxesRef.current.reduce((m, x) => Math.max(m, x.z), 0) + 1, lowest = BOARD_MAX_Y - BOARD_BREATHING_ROOM;
  const copyCardHere = (boxId: string) => { const b = boxesRef.current.find((x) => x.id === boxId); if (b) putMade(copyOf(b, generateId(), besideIt(b, boxesRef.current, lowest), topZ(), new Date().toISOString())); };
  const newLike = (boxId: string) => {
    const b = boxesRef.current.find((x) => x.id === boxId); if (!b) return;
    const seqs = boxesRef.current.flatMap((x) => (x.seq !== undefined ? [x.seq] : []));
    putMade(blankLike(b, generateId(), besideIt(b, boxesRef.current, lowest), topZ(), b.seq === undefined ? undefined : Math.max(...seqs) + 1, new Date().toISOString()));
  };
  /** where a list about this Card hangs */
  const standOf = (boxId: string): HTMLElement | null => canvasRef.current?.querySelector<HTMLElement>(`.board-box[data-box-id="${CSS.escape(boxId)}"]`) ?? document.querySelector<HTMLElement>(['data-sb-card', 'data-outline-row', 'data-web-dot', 'data-id', 'data-ins-room', 'data-box-id'].map((a) => `[${a}="${CSS.escape(boxId)}"]`).join(', '));
  // LOCK (store/noteLock.ts): one Undo each way
  const lockThem = (ids: readonly string[], on: boolean) => { snapshot(ids, ['locked'], undefined, true); putBoxes(withLock(boxesRef.current, ids, on, new Date().toISOString())); };
  // ARRANGE (store/noteOrder.ts): to the front, past the next one up, past the next one down, to the back
  const layThem = (ids: readonly string[], way: Lay) => { const z = laid(boxesRef.current, looseOf(boxesRef.current, ids), way); if (!z.size) return; const now = new Date().toISOString(); snapshot([...z.keys()], ['z'], undefined, true); putBoxes(boxesRef.current.map((b) => (z.has(b.id) ? { ...b, z: z.get(b.id)!, updatedAt: now } : b))); };
  const layLines = (ids: readonly string[]): ContextMenuItem[] => {
    const at = lies(boxesRef.current, ids); if (at.front && at.back) return [];   // it is alone here
    return [{ label: t('menuArrange'), group_: 'change', icon: 'layers', more: ([['front', 'layFront'], ['forward', 'layForward'], ['backward', 'layBackward'], ['back', 'layBack']] as const).map(([way, word]) => ({ label: t(word), group_: 'change' as const, icon: way, disabled: way === 'front' || way === 'forward' ? at.front : at.back, onSelect: () => layThem(ids, way) })) }];
  };
  const sizeNote = (boxId: string, s: NoteSize) => { const px = NOTE_SIZES[s as 's']; snapshot([boxId], ['w', 'h', 'sizedByHand'], undefined, true); if (!px) { touchedRef.current.add(boxId); setNote(boxId, { sizedByHand: undefined }); requestAnimationFrame(() => fitCard(boxId)); return; } setNote(boxId, { w: px[0] / pageWidthPx, h: px[1] / pageWidthPx, sizedByHand: true }); };
  // Paste: what is on her clipboard goes through the Board's own paste (useBoardPictures: a picture or a link becomes a Card; words from outside meet the wall)
  const pasteOnto = async () => {
    const data = await readClipboardData();   // store/clipboard.ts
    if (!data) return;   // her browser keeps the clipboard to itself: Ctrl+V does the same
    (document.activeElement as HTMLElement | null)?.blur?.();
    document.dispatchEvent(new ClipboardEvent('paste', { clipboardData: data, bubbles: true, cancelable: true }));
  };
  const newCardAt = (x: number, y: number, opens = true, on?: { x: number; y: number }) => {   // `on`: the place in the Board's own measure, where what she pressed is the new map and not this canvas
    const cv = canvasRef.current;
    if (!cv) return;
    const cr = cv.getBoundingClientRect(), W = cr.width || pageWidthPx;
    const w = newCardW(boxesRef.current, pageWidthPx), h = NEW_CARD_H;
    const px = Math.min(Math.max(on ? on.x - w / 2 : (x - cr.left) / W, 0), Math.max(1 - w, 0));
    const py = Math.min(Math.max(on ? on.y - h / 2 : (y - cr.top) / W, 0), Math.max(BOARD_MAX_Y - BOARD_BREATHING_ROOM - h, 0));
    const maxZ = boxesRef.current.reduce((m, b) => Math.max(m, b.z), 0);
    const box: Box = { id: generateId(), kind: 'text', x: px, y: py, w, h, z: maxZ + 1, text: '' };
    freshEmptyIdsRef.current.add(box.id);   // like a click-made card: closed still empty, it is discarded
    setBoxes(prev => [...prev, box]);
    setSelectedId(box.id);
    if (opens) setPopupBoxId(box.id); else setBornBlank(box.id);
  };
  // piece H: a Board made this moment (New Board's own) opens with one blank Card standing on it, chosen; a Map opens on its land instead, and an empty Card closed goes again. On a Board not
  // yet kept that Card keeps nothing until she writes in it (board/useBoardSave.ts)
  bornCardRef.current = () => {
    const justMade = unborn ? !unborn.descriptor.deck : Date.now() - Date.parse(initialEntry.createdAt) < 6000;
    if (!boardH || !justMade || namedKind === 'map' || namedKind === 'inside' || cameToDraw || deckWizardOpen || boxesRef.current.some((b) => b.kind !== 'board-meta' && b.kind !== 'connection') || !canvasRef.current) return;
    bornCardRef.current = null; bornDone.current = true;
    const r = canvasRef.current.getBoundingClientRect();
    newCardAt(r.left + r.width * 0.38, r.top + Math.min(r.height, window.innerHeight - r.top) * 0.28, false);
  };
  const openBoardMenu = (x: number, y: number, on?: { x: number; y: number }) => {
    // DELETE FOR GOOD: Trash's own menu - Empty Trash, naming the count, always asking; greyed while Trash is empty. Every other built-in
    // place keeps no board menu, as before.
    if (systemKind === 'trash') {
      const n = getDeletedEntries().length + getTrashedCards().length;
      const all = goneForGood.many(t, [...getDeletedEntries(), ...getTrashedCards().map(() => null)]), asked = all.title;
      // until she has been told that her Journal's Pages came here, the question names them
      const moved = journalMove();
      const hers = moved && !moved.told ? moved.count : 0;
      const title = hers === 0 ? asked : `${asked} ${hers === 1 ? t('emptyTrashJournalOne') : t('emptyTrashJournalMany').replace('{n}', String(hers))}`;
      openContextMenu(x, y, [{ label: t('ctxEmptyTrash'), disabled: n === 0, onSelect: () => requestDelete(() => { emptyTrash(); setSelectedId(null); flushNow(); }, { title, note: all.note, always: true }) }]);
      return;
    }
    if (isSystemBoard) return;
    const items: ContextMenuItem[] = [
      { label: t('menuPaste'), group_: 'make', icon: 'paste', onSelect: () => { void pasteOnto(); } },
      // one New Note (FIX, Jan 1: since a Card is a Note the list said it twice): it is made where she pressed. One in Notes, tied to this Board, is Alt N
      { label: t('beginNewCard'), group_: 'make', icon: 'add', onSelect: () => newCardAt(x, y, true, on) },
      { label: t('boardEdgePicture'), group_: 'make', icon: 'picture', onSelect: () => pictureFile.current?.click() },
      { label: t('boardEdgePage'), group_: 'make', icon: 'page', onSelect: () => setExistingPageOpen('boardEdgePage') },
      { label: t('menuFromPreset'), group_: 'make', icon: 'preset', onSelect: onAddFromDeck },
      ...(plansOn(theme) && !unborn ? [{ label: t('myPresetSave'), onSelect: () => { setSelectedId(null); setSavePresetOpen(true); } }] : []),
      // piece H: Connect Page leaves the top row for here (the top row's own list opens; its button is only out of sight)
      ...(boardH ? [{ label: t('boardConnectPage'), group_: 'change' as const, icon: 'connect' as const, onSelect: () => { document.querySelector<HTMLButtonElement>('[data-top-connect]')?.click(); } }] : []),
      // Delete Board left this list (Fable, Dec 25, 2:51 am): a Board is trashed from its own row in Boards
    ];
    openContextMenu(x, y, items);
  };
  ctxActionsRef.current = { card: openCardMenu, board: openBoardMenu, hand: openHandMenu };
  // the same list in every view of the Board: a frame of the Storyboard, a row of the Outline, a dot of the Web, the note she walks on. Over words she can type in, the browser's own stays
  const onViewMenu = (e: React.MouseEvent) => {
    if (boardMode === 'open' || e.defaultPrevented || isSystemBoard) return;
    const on = e.target as Element, at = on.closest('[data-sb-card], [data-outline-row], [data-web-dot], .walk-card[data-box-id]');
    if (!at || on.closest('input, textarea, [contenteditable="true"]')) return;
    const boxId = at.getAttribute('data-sb-card') ?? at.getAttribute('data-outline-row') ?? at.getAttribute('data-web-dot') ?? at.getAttribute('data-box-id');
    if (!boxId || !boxesRef.current.some((b) => b.id === boxId)) return;
    e.preventDefault(); openCardMenu(e.clientX, e.clientY, boxId);
  };

  const boxCx = (b: Box) => (b.x + b.w / 2) * pageWidthPx;
  const boxCy = (b: Box) => (b.y + b.h / 2) * pageWidthPx;

  // FX5 S5 — the connections footer: "— thread: <card title/first words>"
  // for every OTHER card a given box is connected to, plus a single per-
  // board footer toggle (the board-meta 'footerOn' field — undefined/true
  // means "on," matching every board that predates this field). boxLabel
  // mirrors notecardExcerpt's own title logic (module scope, above) but
  // reads whichever content source a box actually carries (its own text,
  // or a page-pin/ported card's referenced entry).
  const boardMeta = boxes.find(b => b.kind === 'board-meta');
  const footerOn = true;   // CONNECTOR-A: "Show grafts" is RETIRED - the card footers are simply on (a board's old footerOn:false is ignored)
  const boxLabel = (b: Box): string => {
    if (b.kind === 'page-pin') {
      // B1 S4 — the deleted-inclusive read (see BoardPinBox's own comment):
      // a thread naming a since-deleted card should still read its real
      // title, not "Untitled."
      const entry = b.entryId ? getJournalEntryIncludingDeleted(b.entryId) : null;
      return entry ? (ownName(entry) || notecardExcerpt(entry.text).title || t('boardThreadUntitled')) : t('boardThreadUntitled');
    }
    return notecardExcerpt(b.text ?? '').title || t('boardThreadUntitled');
  };
  // CONNECTOR-B: every card's page / board / other-board links, in ONE scan of the cache (the footers draw on every render); linkTick re-reads it when any link changes
  void linkTick;
  const linkPeersByCard = getLinkPeersByCard(id, boxes);
  const connectionsFor = (boxId: string) => connections
    .filter(c => !isArrow(c) && !boardH)   // an arrow says itself on the Board: it is not said again under its Cards (nor, piece H, is any line: they stay in sight)
    .map(c => (c.connA === boxId ? c.connB : c.connB === boxId ? c.connA : null))
    .filter((otherId): otherId is string => !!otherId)
    .map(otherId => boxes.find(b => b.id === otherId))
    .filter((b): b is Box => !!b);

  // FX4 S6 — double-clicking a selected card's own resize handle arms a
  // thread-drag FROM that card. stopPropagation keeps the canvas's own
  // onDoubleClick (text edit / page-pin travel, below) from ALSO firing —
  // the handle sits inside `.board-box`, so the event would otherwise
  // bubble into that handler too.

  // FX4 S4 — the canvas's own bottom-right resize handle: a plain pointer
  // drag (no long-press/threshold ceremony — "a quiet bottom-right drag,"
  // the brief's own words), committed to the SAME `boxes` array as a
  // 'board-meta' upsert on release, riding the EXISTING autosave/undo-
  // agnostic persistence path every other box mutation already uses (no
  // new save mechanism).
  const onCanvasHandleDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    canvasResizeStartRef.current = { x: e.clientX, y: e.clientY, w: pageWidthPx, h: canvasHeightPx };
    try { (e.target as Element).setPointerCapture(e.pointerId); } catch { /* gone */ }
  };
  const onCanvasHandleMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const start = canvasResizeStartRef.current;
    if (!start) return;
    e.preventDefault();
    const zs = getBoardScale();   // the Schema's zoom (1 everywhere else): a pointer delta is screen px, the canvas is in board px
    const dx = (e.clientX - start.x) / zs;
    const dy = (e.clientY - start.y) / zs;
    setCanvasOverrideW(Math.max(CANVAS_MIN_W, start.w + dx));
    setCanvasOverrideH(Math.max(VIEWPORT_MIN_PX, start.h + dy));
  };
  const onCanvasHandleUp = (e: React.PointerEvent<HTMLDivElement>) => {
    const start = canvasResizeStartRef.current;
    if (!start) return;
    canvasResizeStartRef.current = null;
    try { (e.target as Element).releasePointerCapture(e.pointerId); } catch { /* already released */ }
    // Persist as a 'board-meta' upsert — recompute the FINAL w/h directly
    // from this release event's own coordinates (the same math onMove just
    // used), rather than reading back React state that may not have
    // committed its last update yet — avoids a stale-closure race entirely.
    const zs = getBoardScale();
    const w = Math.max(CANVAS_MIN_W, start.w + (e.clientX - start.x) / zs);
    const h = Math.max(VIEWPORT_MIN_PX, start.h + (e.clientY - start.y) / zs);
    setBoxes(prev => {
      const existing = prev.find(b => b.kind === 'board-meta');
      const meta: Box = existing
        ? { ...existing, canvasW: w, canvasH: h }
        : { id: generateId(), kind: 'board-meta', x: 0, y: 0, w: 0, h: 0, z: 0, canvasW: w, canvasH: h };
      return existing ? prev.map(b => (b.id === existing.id ? meta : b)) : [...prev, meta];
    });
  };

  // a stroke is saved on the Board's row, over its latest cards; an unborn Board is born with the cards in the room and the stroke together (an erase alone births nothing)
  const persistBoardStrokes = (next: Stroke[]) => {
    setBoardStrokes(next);
    if (unbornRef.current) {
      if (next.length === 0) return;
      lastSavedRef.current = boxesRef.current;
      unbornRef.current.birthWith({ boxes: boxesRef.current, strokes: next });
      return;
    }
    const latest = getJournalEntry(id);
    if (latest) saveJournalEntry({ ...latest, strokes: next });
  };
  const boardCanvas = (
    <div style={{ position: 'relative' }}>
      {/* CONNECTOR-B: the connector's arm and its tip, in a VIEWPORT overlay so the arm can reach the rail's thumbnails (the board canvas clips); client coordinates, placed imperatively by the pointer effect */}
      {threadArmedFrom != null && createPortal(
        <svg className="board-connect-overlay" aria-hidden="true">
          <line ref={previewLineRef} className="board-connect-arm" x1="0" y1="0" x2="0" y2="0" style={{ display: 'none' }} />
          <circle ref={armTipRef} className="board-connect-tip" r={3.5} cx="0" cy="0" style={{ display: 'none' }} />
        </svg>,
        document.body,
      )}
      <div ref={wrapRef} className="board-canvas-wrap" onDragOver={(e) => { if (boardH && e.dataTransfer.types.includes(CARD_DRAG)) { e.preventDefault(); e.dataTransfer.dropEffect = 'copy'; return; } pictureDrop.onDragOver(e); }}
        onDrop={(e) => { if (boardH && e.dataTransfer.types.includes(CARD_DRAG)) { e.preventDefault(); newCardAt(e.clientX, e.clientY); return; } pictureDrop.onDrop(e); }} style={{ ...(atlas || inside ? { visibility: 'hidden' as const } : {}), overflow: 'auto', maxHeight: availHeightPx != null ? availHeightPx : '78vh', border: '1px solid var(--ink-border)' }}>
        <div
          ref={canvasRef}
          className="board-canvas"
          data-line-look={namedKind === 'map' ? lookInForce(mapLand.tried ?? mapLand.look, theme) : undefined}
          data-card-sizes=""
          data-shaped={shaped ? '' : undefined}
          data-thread-armed={threadArmedFrom != null ? 'true' : 'false'}
          data-dragging={isDragging ? 'true' : 'false'}
          style={{ position: 'relative', width: pageWidthPx, height: canvasHeightPx, background: 'var(--paper)', ...cardSizeVars(theme, pageWidthPx) }}
          // a survey row dropped on the canvas lands where dropped; only this board's own memberships are accepted, so a display act never becomes a card transfer [BoardEditor §49]
          onDragOver={(e) => { if (e.dataTransfer.types.includes(SURVEY_DRAG_TYPE)) { e.preventDefault(); e.dataTransfer.dropEffect = 'move'; } }}
          onDrop={(e) => {
            const payload = e.dataTransfer.getData(SURVEY_DRAG_TYPE);
            if (!payload) return;
            const sep = payload.indexOf(':');
            if (sep < 0) return;
            const [srcBoardId, entryId] = [payload.slice(0, sep), payload.slice(sep + 1)];
            if (srcBoardId !== id || !entryId) return;
            e.preventDefault();
            // Normalized exactly as the RENDERER reads it, which is the only
            // definition that matters: this file's own box style is
            // `left: box.x * pageWidthPx, top: box.y * pageWidthPx` — BOTH axes
            // divide by the WIDTH. `y` is therefore a fraction of the width,
            // NOT of the height, and it legitimately exceeds 1 on a canvas
            // taller than it is wide. Dividing y by rect.height here would have
            // landed every dropped card near the top of the board, which looks
            // like a placement bug and is really a denominator bug.
            const rect = e.currentTarget.getBoundingClientRect();
            if (rect.width <= 0) return;
            // Clamp by the card's OWN measure, so a card dropped at the very
            // edge still lands wholly on the board rather than half outside it.
            const pin = boxes.find(b => b.kind === 'page-pin' && b.entryId === entryId);
            const w = pin?.w ?? 0;
            const h = pin?.h ?? 0;
            const x = Math.min(Math.max((e.clientX - rect.left) / rect.width, 0), Math.max(1 - w, 0));
            const y = Math.min(Math.max((e.clientY - rect.top) / rect.width, 0), Math.max(rect.height / rect.width - h, 0));
            const at = pin ? keptOnBoard({ ...pin, x, y }, BOARD_MAX_Y) : { x, y };   // a turned one stands whole too
            setPinDisplayed(id, entryId, true, { x: at.x, y: at.y });
          }}
          onDoubleClick={(e) => {
            if (e.shiftKey) return;   // Shift and two presses take and let go; they open nothing
            // e.target is the canvas (it captured the pointer on the first press), so a fresh hit-test at the event's point finds the card that was double-clicked [BoardEditor §50]
            const hitEl = document.elementFromPoint(e.clientX, e.clientY) as HTMLElement | null;
            // a double-click on the resize corner opens nothing (it enters connection mode), and one within 100ms of a resize or move is that gesture's own click, never a request to edit [BoardEditor §51]
            if (hitEl?.closest('.board-handle, .board-step-help, .board-step-pop, .board-fit, .board-card-more')) return;   // W3: a double-click on the step "?" (or in its popover) opens nothing
            if (performance.now() - lastGestureEndRef.current < 100) return;
            const boxEl = hitEl?.closest('.board-box') as HTMLElement | null;
            const boxId = boxEl?.dataset.boxId;
            if (!boxId) return;
            const box = boxesRef.current.find(b => b.id === boxId);
            if (tracedRef.current.includes(boxId)) return;   // TRACE OVER: a held picture is not opened
            // FX5 S3 — a PORTED text card (sourceEntryId set) travels to its
            // own source now, matching page-pin's affordance exactly (the
            // brief's own "quiet 'open' affordance via the existing double-
            // click travel"); a hand-typed card (no sourceEntryId) keeps the
            // unchanged edit-popup behavior.
            if (box) openCard(box);
          }}
        >
          {!atlas && ((tryLand ?? mapLand.held) !== '' || drawing !== null) && <Suspense fallback={null}><MapLand live={drawing?.land} held={tryLand ?? mapLand.held} cover={drawing ? drawing.cover : tryLand === null ? mapLand.cover : undefined} width={pageWidthPx} view={mapView} look={mapLand.tried ?? mapLand.look} trying={mapLand.tried !== null} title={boardName(initialEntry.text, '')} keep={sorted.filter((b) => b.kind === 'text' || b.kind === 'page-pin')} /></Suspense>}
          {/* AB4 S3 / FX4 S6 — the threads layer: hairlines between cards,
              quiet at rest; a selected hairline goes brass, matching the
              selection treatment every other board element already
              carries. pointer-events:none on the group; each line opts
              back in via its own stroke so clicking elsewhere on the
              canvas is unaffected. The live preview line (FX4 S6) is a
              dashed olive line, hidden until a thread-drag is in progress
              — its own endpoint is updated imperatively (never through
              React state) by the pointer-effect above. */}
          {shaped && <PresetGround boxes={boxes} width={pageWidthPx} height={canvasHeightPx} />}
          <svg
            className="board-connections"
            data-thread-armed={threadArmedFrom != null ? 'true' : 'false'}
            width={pageWidthPx}
            height={canvasHeightPx}
            style={{ position: 'absolute', top: 0, left: 0, pointerEvents: 'none', zIndex: threadArmedFrom != null ? 100000 : undefined }}
            aria-hidden={arrows.length ? undefined : 'true'}
          >
            {/* CONNECTOR-A: a line is drawn ONLY in connection mode - this card's own same-board links, corner circle to corner circle - or, for a moment, the one just made.
                The canvas wrap clips them to the board. */}
            {(() => {
              const anchor = (b: Box) => { const p = handlePoint(b); return { x: p.x * pageWidthPx, y: p.y * pageWidthPx }; };   // the Card's corner; in Nomad, a turned or shaped Card's own
              const out: JSX.Element[] = [];
              // NOMAD (board v2): its own wavering thread is drawn beside today's line, which styles/nomad-board.css leaves unseen; no other theme draws it (nomad/thread.tsx)
              const nomad = isNomad();
              const rectOf = (b: Box) => ({ x: b.x * pageWidthPx, y: b.y * pageWidthPx, w: b.w * pageWidthPx, h: b.h * pageWidthPx,
                ...(drawnTurn(b) || drawnShape(b) ? { outline: turnedCorners(b).map(p => ({ x: p.x * pageWidthPx, y: p.y * pageWidthPx })) } : {}) });
              if (threadArmedFrom != null) {
                const src = boxes.find(b => b.id === threadArmedFrom);
                if (src) {
                  const from = anchor(src);
                  connections.forEach(conn => {
                    if (conn.connA !== src.id && conn.connB !== src.id) return;
                    const other = boxes.find(b => b.id === (conn.connA === src.id ? conn.connB : conn.connA));
                    if (!other || isArrow(conn)) return;   // an arrow is drawn below, all the time
                    const to = anchor(other);
                    const selected = conn.id === selectedConnectionId;
                    out.push(
                      <g key={conn.id} data-connection-id={conn.id}>
                        <line x1={from.x} y1={from.y} x2={to.x} y2={to.y} className="board-connection-hit"
                          style={{ pointerEvents: 'stroke', cursor: 'pointer' }}
                          onClick={() => { setSelectedConnectionId(conn.id); }} />
                        <line x1={from.x} y1={from.y} x2={to.x} y2={to.y} className="board-connection-line" data-selected={selected ? 'true' : 'false'} />
                        {nomad && <NomadThread from={rectOf(src)} to={rectOf(other)} seed={conn.id} selected={selected} onPick={() => { setSelectedConnectionId(conn.id); }} />}
                      </g>,
                    );
                  });
                }
              } else if (connectFlash && connectFlash.line && !connectFlash.off) {
                const a = boxes.find(b => b.id === connectFlash.a), b = boxes.find(b => b.id === connectFlash.b);
                if (a && b) {
                  const p = anchor(a), q = anchor(b);
                  out.push(<line key="flash" x1={p.x} y1={p.y} x2={q.x} y2={q.y} className="board-connection-line" data-selected="false" />);
                  if (nomad) out.push(<NomadThread key="flash-nomad" from={rectOf(a)} to={rectOf(b)} seed={a.id + b.id} selected={false} />);
                }
              }
              return out;
            })()}
            {arrows.map((c) => { const [a, b] = ends(c)!; return <ArrowLine key={c.id} conn={c} a={rectPx(a)} b={rectPx(b)} label={arrowName(c)} selected={c.id === selectedConnectionId} onPick={setSelectedConnectionId} />; })}
          </svg>
          {chosen && (() => { const [a, b] = ends(chosen)!; return <ArrowBar key={chosen.id} conn={chosen} a={rectPx(a)} b={rectPx(b)} onHead={() => setArrow(chosen.id, { arrow: nextHead(chosen.arrow) })}
            onWord={(word) => setArrow(chosen.id, { word }, true)} onRemove={() => removeConnection(chosen.id)} onClose={() => setSelectedConnectionId(null)} />; })()}
          {/* FX6 S2c — the empty board's own quiet one-line pointer at
              both board-side tools (this canvas carried NO empty-state
              copy at all before this ticket).
              B1 S3 — suppressed on a system Board: neither tool it names
              exists there (Add is absent, whole), so the pointer would name
              doors that aren't in the room. An empty system Board (the
              Trash Board, most days) stays quiet instead — no text at all,
              matching the anti-solicitation law's own instinct rather than
              inventing a system-board-specific message nothing asked for. */}
          {/* B2 S2 — the Shelf Board's own empty state is the ONE exception
              to "an empty system Board stays quiet": "one quiet fact," per
              S2's own words, not the ordinary board's tool-naming line
              (which would name tools the Shelf structurally never has). */}
          {/* on an empty ordinary board the doors themselves stand in the room (gated on the render list, so a lone board-meta or connection box never counts); a system board shows no row [BoardEditor §52] */}
          {sorted.length === 0 && boardStrokes.length === 0 && !isSystemBoard && (tryLand ?? mapLand.held) === '' && !terrainOpen && mapTool !== 'draw' && <BeginningsRow surface="board" doors={namedKind === 'map' && boardMode === 'open' ? beginningDoors.filter((d) => d.key === 'terrain' || d.key === 'draw') : beginningDoors} faded={startersFaded} />}
          {/* BOARD CLICK-TO-CREATE - the ghost outline of the card being made; moved imperatively (no render per pointermove), never takes the pointer */}
          {!isSystemBoard && <div ref={ghostRef} className="board-create-ghost" aria-hidden="true" style={{ display: 'none' }} />}
          <div ref={handBoxRef} className="wz-hand-box" aria-hidden="true" style={{ display: 'none', zIndex: sorted.reduce((m, b) => Math.max(m, b.z), 0) + 3 }} />
          {sorted.length === 0 && systemKind === 'shelf' && <div className="board-canvas-empty" aria-hidden="true">{t('shelfBoardEmpty')}</div>}
          {sorted.length === 0 && systemKind === 'trash' && <div className="board-canvas-empty" data-trash-empty="">{t('trashBoardEmpty')}</div>}
          {sorted.map(box => {
          const selected = selectedIds.has(box.id);
          const boxConnections = footerOn ? connectionsFor(box.id) : [];
          const boxLinkPeers = footerOn ? (linkPeersByCard.get(box.id) ?? []) : [];   // CONNECTOR-B: page / board / other-board-card links join the same footer
          // CONNECTOR-A - the circle a card shows while it is the arm's target, a linked peer of the card in connection mode, or the far end of the link just made. Open = not linked, solid = linked.
          const inMode = threadArmedFrom != null;
          const linkedToSrc = inMode && connections.some(c => (c.connA === threadArmedFrom && c.connB === box.id) || (c.connB === threadArmedFrom && c.connA === box.id));
          const isTarget = inMode && connectTarget === box.id;
          const isPeer = inMode && linkedToSrc;
          const isFlashB = !inMode && connectFlash != null && connectFlash.b === box.id;
          const hasAnyLink = connections.some(c => c.connA === box.id || c.connB === box.id);
          const circleSolid = isTarget ? linkedToSrc : isPeer ? true : isFlashB ? (connectFlash!.off ? hasAnyLink : true) : false;
          const handleInMode = inMode && threadArmedFrom === box.id && !connectFromKnob;   // entered from the knob, the KNOB is the origin circle
          const handleInFlash = !inMode && connectFlash != null && connectFlash.a === box.id;
          const handleSolid = (handleInMode && connectTarget != null && connections.some(c => (c.connA === box.id && c.connB === connectTarget) || (c.connB === box.id && c.connA === connectTarget)))
            || (handleInFlash && (connectFlash!.off ? hasAnyLink : true));
          const showLayerToggle = selected && box.id === selectedId && isOverlapping;
          const look = cardLook(box);   // NOMAD N3: its shape and its turn; nothing at all on any other Card, or in any other theme
          const place = onLand?.get(box.id), sign = place?.sign;   // a place on the land is a sign and a name (PRESETS-B)
          // the Card's own box, centred on its x, y: her press, drag, links and keys stay the Card's
          if (place && sign) return (
            <div key={box.id} className="board-box wz-place" data-box-id={box.id} data-kind={box.kind} data-sign={sign.kind} data-selected={selected ? 'true' : 'false'}
              data-filtered-out={dimmed?.has(box.id) ? 'true' : undefined} data-target={isTarget || isFlashB ? 'true' : 'false'} data-peer={isPeer ? 'true' : 'false'}
              tabIndex={0} role="button" aria-label={sign.size ? `${sign.name}, ${sign.size}` : sign.name}
              onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); openCard(box); } }}
              style={{ position: 'absolute', ...signBox(sign, box, pageWidthPx, boardZoomNow), zIndex: box.z }}>
              <Suspense fallback={null}><PlaceSign place={place} zoom={boardZoomNow} look={lookInForce(mapLand.tried ?? mapLand.look, theme)} view={mapView} /></Suspense>
              <span className="board-tcircle" data-solid={circleSolid ? 'true' : 'false'} aria-hidden="true" />
            </div>
          );
          return (
            <div
              key={box.id}
              className="board-box"
              data-box-id={box.id}
              tabIndex={box.id === bornBlank ? 0 : undefined}
              data-filtered-out={dimmed?.has(box.id) ? 'true' : undefined}
              data-sheet={sheetOf(box) ?? undefined}
              data-kind={box.kind}
              data-bare={box.bare ? '' : undefined}
              data-locked={box.locked ? '' : undefined}
              data-guide-now={box.id === guideNow ? '' : undefined}
              data-step-no={shaped && box.deckStep ? (shapes.find((x) => x.includes(box))?.indexOf(box) ?? -1) + 1 || undefined : undefined}
              data-has-words={stepsDone.has(box.id) ? '' : undefined}
              data-foot-off={box.footOff ? '' : undefined}
              data-on-drawing={onDrawing?.has(box.id) ? '' : undefined}
              {...look.marks}
              data-selected={selected ? 'true' : 'false'}
              data-grouped={box.groupId ? 'true' : 'false'}
              data-traced={traced.includes(box.id) ? 'true' : undefined}
              data-target={isTarget || isFlashB ? 'true' : 'false'}
              data-peer={isPeer ? 'true' : 'false'}
              data-overlapping={selected && box.id === selectedId && isOverlapping ? 'true' : 'false'}
              data-kindled={deckBoard && deckKindled.has(box.id) ? 'true' : undefined}
              data-lit={deckBoard && deckLit.has(box.id) ? 'true' : undefined}
              data-fx={deckRewards.kindling.has(box.id) ? 'kindle' : undefined}
              style={{
                position: 'absolute',
                left: box.x * pageWidthPx, top: box.y * pageWidthPx,
                width: box.w * pageWidthPx, height: box.h * pageWidthPx,
                zIndex: box.z,
                ...look.style,
              }}
            >
              {look.shape && <CardLines shape={look.shape} w={box.w * pageWidthPx} h={box.h * pageWidthPx} />}
              {sheetOf(box) && <SheetDot boardId={id} boxes={boxes} sheet={box} onPress={(section) => { setSelectedId(box.id); setBesideSection(section); setPopupBoxId(box.id); }} />}
              {box.kind === 'ink' ? (
                <BoardInkBox box={box} pageWidthPx={pageWidthPx} />
              ) : box.kind === 'page-pin' ? (
                <BoardPinBox box={box} />
              ) : (
                <BoardTextBox
                  boxId={box.id}
                  initialText={box.text ?? ''}
                  named={namedKind === 'map' || (!!box.cardKind && !!faceKind(boxes, box))}   // on a Map every Card of words is a place
                  textMarks={box.textMarks}
                  file={box.file}
                  measureRef={measureRef}
                  sourceEntryId={box.sourceEntryId}
                  talk={box.talk}
                  typeStyle={cardTypeStyle(box.fontFace, box.fontSize)}
                  head={box.head}
                  footOff={box.footOff}
                  drawing={box.strokes?.length ? <NoteDrawn strokes={box.strokes} /> : undefined}
                  fromPage={placeChip(id, boxes, box)}
                  prompt={greyToShow(box)}
                  means={meanings.get(box.id)}
                  onTick={systemKind === 'trash' || box.sourceEntryId ? undefined : (line) => tickCard(box.id, line)}
                  onTag={openTag}
                  portrait={(() => {
                    const face = faces.get(box.id), shape = drawnShape(box);
                    if (!face || box.file || box.sourceEntryId || (shape && SHAPE_ASPECT[shape]) || !faceFits(box.w * pageWidthPx, cardSizes(theme, pageWidthPx).padX, window.innerWidth)) return undefined;
                    return <BoardFaceMark face={face} />;
                  })()}
                />
              )}
              {/* W3 / W11a - the step's "?" at its title's end (components/StepHelp.tsx): only on a card DEALT from a Tier 1 deck (deckStep), never on a ported mirror. */}
              {box.kind === 'text' && box.deckStep && !box.sourceEntryId && <StepHelp box={box} />}
              {/* W5 - a kindled step on a Deck wears its quiet mark (Arbor: a bronze root line; Flux: the lit edge), and a step the writer marked lit wears her leaf. Both are overlays: no layout of their own. */}
              {deckBoard && box.kind === 'text' && deckKindled.has(box.id) && <KindleMark />}
              {deckBoard && box.kind === 'text' && deckLit.has(box.id) && <LitMark />}
              {box.locked && <span className="wz-note-lock" title={t('noteLocked')} role="img" aria-label={t('noteLocked')}><MenuIcon name="lock" /></span>}
              {/* CONNECTOR-A - the green tack is RETIRED. The circle below is the card's end of a link: shown only while the card is a target, a peer, or the far end of a link just made. */}
              <span className="board-tcircle" data-solid={circleSolid ? 'true' : 'false'} aria-hidden="true" />
              {FLUX3 && <FluxNodeRecord box={box} connections={connections} peers={linkPeersByCard.get(box.id)} />}
              {/* B3 S1 — "Start Here" (R6's own hint): quiet, brass, present
                  only on the currently-armed deal's own first card, and
                  only until the writer's first genuine edit to ANY dealt
                  card (store/deckHint.ts owns the whole lifecycle; this is
                  a pure read). Never affects the card's own
                  editable/movable/deletable/taggable-ness (M1) — an
                  overlay, not a lock. */}
              {box.id === startHereCardId && (
                <div className="board-start-here-hint" data-start-here="true" aria-hidden="true">{t('deckStartHereLabel')}</div>
              )}
              {/* FX5 S5 — the connections footer: one quiet line per thread,
                  hidden whole when the board's own footer toggle is off. */}
              {(boxConnections.length > 0 || boxLinkPeers.length > 0) && (
                <div className="board-card-footer">
                  {boxConnections.map(other => (
                    <div key={other.id} className="board-card-footer-line">— {t('boardThreadPrefix')}: {boxLabel(other)}</div>
                  ))}
                  {boxLinkPeers.map(p => (
                    <div key={p.key} className="board-card-footer-line" data-link-peer-line={p.kind}>— {t('boardThreadPrefix')}: {p.label}</div>
                  ))}
                </div>
              )}
              {selected && canTurnNow && box.id === selectedId && canTurn(box) && <TurnHandle card={box} pageWidthPx={pageWidthPx} turn={cardTurnOf(box)} label={t('cardTurn')} onTurn={(deg) => turnCard(box.id, deg)} />}
              {selected && canResize && box.id === selectedId && (
                <div
                  className="board-handle"
                  data-handle="se"
                  data-circle={handleInMode || handleInFlash ? 'true' : 'false'}
                  data-solid={handleSolid ? 'true' : 'false'}
                  aria-hidden="true"
                />
              )}
              {/* BUG 32d - FIT TO TEXT: only on a card the writer sized by hand, beside the resize grip, shown on card hover / focus (a real button, so Tab reaches it and :focus-within shows it), hidden in the recede. */}
              {box.kind === 'text' && box.sizedByHand && !box.groupId && !isSystemBoard && (
                <button
                  type="button"
                  className="board-fit"
                  data-fit-to-text="true"
                  title={t('boardFitToText')}
                  aria-label={t('boardFitToText')}
                  onMouseDown={e => e.stopPropagation()}
                  onClick={e => { e.stopPropagation(); fitCard(box.id); }}
                >
                  <svg viewBox="0 0 12 12" width="12" height="12" aria-hidden="true" focusable="false"><path d="M2 1.5h8M2 10.5h8M4.2 3.2L6 5l1.8-1.8M4.2 8.8L6 7l1.8 1.8" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="square" /></svg>
                </button>
              )}
              {/* BIG PROJECTS STEP 3 (3a) - the brass graft knob: on the SELECTED card's right edge at mid-height, apart from the resize corner; a
                  press-drag from it is connection mode from a second door (the pointerdown handler above). Not on a built-in place's derived cards. */}
              {selected && box.id === selectedId && !isSystemBoard && (box.kind === 'text' || box.kind === 'ink' || box.kind === 'page-pin') && (
                <div
                  className="board-graft-knob"
                  data-graft-knob="true"
                  data-active={inMode && threadArmedFrom === box.id && connectFromKnob ? 'true' : 'false'}
                  title={t('graftKnobTip')}
                  role="img" aria-label={t('graftKnobTip')}
                >
                  {/* the knob's glyph: the theme's INPUT icon through the shared seam (Flux: the arrow into a socket; a theme with no set draws the plain dot) */}
                  <ThemeIcon id="input" fallback={null} size={16} />
                </div>
              )}
              {!isSystemBoard && (box.kind === 'text' || box.kind === 'ink' || box.kind === 'page-pin') && <FluxCardCoord x={box.x} y={box.y} />}
              {/* FX5 S4 (c) — the quiet layer-order icon: only a selected
                  card that's genuinely overlapping a sibling gets it. */}
              {showLayerToggle && (
                <button
                  type="button"
                  className="board-layer-toggle"
                  data-layer-toggle="true"
                  title={sendingToBack ? t('boardLayerSendBack') : t('boardLayerBringFront')}
                  aria-label={sendingToBack ? t('boardLayerSendBack') : t('boardLayerBringFront')}
                  onMouseDown={e => e.stopPropagation()}
                  onClick={e => { e.stopPropagation(); toggleLayer(); }}
                >
                  ⧉
                </button>
              )}
              {/* THE CARD'S THREE DOTS (Nick, Dec 1): on the SELECTED card only, the same list as its right-click and the menu key. A press on it is its own (the canvas stands down, as for the layer toggle). */}
              {selected && box.id === selectedId && (!isSystemBoard || systemKind === 'trash' || systemKind === 'shelf') && (
                <button
                  type="button"
                  className="board-card-more"
                  data-card-more={box.id}
                  aria-haspopup="menu"
                  title={t('reorgPartMore').replace('{part}', boxLabel(box))}
                  aria-label={t('reorgPartMore').replace('{part}', boxLabel(box))}
                  onMouseDown={e => e.stopPropagation()}
                  onClick={e => { e.stopPropagation(); const r = e.currentTarget.getBoundingClientRect(); ctxActionsRef.current.card(r.left, r.bottom, box.id); }}
                >
                  ⋯
                </button>
              )}
            </div>
          );
        })}
        {selectedBox && canTurnNow && canShape(selectedBox) && !isDragging && threadArmedFrom == null && !popupBoxId && (
          <ShapeStrip card={selectedBox} pageWidthPx={pageWidthPx} label={t('cardShape')}
            words={{ none: t('cardShapeNone'), square: t('cardShapeSquare'), circle: t('cardShapeCircle'), triangle: t('cardShapeTriangle'), hexagon: t('cardShapeHexagon') }} onPick={(s) => pickShape(selectedBox.id, s)} />
        )}
        {/* STUDIO (behind ?studio=1): NOT PLACED YET, a band under the Cards that wait; nothing at all without the switch or without such Cards */}
        {!isSystemBoard && <NotPlacedBand boxes={liveBoxes(boxes)} pageWidthPx={pageWidthPx} />}
        {/* one North: where the land draws its own, the Board's is not drawn */}
        {!isSystemBoard && !((tryLand ?? mapLand.held) !== '' && drawsNorth(lookInForce(mapLand.tried ?? mapLand.look, theme), !!sceneKind(tryLand ?? mapLand.held))) && <NorthMark boxes={liveBoxes(boxes)} pageWidthPx={pageWidthPx} />}
        {/* VISUAL 1a.3 - the drawing over the Board: nothing at all until this Board has ink or the INK tab is out. In ink it takes the pointer, and nothing reaches the cards or the canvas under it */}
        {!isSystemBoard && (boardStrokes.length > 0 || inkNow === 'ink') && (
          <div ref={boardInkRef} className="wz-board-ink-sheet" data-ink={inkNow === 'ink' ? 'true' : 'false'} data-ink-paint="layout"
            onPointerDown={(e) => e.stopPropagation()} onDoubleClick={(e) => e.stopPropagation()} onContextMenu={(e) => { e.preventDefault(); e.stopPropagation(); }}>
            <InkLayer permission={inkNow === 'ink' && !popupBoxId ? 'edit' : 'inert'} sheetRef={boardInkRef} strokes={boardStrokes} onCommit={persistBoardStrokes} pen={boardPen} eraserArmed={boardEraser} onToggleEraser={() => setBoardEraser((a) => !a)} historyKey={id} />
          </div>
        )}
      </div>
      </div>
      {atlas && <Suspense fallback={null}><Atlas key={id} own={atlas === atlasLook(trueLook(undefined, theme))} boxes={boxes} strokes={boardStrokes} now={() => ({ boxes: boxesRef.current, strokes: strokesRef.current })} keep={keepMap} look={atlas} view={mapLand.view ?? '2d'}
        night={!!darkSheetInk(canvasRef.current)} open={(boxId) => { const box = boxesRef.current.find((b) => b.id === boxId); if (box) openCard(box); }} undo={() => undoRef.current()} canUndo={canUndo} busy={!!popupBoxId}
        menu={(boxId, at, { x, y }) => { if (boxId) { setSelectedConnectionId(null); setSelectedId(boxId); openCardMenu(x, y, boxId); } else openBoardMenu(x, y, at); }}
        newCard={onAddCard} spot={atlasSpot} scene={(kind) => { setSceneAsk(kind); setTerrainOpen(true); }} addPage={() => setExistingPageOpen('boardEdgePage')} pinName={(entryId) => boardName(getJournalEntry(entryId)?.text ?? '', '')} zTop={sorted.reduce((m, b) => Math.max(m, b.z), 0) + 1}
        title={boardName(initialEntry.text, '')} flat={mapTool === 'ruler'} onSheet={setAtlasSheet} onPicture={(make) => { atlasShot.current = make; }}
        rename={(next) => { const live = getJournalEntry(id), name = next.trim(); if (live && name && name !== fullBoardName(live.text, '')) patchJournalEntry(id, name, {}); }} /></Suspense>}
      {inside && <Suspense fallback={null}><InsideView key={id} boxes={boxes} of={(insideMeta?.of as InsideKind | undefined) ?? null} view={insideMeta?.view ?? '2d'} theme={theme} night={!!darkSheetInk(canvasRef.current)} busy={!!popupBoxId} newId={generateId} zTop={sorted.reduce((m, b) => Math.max(m, b.z), 0) + 1}
        keep={(next, back) => keepMap({ boxes: next, strokes: strokesRef.current, undo: (later) => ({ boxes: back(later.boxes), strokes: later.strokes }) })} see={seeInside} open={(boxId) => { const box = boxesRef.current.find((b) => b.id === boxId); if (box) openCard(box); }} menu={(boxId, x, y) => { setSelectedConnectionId(null); setSelectedId(boxId); openCardMenu(x, y, boxId); }} /></Suspense>}
      {/* FX4 S4 — the board canvas's own quiet bottom-right resize handle,
          pinned to the WRAP's own visible corner (position:absolute against
          the outer position:relative wrapper, OUTSIDE the scrollable
          `.board-canvas-wrap`) so it stays reachable regardless of internal
          scroll position — a genuinely wider/taller canvas scrolls inside
          the wrap; the handle itself never scrolls away. */}
      <div
        className="board-canvas-resize-handle"
        aria-hidden="true"
        onPointerDown={onCanvasHandleDown}
        onPointerMove={onCanvasHandleMove}
        onPointerUp={onCanvasHandleUp}
        onPointerCancel={onCanvasHandleUp}
      />
      {FLUX3 && !isSystemBoard && <FluxSchema wrapRef={wrapRef} canvasRef={canvasRef} boxes={boxes} nodes={sorted} connections={connections} selectedId={selectedId} pageWidthPx={pageWidthPx} boardId={id} labelFor={boxLabel} />}
      {/* Board zoom in Arbor and Machina (Nov 24): Flux's camera and a small bar over the frame's corner; it renders nothing in any other theme */}
      {hand.hand.length > 1 && <span className="wz-board-hand" data-board-hand={hand.hand.length} role="status" style={{ zIndex: sorted.reduce((m, b) => Math.max(m, b.z), 0) + 2 }}>{t('boardHandCount').replace('{n}', String(hand.hand.length))}</span>}
      {!isSystemBoard && !atlas && !inside && <BoardZoom wrapRef={wrapRef} canvasRef={canvasRef} boardId={id} zTop={sorted.reduce((m, b) => Math.max(m, b.z), 0) + 1} />}
      {/* past the Board's own outer limit: her Project, then every Project (MOBILE-B; fetched at the first step) */}
      <BoardZoomOut key={`past-${id}`} boardId={id} wrapRef={wrapRef} enabled={!isSystemBoard} />
      {!atlas && namedKind === 'map' && !isSystemBoard && boardMode === 'open' && <Suspense fallback={null}><TerrainTray key={id} open={terrainOpen} start={sceneAsk ?? sceneKind(mapLand.held) ?? 'land'} night={!!darkSheetInk(canvasRef.current)} look={mapLand.tried ?? mapLand.look} view={mapLand.view} onShut={() => { setTerrainOpen(false); setSceneAsk(null); }} zTop={sorted.reduce((m, b) => Math.max(m, b.z), 0) + 4}
        words={{ door: t('terrainDoor'), more: t('terrainMore'), keep: t('terrainKeep'), back: t('terrainBack'), tag: t('terrainTag'), close: t('terrainClose'), shapes: { coast: t('terrainCoast'), island: t('terrainIsland'), islands: t('terrainIslands'), inlandSea: t('terrainInlandSea'), headland: t('terrainHeadland') },
          kinds: { land: t('terrainKindLand'), stars: t('terrainKindStars'), town: t('terrainKindTown') }, scenes: { cluster: t('terrainCluster'), arm: t('terrainArm'), rift: t('terrainRift'), chain: t('terrainChain'), ring: t('terrainRing'), harbor: t('terrainHarbor'), river: t('terrainRiver'), crossroads: t('terrainCrossroads'), hill: t('terrainHill'), castle: t('terrainCastle') } }}
        onTry={setTryLand} onKeep={(held) => {   // and the eleven stand where the five stood (the brief, part D)
          const fresh = mapLand.held === '';
          setTryLand(null);
          void mapLand.keep(held).then((kept) => {
            setSceneAsk(null);
            if (!sceneKind(held)) takeMapTool('draw');   // a star chart or a town takes no brushes (MAPS)
            // the first land taken back: the brushes go with it, and the Map offers its two doors again
            const la = lastActionRef.current, back = kept && fresh ? la?.land : undefined;
            if (la && back) la.land = (now, at) => { takeMapTool(null); return back(now, at); };
          });
        }} /></Suspense>}
      {!atlas && namedKind === 'map' && !isSystemBoard && boardMode === 'open' && <Suspense fallback={null}><MapStrip key={id} area={areaRef} noGround={!!sceneKind(mapLand.held)} noInk={!canInk}
        board={{ tool: mapTool, takeTool: takeMapTool, penWas, column: mapColumn, setBrush: pickBrush, terrain: terrainOpen, setTerrain: setTerrainOpen, ink: inkNow === 'ink', setInk: (on) => (on ? takePen() : setBoardInstrument('text')), newCard: onAddCard, addPage: () => setExistingPageOpen('boardEdgePage') }} /></Suspense>}
      {!atlas && namedKind === 'map' && !isSystemBoard && boardMode === 'open' && mapTool === 'draw' && !sceneKind(mapLand.held) && <Suspense fallback={null}><DrawTray key={id} canvas={canvasRef.current} area={areaRef.current} held={mapLand.held} cover={mapLand.cover} look={mapLand.tried ?? mapLand.look} night={!!darkSheetInk(canvasRef.current)} width={pageWidthPx}
        picked={mapBrush} onPicked={pickBrush} only={mapColumn === 'river' || mapColumn === 'road' || mapColumn === 'border' || mapColumn === 'place' ? [mapColumn, 'clear'] : SHAPE_BRUSHES}
        zTop={sorted.reduce((m, b) => Math.max(m, b.z), 0) + 5} words={{ door: t(mapColumn === 'river' ? 'drawRiver' : mapColumn === 'road' ? 'drawRoad' : mapColumn === 'border' ? 'drawBorder' : mapColumn === 'place' ? 'drawPlace' : 'mapShape'), land: t('drawLand'), water: t('drawWater'), raise: t('drawRaise'), lower: t('drawLower'), woods: t('drawWoods'), marsh: t('drawMarsh'), river: t('drawRiver'), road: t('drawRoad'), border: t('drawBorder'), place: t('drawPlace'), clear: t('drawClear'), size: t('drawSize'), close: t('terrainClose'), random: t('terrainDoor'), name: t('drawName'), kinds: { hamlet: t('drawHamlet'), village: t('drawVillage'), town: t('drawTown'), city: t('drawCity'), tower: t('drawTower'), bridge: t('drawBridge'), ruin: t('drawRuin') } }}
        strokes={boardStrokes} places={sorted.filter((b) => { const at = onLand?.get(b.id); return !!at && at.sign.kind !== 'words'; }).map((b): [number, number] => [b.x * 1600, b.y * 1600])}
        onTry={setDrawing} onShut={() => takeMapTool(null)} onRandom={() => { takeMapTool(null); setTerrainOpen(true); }}
        onKeep={(held, cover, left) => {   // the land, and her lines where Clear took one: one Undo for both
          const gone = left ? boardStrokes.filter((s) => !left.includes(s)) : [];
          void (held ? mapLand.keep(held, cover) : Promise.resolve(false)).then((kept) => {
            setDrawing(null);
            if (!left) return;
            const land = kept ? lastActionRef.current?.land : undefined;
            lastActionRef.current = { before: boxesRef.current, ids: [], fields: [], land: (now, at) => { persistBoardStrokes([...strokesRef.current, ...gone]); return land ? land(now, at) : now; } };
            setCanUndo(true);
            persistBoardStrokes(left);
          });
        }}
        onLine={(stroke) => {
          lastActionRef.current = { before: boxesRef.current, ids: [], fields: [], land: (now) => { persistBoardStrokes(strokesRef.current.filter((s) => !sameLine(s, stroke))); return now; } };
          setCanUndo(true);
          persistBoardStrokes([...strokesRef.current, stroke]);
        }}
        onPlace={(name, kind, x, y) => {   // an ordinary Place Card, its kind in the Size line; one Undo, to the Trash
          const at = new Date().toISOString(), had = boxesRef.current;
          const kinds = withPlaces(had, deskTerm, at), place = placeKindId(kinds);
          const size = fieldsOfKind(kinds, place).find((f) => f.id === 'size' || f.name.trim().toLowerCase() === 'size');
          const card: Box = { id: generateId(), kind: 'text', cardKind: place, text: name, ...(size ? { fields: { [size.id]: kind } } : {}), x, y, w: CARD_W, h: cardHeight(name), z: kinds.reduce((m, b) => Math.max(m, b.z), 0) + 1, updatedAt: at };
          lastActionRef.current = { before: had, ids: [], fields: [], land: (now, then) => now.map((b) => (b.id === card.id ? tombstone(b, then) : b)) };
          setCanUndo(true);
          setBoxes([...kinds, card]);
        }} /></Suspense>}
      {(namedKind === 'map' || mapLand.held !== '') && !isSystemBoard && <Suspense fallback={null}><MapRuler key={id} canvas={atlas ? atlasSheet?.el ?? null : canvasRef.current} boxes={boxes} strokes={boardStrokes} width={atlas ? atlasSheet?.width ?? 0 : pageWidthPx} height={atlas ? atlasSheet?.height ?? 0 : canvasHeightPx} over={atlas ? atlasSheet?.over : null} land={mapLand.held !== ''} look={lookInForce(mapLand.tried ?? mapLand.look, theme)}
        zTop={sorted.reduce((m, b) => Math.max(m, b.z), 0) + 3} on={mapTool === 'ruler'} setOn={(yes) => takeMapTool(yes ? 'ruler' : null)} words={{ ruler: t('mapRuler'), none: t('mapNoScale'), ask: t('mapScaleAsk'), set: t('mapScaleSet') }} newId={generateId}
        onSet={(stroke, card) => {   // her line and its label, one Undo: the label goes to the Trash and the line is taken up
          const had = boardStrokes;
          lastActionRef.current = { before: boxesRef.current, ids: [], fields: [], land: (now, at) => { persistBoardStrokes(had); return now.map((b) => (b.id === card.id ? tombstone(b, at) : b)); } };
          setCanUndo(true);
          persistBoardStrokes([...had, stroke]);
          setBoxes((prev) => [...prev, { ...card, z: prev.reduce((m, b) => Math.max(m, b.z), 0) + 1 }]);
        }} /></Suspense>}
      {/* MAPS: How Long Does It Take? - beside the Ruler and only while it is in hand: a press on a place (a drag still measures); her scale, where the map has none, saved as the Ruler saves it */}
      {mapTool === 'ruler' && (namedKind === 'map' || mapLand.held !== '') && !isSystemBoard && <Suspense fallback={null}><HowLong key={id} canvas={atlas ? atlasSheet?.el ?? null : canvasRef.current} at={atlas ? atlasSheet?.at : undefined} boxes={boxes} strokes={boardStrokes} width={atlas ? atlasSheet?.width ?? 0 : pageWidthPx} height={atlas ? atlasSheet?.height ?? 0 : canvasHeightPx} zoom={atlas ? 1 : boardZoomNow}
        zTop={sorted.reduce((m, b) => Math.max(m, b.z), 0) + 3} held={mapLand.held} cover={mapLand.cover} look={lookInForce(mapLand.look, theme)} view={atlas ? undefined : mapLand.view} newId={generateId}
        onSet={(stroke, card) => {
          const had = boardStrokes;
          lastActionRef.current = { before: boxesRef.current, ids: [], fields: [], land: (now, at) => { persistBoardStrokes(had); return now.map((b) => (b.id === card.id ? tombstone(b, at) : b)); } };
          setCanUndo(true);
          persistBoardStrokes([...had, stroke]);
          setBoxes((prev) => [...prev, { ...card, z: prev.reduce((m, b) => Math.max(m, b.z), 0) + 1 }]);
        }} /></Suspense>}
      {/* MAPS: 2D, 3D and Look on the Board's own screen, beside its zoom and ruler (the room's head has them in the World room) */}
      {mapLand.held !== '' && tryLand === null && !isSystemBoard && boardMode === 'open' && <Suspense fallback={null}><MapLooks key={id} held={mapLand.held} cover={mapLand.cover} view={mapView} raised={mapLand.view === '3d'} look={mapLand.look} className="wz-map-looks--foot" style={{ left: 176, zIndex: sorted.reduce((m, b) => Math.max(m, b.z), 0) + 3 }}
        mapOf={() => wrapRef.current?.parentElement ?? null} onSee={(choice) => { if (choice.view === '3d' && mapLifts && (mapTool !== null || inkNow === 'ink')) { takeMapTool(null); penWas.current = false; setBoardInstrument('text'); } void mapLand.see(choice); }} onTry={mapLand.tryLook}
        made={() => ({ name: boardName(getJournalEntry(id)?.text ?? '', ''), boxes, strokes: boardStrokes, ...(atlas && atlasShot.current ? { atlas: atlasShot.current } : {}) })} /></Suspense>}
      {/* STUDIO's dice (TUTOR-B; Fable, Dec 22, 12:05 pm): one small mark at the foot of every Board she writes Cards on, and its tray; laid over, as the zoom bar is. ?studio=0 takes it off a device */}
      {STUDIO_GATE && !isSystemBoard && !atlas && <DiceDoor key={id} host={diceHost} mark={dieBuilders()} onOpen={setDiceOpen} cardOpen={popupBoxId} zTop={sorted.reduce((m, b) => Math.max(m, b.z), 0) + 2} />}
    </div>
  );

  // FX4 S5 — the popup editor mounts over a BLURRED board (the mockup's own
  // treatment) whenever a text card is open; `.board-canvas-blurred`
  // carries the filter/dim, `.board-canvas-blur-wrap`'s own transition
  // (index.css) honors reduced-motion. The popup itself is a fixed
  // full-viewport overlay (the SAME z-index family `.board-sheet` already
  // uses for Move/Copy/Pin) so it always centers regardless of scroll
  // position within a tall/wide board.
  const popupBox = popupBoxId ? boxes.find(b => b.id === popupBoxId) : null;
  // whether this Card opens at the side is settled as it opens, and it stays where it came up: shutting the tray does not move it
  if (asideRef.current.id !== (popupBoxId ?? '')) asideRef.current = { id: popupBoxId ?? '', at: popupBoxId && diceOpen ? cardAside(wrapRef.current) : null };
  const aside = asideRef.current.at;
  const beside = boardMode === 'chart' && chartAt ? chartAt : aside ?? undefined;
  // the Card's own box: drawn over the canvas, and over the Table
  // A NOTE'S OWN WINDOW (Nick, Dec 31): every Card of her words, opened over the Board. Beside the people chart, and for a copy of a Page's words, the Card's box is as it was.
  const openNote = !!popupBox && popupBox.kind === 'text' && !popupBox.sourceEntryId && !beside && !isSystemBoard ? popupBox : null;
  // the list of a kind's blanks: beside an older Card's box, and under the blanks themselves in a note's own window
  const kindPanel = popupBox?.cardKind && !beside && fieldsSetUp.open ? <CardKindPanel key={popupBox.cardKind} boxes={boxes} card={popupBox} apply={setBoxes} pages={() => pagesOfPlace(place)} /> : undefined;
  const setNote = (boxId: string, patch: Partial<Box>) => setBoxes((prev) => prev.map((b) => { if (b.id !== boxId || (isLocked(b) && !('locked' in patch))) return b; const next = { ...b, ...patch, updatedAt: new Date().toISOString() }; for (const k of Object.keys(patch) as (keyof Box)[]) if (patch[k] === undefined) delete next[k]; return next; }));
  const shutNote = (then: () => void) => { setSelectedId(openNote!.id); setPopupBoxId(null); requestAnimationFrame(() => then()); };
  // opened from a frame's pencil, a note opens on Ink (components/board/StoryRows.tsx)
  const noteStart = openNote && inkFirst.current === openNote.id ? 'ink' as const : null;
  const noteActs: NoteActs | null = openNote && {
    is: (what) => { setBoxes((prev) => withNoteIs(prev, openNote.id, what, t, new Date().toISOString())); if (typeof what === 'object' && 'name' in what) fieldsSetUp.show(true); },   // (a kind just made has no blanks yet: its list opens to take them)
    size: (s) => sizeNote(openNote.id, s),
    color: (c) => colourCard(openNote.id, c),
    set: (patch) => setNote(openNote.id, patch),
    strokes: (next) => { touchedRef.current.add(openNote.id); setNote(openNote.id, { strokes: next.length ? next : undefined }); },
    ...(boxes.some((b) => b.id !== openNote.id && LINKABLE.has(b.kind)) ? { connect: () => shutNote(() => lineRef.current.from?.(openNote.id)) } : {}),
    expand: () => { const now = boxesRef.current.find((b) => b.id === openNote.id); if (!now) return; freshEmptyIdsRef.current.delete(now.id); setPopupBoxId(null); expandNote(now); },
    // off this Board and into Notes, as it is (store/noteMoves.ts); a place on a map, a dealt step and a note with its picture's Sheet stay where they are theirs
    ...(namedKind !== 'map' && !openNote.deckStep ? { off: () => shutNote(() => takeOff(openNote.id)) } : {}),
    remove: () => shutNote(() => removeSelectedRef.current()),
    ...(openNote.locked ? { unlock: () => lockThem([openNote.id], false) } : {}),
  };
  // REMOVE FROM BOARD (store/sameNote.ts): the note is not thrown away. It goes to her Notes, or stays on the other Boards it stands on; a Page's Card only leaves. One Undo puts it back, as one more box of its own
  const takeOff = (boxId: string): void => {
    const now = boxesRef.current.find((b) => b.id === boxId); if (!now || isLocked(now)) return;
    if (unbornRef.current) unbornRef.current.birthWith({ boxes: boxesRef.current }); else saveBoardBoxes(id, boxesRef.current);
    const before = boxesRef.current, gone = (b: Box) => b.id === boxId || (b.kind === 'connection' && (b.connA === boxId || b.connB === boxId)), off = before.filter(gone), done = now.kind === 'page-pin' ? { left: null, back: () => {} } : takeOffBoard(id, now);
    if (!done) return;
    if (now.kind === 'page-pin') { stashDeletedBoxes(id, [boxId], true); purgeDeletedBox(id, boxId); }
    const left = before.filter((b) => !gone(b)), again = new Map(off.map((b) => [b.id, generateId()]));
    boxesRef.current = left; lastSavedRef.current = left; setBoxes(left); setSelectedId(null);
    lastActionRef.current = { before, ids: [], fields: [], land: (cur, at) => { done.back(); return [...cur, ...off.map((b) => ({ ...b, id: again.get(b.id)!, updatedAt: at, ...(b.connA ? { connA: again.get(b.connA) ?? b.connA } : {}), ...(b.connB ? { connB: again.get(b.connB) ?? b.connB } : {}) }))]; } };
    setCanUndo(true);
    actionToast.show(`${now.kind === 'page-pin' ? t('pinOffDone') : done.left === null ? t('noteOffDone') : t('noteOffStill').replace('{name}', () => done.left || t('noteThisBoard'))}  ·  Ctrl+Z`);
  };
  /** the same note on one more Board: this one's box takes the mark first, then the other stands there */
  const addToBoard = (box: Box, target: string): void => {
    const now = boxesRef.current.find((b) => b.id === box.id); if (!now) return;
    const same = now.same ?? newSame();
    if (unbornRef.current) unbornRef.current.birthWith({ boxes: boxesRef.current });
    if (!now.same) { const next = boxesRef.current.map((b) => (b.id === now.id ? { ...b, same, updatedAt: new Date().toISOString() } : b)); boxesRef.current = next; setBoxes(next); }
    saveBoardBoxes(id, boxesRef.current); lastSavedRef.current = boxesRef.current;
    const made = putOnBoard(id, { ...now, same }, same, target); if (!made) return;
    lastActionRef.current = { before: boxesRef.current, ids: [], fields: [], land: (cur) => { made.back(); return now.same ? cur : cur.map((b) => { if (b.id !== now.id) return b; const { same: _s, ...rest } = b; void _s; return rest; }); } };
    setCanUndo(true);
    actionToast.show(`${t('sameAlsoOn').replace('{name}', () => boardName(getJournalEntry(target)?.text ?? '', '') || t('noteThisBoard'))}  ·  Ctrl+Z`);
  };
  // the names already on this Board of the same kind, which give a rolled one its sound
  const namesLike = (all: Box[], b: Box): string[] => (b.cardKind ? all.filter((x) => x.id !== b.id && x.kind === 'text' && x.cardKind === b.cardKind).map((x) => firstLine(x.text ?? '')).filter(Boolean) : []);
  const noteSizeNow = (b: Box): NoteSize | null => (!b.sizedByHand ? 'fit' : (Object.keys(NOTE_SIZES) as ('s' | 'm' | 'l')[]).find((k) => Math.abs(b.w * pageWidthPx - NOTE_SIZES[k][0]) < 4 && Math.abs(b.h * pageWidthPx - NOTE_SIZES[k][1]) < 4) ?? null);
  const cardBox = popupBox && !sheetOf(popupBox) && (
    <CardBox
      {...(openNote && noteActs ? { note: { box: openNote, named: namedKind === 'map' || !!openNote.deckStep || (!!openNote.cardKind && !!faceKind(boxes, openNote)), where: boardName(getJournalEntry(id)?.text ?? '', '') || t('noteThisBoard'), isNow: noteIsNow(boxes, openNote, t), kinds: ownKinds(boxes, t), names: namesLike(boxes, openNote), sizeNow: noteSizeNow(openNote), start: noteStart, also: otherBoards(id, openNote).map((a) => ({ name: a.name || t('noteThisBoard'), go: () => { setPopupBoxId(null); saveBoardBoxes(id, boxesRef.current); lastSavedRef.current = boxesRef.current; flushNow(); navigate(`/page/${a.boardId}`, { state: { openCardId: a.boxId, fromBoardId: id, fromBoardTitle: boardName(getJournalEntry(id)?.text ?? '', '') } }); } })), acts: noteActs,
        pen: boardPen, onPick: (n: Partial<InkPen>) => setBoardPen((p) => ({ ...p, ...n })), eraserArmed: boardEraser, onToggleEraser: () => setBoardEraser((a) => !a), boardId: id,
        onWords: (text: string, head?: 'on' | 'off' | 'hid') => { commitText(openNote.id, text); if (head && boxesRef.current.find((b) => b.id === openNote.id)?.head !== head) setNote(openNote.id, { head }); } } } : {})}
      picture={!beside && popupBox.kind === 'text' ? popupBox.file : undefined}
      key={beside ? `${popupBox.id}:${aside ? rewrites : 0}:${sitting.wrote}` : sitting.wrote ? `${popupBox.id}:${sitting.wrote}` : undefined}   // an answer put into its words draws the Card's box again, with them
      beside={beside}
      {...(plansOn(theme) && !isSystemBoard && popupBox.kind === 'text' && (hasPlaceCard(boxes) || !placeFacts(id, boxes, popupBox, setBoxes)) ? {
        where: boardName(getJournalEntry(id)?.text ?? '', ''),
        face: faceKind(boxes, popupBox) ? <CardFace key={`face-${popupBox.id}`} boxes={boxes} card={popupBox} apply={setBoxes} boardId={id} /> : undefined,
        facts: <><CardFacts key={popupBox.id} bare={!!openNote} setUp={beside ? undefined : fieldsSetUp} face={!!faceKind(boxes, popupBox)} boardId={id} boxes={boxes} card={popupBox} apply={setBoxes} pages={() => pagesOfPlace(place)}
          boards={() => sectionsOf(place, 'boards').flatMap((g) => g.items).filter((e) => e.id !== id).map((e) => ({ id: e.id, title: boardName(e.text, '—'), boxes: liveBoxes(e.boxes) }))} />
          {openNote && kindPanel}
          <WhereSaidOnCard key={`said-${popupBox.id}`} boardId={id} cardId={popupBox.id}
            connectHere={(a, b) => { const made = addConnectionRef.current(a, b); return made ? () => removeConnectionRef.current(made) : null; }}
            onOpenCard={(board, card) => { const here = board === id ? boxesRef.current.find((b) => b.id === card) : undefined; if (here) openCard(here); else { const to = getJournalEntry(board); if (to) { flushNow(); navigate(routeForEntry(to), { state: { openCardId: card, fromBoardId: id, fromBoardTitle: boardName(getJournalEntry(id)?.text ?? '', '') } }); } } }} />
          <LeftOpenRow key={`open-${popupBox.id}`} boxes={boxes} card={popupBox} />
          <InterviewOnCard key={`interview-${popupBox.id}`} boxes={boxes} card={popupBox} apply={setBoxes} sitting={sitting} change={changeSitting}
            addWords={(answer) => commitText(popupBox.id, popupBox.text?.trim() ? `${popupBox.text}\n${answer}` : answer)}
            linkName={(v) => { const to = linkTarget(boxes, v, id); return to.gone ? null : to.name; }} /></>,
        panel: openNote ? undefined : kindPanel,
      } : { facts: !isSystemBoard ? placeFacts(id, boxes, popupBox, setBoxes) : null })}
      initialText={popupBox.text ?? ''}
      onWrite={boardH && popupBox.kind === 'text' ? () => { const now = boxesRef.current.find(b => b.id === popupBox.id); if (!now) return; freshEmptyIdsRef.current.delete(now.id); setPopupBoxId(null); writeThis(now); } : undefined}
      talk={popupBox.talk}
      tagCard={popupBox.kind === 'text' && !popupBox.sourceEntryId ? { boardId: id, boxId: popupBox.id } : undefined}
      prompt={popupBox.kind === 'text' && !popupBox.sourceEntryId ? popupBox.prompt : undefined}
      whole={!popupBox.deckStep}
      onCommit={text => commitText(popupBox.id, text)}
      fontFace={popupBox.fontFace}
      fontSize={popupBox.fontSize}
      onType={patch => commitType(popupBox.id, patch)}
      onClose={() => {
        // BOARD CLICK-TO-CREATE: a card this gesture made and the writer closed while it is STILL EMPTY is discarded (nothing was ever written, so nothing is kept). The
        // pop-up commits every keystroke into the box, so the box's text is already current here. Once closed, the card is an ordinary card for good.
        const closingId = popupBox.id;
        if (freshEmptyIdsRef.current.delete(closingId)) {
          const b = boxesRef.current.find(x => x.id === closingId);
          if (b && b.kind === 'text' && !(b.text ?? '').trim() && !b.cardKind && !b.fields) {
            setBoxes(prev => prev.filter(x => x.id !== closingId));
            setSelectedId(cur => (cur === closingId ? null : cur));
            setPopupBoxId(null);
            return;
          }
        }
        setSelectedId(cur => cur ?? closingId);   // the Card she has closed is the chosen one, a new one too: the keys go on from it (the walk with no mouse)
        requestAnimationFrame(() => requestAnimationFrame(() => {   // and it has the keyboard, not the square on the strip that made it; never taken from where she has pressed since
          const on = document.activeElement, el = canvasRef.current?.querySelector<HTMLElement>(`.board-box[data-box-id="${CSS.escape(closingId)}"]`);
          if (!el || popupBoxIdRef.current || (on && on !== document.body && !on.closest('[data-board-strip], .wz-edge-left'))) return;
          if (!el.hasAttribute('tabindex')) el.setAttribute('tabindex', '-1');
          el.focus({ preventScroll: true });
        }));
        setPopupBoxId(null);
      }}
    />
  );
  // B3 S1 — the deck wizard's own pop-out reuses this SAME blur condition
  // (`.board-canvas-blurred`, FX4 S5's existing rule, untouched): "a
  // pop-out over the faded board" applies identically whether the pop-out
  // is a card's own editor or the deck engine's own wizard — one blur
  // mechanism, not two. The board's own geometry (pageWidthPx,
  // canvasHeightPx, every box's x/y/w/h) never reads `deckWizardOpen`
  // anywhere — b3.mjs asserts this explicitly, not merely by omission.
  const boardBody = (
    <>
      <div className={`board-canvas-blur-wrap${((popupBox && !aside) || deckWizardOpen) ? ' board-canvas-blurred' : ''}`}>
        <div className="board-canvas-dim">
          {boardCanvas}
          <FluxBoardFrame bare={isSystemBoard} />
        </div>
      </div>
      {/* VISUAL 2.3 on a Board: the words of lettering on its own drawing, while the pen is on and nothing stands open over it */}
      {inkNow === 'ink' && !popupBoxId && !deckWizardOpen && <BoardLetterWords key={id} sheetRef={boardInkRef} strokes={boardStrokes} historyKey={id} onStrokes={persistBoardStrokes} />}
      {popupBox && sheetOf(popupBox) && (
        <SheetPopup
          key={popupBox.id}
          shape={sheetOf(popupBox)!}
          strokes={popupBox.strokes ?? NO_STROKES}
          ghost={sheetBefore(boxes, popupBox.id)}
          historyKey={`${id}:${popupBox.id}`}
          swatchEntry={{ entryId: id, boxId: popupBox.id }}
          section={besideSection ? getJournalEntry(besideSection) ?? undefined : undefined}
          onStrokes={(next) => setBoxes(prev => prev.map(b => (b.id === popupBox.id ? { ...b, strokes: next } : b)))}
          pen={boardPen}
          onPick={(n) => setBoardPen((p) => ({ ...p, ...n }))}
          eraserArmed={boardEraser}
          onToggleEraser={() => setBoardEraser((a) => !a)}
          notes={{ text: notesOf(boxes, popupBox.id)?.text ?? '' }}
          hint={notesOf(boxes, popupBox.id)?.prompt}
          onNotes={(text) => {
            const note = notesOf(boxesRef.current, popupBox.id);
            if (note) { commitText(note.id, text); return; }
            madeNotesRef.current ??= { id: generateId(), group: generateId() };
            const made = madeNotesRef.current;
            setBoxes(prev => withNotes(prev, popupBox.id, text, made.id, made.group));
          }}
          onType={() => { /* the notes have no face or size of their own to pick */ }}
          onClose={() => {
            const made = madeNotesRef.current?.id ?? null;
            madeNotesRef.current = null;
            setBoxes(prev => dropBlankNotes(prev, popupBox.id, made));
            setBesideSection(null);
            setPopupBoxId(null);
          }}
        />
      )}
      {cardBox}
    </>
  );
  // A BOARD'S PRESETS WINDOW, and the two boxes its buttons open (Save as Preset, My Presets), stand beside whatever view is showing (they were part of the Open view's body above, so "From a Preset" did
  // nothing on a Storyboard or an Outline). All three are portals: they take no room
  // People and Houses follows Card fields' own gate, and only a Board of hers takes it (decks/people.ts)
  const people = plansOn(theme) && !isSystemBoard ? PEOPLE_PRESET : undefined;
  const places = people ? PLACES_PRESET : undefined;
  // what New's window is told this Board can take, and what to do with a press (nothing is dealt there)
  const openBoardNew = (back?: string) => {
    const visual = reorgFrontOn ? visualRowsFor(VISUAL_PRESETS, { sections: herPages(false).parts.length, missingSections: herPages(false).missing.length, scenes: herPages(true).parts.length, missingScenes: herPages(true).missing.length, plans: plansHere() }, t) : undefined;
    const takeUp = (deckId: string | null, help: boolean) => { setFromNew({ help }); setStartDeckId(deckId); setDeckWizardOpen(true); };
    const mineOk = plansOn(theme) && !isSystemBoard;
    askNew({ board: {
      back, View: BoardNew, boardId: id, decks: DECKS.filter((d) => !d.questions.some((q) => q.kind === 'pages') || pagesOfPlace(place).length > 0), visual,
      kinds: [people, places, ...(people ? WORLD_PRESETS : [])].filter((r): r is KindsRow => !!r), ...(kinds ? KIND_PRESETS[namedKind] : {}),
      onPick: (deckId) => takeUp(deckId, false), onGuide: () => takeUp(null, true),
      ...(mineOk ? { mine: { count: myBoardCount, open: () => setMyBoardsOpen(true) } } : {}),
      ...(mineOk && !unborn ? { onSave: () => { setSelectedId(null); setSavePresetOpen(true); } } : {}),
    } });
  };
  const presetsWindow = (
    <>
      {savePresetOpen && <SaveBoardPreset boxes={boxes} suggest={fullBoardName(getJournalEntry(id)?.text, '')} onClose={() => setSavePresetOpen(false)} onSaved={(name) => { setSavePresetOpen(false); actionToast.show(t('myPresetSaved').replace('{name}', () => name)); }} />}
      {myBoardsOpen && <PresetPicker title="reorgPlanPresets" action="myPresetMakeBoard" boards="only" builtInDoors={boardDoors(t, { decks: DECKS.filter((d) => !d.questions.some((q) => q.kind === 'pages') || pagesOfPlace(place).length > 0), visual: reorgFrontOn ? VISUAL_PRESETS : undefined, kinds: [people, places, ...(people ? WORLD_PRESETS : [])].filter((r): r is NonNullable<typeof r> => !!r), use: (deckId) => { setMyBoardsOpen(false); setFromNew({ help: false }); setStartDeckId(deckId); setDeckWizardOpen(true); } })} onClose={() => setMyBoardsOpen(false)} onMakeBoard={(preset) => {
        // a new Board where this one lives, never into this one; one tap brings her back
        setMyBoardsOpen(false);
        const made = makeBoardFromPreset(preset, project ? { binderId: project.id } : { origin: initialEntry?.origin === 'journal' ? 'journal' : 'loose' });
        flushNow();
        navigate(routeForEntry(made), { state: { fromBoardId: id, fromBoardTitle: title, backHere: true } });
      }} />}
      {deckWizardOpen && (
        <DeckWizard {...(plansOn(theme) && !isSystemBoard ? { onMine: () => { setDeckWizardOpen(false); setStartDeckId(null); setMyBoardsOpen(true); } } : {})} {...(plansOn(theme) && !isSystemBoard && !unborn ? { onSaveAs: () => { setDeckWizardOpen(false); setStartDeckId(null); setSelectedId(null); setSavePresetOpen(true); } } : {})} {...(kinds ? KIND_PRESETS[namedKind] : {})} decks={DECKS} visual={reorgFrontOn ? visualRowsFor(VISUAL_PRESETS, deckWizardOpen ? { sections: herPages(false).parts.length, missingSections: herPages(false).missing.length, scenes: herPages(true).parts.length, missingScenes: herPages(true).missing.length, plans: plansHere() } : { sections: 0, missingSections: 0, scenes: 0, missingScenes: 0 }, t) : undefined} people={people} places={places} {...(people ? { world: WORLD_PRESETS } : {})} startDeckId={startDeckId ?? undefined} startAnswers={startAnswers} pagesFor={() => pagesOfPlace(place)} onDeal={onDeckDealt} onLanding={(l) => { landingRef.current = l; }} onClose={() => { landingRef.current = null; setDeckWizardOpen(false); setStartDeckId(null); setFromNew(null); }} {...(fromNew ? { startHelp: fromNew.help, onLibrary: () => { const pressed = fromNew.help ? 'help-me-choose' : startDeckId ?? undefined; landingRef.current = null; setDeckWizardOpen(false); setStartDeckId(null); setFromNew(null); openBoardNew(pressed); } } : {})} />
      )}
    </>
  );

  // a system board's Add-family tools are ABSENT, never inert; the mode bar has its own .board-mode-* classes, and the PAGE door is every board's one exit, never a tab [BoardEditor §53]
  const pairedPageId = isSystemBoard ? null : getPairedPageId(id);
  // an unpaired board's PAGE door opens an unborn page linked back: the PAIR on a user board (Nov 30; it was a pin), the belonging origin on a system board (Journal, Shelf); Trash keeps the exit [BoardEditor §54]
  const unbornHrefFromThisBoard = (): string | null => {
    if (systemKind === 'trash') return null;
    if (systemKind === 'journal') return unbornHref({ origin: 'journal' });
    if (systemKind === 'shelf' || systemKind === 'notes') return unbornHref({ origin: 'loose' });
    // ITEM 87 (clause 1) — a page opened FROM a board is a page to work on, so
    // this door declares Draft too, the same as the cascade's New Page.
    return unbornHref({ origin: 'loose', binderId: project?.id ?? null, pairBoardId: id });
  };
  const travelToPage = () => {
    flushNow();
    if (pairedPageId) {
      const page = getJournalEntry(pairedPageId);
      navigate(page ? routeForEntry(page) : backTo);
      return;
    }
    const href = unbornHrefFromThisBoard();
    navigate(href ?? backTo);
  };
  // W2 - THE WALK'S TWO DOORS (store/writePlace.ts; docs/guided-paths/w2-write-place-brief.md).
  // WRITE THIS: a NEW page for this card, in the Deck's own set. The door writes NOTHING for the page - it saves the board (so the card is in the row the graft will hang from), remembers the step, and opens an UNBORN address that names
  // the card; the page is born by the first keystroke, and in that act it is grafted to the card (unbornPage.ts birth). Leave without typing and no page exists. The page opens in Free Write with the return chip "‹ Back to <Deck>".
  const writeThis = (box: Box) => {
    if (unbornRef.current) unbornRef.current.birthWith({ boxes: boxesRef.current });
    else saveBoardBoxes(id, boxesRef.current);
    lastSavedRef.current = boxesRef.current;
    flushNow();
    setWalkPos(id, box.id);
    const plan = planWriteThis({ boardId: id, boardTitle: title, setId: project?.id ?? null, origin: initialEntry?.origin === 'journal' ? 'journal' : 'loose' }, box);
    // a picture Card she writes from goes with her: her Page opens with this Board beside it and the Card lit (Fable, Dec 26)
    // Draft, not Free Write: a Free Write page takes the whole window, and the Board beside it would be a sliver
    navigate(box.file ? `${plan.href}&in=text` : plan.href, { state: box.file ? { ...plan.state, besideBoard: { boardId: id, boxId: box.id } } : plan.state });
  };
  // EXPAND (store/notePage.ts): a plain note becomes the Page, which stands where it stood; one with more to it than words stays, tied to its Page; one with no words yet opens a blank Page for her first, as Write This does
  const expandNote = (box: Box) => {
    const named = namedKind === 'map' || !!box.deckStep || (!!box.cardKind && !!faceKind(boxesRef.current, box)), stays = namedKind === 'map' || noteStays(box);
    if (!noteParts(box.text, named, box.head).body.trim()) { writeThis(box); return; }
    if (unbornRef.current) unbornRef.current.birthWith({ boxes: boxesRef.current }); else saveBoardBoxes(id, boxesRef.current);
    const at = { boardId: id, boardTitle: title, setId: project?.id ?? null, origin: initialEntry?.origin === 'journal' ? 'journal' as const : 'loose' as const }, page = pageFromNote(at, box, named, stays);
    if (!page) return;
    if (!stays) { const next = withPageInPlace(boxesRef.current, box.id, page); saveBoardBoxes(id, next); noteIsPage(id, box); boxesRef.current = next; setBoxes(next); }
    lastSavedRef.current = boxesRef.current; flushNow();
    const st = planWriteThis(at, box).state;
    navigate(`/page/${page}`, { state: box.file ? { ...st, besideBoard: { boardId: id, boxId: box.id } } : st });   // (a picture goes with her, as at Write This)
  };
  // PLACE A PAGE: the graft picker, filtered to pages (a press grafts; nothing is placed without one), anchored under the door. An overlay: the Walk never moves.
  const walkDoors = [
    { key: 'write', label: t('walkWrite'), onOpen: (card: Box) => writeThis(card) },
    { key: 'place', label: t('walkPlace'), onOpen: (card: Box, el: HTMLElement) => setPlaceFor((p) => (p && p.box.id === card.id ? null : { box: card, el })) },
  ];
  const fromSt = location.state as { fromBoardId?: string; fromBoardTitle?: string } | null;
  const fromPage = fromSt?.fromBoardId && fromSt.fromBoardId !== id ? getJournalEntry(fromSt.fromBoardId) : null;
  const placeCameFrom: CameFrom | null = fromPage && fromPage.pageType !== 'board' ? { entryId: fromPage.id, title: fromSt?.fromBoardTitle || boardName(fromPage.text, 'Untitled') } : null;
  // the picker of Pages, over whichever view the door was pressed in: it stood in the Walk alone, and "Connect to a Page" on a Card's own list opened nothing (Fable, Dec 31)
  const placePicker = placeFor && (
    <GraftPicker mode="pages" title={t(boardMode === 'walk' ? 'walkPlace' : 'menuConnectPage')} subject={{ entryId: id, boxId: placeFor.box.id }} boxes={boxes} anchor={placeFor.el} cameFrom={placeCameFrom}
      onClose={() => setPlaceFor(null)} onPicked={() => setPlacedTick((n) => n + 1)}
      beforePick={() => { if (unbornRef.current) unbornRef.current.birthWith({ boxes: boxesRef.current }); }} />
    );
  const boardPicker = boardFor && (
    <GraftPicker mode="boards" title={t('addToBoardHead')} subject={{ entryId: id, boxId: boardFor.box.id }} boxes={boxes} anchor={boardFor.el} cameFrom={null} onClose={() => setBoardFor(null)}
      stands={(boardId) => !canStandOn(boxes.find((b) => b.id === boardFor.box.id) ?? boardFor.box, boardId)} onBoard={(boardId) => { const at = boardFor.box; setBoardFor(null); addToBoard(at, boardId); }} />
  );
  // a Board made from a preset of hers is a departure: one tap returns her (the same Back box a Page wears)
  const madeBack = fromPage && (fromSt as { backHere?: boolean }).backHere ? { id: fromPage.id, name: fromSt?.fromBoardTitle || boardName(fromPage.text, 'Untitled') } : null;

  // Board-side explicit pairing ("Start Pages"): the same door as "Pages ->" on an unpaired board. Until Nov 30 it saved an empty page at once; now nothing is saved until her first word, and that word saves
  // the page paired with this board (store/unbornPage.ts birth). The 1:1 guard lives in pairBoardWithPage.
  // PARKED, NOT DELETED (Dec 23: the views' own door says Start Pages now): const pairWithNewPage = () => travelToPage();
  // the mode bar renders on every board, its tabs only on a non-system board (role=tablist only when they are present); nestChain is this board's crumb [BoardEditor §55]
  const nestChain = boardNestChain(id);

  // W5 - THE GAPS LINE, in a Deck's header (the Walk and Open views): names of the steps with nothing yet, never a count; gone when every step is kindled. One line that never wraps, so the header's height - and with it
  // the page's place - cannot change when it appears or goes. In the Walk it reads on from the current step; in Open, from the first.
  const gapsLine = deckBoard && !shaped && (boardMode === 'walk' || boardMode === 'open')
    ? <DeckGaps order={deckMain} kindledIds={deckKindled} fromIndex={boardMode === 'walk' ? deckMain.findIndex(b => b.id === (deckSteps.find(s => s.id === walkCurId)?.parentId ?? walkCurId)) : -1} deckName={title} flux={theme === 'flux'} onJump={jumpToGap} />
    : null;

  const startsPages = !isSystemBoard && !pairedPageId;
  const boardModeBar = (
    <div
      className="board-mode-strip"
      style={{ display: 'flex', alignItems: 'center', gap: 4 }}
    >
      {/* W1 - "Show as" replaces the three view tabs (components/ShowAs.tsx): icons first, the word on hover; a Board offers four views, a Book (the Journal) two. */}
      {(!isSystemBoard || boardKind === 'book') && <ShowAs words={boardH ? { open: holdsLand ? 'map' : namedKind === 'inside' ? 'inside' : undefined, family: holdsFamily, extra: (close) => <>
        <button type="button" className="show-as-btn" data-board-door="page" data-start={startsPages ? '' : undefined} onClick={() => { close(); travelToPage(); }}><span className="show-as-word">{startsPages ? t('boardPairWithPage') : t('boardPageDoor')}</span></button>
        {/* a Board with Sheets or a cast goes out (ExportBoard.tsx): its door was in the top row, which is the views' alone since Nick's Dec 30; a Page's is under Publish */}
        {exportOn && goesOut({ boxes }) && <button type="button" className="show-as-btn" data-board-export-door="" onClick={() => { close(); openExportWindow(id); }}><span className="show-as-word">{t('exportTitle')}</span></button>}
        {filterHere && <button type="button" className="show-as-btn" data-board-filter-door="" onClick={() => { close(); setFilterOpen(true); }}><span className="show-as-word">{t('boardViewFilter')}</span></button>}
        {/* a Plan Board in a book of a Project can be the whole Project's Plan: its door was the kind box beside the Board's name, which is gone (Fable, Dec 25) */}
        {(chipKind === 'series-plan' || (chipKind === 'plan' && hasMadeDoc(initialEntry.id) && !!projectOf(initialEntry.id))) && <button type="button" className="show-as-btn" data-board-series="" aria-pressed={chipKind === 'series-plan'} title={t('boardKindSeriesPlanLine')} onClick={() => { close(); pickKind(chipKind === 'series-plan' ? 'plan' : 'series-plan'); }}><span className="show-as-word">{t('boardKindSeriesPlan')}</span></button>}
      </> } : undefined} kind={boardKind} deck={deckBoard} narrow={narrowBoard} table={tableHere} chart={chartHere} web={webHere} time={timeHere} current={boardMode} onPick={setBoardMode} />}
      {/* a Board that plays (PRESETS-B): only where it holds two or more Sheets */}
      {!isSystemBoard && <PlayBoard key={id} cards={boxes} selectedId={selectedId} name={() => boardName(getJournalEntry(id)?.text, t('reorgUntitled'))} />}
      {!boardH && <button
        type="button"
        className="board-door"
        data-board-door="page"
        data-start={startsPages ? '' : undefined}
        onClick={travelToPage}
      >
        {/* one door (Fable, Dec 23, 2:40 pm): on a Board with no Page "Pages →" and "Start Pages" did the same thing, side by side */}
        {startsPages ? t('boardPairWithPage') : <>{t('boardPageDoor')} <span aria-hidden="true">→</span></>}
      </button>}
    </div>
  );
  // the telos line is not rendered (its lexicon entry stays): a board's pairing reads from its visible context [BoardEditor §56]
  const boardTelos = null;

  // The three views of one board. OPEN is the existing canvas (byte-identical);
  // STORYBOARD/OUTLINE render the ONE structure description (store/
  // boardStructure.ts). Order is single-sourced (seq on the shared boxes), so a
  // reorder in one projection is the board's truth in all three.
  // ADD SCENES - a top-level step of a Deck takes children (store/childSteps.ts): the door says which word, Add makes N ordinary text cards under the step (`parentId`, the step's lane, ordered right after it), and the Walk lands on the
  // first new child (the caret goes in the card: the Walk's own rule). Nothing is created until Add; the Deck's cards and every other board see none of this.
  const sceneWordOf = (box: Box) => sceneDoorFor(box, deckBoard);
  const addScenes = (parent: Box, n: number) => {
    const deckId = parent.deckStep?.deck;
    const title = deckId ? childTitleOf(deckId) : null;
    const question = deckId ? childQuestionOf(deckId) : null;
    if (!title || !question) return;
    const made = addChildren(boxesRef.current, parent.id, n, { title, question, newId: generateId });
    if (made.ids.length === 0) return;
    if (framed) boardDissolve.noteWrite();
    const kids = made.added;   // the new cards ALONE, appended to the LATEST list (a deck deal's shape); never the snapshot `made` was cut from
    setBoxes(prev => [...prev, ...kids]);
    if (boardMode === 'walk') setWalkJumpId(made.ids[0]);
  };
  // W1 - THE WALK (components/Walk.tsx): one card at a time on the board's own order, writing in the card with the ordinary card engine (the card editor, mounted INLINE). Esc leaves for the board's last shown view.
  // TOOLS #9 - Machina's Step readout row: "AGENDA · <the Deck's name>" for a Deck (a board whose cards carry a deck step), else "PLAN · <the board's name>". Words only; read from what is already on the board.
  const machinaReadout = (() => {
    if (theme !== 'machina') return undefined;
    const deckId = deckBoard ? liveBoxes(boxes).find((b) => b.deckStep)?.deckStep?.deck : undefined;
    const deck = deckId ? DECKS.find((d) => d.id === deckId) : undefined;
    return deck ? { kind: 'agenda' as const, name: t(deck.nameTerm) } : { kind: 'plan' as const, name: title };
  })();
  const walkKindled = new Set(boardMode === 'walk' ? walkOrder(boxes).filter(b => kindled(id, b, boxes)).map(b => b.id) : []);
  const walkContent = boardMode === 'walk' ? (
    <>
    <Walk
      key={dimmed ? `${filter.colours.join('')}-${filter.tags.join(' ')}-${filter.noWords}` : ''}
      skip={dimmed ?? undefined}
      boardId={id}
      boxes={boxes}
      extraDoors={walkDoors}
      kindledIds={walkKindled}
      deck={deckBoard}
      litIds={deckBoard ? deckLit : undefined}
      kindlingIds={deckBoard ? deckRewards.kindling : undefined}
      onToggleLit={deckBoard ? toggleLit : undefined}
      onCurrent={setWalkCurId}
      scenes={deckBoard ? { word: sceneWordOf, onAdd: addScenes } : undefined}
      startHereId={startHereCardId}
      helpCardId={walkHelpId}
      onHelpShown={() => setWalkHelpId(null)}
      jumpToId={walkJumpId}
      onJumped={() => setWalkJumpId(null)}
      receded={boardDissolve.dissolved}
      flux={theme === 'flux'}
      readout={theme === 'machina' ? machinaReadout : undefined}
      still={theme === 'machina'}
      narrow={narrowBoard}
      onExit={() => setBoardMode(lastShownBeforeWalk(id, homeView))}
      renderEditor={(box) => (
        <BoardCardPopup
          key={box.id}
          inline
          autoFocus
          initialText={box.text ?? ''}
          talk={box.talk}
          tagCard={box.kind === 'text' && !box.sourceEntryId ? { boardId: id, boxId: box.id } : undefined}
          prompt={box.kind === 'text' && !box.sourceEntryId ? box.prompt : undefined}
          whole={!box.deckStep}
          onCommit={text => commitText(box.id, text)}
          onClose={() => undefined}
          fontFace={box.fontFace}
          fontSize={box.fontSize}
          onType={patch => commitType(box.id, patch)}
        />
      )}
      empty={<BeginningsRow surface="projection" doors={beginningDoors} />}
    />
    {placePicker}{boardPicker}
    </>
  ) : null;
  // W1 - THE JOURNAL AS A BOOK: Flip (one page at a time, the Walk's own chevrons and swipe) and Thumbnails (a grid of tall pages). The pages are the loose Journal in the writer's order (J1); nothing here writes a page or a pin.
  const bookPages = boardKind === 'book' ? getNotebookPages() : [];
  const flipContent = boardMode === 'flip' ? <BookFlip boardId={id} pages={bookPages} receded={boardDissolve.dissolved} onOpen={(pg) => { flushNow(); navigate(routeForEntry(pg)); }} /> : null;
  const thumbsContent = boardMode === 'thumbnails' ? <BookThumbs boardId={id} pages={bookPages} onPick={(pg) => { setWalkPos(id, pg.id); setBoardMode('flip'); }} /> : null;
  const boardContent = boardMode === 'open'
    ? boardBody
    : boardMode === 'walk' ? walkContent
    : boardMode === 'flip' ? flipContent
    : boardMode === 'thumbnails' ? thumbsContent
    : boardMode === 'chart' ? (
      <>
        <PeopleChartView boxes={boxes} boardId={id} open={popupBoxId} onOpen={(cardId, at) => { if (!boxesRef.current.some((x) => x.id === cardId)) return; setChartAt(at ?? null); setPopupBoxId(cardId); }} />
        {cardBox}
      </>
    )
    : boardMode === 'web' ? (
      <>
        <Suspense fallback={null}><WebView boxes={boxes} boardId={id} onTie={(a, b) => { addConnectionRef.current?.(a, b); }} onAdd={() => { const made = addNoteIn(''); setSelectedId(made); setPopupBoxId(made); }} onOpen={(cardId) => { if (!boxesRef.current.some((x) => x.id === cardId)) return; setChartAt(null); setPopupBoxId(cardId); }} /></Suspense>
        {cardBox}
      </>
    )
    : boardMode === 'time' ? (
      <>
        <TimelineView boxes={boxes} boardId={id} whole={opensOnTime} lit={popupBoxId} dimmed={dimmed ?? undefined}
          acts={{ open: (card) => { if (!boxesRef.current.some((x) => x.id === card)) return; setChartAt(null); setPopupBoxId(card); }, menu: (card, x, y) => openCardMenu(x, y, card), add: addEvent, move: moveEvent, when: writeWhen }} />
        {cardBox}
      </>
    )
    : boardMode === 'table' ? (
      <>
        <CardTable boxes={boxes} boardId={id} hidden={dimmed ?? undefined} onTravel={travelToEntry}
          onOpen={(cardId) => { const b = boxesRef.current.find((x) => x.id === cardId); if (!b) return; if (b.sourceEntryId) travelToEntry(b.sourceEntryId); else setPopupBoxId(b.id); }} />
        {cardBox}
      </>
    )
    : boardMode === 'storyboard'
      ? <><StoryboardProjection dimmed={dimmed ?? undefined} boxes={boxes} setBoxes={setBoxes} labelFor={boxLabel} onEditText={commitText}
          sceneWord={deckBoard ? sceneWordOf : undefined} onAddScenes={addScenes} onAddIn={(lane) => { const made = addNoteIn(lane); setSelectedId(made); setPopupBoxId(made); }}
          onOpen={(cardId, ink) => { const b = boxesRef.current.find((x) => x.id === cardId); if (!b) return; if (b.sourceEntryId) travelToEntry(b.sourceEntryId); else if (b.kind === 'page-pin' && b.entryId) travelToEntry(b.entryId); else { inkFirst.current = ink ? b.id : null; setPopupBoxId(b.id); } }} />{cardBox}</>
      : <OutlineProjection dimmed={dimmed ?? undefined} boxes={boxes} setBoxes={setBoxes} labelFor={boxLabel} onEditText={commitText} onAddLine={(lane, words) => { addNoteIn(lane, words); }}
          sceneWord={deckBoard ? sceneWordOf : undefined} onAddScenes={addScenes}
          presets={planPresets ? <PresetsMenu t={t} onPick={(p) => setBoxes((prev) => presetBoxes(prev, p, (k) => t(k), generateId).next)} /> : undefined}
          rowHint={planPresets ? planRowHint : undefined}
          beginnings={<BeginningsRow surface="projection" doors={beginningDoors} />} />;

  // VISUAL 2.1 - A SHEET (data B1): made below what is on the Board and opened at once; her notes are a text card locked to it by the group link (store/inkSheet.ts)
  const onNewSheet = (shape: SheetShape) => {
    const maxZ = boxesRef.current.reduce((m, b) => Math.max(m, b.z), 0);
    const made = newSheet(shape, generateId(), maxBottom(boxesRef.current) + ADD_CARD_GAP, maxZ + 1);
    const box = { ...made, x: clearOfMenu(made.w, made.x) };
    setBoxes(prev => [...prev, box]);
    setSelectedId(null);
    setPopupBoxId(box.id);
  };
  const boardInkTab = canInk
    ? {
        instrument: { value: inkNow, onChange: setBoardInstrument },
        inkOptions: inkNow === 'ink'
          ? { pen: boardPen, onPick: (n: Partial<InkPen>) => setBoardPen((p) => ({ ...p, ...n })), eraserArmed: boardEraser, onToggleEraser: () => setBoardEraser((a) => !a), sheet: () => boardInkRef.current ?? canvasRef.current, onNewSheet, lettering: true, names: namedKind === 'map', swatchEntry: { entryId: id } }
          : undefined,
      }
    : {};
  const sliverContent: SliverContent = isSystemBoard
    ? { kind: 'board' }
    : {
        ...boardInkTab, kind: 'board', onAddCard, onAddPageCard, onAddExistingPage: () => setExistingPageOpen('beginConnectPage'),
        onAddFromDeck,
      };

  const pageFaceSheets = (
    <>
      {portOpen && <PortToBoardSheet sourceIds={[id]} onClose={() => setPortOpen(false)} />}
      {pinOpen && <PinToBoardSheet entryId={id} onClose={() => setPinOpen(false)} />}
      {swatchPicture && <PictureSwatch home={swatchHomeOf(id)} source={swatchPicture} returnTo={swatchReturn.current} onClose={() => setSwatchPicture(null)} />}
      {existingPageOpen && <ExistingPagePicker word={existingPageOpen} byName={boardH} boardId={id} onClose={() => setExistingPageOpen(false)} onPlaced={onPagePlaced} onNew={() => { if (unbornRef.current) unbornRef.current.birthWith({ boxes: boxesRef.current }); onAddPageCard(); }}
        beforePick={() => { if (unbornRef.current) unbornRef.current.birthWith({ boxes: boxesRef.current }); }} />}
    </>
  );

  // the board's name and its nest chain, one JSX for both headers: the switch-off crumb and the reorg's top rail (the same DOM either way)
  const boardNameControl = (
    <>
      {/* the nest chain, outermost first: each ancestor is pressable and travels straight there, so the way out is one press at any depth; boardNestChain's guarded walk keeps a cyclic graph finite [BoardEditor §58] */}
      {nestChain.map((a) => (
        <Fragment key={a.id}>
          <button type="button" className="crumb-item wz-crumb-nest"
            onClick={() => { flushNow(); navigate(`/page/${a.id}`); }}>{a.title}</button>
          <span className="crumb-sep">/</span>
        </Fragment>
      ))}
      {/* ancestors come before the name, and the name itself is the rename control [BoardEditor §59] */}
      {/* the name is edited where it is displayed: Enter or blur commits, Escape reverts, an empty name reverts; board.text is a pure label, so writing it IS the rename [BoardEditor §60] */}
      {renaming ? (
        <input
          className="crumb-here crumb-rename"
          value={nameDraft}
          placeholder={topTitle}
          autoFocus
          aria-label={t('boardRenameLabel')}
          onChange={ev => setNameDraft(ev.target.value)}
          onKeyDown={ev => {
            if (ev.key === 'Enter') { ev.preventDefault(); commitRename(); }
            else if (ev.key === 'Escape') { ev.preventDefault(); setRenaming(false); }
          }}
          onBlur={commitRename}
        />
      ) : (
        <button
          type="button"
          className="crumb-here crumb-rename-btn"
          data-said={isSystemBoard ? '' : undefined}   // Trash, the Shelf: the app's own word (styles/nomad-letters.css)
          title={t('boardRenameLabel')}
          // the draft derives with an empty fallback, so a nameless board opens a nameless field, with no sentinel string to keep in step [BoardEditor §61]
          onClick={() => { setNameDraft(fullBoardName(getJournalEntry(id)?.text, '')); setRenaming(true); }}
        >{topTitle}</button>
      )}
    </>
  );

  // AB4 S5 — framed (>=1100px): DeskFrame now carries the strip, the
  // cascade's reach/survey layers, and the board's own sliver — the
  // standing gap CD2 left behind ("Board still passes nothing here...
  // AB4/the Wall stays out of this ticket's scope") closes here.
  if (framed) {
    return (
      <div className="desk-frame-host" data-chrome-receded={boardDissolve.dissolved ? 'true' : 'false'}>
        {FLUX3 && <FluxRoomGround />}
        {/* the nav row recedes with the rest of the framed chrome [BoardEditor §57] */}
        {/* FX18 S3 (SV27): the board's top menu parallels the Page's mode strip — right-
            aligned. Crumb stays left (marginRight:auto); the mode bar + actions group right
            (actions' CSS margin-left:auto neutralized below so they stay adjacent). */}
        <div className="chrome-fade chrome-top sprint-nav" style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: 12 }} data-reorg-top-row={reorgTop ? 'true' : undefined}>
          {reorgTop ? (
            // the Board's own rename control and nest chain, unchanged, in the top rail's name slot; its views stand where a page's stages stand
            <TopRail kind="board" entry={initialEntry} views={boardModeBar} boardName={boardNameControl} boardAfter={gapsLine} boardChip={kinds && !boardH ? <KindChip kind={chipKind} firstPlan={firstPlan} onPick={pickKind} offerSeries={chipKind === 'plan' && hasMadeDoc(initialEntry.id) && !!projectOf(initialEntry.id)} /> : undefined} />
          ) : <>
          <div className="sprint-crumb" aria-label="Location" style={{ marginRight: 'auto' }}>
            {drawer && <><span className="crumb-item">{drawer.name}</span><span className="crumb-sep">/</span></>}
            {project && <><span className="crumb-item">{docCalled(project)}</span><span className="crumb-sep">/</span></>}
            {boardNameControl}
            {gapsLine}
          </div>
          {boardModeBar}
          </>}
          <div className="sprint-actions" style={{ display: 'flex', alignItems: 'center', gap: 12, marginLeft: 0 }}>
            {madeBack && <BackBox words={t('myPresetBackTo').replace('{name}', () => madeBack.name)} name={madeBack.name} here={id} hereName={boardName(initialEntry?.text ?? '', 'Untitled')} to={madeBack.id}
              leave={() => flushNow()} onBack={() => { flushNow(); navigate(`/page/${madeBack.id}`); }} />}
            {/* she came from a person's own screen (reorg/character/): one press takes her back to it */}
            {fromSt?.fromBoardId?.startsWith('who:') && <BackBox words={t('myPresetBackTo').replace('{name}', () => fromSt.fromBoardTitle ?? '')} name={fromSt.fromBoardTitle ?? ''} here={id} hereName={boardName(initialEntry?.text ?? '', 'Untitled')} to={fromSt.fromBoardId}
              leave={() => flushNow()} onBack={() => { flushNow(); navigate(backPath(fromSt.fromBoardId as string)); }} />}
            {/* PARKED, NOT DELETED (Dec 23: it is the views' own door now, above): !isSystemBoard && !pairedPageId && <button type="button" className="btn-quiet board-pair" onClick={pairWithNewPage}>{t('boardPairWithPage')}</button> */}
            {canUndo ? <button type="button" className="btn-quiet" onClick={undo}>Undo</button>
              : reorgTop && !isSystemBoard && <button type="button" tabIndex={-1} aria-hidden="true" className="btn-quiet" data-top-strut>{'\u00a0'}</button>}{/* Undo's place, unseen and with no width: the row is as high before her first change as after it, so the Board stands still (Fable, Dec 23, 6:02 pm: "A Board that stands still is worth 4 px"; in Machina a Board with Pages went down 4 px, in Nomad 1 at 2560) */}
            {/* CD4 S1 — "Done" removed; PAGE → (boardModeBar) is the Board's only exit now. */}
          </div>
        </div>

        {boardTelos}

        <div style={{ height: 16 }} />

        {/* the board keeps its Tools sliver: it is the only home of Add card, New page card, Existing page…, From a deck… and the connections-footer toggle, until they have another [BoardEditor §62] */}
        <DeskFrame
          pageKind="board"
          strip={cascade.strip}
          cascadeLayers={cascade.layers}
          sliver={<Sliver content={sliverContent} goalText="" startOpen={cameToDraw && !openedAsMap} sheetHeight={boardSheetH || undefined} />}
          // TU2 S4 — "Presence on Boards": the same room, following the same
          // prop pattern every other framed host already uses (entry/
          // project/pageText/pageKind — see PageEditor.tsx/JournalEntry.tsx/
          // ScriptEditor.tsx's own call sites). `initialEntry` is guaranteed
          // non-null here (the `if (!initialEntry) return null` guard above
          // already ran). `pageText` is `initialEntry.text` — a Board's own
          // text field is real (BoardEditor.tsx derives this very page's
          // `title` from it, above), just a single title line rather than a
          // running prose page; passing it (not a hardcoded `""`, unlike
          // `Sliver`'s own `goalText` above, which is genuinely N/A for
          // Board) keeps the Consistency lens's own scope and the listener's
          // delta assembly both honest about what "this page's text" means
          // here, without fabricating content that doesn't exist.
          tutor={<Tutor entry={initialEntry} project={project} pageText={initialEntry.text} pageKind="board" />}
          dissolved={boardDissolve.dissolved}
        >
          {/* ab2.1 F2 (geometry-sanity sweep) caught the same class of bug
              as F1, previously unchecked here: .desk-frame-stage is a
              display:flex ROW expecting ONE child. boardActionRow and
              boardCanvas were passed as two separate children with no
              width-establishing wrapper (unlike PageEditorView's
              .mode-pagecol or ScriptEditor's .desk-frame-scroll-cap), so
              they laid out side by side, each shrinking to fit-content —
              .board-canvas-wrap rendered at ~2px. legacy's own
              board-page container caps at maxWidth:1100 (board wants more
              room than prose's 720/760 measure); mirrored here. */}
          <div ref={areaRef} className="board-area" onContextMenu={onViewMenu} data-lane-strip={boardH && boardMode !== 'open' ? '' : undefined} style={boardBox
            ? { width: boardBox.w - brushColumnPx, marginLeft: boardBox.l, marginRight: boardBox.r + brushColumnPx, flex: '0 0 auto', display: 'flex', flexDirection: 'column', position: 'relative' }
            : { width: 'min(100%, 1100px)', display: 'flex', flexDirection: 'column', position: 'relative' }}>
            {/* W5 - a Deck completes: the theme's existing goal celebration, once (an overlay on the stage's top edge; it takes no room) */}
            <GoalCelebration celebrating={deckRewards.deck} />
            {filterHere && (!boardH || filterOpen) && boardMode !== 'flip' && boardMode !== 'thumbnails' && (
              <BoardFilterRow open={filterOpen} onOpen={setFilterOpen} filter={filter} onFilter={setFilter} only={filterOnly} onOnly={setFilterOnly}
                matched={filterCards.filter(b => !dimmed?.has(b.id)).length} total={filterCards.length} gathers={boardMode === 'open'} tags={filterOpen ? tagsOnCards(filterCards) : []} />
            )}
            {boardContent}
            {guided && guideNow && <PresetGuide steps={guideSteps} done={stepsDone} now={guideNow} focusFirst={guideFresh.current} onShut={() => setGuideOff(true)} onNow={(next) => { setSelectedId(null); setGuideId(next); }} onOpen={(next) => { const b = boxesRef.current.find((x) => x.id === next); if (b) openCard(b); }}
              onAnswer={(next, body) => { const b = boxesRef.current.find((x) => x.id === next); if (b) commitText(next, noteWords({ ...noteParts(b.text, true, b.head), body })); }} />}
            {guided && guideNow && boardMode !== 'open' && <style>{`.wz-srow [data-sb-card="${CSS.escape(guideNow)}"]{outline:3px solid var(--brass)}.board-outline [data-outline-row="${CSS.escape(guideNow)}"]{box-shadow:-10px 0 0 -7px var(--brass)}`}</style>}
            {shapes.length > 0 && guideOff && !popupBoxId && !narrowBoard && <button type="button" className="wz-guide-back" data-guide-back="" onClick={() => { guideFresh.current = true; setGuideOff(false); }}>{t('stepGuideBack')}</button>}
            {boardH && <BoardEdge strip={!(holdsLand || namedKind === 'inside') || boardMode !== 'open'} lane={boardMode !== 'open'} top={boardMode === 'open' ? (wrapRef.current?.offsetTop ?? 0) + 14 : 14} lineOn={lineWaits || threadArmedFrom != null} drawOn={inkNow === 'ink'}
              onCard={() => { lineDown(); onAddCard(); }}
              onLine={() => { if (lineWaits || threadArmedFrom != null) lineDown(); else if (selectedIdRef.current && lineRef.current.from) lineRef.current.from(selectedIdRef.current); else { lineRef.current.wait = true; setLineWaits(true); } }}
              onDraw={() => { lineDown(); if (inkNow === 'ink') setBoardInstrument('text'); else openMenuAt('ink'); }}
              onPicture={() => { lineDown(); pictureFile.current?.click(); }}
              onPage={() => { lineDown(); setExistingPageOpen('boardEdgePage'); }}
              onPreset={() => { lineDown(); onAddFromDeck(); }} />}
            {<input ref={pictureFile} type="file" accept="image/*" multiple hidden onChange={(e) => { const files = [...(e.target.files ?? [])]; e.target.value = ''; const wrap = wrapRef.current, W = canvasRef.current?.getBoundingClientRect().width || 1;
              // the Board's own blank first Card gives its place to her pictures
              if (files.length && bornBlank) { freshEmptyIdsRef.current.delete(bornBlank); setBoxes((prev) => prev.filter((b) => b.id !== bornBlank || (b.kind === 'text' && !!b.text?.trim()))); setSelectedId((cur) => (cur === bornBlank ? null : cur)); setBornBlank(null); }   // it is not left chosen: the Line would have begun on it
              if (files.length && wrap) pictureDrop.pick(files, (wrap.scrollLeft + wrap.clientWidth * 0.35) / W, wrap.scrollTop / W + 0.02); }} />}
            {presetsWindow}
            {/* ONLY MATCHES: the matching Cards gathered, for looking, in a layer over the Board. The Board under it is never touched, so no place of hers can be written. */}
            {dimmed && filterOnly && boardMode === 'open' && (
              <div className="board-canvas board-gather" data-board-gather="">   {/* board-canvas: the Cards' own paper and ink are set there */}
                {filterCards.filter(b => !dimmed.has(b.id)).sort((a, b) => a.y - b.y || a.x - b.x).map(box => (
                  <div key={box.id} className="board-box" data-gather-id={box.id} data-kind={box.kind} data-sheet={sheetOf(box) ?? undefined} tabIndex={0}
                    style={{ width: box.w * pageWidthPx, height: box.h * pageWidthPx }}
                    onDoubleClick={() => openCard(box)} onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); openCard(box); } }}>
                    {box.kind === 'ink' ? <BoardInkBox box={box} pageWidthPx={pageWidthPx} />
                      : box.kind === 'page-pin' ? <BoardPinBox box={box} />
                      : <BoardTextBox boxId={box.id} initialText={box.text ?? ''} head={box.head} footOff={box.footOff} textMarks={box.textMarks} file={box.file} measureRef={() => {}} sourceEntryId={box.sourceEntryId} talk={box.talk}
                          typeStyle={cardTypeStyle(box.fontFace, box.fontSize)} prompt={greyToShow(box)}
                          onTick={box.sourceEntryId ? undefined : (line) => tickCard(box.id, line)} onTag={openTag} />}
                  </div>
                ))}
              </div>
            )}
          </div>
        </DeskFrame>

        {pageFaceSheets}
        {boardMode !== 'walk' && placePicker}{boardMode !== 'walk' && boardPicker}
        {actionToast.node}
      </div>
    );
  }

  return (
    <div className="page board-page" style={{ maxWidth: 1100, paddingTop: '2.5rem', position: 'relative' }}>
      <div className="sprint-nav" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
        <div className="sprint-crumb" aria-label="Location">
          {drawer && <><span className="crumb-item">{drawer.name}</span><span className="crumb-sep">/</span></>}
          {project && <><span className="crumb-item">{docCalled(project)}</span><span className="crumb-sep">/</span></>}
          <span className="crumb-here">{title}</span>
          {gapsLine}
        </div>
        {boardModeBar}
        <div className="sprint-actions" style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          {/* PARKED, NOT DELETED (Dec 23: it is the views' own door now, above): !isSystemBoard && !pairedPageId && <button type="button" className="btn-quiet board-pair" onClick={pairWithNewPage}>{t('boardPairWithPage')}</button> */}
          {canUndo && <button type="button" className="btn-quiet" onClick={undo}>Undo</button>}
          {/* CD4 S1 — "Done" removed; PAGE → (boardModeBar) is the Board's only exit now. */}
        </div>
      </div>

      {boardTelos}

      <div style={{ height: 16 }} />

      <GoalCelebration celebrating={deckRewards.deck} />
      {boardContent}
      {boardMode !== 'walk' && placePicker}{boardMode !== 'walk' && boardPicker}
      {presetsWindow}
      {actionToast.node}
    </div>
  );
}

import type { ChildWord } from '../../decks/types';

export type DeskTermId =
  | 'modeFreeWrite' | 'modeDraft' | 'modeRevise' | 'modeWorkshop' | 'modePublish'
  // CD2 S5 — 'zoneToolRail' (the old fixed drawer track's aria-label) is
  // renamed to 'zoneStrip' here in step with the track's own retirement:
  // DeskFrame's first grid column now holds the cascade's strip, not a
  // tool-rail, and no other file referenced the old id (confirmed by grep).
  | 'zoneStrip' | 'zoneCorkboard' | 'zoneMeter'
  | 'corkboardJournalTab'
  // AB2 — the hand-tools' own labels, born on AB2's ToolRail.tsx (now
  // components/Sliver.tsx, CD1 S2/S7 — ToolRail itself retired, these ids
  // did not). New user-facing strings this ticket introduces land in this
  // seam per the AB1 review's ratified naming, not a second lexicon file.
  | 'railInk' | 'railControls' | 'railForwardLock'
  | 'railFormat'
  | 'modeBarPen' | 'spreadLensInk'
  | 'inkInstrument' | 'inkModeText' | 'inkModeInk'
  | 'inkTip' | 'inkNib' | 'inkTipPen' | 'inkTipPencil' | 'inkTipMarker'
  // the brush library (Fable, Dec 24, wave four): each brush's name, and the five groups' for a screen reader
  | 'inkTipFineLiner' | 'inkTipBrushPen' | 'inkTipFlat' | 'inkTipWash' | 'inkTipAirbrush' | 'inkTipCharcoal' | 'inkTipCrayon' | 'inkTipDotTone' | 'inkTipHatching' | 'inkTipBroadNib' | 'inkTipSignPen' | 'inkBrushLine' | 'inkBrushPaint' | 'inkBrushDry' | 'inkBrushTone' | 'inkBrushLetter'
  | 'inkNibFine' | 'inkNibRegular' | 'inkNibBroad'
  | 'inkEraser' | 'inkWalnut' | 'inkIron' | 'inkOxblood' | 'inkSea'
  // VISUAL 1a.1: the INK tab's face and Studio (ink/InkTab.tsx); plain words in all three themes until Nick and the Wrizors choose (VISUAL's ruling log, Nov 23)
  | 'inkBrush' | 'inkSizeSmaller' | 'inkSizeLarger' | 'inkStudio' | 'inkGroupDraw' | 'inkRowBrushes' | 'inkRowColour' | 'inkSize' | 'inkSeeThrough' | 'inkLastColour' | 'inkDrawOnBoard' | 'inkLoadFail' | 'inkRetry'
  // INK I2a (Nick's Flux review, Dec 21): the Colour row's built-in rows and her own swatches (ink/InkTab.tsx)
  | 'inkPalette' | 'inkGreys' | 'inkMine' | 'inkMineAdd' | 'inkMineKeep' | 'inkMineRemove' | 'inkMineFull' | 'inkMineBring' | 'inkMineBringAll' | 'inkMineBringThese' | 'inkMineNone'
  // INK I3 (a swatch from a picture): the two doors and the picture's own window (ink/PictureSwatch.tsx)
  | 'inkPictureFrom' | 'inkPictureMake' | 'inkPictureTitle' | 'inkPictureHint' | 'inkPictureSuggested' | 'inkPictureKept' | 'inkPictureAlready' | 'inkPictureDone' | 'inkPictureOnly' | 'inkPictureFailed' | 'inkPictureSample'
  // VISUAL 1b.3: Select (a tool in the INK tab; Copy and Delete stand by what it caught)
  | 'inkSelect' | 'inkSelectBox' | 'inkSelectLoop' | 'inkSelectCopy' | 'inkSelectDelete' | 'inkUndoStroke' | 'inkRedoStroke'
  // VISUAL 5.3: the rest of Select, icons in its own row; Line Up opens its six edges
  | 'inkGroupMake' | 'inkUngroup'
  | 'inkTurn' | 'inkFlip' | 'inkBack' | 'inkForward' | 'inkLineUp' | 'inkLineLeft' | 'inkLineCenter' | 'inkLineRight' | 'inkLineTop' | 'inkLineMiddle' | 'inkLineBottom'
  | 'inkThree' | 'inkThreeAdd'   // Three Colors, beside New Swatch
  | 'inkRowShapes' | 'inkShapeLine' | 'inkShapeArrow' | 'inkShapeBox' | 'inkShapeCircle'
  | 'inkGroupArrange' | 'inkRowGuides' | 'inkGuideRuler' | 'inkGuideGrid' | 'inkGuideSquare' | 'inkGuideDots' | 'inkGuideSlanted' | 'inkGuideHex' | 'inkGuideSmaller' | 'inkGuideLarger' | 'inkGuideSnap' | 'inkGuidePerspective' | 'inkGuideOne' | 'inkGuideTwo' | 'inkGuideThree' | 'inkGuideMirror' | 'inkGuideGhost' | 'inkGuideEnd' | 'inkGuidePoint'
  | 'inkRowSheets' | 'inkSheetPage' | 'inkSheetFrame' | 'inkSheetSpread' | 'inkSheetNotes' | 'boardSheetOpen' | 'boardTraceOver' | 'boardTraceStop'
  | 'inkScriptDrag'   // VISUAL 4.4: the line over the Script beside a Sheet
  | 'inkRowFrames' | 'inkFrameDraw' | 'inkFrameFree' | 'inkFrameCut' | 'inkFrameGutter' | 'inkGutterNarrow' | 'inkGutterMedium' | 'inkGutterWide'
  | 'inkRowLettering' | 'inkLetterText' | 'inkLetterSpeech' | 'inkLetterThought' | 'inkLetterCaption' | 'inkLetterSound' | 'inkLetterLabel' | 'inkLetterUpright' | 'inkLetterAlong' | 'inkLetterCapitals' | 'inkLetterWords' | 'inkLetterDone'
  | 'inkExport' | 'inkExportShown' | 'inkExportWhite' | 'inkExportClear' | 'inkExportPng' | 'inkExportPdf' | 'inkExportSvg' | 'inkSvgPictures'
  // CD1 S2/S6 — the sliver's goal block (components/Sliver.tsx's foot). The
  // sliver's own keyboard shortcut (Ctrl/Cmd+/, SLIVER_SHORTCUT_LABEL in
  // that file) is a chord constant, not user-facing prose, so it does NOT
  // ride this lexicon seam — only its surrounding strings do.
  | 'goalLabel' | 'goalLeast' | 'goalUnitLines'
  | 'sliverOpen' | 'sliverClose'
  // FX3 S5 — the sliver foot's new instruments row (components/Sliver.tsx's
  // SliverInstrumentRow). Only the row/section-level labels ride this seam,
  // matching the existing railInk/railControls/railReading precedent above;
  // the terse Seg OPTION strings themselves ('On'/'Off'/'Lines'/'Words'/
  // 'Time') follow ModeStage.tsx's own SettingsPanel/ThemePanel precedent
  // (already hardcoded inline there, pre-FX3) rather than adding a new key
  // per option.
  | 'sliverInstrumentsUnit'
  // AB3 — the Drawer's own nav pulls (components/Drawer.tsx, RETIRED whole
  // by CD2 S5 — the left drawer's estate moves to the cascade strip). These
  // four term ids survive their original component: CD2's Strip.tsx reuses
  // them VERBATIM as the strip's own Journal/Page/Shelf/Drawers section
  // labels (canon A11's roster uses the same words), rather than mint
  // duplicate strings for the same vocabulary.
  | 'drawerPage' | 'drawerPlaceNotes' | 'notesNew' | 'notesKeep' | 'notesPlaceholder' | 'notesKept' | 'notesClose' | 'notesOpen' | 'notesNone' | 'notesFrom' | 'notesFromThisPage' | 'notesMovedOne' | 'notesMovedMany' | 'notesPutBack' | 'notesCountOne' | 'notesCount' | 'notesNoneHere' | 'notesYesterday' | 'notesGrid' | 'notesList' | 'notesAsBoard' | 'notesRemoveTag' | 'notesMovedToOne' | 'notesMovedTo' | 'notesTrashedOne' | 'notesTrashed' | 'notesUntaggedOne' | 'notesUntagged' | 'notesSearch' | 'notesNoMatch' | 'notesNewest' | 'notesNewCount' | 'notesNewLine' | 'emptyTrashJournalOne' | 'emptyTrashJournalMany' | 'drawerPlaceJournal' | 'drawerPlaceShelf' | 'drawerPlaceDrawers'
  // AB3 S2 — the Page face (components/PageFace.tsx).
  | 'pageFaceStar' | 'pageFaceStarred' | 'pageFaceAddTag' | 'pageFaceAdd'
  | 'pageFacePortToBoard'
  // AB4 S2 — Pin, the fourth sending verb (membership, not capture) + its
  // truthful membership-line prefix ("<prefix> <board>." — the board's own
  // title is interpolated at the call site, store/pageHome.ts).
  | 'pageFacePin' | 'pageFacePinnedTo'
  // AB3 S6 — the Places faces (components/PlaceFace.tsx, RETIRED whole by
  // CD2 S5 alongside Drawer.tsx, its only mount site). CD2's own ratified
  // S3 spec for Journal/Drawers/Shelf turned out simpler than PlaceFace's
  // old three-verb-per-item rows (no File/Send or Peek anywhere in the
  // cascade's panels — a documented build call, see the CD2 build report):
  // the cascade's own list rows carry only title + click-to-travel. Only
  // 'placeFaceEmpty' is reused (the cascade's own empty-list wording);
  // the other three ids are orphaned vocabulary, left in place rather than
  // pruned (house precedent: 'zoneWayfinding' similarly outlived
  // DeskRail's own CD1 framed retirement without a lexicon cleanup pass).
  | 'placeFaceEmpty'
  // CD2 S1 — the strip's own remaining roster labels (A11): Plan joins Page
  // in section B; Settings and Change Theme are the new foot section D.
  | 'stripPlan' | 'stripSettings' | 'stripChangeTheme'
  // CD2 S3 — category panel bodies (layer 2), one seam per category. Panels
  // that carry forward whole content (Page -> PageFace, Journal/Drawers/
  // Shelf -> PlaceFace-style rows) reuse the ids above; these are the NEW
  // strings CD2 itself introduces.
  | 'cascadeJournalOpen' | 'cascadeJournalNewPage' | 'cascadeJournalRecent' | 'cascadeJournalAll'
  // PW1 S1/S2/S3 — "Boards connected" and what a board row, a section heading
  // and a membership row say. `cascadePlanOpen`/`cascadePlanEmpty` are RETIRED
  // from every render path (PW3: the panel is the list; PW9: absent, never
  // empty) — the ids stay so the retirement reads as deliberate rather than as
  // a term that went missing.
  | 'cascadePlanBoardsConnected' | 'cascadePlanRelationOwn' | 'cascadePlanOwnSuffix'
  | 'cascadePlanNoDrawer' | 'cascadeOpenBoard' | 'cascadePlanCaptionIn'
  | 'cascadeCardCopyTo' | 'cascadeCardCopyTitle' | 'cascadeCardCopyNote'
  | 'cascadeCardCopiedFrom' | 'cascadeCardRemove' | 'cascadeCardOnlyBoard'
  | 'cascadePlanSectionCards' | 'cascadePlanSectionPages'
  | 'cascadePlanSectionBoards' | 'cascadePlanLinkedHeading'
  | 'cascadePinShown' | 'cascadePinNotShown' | 'cascadePinDisplay' | 'cascadePinHide'
  | 'cascadeBoardMove' | 'cascadeBoardDelete'
  | 'cascadeSettingsTitle' | 'cascadeSettingsSignOut'
  | 'cascadeThemeTitle'
  // CD2 S2/S4 — the survey layer + the dock.
  | 'cascadeSurveyEmpty' | 'cascadeSurveyCurrent' | 'cascadeDockClose'
  // AB4 S1 — the CD2 erratum comes true: picking a board in the Plan survey
  // swaps the column to that board's cards, with a quiet back affordance to
  // the board list (the ONLY new survey-chrome string this ticket adds; the
  // cards themselves reuse the existing thumbnail/title/excerpt vocabulary).
  | 'cascadeSurveyBack'
  | 'railBoard' | 'boardAddCard'
  // FX5 S3 — a ported page's card face shows a bounded notecard excerpt now
  // (the content-minimum trap's own fix — see BoardEditor.tsx's header
  // comment), not the full raw text; a quiet badge names what it is, and a
  // selected one gets an explicit way to reach its own full-text editor
  // (double-click travels to the source instead, matching page-pin).
  | 'boardPortedBadge' | 'boardEditCopy'
  // FX5 S4 — the quiet layer-order icon (existing z field; front/back),
  // appearing only on a selected card that's genuinely overlapping another.
  | 'boardLayerBringFront' | 'boardLayerSendBack'
  // the Fit-to-text icon on a hand-sized card: its tooltip and accessible name, per theme [deskLexicon §4]
  | 'boardFitToText'
  | 'cardTurn' | 'cardShape' | 'cardShapeNone' | 'cardShapeSquare' | 'cardShapeCircle' | 'cardShapeTriangle' | 'cardShapeHexagon'
  // FX5 S5 — the olive pin (the connection grab, replacing the dead
  // handle-double-click gesture whole) + the footer line/toggle threads
  // render as.
  | 'boardThreadPrefix' | 'boardThreadUntitled'
  // FLUX3 S1 - the Schema's node records and readouts (src/flux3/, behind ?flux3=1): new words only, no rename; TOOLS' lexicon pass sets their values
  | 'flux3LinkOne' | 'flux3LinkMany' | 'flux3ChecksumOk' | 'flux3TheatreHuman' | 'flux3TheatreInk' | 'flux3ReadLevel' | 'flux3ReadZoom' | 'flux3ZoomReset' | 'flux3ReadLast' | 'flux3KindPreset'
  // FLUX3 S2 - the Schema's Stack and hologram (src/flux3/FluxStack.tsx, behind ?flux3=1): the Stack button's word and the level readout's two words
  | 'flux3ViewStack' | 'flux3ViewHologram' | 'flux3WordOne' | 'flux3WordMany' | 'flux3BlockOne' | 'flux3BlockMany' | 'flux3PortConnectAnother' | 'flux3PortDisconnect' | 'flux3Checkpoint' | 'themeNotYet' | 'themeNomadNotYet' | 'themeVolantNotYet' | 'themeRunClosed' | 'themeFluxSitting' | 'themeFluxForGood'
  // THE FIRST-OPEN CHOOSER (flourish-v3 §4)
  | 'chooserHead' | 'chooserBody' | 'chooserStart' | 'chooserReward' | 'chooserGate' | 'chooserMore' | 'chooserFluxAt' | 'gateInstruction' | 'intakeLine' | 'intakeSub' | 'intakeCount' | 'intakeHaveAccount' | 'intakeSignIn' | 'intakeNotYours' | 'intakeFresh' | 'intakeCreateLine' | 'intakeSignInLine' | 'intakeShelfLine' | 'intakeOpenShelf' | 'intakeUnlocked' | 'intakeKept' | 'intakePick'
  // THE REORG'S RAIL (src/reorg/, behind ?reorg=1 in Machina): new words only, no rename; the rail mounts in Machina alone, so each reads its Machina word
  // THE PAGES POP-OUT'S ACTS (TRUST, Dec 19; Nick approved them Dec 19, 12:54 pm): Move, Copy To, Add to This Project and the confirm each one asks (reorg/pageActs.ts, PageActDialog.tsx)
  // a row's menu says the act alone (VISUAL-B, Dec 23)
  | 'menuCut' | 'menuCopy' | 'menuPaste' | 'menuOpenName' | 'menuEveryLine' | 'menuSectionFromHere' | 'menuHighlight' | 'menuConnectPage' | 'menuConnectTo' | 'menuFromPreset' | 'rowActOpen' | 'rowActPin' | 'rowActUnpin' | 'rowActMove' | 'rowActCopy' | 'rowActAdd' | 'rowActFile' | 'rowActTrash'
  | 'pageActMove' | 'pageActCopy' | 'pageActAdd' | 'pageActAskOut' | 'pageActAskOutParts' | 'pageActAskOutMany' | 'pageActsHere' | 'pageActMoveWord' | 'pageActCopyWord' | 'pageActPickMove' | 'pageActPickCopy' | 'pageActAskMove' | 'pageActAskMoveParts' | 'pageActTrashAskParts' | 'pageActPickAdd' | 'pageActPickPin' | 'pageActPinned' | 'pageActHow' | 'pageActOwnPage' | 'pageActAsSection' | 'pageActNewName' | 'pageActPickAddMany' | 'pageActPickCopyMany' | 'pageActPickMoveMany' | 'pageActAskAddMany' | 'pageActAskCopyMany' | 'pageActAskMoveMany' | 'pageActTrashAskMany' | 'pageActAnd' | 'pageActOwnPages' | 'pageActTogether' | 'pageActAsSections' | 'pageActPageName' | 'findHint' | 'findInWork' | 'findToDo' | 'findEnter' | 'findNone' | 'findSeeAll' | 'findTopRow' | 'findLeftRail' | 'findRightMenu' | 'findPageSettings' | 'findMargins' | 'findReplace' | 'findNewBoard' | 'findFamilyTree' | 'findWorldBeside' | 'findTurnSound' | 'findTimeline' | 'findMap' | 'findNewPage' | 'findNewScript' | 'findProjects' | 'findPages' | 'findPageNotes' | 'findFeedback' | 'pageActAskCopy' | 'pageActAskCopyParts' | 'pageActAskAdd' | 'pageActAskAddParts' | 'pageActGoMove' | 'pageActGoCopy' | 'pageActGoAdd' | 'pageActTrashAsk' | 'pageActCopyWordSet' | 'findPageFoot' | 'findContents' | 'findShowPhone' | 'findOnPhone' | 'findPrivacy' | 'findHighlight' | 'findInPage'
  | 'findAbstract' | 'findPaperIn'
  | 'reorgKindNoteObituaryLine' | 'reorgKindNoteObituaryDoes' | 'reorgKindNoteObituaryEg' | 'reorgKindNoteObituaryMust' | 'reorgKindNoteBusinessPlanLine' | 'reorgKindNoteBusinessPlanDoes' | 'reorgKindNoteBusinessPlanEg' | 'reorgKindNoteBusinessPlanMust' | 'reorgKindNoteMonologueLine' | 'reorgKindNoteMonologueDoes' | 'reorgKindNoteMonologueEg' | 'reorgKindNoteMonologueMust' | 'reorgKindNoteSermonLine' | 'reorgKindNoteSermonDoes' | 'reorgKindNoteSermonEg' | 'reorgKindNotePictureBookLine' | 'reorgKindNotePictureBookDoes' | 'reorgKindNotePictureBookEg' | 'reorgKindNotePictureBookMust' | 'reorgKindNoteWeddingVowsLine' | 'reorgKindNoteWeddingVowsDoes' | 'reorgKindNoteWeddingVowsEg' | 'reorgKindNoteWeddingVowsMust' | 'reorgKindNoteAnnotatedBibliographyLine' | 'reorgKindNoteAnnotatedBibliographyDoes' | 'reorgKindNoteAnnotatedBibliographyEg' | 'reorgKindNoteAnnotatedBibliographyMust'
  | 'reorgKindNoteSpeechLine' | 'reorgKindNoteSpeechDoes' | 'reorgKindNoteSpeechEg' | 'reorgKindNoteToastLine' | 'reorgKindNoteToastDoes' | 'reorgKindNoteToastEg' | 'reorgKindNoteEulogyLine' | 'reorgKindNoteEulogyDoes' | 'reorgKindNoteEulogyEg' | 'reorgKindNoteLetterLine' | 'reorgKindNoteLetterDoes' | 'reorgKindNoteLetterEg' | 'reorgKindNoteRecipeLine' | 'reorgKindNoteRecipeDoes' | 'reorgKindNoteRecipeEg' | 'reorgKindNoteSongLine' | 'reorgKindNoteSongDoes' | 'reorgKindNoteResumeLine' | 'reorgKindNoteResumeDoes' | 'reorgKindNoteResumeEg' | 'reorgKindNoteResumeMust' | 'reorgKindNotePersonalStatementLine' | 'reorgKindNotePersonalStatementDoes' | 'reorgKindNotePersonalStatementEg' | 'reorgKindNotePersonalStatementMust' | 'reorgKindNoteBookReviewLine' | 'reorgKindNoteBookReviewDoes' | 'reorgKindNoteBookReviewEg' | 'reorgKindNoteFanFictionLine' | 'reorgKindNoteFanFictionDoes' | 'reorgKindNoteFanFictionEg' | 'reorgKindNoteFanFictionMust' | 'reorgPresetGroupEveryday' | 'doorFamEveryday' | 'nwEveryday'
  // THE IMPORT DOOR (TRUST, Dec 19; Nick approved it Dec 19, 12:54 pm): the Projects pop-out's row and the screen it opens (pages/ImportDraft.tsx); the words moved out of the page whole, same in every theme but the noun
  | 'importScrivOpen' | 'importScrivReading' | 'importScrivYours' | 'importScrivDocOne' | 'importScrivDocs' | 'importScrivFolderOne' | 'importScrivFolders' | 'importScrivPages' | 'importScrivPeople' | 'importScrivPlaces' | 'importScrivLeave' | 'importScrivTrashOne' | 'importScrivTrash' | 'importScrivSnapshotOne' | 'importScrivSnapshots' | 'importScrivLabelOne' | 'importScrivLabels' | 'importScrivKeywordOne' | 'importScrivKeywords' | 'importScrivCollectionOne' | 'importScrivCollections' | 'importScrivTargets' | 'importScrivPdfOne' | 'importScrivPdfs' | 'importScrivTemplateOne' | 'importScrivTemplates' | 'importScrivOtherOne' | 'importScrivOther' | 'importScrivUnreadableOne' | 'importScrivUnreadable' | 'importScrivCompileOne' | 'importScrivCompile' | 'importScrivIn' | 'importScrivNewProject' | 'importScrivPlan' | 'importScrivRowOne' | 'importScrivRows' | 'importScrivWorld' | 'importScrivPersonOne' | 'importScrivPersons' | 'importScrivPlaceOne' | 'importScrivPlaceMany' | 'importScrivNotes' | 'importScrivCardOne' | 'importScrivCards' | 'importScrivPageOne' | 'importScrivPageMany' | 'importScrivResearch' | 'importScrivFootnoteOne' | 'importScrivFootnotes' | 'importScrivGo' | 'importScrivNot' | 'importScrivBroken' | 'importScrivOld' | 'importScrivAlone'
  | 'importFileFrontMatter' | 'importFileMoreOne' | 'importFileMore' | 'importFileOpen' | 'importFileCover' | 'importHead' | 'importWaysIn' | 'importRtf' | 'importOdt' | 'importScreenplay' | 'importScrivName' | 'importNotesName' | 'importDropHere' | 'importPasteHead' | 'importPageOnItsOwn' | 'importDoneLoose' | 'importFileDropNow' | 'importFileReading' | 'importFileYours' | 'importFileWillMake' | 'importFileWordsOne' | 'importFileWords' | 'importFileNoteOne' | 'importFileNotes' | 'importFileTableOne' | 'importFileTables' | 'importFilePictureOne' | 'importFilePictures' | 'importFileStays' | 'importFileCommentOne' | 'importFileComments' | 'importFileBoxOne' | 'importFileBoxes' | 'importFileHeaderFooter' | 'importFileHeader' | 'importFileFooter' | 'importFileFonts' | 'importFileContents' | 'importFileHiddenOne' | 'importFileHidden' | 'importFileLinkedOne' | 'importFileLinked' | 'importFileChartOne' | 'importFileCharts' | 'importFileDrawingOne' | 'importFileDrawings' | 'importFileEquationOne' | 'importFileEquations' | 'importFileSignIn' | 'importFileTracked' | 'importFileSpacedOne' | 'importFileSpaced' | 'importFileNewDoc' | 'importFileInto' | 'importFileFirst' | 'importFileOnePage' | 'importFileMakeOne' | 'importFileMake' | 'importFileUndoSays' | 'importFileNoRoom' | 'importFileMaking' | 'importFileDone' | 'importFileLostOne' | 'importFileLost' | 'importFileUndo' | 'importFileGo' | 'importFileUndone' | 'importFileAnother' | 'importFileCancel' | 'importFileClose' | 'importNoWords' | 'importNotWhole' | 'importNotWord' | 'importLocked' | 'importOldWord' | 'importTooBig' | 'importUnread' | 'importUnknownKind' | 'importNotScript' | 'importScriptLineOne' | 'importScriptLines' | 'importScriptTitlePage' | 'importScriptSceneOne' | 'importScriptScenes' | 'importScriptPageOne' | 'importScriptPages' | 'importScriptOpening' | 'importScriptSpeaks' | 'importScriptMake' | 'importScriptDualOne' | 'importScriptDual' | 'importScriptMerged' | 'importScriptNoteOne' | 'importScriptNotes' | 'importScriptRevisionOne' | 'importScriptRevisions' | 'importScriptTagOne' | 'importScriptTags' | 'importScriptLocked' | 'importScriptNumberOne' | 'importScriptNumbers' | 'importScriptEmphasisOne' | 'importScriptEmphasis' | 'importScriptLyricOne' | 'importScriptLyrics' | 'importScriptCentredOne' | 'importScriptCentred' | 'importScriptBreakOne' | 'importScriptBreaks' | 'importScriptSynopsisOne' | 'importScriptSynopses' | 'importScriptAsideOne' | 'importScriptAside' | 'importScriptHeadingOne' | 'importScriptHeadings' | 'importScriptOmittedOne' | 'importScriptOmitted' | 'importScriptTitleStays' | 'reorgImportDraft' | 'reorgImportNotes' | 'folderName' | 'folderSub' | 'folderChoose' | 'folderOther' | 'folderReading' | 'folderNone' | 'folderUnread' | 'folderYours' | 'folderNotesOne' | 'folderNotesMany' | 'folderWords' | 'folderMore' | 'folderWillMake' | 'folderProjectRow' | 'folderProjectWhy' | 'folderBoardOne' | 'folderBoardMany' | 'folderBoardsWhy' | 'folderCardOne' | 'folderCardMany' | 'folderCardsWhy' | 'folderPageOne' | 'folderPageMany' | 'folderPagesWhy' | 'folderLinkOne' | 'folderLinkMany' | 'folderLinksWhy' | 'folderLostOne' | 'folderLostMany' | 'folderLostWhy' | 'folderLeftOne' | 'folderLeftMany' | 'folderLeftWhy' | 'folderUndoSays' | 'folderCancel' | 'folderClose' | 'folderTooBig' | 'folderGoOne' | 'folderGo' | 'folderWorldBoardsWhy' | 'folderWorldCardsWhy' | 'folderPictureOne' | 'folderPictureMany' | 'folderPicturesWhy' | 'folderGoWorld' | 'folderMaking' | 'folderDone' | 'folderLostCountOne' | 'folderLostCount' | 'folderLeftCountOne' | 'folderLeftCount' | 'folderOpen' | 'folderUndo' | 'folderUndone' | 'importPastePlaceholder' | 'importPasteAria'
  | 'reorgUnfiled' | 'reorgAllProjects' | 'reorgNewProject' | 'reorgDocOne' | 'reorgDocMany' | 'reorgPin' | 'reorgUnpin' | 'reorgPinnedGroup' | 'reorgUnpinnedGroup'
  // THE FIVE THEME TILES (components/ThemeTiles.tsx; the Wrizors' final page, Dec 6): the tag on Machina's tile and the counts on Nomad's and Fugue's (Flux's is chooserFluxAt)
  | 'tileUnlocked' | 'tileNomadAt' | 'tileFugueAt'
  | 'railShowAll' | 'reorgPinsLabel' | 'reorgPinsAsList' | 'reorgPinsAsBoxes' | 'reorgWhereLabel' | 'reorgBoxOpen'
  // A PIN'S OWN MENU (reorg/PinMenu.tsx; Nick, Nov 30)
  | 'pinOptions' | 'pinShow' | 'pinIcon' | 'pinUnpin' | 'pinMoveHint' | 'pinIconQuill' | 'pinIconMap' | 'pinIconPage' | 'pinIconBook' | 'pinIconBoard' | 'pinIconLeaf' | 'pinIconFlag' | 'pinIconBulb'
  // THE REORG'S RAIL, step 3 (a Project's own list) and step 4 (Box settings)
  | 'reorgListTitle' | 'reorgNewDoc' | 'reorgNewBoard' | 'reorgListDocs' | 'reorgBoardsNoDoc' | 'reorgListEmpty' | 'reorgUntitled' | 'reorgUntitledBoard' | 'reorgSketch'
  | 'reorgBoxSettings' | 'reorgLetters' | 'reorgNoLetters' | 'reorgColour' | 'reorgOwnColour' | 'reorgPicture' | 'reorgChoosePicture' | 'reorgRemovePicture' | 'reorgSwatchPale' | 'reorgSwatchGrey' | 'reorgSwatchBlue' | 'reorgSwatchBrass' | 'reorgSwatchOrange'
  // THE REORG'S RAIL, step 5 (DOCS) and step 6 (UNFILED and the Trash)
  | 'winForGood' | 'winPurgeNamed' | 'winPurgeWhat' | 'winCardOne' | 'winCardMany' | 'winAddPage' | 'winChooseFile' | 'winFileKinds'
  | 'reorgNewDocHeading' | 'reorgKindBlank' | 'reorgKindScreenplay' | 'reorgKindResearch' | 'reorgKindMore' | 'reorgRecent' | 'reorgSearch' | 'reorgFrontFind' | 'reorgSearchClose' | 'reorgSearchBack' | 'reorgSearchReachLabel' | 'reorgSearchReachDoc' | 'reorgSearchReachProject' | 'reorgSearchReachAll' | 'reorgSearchNoProject' | 'reorgSearchLineDoc' | 'reorgSearchLineProject' | 'reorgSearchLineAll' | 'reorgSearchType' | 'reorgSearchTwo' | 'reorgSearchNone' | 'reorgSearchInDoc' | 'reorgSearchInProject' | 'reorgSearchEverywhere' | 'reorgSearchPart' | 'reorgSearchDocHead' | 'reorgSearchBoardHead' | 'reorgSearchMore' | 'reorgSearchWiden' | 'reorgReplaceLine' | 'reorgReplaceInDoc' | 'reorgReplaceWith' | 'reorgReplaceAll' | 'reorgReplaceOne' | 'reorgReplaceUndo' | 'curlQuotes' | 'curledOne' | 'curledMany' | 'curledNone' | 'reorgReplacedOne' | 'reorgReplacedMany' | 'reorgReplaceMoreOne' | 'reorgReplaceMore' | 'reorgReplaceUndone' | 'reorgReplaceUndoNo' | 'reorgSearchTags' | 'reorgTagsFilter' | 'reorgTagsOne' | 'reorgTagsMany' | 'reorgTagsWhereMore' | 'reorgTagsEmpty' | 'reorgTagsNone' | 'reorgTagsSortName' | 'reorgTagsSortCount' | 'reorgTagsRename' | 'reorgTagsRenameAria' | 'reorgTagsMerge' | 'reorgTagsMergeAria' | 'reorgTagsMergeInto' | 'reorgTagsNewName' | 'reorgTagsBadName' | 'reorgTagsRenamedOne' | 'reorgTagsRenamedMany' | 'reorgTagsFoot' | 'reorgViewCount' | 'reorgViewCountOneBoard' | 'reorgViewCountOne' | 'reorgViewOn' | 'reorgViewGroupBy' | 'reorgViewNone' | 'reorgViewSelected' | 'reorgViewMove' | 'reorgViewCopy' | 'reorgViewPlace' | 'reorgViewMakeRows' | 'reorgViewAddTag' | 'reorgViewRemove' | 'reorgViewClear' | 'reorgViewFind' | 'reorgViewNoPlace' | 'reorgViewNoPlan' | 'reorgViewNothing' | 'reorgViewCopied' | 'reorgViewCopiedOne' | 'reorgViewMoved' | 'reorgViewMovedOne' | 'reorgViewRows' | 'reorgViewRowsOne' | 'reorgViewPlaced' | 'reorgViewPlacedOne' | 'reorgViewTagged' | 'reorgViewTaggedOne' | 'reorgViewRemoved' | 'reorgViewRemovedOne' | 'reorgDefaults' | 'reorgTypewriter' | 'reorgProgressBars' | 'reorgOff' | 'reorgOn' | 'reorgWordsOne' | 'reorgWordsMany' | 'reorgNoProjectHeading' | 'reorgFile' | 'reorgFileShort' | 'reorgTrashOne' | 'reorgTrash' | 'reorgUnfiledEmpty' | 'plainTrackerOf' | 'plainTrackerReached' | 'plainTrackerCount' | 'plainTrackerWords' | 'plainTrackerLines' | 'plainTrackerSwitch' | 'reorgRecentSort' | 'reorgSortChanged' | 'reorgSortName' | 'reorgSortWords' | 'reorgSession' | 'reorgSessionGoal' | 'reorgSessionCounts' | 'reorgSessionTimer' | 'reorgSessionProgress' | 'reorgSessionLines' | 'reorgSessionWords'
  // THE REORG'S TOP RAIL (src/reorg/TopRail.tsx, behind ?reorg=1 in Machina): new words only
  | 'reorgTopWhere' | 'reorgTopRename' | 'reorgTopPlace' | 'reorgTopPartOf' | 'reorgTopPlaceNoDoc' | 'reorgTopPlaceOne' | 'reorgTopPlaceMany' | 'reorgTopConnect' | 'reorgTopConnectAnother' | 'reorgTopConnectRecent' | 'reorgTopConnectNew' | 'reorgTopConnectOn' | 'reorgTopConnectUnborn' | 'reorgTopConnectNewHeld' | 'reorgTopSearch' | 'reorgTopSearchSoon'
  // THE REORG'S FRONT MENU (plan steps 3.1 and 3.2: reorg/frontTabs.ts, reorg/PartsList.tsx)
  | 'reorgFrontLabel' | 'reorgFrontParts' | 'reorgPartsHead' | 'reorgPartsOf' | 'reorgScenesOf' | 'reorgScenePage' | 'reorgTopSceneOf' | 'reorgTopSceneShort' | 'reorgTopPartWhole' | 'reorgTopPlaceBoard' | 'reorgPartN' | 'reorgTopPartsDrop' | 'reorgPartPrevTo' | 'reorgPartNextTo' | 'reorgPartNoPrev' | 'reorgPartNoNext' | 'reorgPartEnd' | 'reorgPartNext'
  // PUBLISHING AS A VIEW (src/reorg/PublishView.tsx, behind ?reorg=1 in Machina)
  | 'reorgPubLabel' | 'reorgPubBack' | 'reorgPubEmptyPart' | 'reorgPubTick' | 'reorgPubCount' | 'reorgPubAll' | 'reorgPubNone' | 'reorgPubMd' | 'reorgPubTxt'
  // TRASH A SECTION (FIX, Dec 21): the ask, the line after, the one refusal, Put It Back
  | 'reorgPartTrashAsk' | 'reorgPartTrashAskNested' | 'reorgPartTrashed' | 'reorgPartTrashedNested' | 'reorgPartTrashOnly' | 'reorgPartPutBack' | 'reorgPartPutBackDone' | 'reorgPartPutBackNo'
  | 'reorgNotesFoot' | 'reorgNotesEnd' | 'reorgNotesEmpty' | 'reorgNotesNowFoot' | 'reorgNotesNowEnd' | 'reorgPartsNew' | 'reorgPartsSplit' | 'reorgPartsNewNo' | 'reorgPartsSplitCaret' | 'reorgPartsSplitNo' | 'reorgPartsSplitDone' | 'reorgPartJoinCarries' | 'reorgPartJoinScript' | 'reorgPartJoinNo' | 'reorgPartsJoinDone' | 'reorgPartsUndo' | 'reorgPartsUndone' | 'reorgPartsUndoNo' | 'reorgPartMore' | 'reorgPartMenu' | 'reorgPartUp' | 'reorgPartDown' | 'reorgPartIn' | 'reorgPartOut' | 'reorgPartJoin' | 'reorgPartColour' | 'reorgPartColourNone' | 'reorgColourHead' | 'reorgColourScheme' | 'reorgSchemeDefault' | 'reorgSchemeMuted' | 'reorgSchemeVivid' | 'reorgSchemeLine' | 'reorgColourThisPart' | 'reorgColourCustom' | 'reorgColourHex' | 'reorgColourUse' | 'reorgColourOpen'
  | 'reorgPubCopyText' | 'reorgPubCopyFormatted' | 'reorgPubExport' | 'reorgPubHtml' | 'reorgPubWord' | 'reorgPubPdf' | 'reorgPubFrozen' | 'reorgPubOnePart' | 'reorgPubPartsHint' | 'reorgPubPartsLabel' | 'reorgPubUp' | 'reorgPubDown'
  // THE REORG'S BACK MENU (src/reorg/backMenu/, behind ?reorg=1 in Machina): new words only; the tab row reads PLAN, ASSETS (drawerLinks), FEEDBACK (tutorTabTutor)
  | 'edgeTools' | 'reorgBackPlan' | 'reorgBackTabsLabel'
  // BEFORE YOU EXPORT (src/reorg/BeforeExport.tsx: the Back menu's tab while the publishing sheet is open)
  | 'reorgBackExport' | 'reorgBxLabel' | 'reorgBxNoneTicked' | 'reorgBxPlanOne' | 'reorgBxPlanMany' | 'reorgBxEmptyOne' | 'reorgBxEmptyMany' | 'reorgBxClear' | 'reorgBxAttachedOne' | 'reorgBxAttachedMany' | 'reorgAttachHead' | 'reorgAttachTick' | 'reorgPlanInclude' | 'reorgPlanIncludeNone'
  | 'reorgPlanEmpty' | 'reorgPlanRename' | 'reorgPlanUp' | 'reorgPlanDown' | 'reorgPlanIndent' | 'reorgPlanOutdent' | 'reorgRowGrip' | 'reorgRowGripPlan' | 'reorgRowMoved' | 'reorgRowLevel' | 'reorgPlanRemove' | 'reorgPlanAdd' | 'reorgPlanToPart' | 'reorgPlanOpenPart' | 'reorgPlanTick'
  // PLAN PRESETS (Wrizors' plan-presets-draft.md, Nov 20; every heading and its prompt is a word)
  | 'reorgCompare' | 'reorgCompareFirst' | 'reorgCompareSecond' | 'reorgCompareRowsOne' | 'reorgCompareRowsMany' | 'reorgCompareGroupsOne' | 'reorgCompareGroupsMany' | 'reorgCompareFlat' | 'reorgCompareUse' | 'reorgCompareShared' | 'reorgCompareSharedNone' | 'reorgCompareClose'
  | 'reorgPreStasis' | 'reorgPreStasisQuestion' | 'reorgPreStasisQuestionP' | 'reorgPreStasisFact' | 'reorgPreStasisFactP' | 'reorgPreStasisDefinition' | 'reorgPreStasisDefinitionP' | 'reorgPreStasisQuality' | 'reorgPreStasisQualityP' | 'reorgPreStasisPolicy' | 'reorgPreStasisPolicyP' | 'reorgPreStasisObjections' | 'reorgPreStasisObjectionsP' | 'reorgPreStasisConclusion' | 'reorgPreStasisConclusionP' | 'reorgPreHero' | 'reorgPreHeroActOne' | 'reorgPreHeroOrdinary' | 'reorgPreHeroOrdinaryP' | 'reorgPreHeroCall' | 'reorgPreHeroCallP' | 'reorgPreHeroRefusal' | 'reorgPreHeroRefusalP' | 'reorgPreHeroMentor' | 'reorgPreHeroMentorP' | 'reorgPreHeroThreshold' | 'reorgPreHeroThresholdP' | 'reorgPreHeroActTwo' | 'reorgPreHeroTests' | 'reorgPreHeroTestsP' | 'reorgPreHeroApproach' | 'reorgPreHeroApproachP' | 'reorgPreHeroOrdeal' | 'reorgPreHeroOrdealP' | 'reorgPreHeroReward' | 'reorgPreHeroRewardP' | 'reorgPreHeroActThree' | 'reorgPreHeroRoad' | 'reorgPreHeroRoadP' | 'reorgPreHeroResurrection' | 'reorgPreHeroResurrectionP' | 'reorgPreHeroElixir' | 'reorgPreHeroElixirP' | 'reorgPreThree' | 'reorgPreThreeActOne' | 'reorgPreThreeOpening' | 'reorgPreThreeOpeningP' | 'reorgPreThreeInciting' | 'reorgPreThreeIncitingP' | 'reorgPreThreeFirstTurn' | 'reorgPreThreeFirstTurnP' | 'reorgPreThreeActTwo' | 'reorgPreThreeRising' | 'reorgPreThreeRisingP' | 'reorgPreThreeMidpoint' | 'reorgPreThreeMidpointP' | 'reorgPreThreeCrisis' | 'reorgPreThreeCrisisP' | 'reorgPreThreeSecondTurn' | 'reorgPreThreeSecondTurnP' | 'reorgPreThreeActThree' | 'reorgPreThreeClimax' | 'reorgPreThreeClimaxP' | 'reorgPreThreeResolution' | 'reorgPreThreeResolutionP' | 'reorgPlanPresets' | 'reorgPlanPresetsLabel' | 'reorgPlanFold' | 'reorgPlanUnfold'
  // PLAN PRESETS, the first slice (PRESETS-B, Nov 23: twelve more structures; the heading and the grey question of every row are words; the three that borrow a live deck's step titles use the deck's own words)
  | 'reorgPreCircle' | 'reorgPreCircleYou' | 'reorgPreCircleYouP' | 'reorgPreCircleNeed' | 'reorgPreCircleNeedP' | 'reorgPreCircleGo' | 'reorgPreCircleGoP' | 'reorgPreCircleSearch' | 'reorgPreCircleSearchP' | 'reorgPreCircleFind' | 'reorgPreCircleFindP' | 'reorgPreCircleTake' | 'reorgPreCircleTakeP' | 'reorgPreCircleReturn' | 'reorgPreCircleReturnP' | 'reorgPreCircleChange' | 'reorgPreCircleChangeP'
  | 'reorgPreSeven' | 'reorgPreSevenHook' | 'reorgPreSevenHookP' | 'reorgPreSevenFirstPlotTurn' | 'reorgPreSevenFirstPlotTurnP' | 'reorgPreSevenFirstPinch' | 'reorgPreSevenFirstPinchP' | 'reorgPreSevenMidpoint' | 'reorgPreSevenMidpointP' | 'reorgPreSevenSecondPinch' | 'reorgPreSevenSecondPinchP' | 'reorgPreSevenSecondPlotTurn' | 'reorgPreSevenSecondPlotTurnP' | 'reorgPreSevenResolution' | 'reorgPreSevenResolutionP'
  | 'reorgPreFreytag' | 'reorgPreFreytagIntroduction' | 'reorgPreFreytagIntroductionP' | 'reorgPreFreytagRise' | 'reorgPreFreytagRiseP' | 'reorgPreFreytagClimax' | 'reorgPreFreytagClimaxP' | 'reorgPreFreytagReturnOrFall' | 'reorgPreFreytagReturnOrFallP' | 'reorgPreFreytagCatastropheOrResolution' | 'reorgPreFreytagCatastropheOrResolutionP'
  | 'reorgPreBeats' | 'reorgPreBeatsOpeningImageP' | 'reorgPreBeatsThemeStatedP' | 'reorgPreBeatsSetUpP' | 'reorgPreBeatsCatalystP' | 'reorgPreBeatsDebateP' | 'reorgPreBeatsBreakIntoTwoP' | 'reorgPreBeatsBStoryP' | 'reorgPreBeatsFunAndGamesP' | 'reorgPreBeatsMidpointP' | 'reorgPreBeatsBadGuysCloseInP' | 'reorgPreBeatsAllIsLostP' | 'reorgPreBeatsDarkNightOfTheSoulP' | 'reorgPreBeatsBreakIntoThreeP' | 'reorgPreBeatsFinaleP' | 'reorgPreBeatsFinalImageP'
  | 'reorgPreScene' | 'reorgPreSceneGoalP' | 'reorgPreSceneConflictP' | 'reorgPreSceneDisasterP' | 'reorgPreSceneReactionP' | 'reorgPreSceneDilemmaP' | 'reorgPreSceneDecisionP'
  | 'reorgPreToulmin' | 'reorgPreToulminClaim' | 'reorgPreToulminClaimP' | 'reorgPreToulminGrounds' | 'reorgPreToulminGroundsP' | 'reorgPreToulminWarrant' | 'reorgPreToulminWarrantP' | 'reorgPreToulminBacking' | 'reorgPreToulminBackingP' | 'reorgPreToulminQualifier' | 'reorgPreToulminQualifierP' | 'reorgPreToulminRebuttal' | 'reorgPreToulminRebuttalP'
  | 'reorgPreRogerian' | 'reorgPreRogerianTheIssue' | 'reorgPreRogerianTheIssueP' | 'reorgPreRogerianTheirView' | 'reorgPreRogerianTheirViewP' | 'reorgPreRogerianWhereTheyReRight' | 'reorgPreRogerianWhereTheyReRightP' | 'reorgPreRogerianYourView' | 'reorgPreRogerianYourViewP' | 'reorgPreRogerianCommonGround' | 'reorgPreRogerianCommonGroundP'
  | 'reorgPreOration' | 'reorgPreOrationOpening' | 'reorgPreOrationOpeningP' | 'reorgPreOrationBackground' | 'reorgPreOrationBackgroundP' | 'reorgPreOrationTheMap' | 'reorgPreOrationTheMapP' | 'reorgPreOrationProof' | 'reorgPreOrationProofP' | 'reorgPreOrationAnsweringObjections' | 'reorgPreOrationAnsweringObjectionsP' | 'reorgPreOrationClose' | 'reorgPreOrationCloseP'
  | 'reorgPreCars' | 'reorgPreCarsEstablishTheTerritory' | 'reorgPreCarsEstablishTheTerritoryP' | 'reorgPreCarsEstablishTheNiche' | 'reorgPreCarsEstablishTheNicheP' | 'reorgPreCarsOccupyTheNiche' | 'reorgPreCarsOccupyTheNicheP'
  | 'reorgPreImrad' | 'reorgPreImradIntroductionP' | 'reorgPreImradMethodsP' | 'reorgPreImradResultsP' | 'reorgPreImradDiscussionP' | 'reorgPreImradAbstractWriteMeLastP'
  | 'reorgPreAnswer' | 'reorgPreAnswerSituation' | 'reorgPreAnswerSituationP' | 'reorgPreAnswerComplication' | 'reorgPreAnswerComplicationP' | 'reorgPreAnswerQuestion' | 'reorgPreAnswerQuestionP' | 'reorgPreAnswerAnswer' | 'reorgPreAnswerAnswerP' | 'reorgPreAnswerSupport1' | 'reorgPreAnswerSupport1P' | 'reorgPreAnswerSupport2' | 'reorgPreAnswerSupport2P' | 'reorgPreAnswerSupport3' | 'reorgPreAnswerSupport3P'
  | 'reorgPreInverted' | 'reorgPreInvertedMostImportant' | 'reorgPreInvertedMostImportantP' | 'reorgPreInvertedNext' | 'reorgPreInvertedNextP' | 'reorgPreInvertedBackground' | 'reorgPreInvertedBackgroundP'
  // PLAN PRESETS AND KIND PRESETS, the "?" notes (PRESETS-B item 3, Nov 23; the load sheet's first-slice-notes.md, word for word)
  | 'reorgPreNoteLabel' | 'reorgPreNoteEg' | 'reorgPreNoteCredit' | 'reorgPreNoteNames' | 'reorgPreNoteCircleLine' | 'reorgPreNoteCircleDoes' | 'reorgPreNoteCircleEg' | 'reorgPreNoteCircleCredit' | 'reorgPreNoteSevenLine' | 'reorgPreNoteSevenDoes'
  | 'reorgPreNoteSevenEg' | 'reorgPreNoteSevenCredit' | 'reorgPreNoteFreytagLine' | 'reorgPreNoteFreytagDoes' | 'reorgPreNoteFreytagEg' | 'reorgPreNoteFreytagCredit' | 'reorgPreNoteBeatsLine' | 'reorgPreNoteBeatsDoes' | 'reorgPreNoteBeatsEg' | 'reorgPreNoteSceneLine' | 'reorgPreNoteSceneDoes'
  | 'reorgPreNoteSceneEg' | 'reorgPreNoteSceneCredit' | 'reorgPreNoteToulminLine' | 'reorgPreNoteToulminDoes' | 'reorgPreNoteToulminEg' | 'reorgPreNoteToulminCredit' | 'reorgPreNoteRogerianLine' | 'reorgPreNoteRogerianDoes' | 'reorgPreNoteRogerianEg' | 'reorgPreNoteRogerianCredit'
  | 'reorgPreNoteOrationLine' | 'reorgPreNoteOrationDoes' | 'reorgPreNoteOrationEg' | 'reorgPreNoteOrationCredit' | 'reorgPreNoteOrationNames' | 'reorgPreNoteCarsLine' | 'reorgPreNoteCarsDoes' | 'reorgPreNoteCarsEg' | 'reorgPreNoteCarsCredit' | 'reorgPreNoteImradLine'
  | 'reorgPreNoteImradDoes' | 'reorgPreNoteImradEg' | 'reorgPreNoteImradCredit' | 'reorgPreNoteAnswerLine' | 'reorgPreNoteAnswerDoes' | 'reorgPreNoteAnswerEg' | 'reorgPreNoteAnswerCredit' | 'reorgPreNoteInvertedLine' | 'reorgPreNoteInvertedDoes' | 'reorgPreNoteInvertedEg'
  | 'reorgPreNoteInvertedCredit' | 'reorgKindNotePoemLine' | 'reorgKindNotePoemDoes' | 'reorgKindNoteMemoirLine' | 'reorgKindNoteMemoirDoes' | 'reorgKindNoteMemoirEg' | 'reorgKindNoteFlashFictionLine' | 'reorgKindNoteFlashFictionDoes' | 'reorgKindNoteFlashFictionEg' | 'reorgKindNoteNovellaLine'
  | 'reorgKindNoteNovellaDoes' | 'reorgKindNoteNovellaEg' | 'reorgKindNoteLyricEssayLine' | 'reorgKindNoteLyricEssayDoes' | 'reorgKindNoteLyricEssayEg' | 'reorgKindNoteCollageEssayLine' | 'reorgKindNoteCollageEssayDoes' | 'reorgKindNoteCollageEssayEg' | 'reorgKindNoteTreatmentLine' | 'reorgKindNoteTreatmentDoes'
  | 'reorgKindNoteTreatmentEg' | 'reorgKindNoteHowToGuideLine' | 'reorgKindNoteHowToGuideDoes' | 'reorgKindNoteHowToGuideEg' | 'reorgKindNoteClassEssayLine' | 'reorgKindNoteClassEssayDoes' | 'reorgKindNoteClassEssayEg' | 'reorgKindNoteClassEssayMust' | 'reorgKindNoteThesisOrDissertationLine' | 'reorgKindNoteThesisOrDissertationDoes'
  | 'reorgKindNoteThesisOrDissertationEg' | 'reorgKindNoteThesisOrDissertationMust' | 'reorgKindNoteLabReportLine' | 'reorgKindNoteLabReportDoes' | 'reorgKindNoteLabReportEg' | 'reorgKindNoteResearchProposalLine' | 'reorgKindNoteResearchProposalDoes' | 'reorgKindNoteResearchProposalEg' | 'reorgKindNoteGrantApplicationLine' | 'reorgKindNoteGrantApplicationDoes'
  | 'reorgKindNoteGrantApplicationEg' | 'reorgKindNoteGrantApplicationMust' | 'reorgKindNoteOnePagerLine' | 'reorgKindNoteOnePagerDoes' | 'reorgKindNoteOnePagerEg' | 'reorgKindNoteDecisionMemoLine' | 'reorgKindNoteDecisionMemoDoes' | 'reorgKindNoteDecisionMemoEg' | 'reorgKindNoteProductSpecLine' | 'reorgKindNoteProductSpecDoes'
  | 'reorgKindNoteProductSpecEg' | 'reorgKindNoteStatusUpdateLine' | 'reorgKindNoteStatusUpdateDoes' | 'reorgKindNoteStatusUpdateEg' | 'reorgKindNoteOpEdLine' | 'reorgKindNoteOpEdDoes' | 'reorgKindNoteOpEdEg' | 'reorgKindNoteProfileLine' | 'reorgKindNoteProfileDoes' | 'reorgKindNoteProfileEg'
  | 'reorgKindNoteExplainerLine' | 'reorgKindNoteExplainerDoes' | 'reorgKindNoteExplainerEg'
  | 'reorgKindNoteInvestigationLine' | 'reorgKindNoteInvestigationDoes' | 'reorgKindNoteInvestigationEg' | 'reorgKindNoteInvestigationMust'
  | 'reorgKindNoteColumnLine' | 'reorgKindNoteColumnDoes' | 'reorgKindNoteColumnEg' | 'reorgKindNoteLessonPlanLine'
  | 'reorgKindNoteLessonPlanDoes' | 'reorgKindNoteLessonPlanEg' | 'reorgKindNoteSeriesBibleLine' | 'reorgKindNoteSeriesBibleDoes'
  | 'reorgKindNoteSeriesBibleEg' | 'reorgKindNotePodcastEpisodeLine' | 'reorgKindNotePodcastEpisodeDoes' | 'reorgKindNotePodcastEpisodeEg'
  | 'reorgKindNotePoetryCollectionLine' | 'reorgKindNotePoetryCollectionDoes' | 'reorgKindNotePoetryCollectionEg' | 'reorgKindNotePoetryCollectionMust'
  | 'reorgKindNoteLinkedStoriesLine' | 'reorgKindNoteLinkedStoriesDoes' | 'reorgKindNoteLinkedStoriesEg' | 'reorgKindNoteMemoirInEssaysLine'
  | 'reorgKindNoteMemoirInEssaysDoes' | 'reorgKindNoteMemoirInEssaysEg' | 'reorgKindNoteNonfictionBookLine' | 'reorgKindNoteNonfictionBookDoes'
  | 'reorgKindNoteNonfictionBookEg' | 'reorgKindNoteCaseStudyLine' | 'reorgKindNoteCaseStudyDoes' | 'reorgKindNoteCaseStudyEg'
  | 'reorgKindNoteCaseStudyMust' | 'reorgKindNoteNonfictionBookProposalLine' | 'reorgKindNoteNonfictionBookProposalDoes' | 'reorgKindNoteNonfictionBookProposalEg'
  | 'reorgKindNoteNonfictionBookProposalMust' | 'reorgKindNoteCoverLetterLine' | 'reorgKindNoteCoverLetterDoes' | 'reorgKindNoteCoverLetterEg'
  | 'reorgKindNoteBioLine' | 'reorgKindNoteBioDoes' | 'reorgKindNoteBioEg' | 'reorgKindNoteProjectBriefLine'
  | 'reorgKindNoteProjectBriefDoes' | 'reorgKindNoteProjectBriefEg' | 'reorgKindNotePressReleaseLine' | 'reorgKindNotePressReleaseDoes'
  | 'reorgKindNotePressReleaseEg' | 'reorgKindNotePressReleaseMust' | 'reorgKindNoteFaqLine' | 'reorgKindNoteFaqDoes'
  | 'reorgKindNoteFaqEg'
  // SPRINT's Back menu: FEEDBACK only, writing prompts only (src/reorg/backMenu/SprintFeedback.tsx)
  | 'reorgSprintLocked' | 'reorgSprintAnother' | 'reorgSprintEmpty'
  | 'reorgSprintLocked' | 'reorgSprintAnother' | 'reorgSprintEmpty' | 'reorgSprintTravels' | 'reorgSprintUse'
  | 'reorgPlanEmpty' | 'reorgPlanRename' | 'reorgPlanUp' | 'reorgPlanDown' | 'reorgPlanIndent' | 'reorgPlanOutdent' | 'reorgRowGrip' | 'reorgRowGripPlan' | 'reorgRowMoved' | 'reorgRowLevel' | 'reorgPlanRemove' | 'reorgPlanAdd'
  // THE FEEDBACK LENS FRAME (reorg/backMenu/feedbackLenses.ts; Nick's F2 and F3): lens names, the composer's "Ask Your Own", and the approved prompts that are not already a Draft ask
  | 'reorgLensLabel' | 'reorgLensStructure' | 'reorgLensTone' | 'reorgLensConsistency' | 'reorgLensUsage' | 'reorgLensPunctuation' | 'reorgLensCitations' | 'reorgLensAskOwn' | 'reorgLenStructure1' | 'reorgLenStructure2' | 'reorgLenStructure3' | 'reorgLenTone1' | 'reorgLenTone2' | 'reorgLenTone3' | 'reorgLensReader' | 'reorgLensSending' | 'reorgLenReader1' | 'reorgLenReader2' | 'reorgLenReader3' | 'reorgLenSending1' | 'reorgLenSending2' | 'reorgLenSending3' | 'reorgLenConsistency1' | 'reorgLenConsistency2' | 'reorgLenConsistency3' | 'reorgLenUsage1' | 'reorgLenUsage2' | 'reorgLenUsage3' | 'reorgLenPunctuation1' | 'reorgLenPunctuation2' | 'reorgLenPunctuation3' | 'reorgLenCitations1' | 'reorgLenCitations2' | 'reorgLenCitations3' | 'reorgLensAskPlaceholder'
  | 'reorgAssetsOwnBoard' | 'reorgAssetsOpenBoard' | 'reorgAssetsLinkedDirectly'
  // A FILTER ON A BOARD (T5; behind ?notes=1, Machina): the funnel, no words yet, the two ways of showing, the way out, the count
  | 'boardFilter' | 'boardFilterNoWords' | 'boardFilterDim' | 'boardFilterOnly' | 'boardFilterClose' | 'boardFilterCount' | 'boardFilterTag' | 'boardFilterTagOff' | 'boardFilterColour'
  // THE PLAN'S BASICS (VISUAL-B, Dec 7; behind ?plans=1, Machina): the empty Plan's three doors, the row field's hint, Plan From My Sections, the two quiet marks
  | 'scriptStructure' | 'scriptPlanEmptyHead' | 'scriptPlanEmptyLine' | 'scriptPlanFromActs' | 'scriptPlanNoActs' | 'scriptPlanSecTitle'
  | 'scriptPlanSecLeft' | 'scriptPlanSecLeftOne' | 'scriptPlanSecRight' | 'scriptPlanSecRightOne' | 'scriptPlanSecNote' | 'scriptPlanSecFoot'
  | 'scriptPlanSecMake' | 'scriptPlanSecMade' | 'scriptPlanSecMadeOne' | 'scriptPlanToAct' | 'scriptPlanOpenAct' | 'scriptPlanAdd'
  | 'scriptPlanInclude' | 'scriptPlanIncludeNone' | 'scriptPlanNew' | 'scriptPlanNewName' | 'scriptNoScenesYet' | 'scriptPlanMeetTitle'
  | 'scriptPlanMeetAdd' | 'scriptPlanMeetNewLine' | 'scriptPlanMeetReplaceLine' | 'scriptPlanMeetReplaceLineOne' | 'scriptPlanMeetFoot' | 'scriptPlanMeetMade'
  | 'scriptPlanMeetReplaced'
  | 'planHasPart' | 'planEmptyHead' | 'planEmptyLine' | 'planEmptyType' | 'planEmptyPreset' | 'planEmptySections' | 'tagPickerLabel' | 'tagPickerNew' | 'tagPickerHint' | 'planAddHint' | 'planSecTitle' | 'planSecLeft' | 'planSecLeftOne' | 'planSecRight' | 'planSecRightOne' | 'planSecWords' | 'planSecWordsOne' | 'planSecNoWords' | 'planSecNote' | 'planSecFoot' | 'planSecMake' | 'planSecCancel' | 'planNoSection' | 'planFootCount' | 'planFootCountOne' | 'planSecMade' | 'planSecMadeOne' | 'planSecNone'
  | 'boardKindPlan' | 'boardKindWorld' | 'boardKindMap' | 'boardKindStoryboard' | 'sceneBoardDoor' | 'sceneBoardMake' | 'sceneBoardMakeOne' | 'sceneBoardNone' | 'sceneBoardDone' | 'sceneBoardDoneOne' | 'sceneBoardOpen' | 'sceneBoardUndone' | 'sceneBoardClose' | 'boardKindSources' | 'boardKindBlank' | 'boardKindPlanLine' | 'boardKindWorldLine' | 'boardKindMapLine' | 'boardKindStoryboardLine' | 'boardKindSourcesLine' | 'boardKindBlankLine' | 'boardKindChip' | 'boardKindFoot' | 'newBoardTitle' | 'newBoardName' | 'newBoardKind' | 'newBoardFoot' | 'newBoardCancel' | 'newBoardMake'
  | 'planSetHead' | 'planSetHide' | 'planSetShow' | 'planSetRemove' | 'planSetRemoved' | 'planSetMystery' | 'planSetMysteryCrime' | 'planSetMysteryCrimeP' | 'planSetMysteryFlaw' | 'planSetMysteryFlawP' | 'planSetMysteryClue' | 'planSetMysteryFalse' | 'planSetMysteryFalseP' | 'planNew' | 'planNewName' | 'planSwitchHere' | 'planSwitchHead' | 'planSwitchLabel' | 'planFootShowing'
  | 'planSetRomance' | 'planSetRomanceApart' | 'planSetRomanceApartP' | 'planSetRomanceMeeting' | 'planSetRomanceMeetingP' | 'planSetRomanceWhyNot' | 'planSetRomanceWhyNotP' | 'planSetRomancePull' | 'planSetRomancePullP' | 'planSetRomanceCrossing' | 'planSetRomanceCrossingP' | 'planSetRomanceBreak' | 'planSetRomanceBreakP' | 'planSetRomanceGiveUp' | 'planSetRomanceGiveUpP' | 'planSetRomanceChoosing' | 'planSetRomanceChoosingP' | 'planSetFantasy' | 'planSetFantasyWorld' | 'planSetFantasyWorldP' | 'planSetFantasyCost' | 'planSetFantasyCostP' | 'planSetFantasyOutOfPlace' | 'planSetFantasyOutOfPlaceP' | 'planSetFantasyLeaving' | 'planSetFantasyLeavingP' | 'planSetFantasyAllies' | 'planSetFantasyAlliesP' | 'planSetFantasyOldWrong' | 'planSetFantasyOldWrongP' | 'planSetFantasyPrice' | 'planSetFantasyPriceP' | 'planSetFantasyKeeps' | 'planSetFantasyKeepsP' | 'planSetScifi' | 'planSetScifiChange' | 'planSetScifiChangeP' | 'planSetScifiHelps' | 'planSetScifiHelpsP' | 'planSetScifiDaily' | 'planSetScifiDailyP' | 'planSetScifiFails' | 'planSetScifiFailsP' | 'planSetScifiQuestion' | 'planSetScifiQuestionP' | 'planSetScifiLogic' | 'planSetScifiLogicP' | 'planSetScifiChoice' | 'planSetScifiChoiceP' | 'planSetScifiAfter' | 'planSetScifiAfterP' | 'planSetThriller' | 'planSetThrillerStake' | 'planSetThrillerStakeP' | 'planSetThrillerSign' | 'planSetThrillerSignP' | 'planSetThrillerClock' | 'planSetThrillerClockP' | 'planSetThrillerOtherPlan' | 'planSetThrillerOtherPlanP' | 'planSetThrillerTrap' | 'planSetThrillerTrapP' | 'planSetThrillerBetrayal' | 'planSetThrillerBetrayalP' | 'planSetThrillerNoWay' | 'planSetThrillerNoWayP' | 'planSetThrillerLastMove' | 'planSetThrillerLastMoveP' | 'planSetHorror' | 'planSetHorrorSafe' | 'planSetHorrorSafeP' | 'planSetHorrorWrong' | 'planSetHorrorWrongP' | 'planSetHorrorRules' | 'planSetHorrorRulesP' | 'planSetHorrorBelieves' | 'planSetHorrorBelievesP' | 'planSetHorrorCloser' | 'planSetHorrorCloserP' | 'planSetHorrorBrought' | 'planSetHorrorBroughtP' | 'planSetHorrorLastNight' | 'planSetHorrorLastNightP' | 'planSetHorrorStays' | 'planSetHorrorStaysP' | 'planSetHistorical' | 'planSetHistoricalYear' | 'planSetHistoricalYearP' | 'planSetHistoricalOfTime' | 'planSetHistoricalOfTimeP' | 'planSetHistoricalDoor' | 'planSetHistoricalDoorP' | 'planSetHistoricalPublic' | 'planSetHistoricalPublicP' | 'planSetHistoricalPrivate' | 'planSetHistoricalPrivateP' | 'planSetHistoricalGrain' | 'planSetHistoricalGrainP' | 'planSetHistoricalRecord' | 'planSetHistoricalRecordP' | 'planSetHistoricalAfter' | 'planSetHistoricalAfterP'
  | 'boardKindSeriesPlan' | 'boardKindSeriesPlanLine' | 'planSwitchProject' | 'planSwitchFromProject' | 'planOtherBook' | 'planSeriesFoot' | 'planSeriesAdd' | 'planRowForBook' | 'planRowForEvery' | 'planRowForUnmade'
  | 'planMeetTitle' | 'planMeetLine' | 'planMeetLineOne' | 'planMeetAdd' | 'planMeetAddLine' | 'planMeetNewLine' | 'planMeetReplace' | 'planMeetReplaceLine' | 'planMeetReplaceLineOne' | 'planMeetFoot' | 'planMeetAdded' | 'planMeetMade' | 'planMeetReplaced'
  // ANALYZE MY PROJECT (build step 5; FIX, Dec 10; behind ?plans=1, Machina)
  | 'analyzeName' | 'analyzeCardLine' | 'analyzeOrder' | 'analyzePurpose' | 'analyzeStory' | 'analyzeStructure' | 'analyzeDevelopment' | 'analyzeScenes' | 'analyzeSentences' | 'analyzeFormat' | 'analyzeSurface' | 'analyzeLocked' | 'analyzeInDraft' | 'analyzeLevelOf' | 'analyzeStructureHead' | 'analyzeCounted' | 'analyzeShows' | 'analyzeRowsOne' | 'analyzeRowsMany' | 'analyzePartsOne' | 'analyzePartsMany' | 'analyzeBareOne' | 'analyzeBareMany' | 'analyzeStrayOne' | 'analyzeStrayMany' | 'analyzeQuestions' | 'analyzeQuestionsOff' | 'analyzeNumbers' | 'analyzeAskBareOne' | 'analyzeAskBareMany' | 'analyzeAskStrayOne' | 'analyzeAskStrayMany' | 'analyzeYours' | 'analyzeBest' | 'analyzeCircleLater' | 'analyzePlaceholder' | 'analyzeAsk' | 'analyzeCopy' | 'analyzeCopied' | 'analyzeCopyFailed' | 'analyzeGoTo' | 'analyzeOpenPlan' | 'analyzeNext' | 'analyzePrevious' | 'analyzeClose'
  // MY PRESETS (PRESETS-B, step 2 P1; behind ?plans=1, Machina): the Save as Preset box (mockup A2); the last three are PROPOSED
  | 'myPresetSave' | 'myPresetSaveBtn' | 'myPresetName' | 'myPresetKind' | 'myPresetKindPage' | 'myPresetWillMake' | 'myPresetKept' | 'myPresetLeft' | 'myPresetKeptSections' | 'myPresetSectionOne' | 'myPresetSections' | 'myPresetSpan' | 'myPresetKeptColours' | 'myPresetKeptSetup' | 'myPresetPaper' | 'myPresetKeptRows' | 'myPresetRowOne' | 'myPresetRows' | 'myPresetKeptAsks' | 'myPresetKeptAsksSub' | 'myPresetLeftWords' | 'myPresetStayOne' | 'myPresetStay' | 'myPresetLeftSources' | 'myPresetLeftFeedback' | 'myPresetUnnamed' | 'myPresetFoot' | 'myPresetFull' | 'myPresetSaved' | 'myPresetsHeld' | 'myPresetsLost' | 'myPresetsLogOut' | 'myPresetsStay'
  // MY PRESETS, BOARDS: Save as Preset on a Board and her Board presets' cards
  | 'myPresetKindBoard' | 'myPresetMakeBoard' | 'myPresetBoardCards' | 'myPresetBoardCardOne' | 'myPresetCardCount' | 'myPresetCardCountOne' | 'myPresetLaneCount' | 'myPresetLaneCountOne' | 'myPresetTypeCount' | 'myPresetTypeCountOne' | 'myPresetAskCount' | 'myPresetAskCountOne' | 'myPresetFirstCount' | 'myPresetFirstNone' | 'myPresetKeptBoard' | 'myPresetKeptLanes' | 'myPresetKeptPlaces' | 'myPresetKeptTypes' | 'myPresetKeptCardAsks' | 'myPresetKeptFirsts' | 'myPresetLeftCardText' | 'myPresetLeftCardTextSub' | 'myPresetLeftValues' | 'myPresetLeftPictures' | 'myPresetLeftPages' | 'myPresetTickHint' | 'myPresetTick' | 'myPresetBlankCard' | 'myPresetSumFirsts' | 'myPresetSumFirstOne' | 'myPresetSumKept' | 'myPresetRename' | 'myPresetRenameField' | 'myPresetNoneBoard'
  | 'myPresetBackTo'
  | 'myPresetKindProject' | 'myPresetStartProject' | 'myPresetStructures' | 'myPresetUseDeck' | 'myPresetProjectCard' | 'myPresetDocCountOne' | 'myPresetDocCount' | 'myPresetBoardsOne' | 'myPresetBoards' | 'myPresetUnnamedDoc' | 'myPresetUnnamedBoard' | 'myPresetPlanKept' | 'myPresetKeptNames' | 'myPresetNameCountOne' | 'myPresetNameCount' | 'myPresetKeptDocs' | 'myPresetKeptEachBoard' | 'myPresetKeptLinks' | 'myPresetKeptBox' | 'myPresetLeftAllText' | 'myPresetLeftAllTextSub' | 'myPresetLeftBoxPicture' | 'myPresetLeftOther' | 'myPresetSumNames' | 'myPresetNoneProject'
  // a Board that plays (PRESETS-B; components/animatic)
  | 'animPlayBoard' | 'animBack' | 'animPlay' | 'animPause' | 'animOn' | 'animLine' | 'animSlower' | 'animFaster' | 'animNotes' | 'animPanels' | 'animRtl' | 'animSaveVideo' | 'animClose' | 'animSaving' | 'animStop' | 'animNoVideo' | 'animFrameOf' | 'animEmpty'
  | 'myPresetInside' | 'myPresetInsideDocs' | 'myPresetInsideBoards' | 'myPresetInsideSections' | 'myPresetInsideLanes' | 'myPresetInsideKinds' | 'myPresetInsideCards' | 'myPresetInsideBlankOne' | 'myPresetInsideBlank' | 'myPresetInsideWith' | 'myPresetInsideClose' | 'myPresetSaveFile' | 'myPresetBringIn' | 'myPresetNotOne' | 'myPresetTooBig' | 'myPresetComing' | 'myPresetComingNote' | 'myPresetAdd' | 'myPresetBrought' | 'myPresetInsideLand'
  // MY PRESETS (P2): the picker (mockup A1) and its two doors
  // the one window behind every + New (PRESETS-B)
  // THE ONE LIST (FIX; the menu review's piece E)
  | 'olPinned' | 'olFind' | 'olFindShort' | 'olBoxSettings' | 'rowActRoom' | 'projTrashAskBoth' | 'projTrashAskOne' | 'restoreAllOf' | 'olJustNow' | 'olToday' | 'olYesterday' | 'olOpenNow' | 'olNotBegun' | 'olSceneOne' | 'olSceneMany' | 'olPoemOne' | 'olPoemMany' | 'olScriptOne' | 'olScriptMany' | 'olNotIn' | 'olOnShelf' | 'olInTrash' | 'olLookWords' | 'olSortChanged' | 'olSortName' | 'olSortWords' | 'olPage' | 'olPages' | 'olPageOne' | 'olPageMany' | 'olBoard' | 'olBoards' | 'olBoardOne' | 'olBoardMany' | 'olProjects' | 'olShelf' | 'olTrash' | 'olNewFolder' | 'olFolderName'
  | 'nwTitle' | 'nwGoesIn' | 'nwOnItsOwn' | 'nwEvery' | 'nwBlankLine' | 'nwStoryLine' | 'nwScriptLine' | 'nwPoem' | 'nwPoemLine' | 'nwPaperLine' | 'nwWorkLine' | 'nwBoard' | 'nwBoardLine' | 'nwNotSure' | 'nwNotSureLine' | 'nwPresetsOf' | 'nwCards' | 'nwTimeline' | 'nwFamily' | 'nwMore' | 'nwSearch' | 'nwNothing' | 'nwBack' | 'nwClose' | 'nwNew' | 'nwPlan' | 'nwPage' | 'partsMore' | 'partsFromPreset'
  | 'myPresets' | 'myPresetDelete' | 'myPresetDeleted' | 'myPresetBlank' | 'myPresetNewPage' | 'myPresetSearch' | 'myPresetMakePage' | 'myPresetFill' | 'myPresetCardRows' | 'myPresetCardRowOne' | 'myPresetCardSections' | 'myPresetCardSectionOne' | 'myPresetQuestions' | 'myPresetMade' | 'myPresetSum' | 'myPresetSumAsk' | 'myPresetSumAskOne' | 'myPresetSumColours' | 'myPresetSumColourOne' | 'myPresetNone' | 'myPresetNoMatch' | 'myPresetFilled' | 'myPresetFilledOne'
  | 'myPresetNew' | 'notesDoor' | 'notesSignedOut' | 'notesYours' | 'notesBoxHint' | 'notesBoxCount' | 'notesFull' | 'notesProposed' | 'notesEmpty' | 'notesDashed' | 'notesAsk' | 'notesAsking' | 'notesAskAgain' | 'notesReplaced' | 'notesNothing' | 'notesLimit' | 'notesOff' | 'notesOffline' | 'notesTryLater' | 'notesSideHead' | 'notesSideOwn' | 'notesSideAsks' | 'notesSideNoAi' | 'myPresetEdit' | 'myPresetCopy' | 'myPresetCopyName' | 'myPresetDocKind' | 'myPresetSaveTo' | 'myPresetAddRow' | 'myPresetAddAsk' | 'myPresetAddPart' | 'myPresetRowName' | 'myPresetAskName' | 'myPresetPartName' | 'myPresetLevel' | 'myPresetLands' | 'myPresetLandsLine' | 'myPresetPartsHead' | 'myPresetPlanHead' | 'myPresetRemove' | 'myPresetRemoved' | 'myPresetColourOf'
  // AN ASSET ONTO A PART (reorg plan 5.2, reorg/assetConnect.ts): the drag's lines and the keyboard path's "→ Part"
  // THE WEB, a view of a Board (VISUAL-B, Dec 24; studio/web/; links-web-index-brief-dec24.md, A)
  | 'boardModeWeb' | 'webEmpty' | 'webTieOne' | 'webTies' | 'webNamedNone' | 'webNamedOne' | 'webNamed' | 'webOpenCard' | 'webOnly' | 'webAll'
  // THE CHARACTER SCREEN (VISUAL-B, Dec 24; reorg/character/; character-screen-brief-dec24.md)
  | 'worldWhoTheyAre' | 'worldWhatItIsLike' | 'rowsActs' | 'rowsAct1' | 'rowsAct2' | 'rowsAct3' | 'rowsTurns' | 'rowsTurn1' | 'rowsTurn2' | 'rowsTurn3' | 'rowsTurn4' | 'rowsChapters' | 'rowsChapter' | 'rowsDays' | 'rowsDay' | 'rowsThreads' | 'rowsThread1' | 'rowsThread2' | 'rowsSetOut' | 'rowsAdd' | 'rowsNew' | 'rowsName' | 'rowsTakeOff' | 'rowsLoose' | 'rowsFrame' | 'rowsEarlier' | 'rowsLater' | 'rowsDraw' | 'rowsPut' | 'rowsAddNote' | 'outlineNext' | 'worldPlaces' | 'worldNoPlaces'
  | 'stepGuideHead' | 'stepGuideShut' | 'stepGuideBack' | 'stepGuideExample' | 'stepGuideAnswer' | 'stepGuideOpen' | 'stepGuideNext'
  | 'needsHead' | 'needStart' | 'needStartLine' | 'needShape' | 'needShapeLine' | 'needPeople' | 'needPeopleLine' | 'needWorld' | 'needWorldLine' | 'needCase' | 'needCaseLine' | 'needWin' | 'needWinLine' | 'needSort' | 'needSortLine' | 'needDraw' | 'needDrawLine' | 'needElse' | 'needElseLine' | 'needAsks' | 'needAsksOne' | 'needGo'
  | 'notesFindHere' | 'notesTagsHere' | 'nwEverydayLine' | 'everySection' | 'everySections' | 'everyStep' | 'everySteps' | 'everyAsks' | 'everyMore' | 'presetSayResearch' | 'presetSayArgument' | 'presetSayReview' | 'presetSayMemo' | 'presetSayReport' | 'presetSayProposal' | 'presetSayMinutes' | 'presetSayBlog' | 'presetSayNewsletter' | 'presetSayNews' | 'presetSayFeature' | 'presetSayShort' | 'presetSayNovel' | 'presetSayEssay' | 'presetSayFilm' | 'presetSayHalfHour' | 'presetSayHour' | 'presetSayShortFilm' | 'presetSayStasis' | 'presetSayPlay' | 'presetSayOneAct' | 'presetSayTen' | 'presetSaySession'   // every preset as a picture (reorg/newWindow/EveryPreset.tsx)
  | 'insStart' | 'insStartSay' | 'insDraw' | 'insRoom' | 'insRound' | 'insSquare' | 'insWay' | 'insRoomSay' | 'insWaySay' | 'insWayThen' | 'insName' | 'insUnnamed' | 'insOpenWay' | 'insLocked' | 'insSecret' | 'insDungeon' | 'insCastle' | 'insHouse' | 'insShip' | 'insStarship' | 'insCave' | 'insKind' | 'insKindSay' | 'boardViewRooms' | 'insMakes' | 'insDoes' | 'insEg'   // an Inside: the rooms of one place (studio/inside)
  | 'viewSayBoard' | 'viewSayStory' | 'viewSayPlan' | 'viewSayWalk' | 'viewSayFlip' | 'viewSayThumbs' | 'viewSayTable' | 'viewSayFamily' | 'viewSayWeb' | 'viewSayTime' | 'viewSayStack' | 'webStart' | 'webStartSay' | 'webStartNow' | 'webStartOne' | 'webStartNone' | 'webTieTo' | 'webTieNow'   // a Board's views under More, and the Web's first step
  | 'shapeKnown' | 'shapeUnknown' | 'shapeActOne' | 'shapeActTwo' | 'shapeActThree' | 'shapeScene' | 'shapeSequel' | 'shapeStory' | 'shapeDecides'
  | 'noteName' | 'noteTag' | 'noteTagOff' | 'noteTagAmong' | 'noteTabs' | 'noteTabText' | 'noteTabInk' | 'noteTabSettings' | 'noteIs' | 'noteIsPlain' | 'noteIsPlace' | 'noteIsEvent' | 'noteIsGroup' | 'noteIsWord' | 'noteIsOwn' | 'noteIsOwnEg' | 'noteSize' | 'noteSizeS' | 'noteSizeM' | 'noteSizeL' | 'noteSizeFit' | 'noteNoColor' | 'noteShows' | 'noteShowName' | 'noteShowLine' | 'noteShowFoot' | 'noteAlsoOn' | 'noteAlsoOff' | 'noteSave' | 'noteMore' | 'noteConnect' | 'noteExpand' | 'noteThisBoard' | 'noteRollName' | 'notePlace' | 'noteOff' | 'noteOffDone' | 'noteOnBoard'
  | 'noteOffStill' | 'pinOffDone' | 'menuDuplicate' | 'menuDuplicateLike' | 'menuAddTo' | 'addToNote' | 'addToPage' | 'addToBoard' | 'addToBoardHead' | 'sameAlsoOn' | 'sameTrashSay' | 'menuArrange' | 'layFront' | 'layForward' | 'layBackward' | 'layBack' | 'menuLock' | 'menuUnlock' | 'noteLockedSay' | 'noteLocked'
  | 'whoFull' | 'whoAbout' | 'whoPlaceAbout' | 'whoNoLines' | 'whoNoLinesIt' | 'whoNoEvents' | 'whoNoEventsPlace' | 'whoNoEventsHouse' | 'whoParent' | 'whoPartner' | 'whoChild' | 'whoAt' | 'arrowName' | 'arrowTurn' | 'arrowWord' | 'arrowRemove' | 'boardEdgeTools' | 'boardEdgeAbout' | 'boardEdgeCard' | 'boardEdgeLine' | 'boardEdgeDraw' | 'boardEdgePicture' | 'boardEdgePage' | 'boardEdgePreset' | 'importPage' | 'importBoard' | 'importNote' | 'importWorld' | 'importFind' | 'importNear' | 'importFar' | 'importLoose' | 'importDone' | 'importPutOn' | 'importTakeOff' | 'importNewNote' | 'importWorldMap' | 'importWorldTimeline' | 'importWorldPeople' | 'importWorldOpen' | 'importWorldMake' | 'boardEdgeBring' | 'boardEdgeFeedback' | 'boardViewCards' | 'boardViewFamily' | 'boardViewMore' | 'cardWriteThis' | 'boardViewFilter' | 'boardViewMap' | 'boardViewTimeline' | 'boardViewStoryboard' | 'boardViewOutline' | 'boardViewWalk' | 'boardViewTable' | 'boardViewWeb' | 'boardConnectPage' | 'whoSeatOf'
  // THE SCRIPT CHANGED (VISUAL-B, Dec 24; components/board/SheetDot.tsx)
  | 'sheetChanged'
  // KINDS AND FIELDS ON A CARD (reorg/CardFields.tsx; mockup G22a)
  | 'viewLineage' | 'chartFamily' | 'chartHouses' | 'chartNoParent' | 'chartNoHouse' | 'chartLoop' | 'chartLoopSelf' | 'chartLoopTwo' | 'chartLoopMore' | 'chartPeopleOne' | 'chartPeople' | 'chartGapTrash' | 'chartGapGone' | 'chartGapElsewhere'
  | 'cardKind' | 'cardKindNone' | 'cardFieldPicture' | 'pictureUpload' | 'pictureDraw' | 'pictureHere' | 'cardFieldPlace' | 'cardFieldOtherBoard' | 'cardFieldNoPictures' | 'cardFieldNoPlaces' | 'cardKindNew' | 'cardKindName' | 'cardFieldPlain' | 'cardFieldsFor' | 'cardFieldsNote' | 'cardFieldsSetUp' | 'cardFieldAdd' | 'cardFieldName' | 'cardFieldType' | 'cardFieldText' | 'cardFieldLink' | 'cardFieldDoc' | 'cardFieldPick' | 'cardFieldClear' | 'cardFieldRemove' | 'cardFieldMove' | 'cardFieldFull'
  | 'reorgToPart' | 'reorgToPartAria' | 'reorgToPartMenu' | 'reorgConnectedLine' | 'reorgAlreadyConnected' | 'reorgConnectRefused'
  | 'reorgDragNest' | 'reorgDragMerge' | 'reorgDragNestNo' | 'reorgDragMoved' | 'reorgDragNested'
  | 'reorgDragMergeAsk' | 'reorgDragMergeGo' | 'reorgDragMergeCancel' | 'reorgDragMerged'
  | 'reorgColourAria' | 'reorgColourMenu' | 'reorgColourNone' | 'reorgTagA' | 'reorgTagB' | 'reorgTagC' | 'reorgTagD' | 'reorgTagE' | 'reorgTagF'
  | 'reorgQuickPreset' | 'reorgQuickPresetLabel' | 'reorgQuickPresetPlaceholder' | 'reorgQuickPresetHint' | 'reorgQuickPresetOne' | 'reorgQuickPresetMany' | 'reorgQuickPresetMax' | 'reorgQuickPresetAdd' | 'reorgQuickPresetCancel'
  | 'reorgDocKindStandard' | 'reorgDocKindScreenplay' | 'reorgDocKindAria' | 'reorgDocStyleGuide' | 'reorgDocStyleNone' | 'reorgPresetGroupAcademic' | 'reorgPresetGroupBusiness' | 'reorgPresetGroupWeb' | 'reorgPresetGroupCreative' | 'reorgPresetGroupScreenplay' | 'reorgDocPageSetup' | 'reorgDocSectionSetup' | 'reorgSetupSameAsPage' | 'reorgSetupSeamShows' | 'reorgSetupBackToPage' | 'reorgApplyAllSections' | 'reorgDocSpecialParts' | 'reorgDocPresets' | 'reorgSpecialTitle' | 'reorgSpecialBibliography' | 'reorgPartsStructure' | 'reorgPartAssetsOne' | 'reorgPartAssetsMany' | 'reorgAssetsHead' | 'reorgAssetsPartToggle' | 'reorgParaP' | 'reorgParaH1' | 'reorgParaH2' | 'reorgParaH3' | 'reorgStyleSup' | 'reorgStyleSub' | 'reorgTextMore' | 'reorgNoteFootnote' | 'reorgNoteEndnote' | 'reorgTextSymbols' | 'reorgTextSymbolAria'
  | 'reorgDocKindStandard' | 'reorgDocKindScreenplay' | 'reorgDocKindAria' | 'reorgDocStyleGuide' | 'reorgDocStyleNone' | 'reorgPresetGroupAcademic' | 'reorgPresetGroupBusiness' | 'reorgPresetGroupWeb' | 'reorgPresetGroupCreative' | 'reorgPresetGroupScreenplay' | 'reorgDocPageSetup' | 'reorgDocSpecialParts' | 'reorgDocPresets' | 'reorgSpecialTitle' | 'reorgSpecialBibliography' | 'reorgPartsStructure' | 'reorgPartAssetsOne' | 'reorgPartAssetsMany' | 'reorgAssetsHead' | 'reorgAssetsPartToggle' | 'reorgAssetsAdd' | 'reorgAssetsAddTo' | 'reorgAddMenu' | 'reorgAddNewBoard' | 'reorgAddExistingBoard' | 'reorgAddNewDoc' | 'reorgAddExistingDoc' | 'reorgAddSearchBoards' | 'reorgAddSearchDocs' | 'reorgAddNone' | 'reorgAssetsSort' | 'reorgAssetsSortAz' | 'reorgAssetsSortNew' | 'reorgAssetsSortOld' | 'reorgAssetsSortProject' | 'reorgSourcesDocuments' | 'reorgSourcesImages' | 'reorgSourcesLinked' | 'reorgPlanSplit' | 'reorgAssetsDocList' | 'reorgTextMore' | 'reorgTextSymbols' | 'reorgTextSymbolAria'
  | 'reorgSplitOpen' | 'reorgSplitClose' | 'reorgSplitLabel' | 'reorgSplitGrip' | 'reorgSplitBoardEmpty' | 'reorgSplitNoFreewrite' | 'reorgSplitNoTypewriter'
  // WORKSHOP'S RIGHT SIDE (reorg/split/WorkshopSide.tsx; Nick, Nov 30): the plain panel's one line, until the readers' interface is built
  | 'workshopSoon'
  | 'reorgSplitOpen' | 'reorgSplitClose' | 'reorgSplitFull' | 'reorgFullBack' | 'reorgSplitLabel' | 'reorgSplitGrip' | 'reorgSplitBoardEmpty' | 'reorgSplitViews' | 'reorgSplitZoomIn' | 'reorgSplitZoomOut' | 'reorgSplitZoomFit' | 'reorgSplitNoFreewrite' | 'reorgSplitNoTypewriter'
  // FLUX3 S4 Corridor r2 - Jacked In's exit line, the 4 s nudge and the leave button's accessible name (src/flux3/FluxJackedHints.tsx)
  | 'flux3JackedExit' | 'flux3JackedNudge' | 'flux3JackedLeave' | 'flux3JackedLeaveHint'
  | 'writeLeave'
  // the right-click menus, the "Send to Trash?" dialog, the Settings row and the toasts [deskLexicon §5]
  | 'ctxDelete' | 'ctxDeleteForGood' | 'ctxDeleteBoard' | 'ctxUngroup' | 'deleteDialogTitle' | 'deleteDialogPurgeTitle' | 'deleteDialogCancel' | 'deleteDialogConfirm' | 'deleteDialogConfirmTrash' | 'deleteDialogConfirmRemove' | 'deleteDialogDontAsk'
  | 'ctxEmptyTrash' | 'emptyTrashQuestionOne' | 'emptyTrashQuestionMany' | 'purgedElsewhere' | 'destructiveTypeToGo' | 'destructiveGo'
  // #76: the quiet line while the same page is open in another window (placeholder words until the Wrizors word it), and the line that says both versions were kept after a merge
  | 'samePageElsewhere' | 'samePageKeptBoth'
  // TRUST T2: Settings' "Download everything" and what it says while it works
  | 'settingsDownloadAll' | 'settingsDownloadAllNote' | 'settingsDownloadBusy' | 'settingsDownloadDone' | 'settingsDownloadFailed' | 'settingsDeleteFailed'
  // TUTOR-B (B3 part 2; Fable, Dec 2, 11:14 pm): "Recently saved" under the Tutor's answer, and its line about Search
  | 'tutorRecentTitle' | 'tutorRecentSearch'
  // TRUST T1: the quiet "Saving…" and "Saved" beside the sync notice
  | 'syncSaving' | 'syncSaved'
  // TRUST T3: Settings' "Delete my account"
  | 'settingsDeleteAccount' | 'settingsDeleteWhat' | 'settingsDeleteKeep' | 'settingsDeleteBusy'
  // TUTOR-B D6 (PANEL, Nick, Dec 1, 2:10 pm): Settings' "No AI" switch
  | 'settingsFloatingText'
  | 'settingsNoAi' | 'settingsNoAiNote' | 'settingsFadeMenus' | 'settingsOfferNames' | 'settingsHeadWriting' | 'settingsHeadAi' | 'settingsHeadPages' | 'settingsYourAccount' | 'settingsNoErasing' | 'nameOfferKeys' | 'settingsRailNames' | 'backBoxTo' | 'backBoxLast' | 'backBoxBoard'
  // TUTOR-B (Nick, Dec 1, 3:26 pm; Fable, Dec 2, 5:03 am): the AI's history, kept feedback and saving a talk
  | 'tutorKeptMark' | 'tutorKeptDelete' | 'tutorSaveTalk' | 'tutorSaveToPlan' | 'tutorSaveToSources' | 'tutorSavedNote' | 'tutorYouName'
  // TUTOR-B (Fable, Dec 2, 2:15 am): the "how this was written" note and its preview
  | 'howWrittenTitle' | 'howWrittenStarted' | 'howWrittenImported' | 'howWrittenChanged' | 'howWrittenSittings' | 'howWrittenStruck' | 'howWrittenOwn' | 'howWrittenLimit' | 'howWrittenOwnAsk' | 'howWrittenClose'
  | 'settingsAskBeforeDelete' | 'toastCardDeleted' | 'toastCardRestored' | 'trashCardBadge'
  // the Grafts / Links tab: the selected card's connections, each with an X that asks first [deskLexicon §6]
  | 'linksRemoveTitle' | 'linksRemoveAria' | 'linksKindPage' | 'linksKindBoard' | 'linksKindCard'
  // BIG PROJECTS STEP 3 - Grafts across places and the graft doors (docs/plans/big-projects.md step 3; mockup cursor/graft-doors-mockup @ c4f34eb0)
  | 'graftAdd' | 'graftSearch' | 'graftConnectedTo' | 'graftGroupCards' | 'graftGroupSources' | 'graftGroupBoards' | 'graftGroupPages' | 'graftSharedTags'
  | 'graftPlanBoard' | 'graftPlanCardsOne' | 'graftPlanCardsMany' | 'graftHideAria' | 'graftHiddenLine' | 'graftRemovedLine' | 'graftUndo' | 'graftCameFrom' | 'graftDock' | 'graftDockAria' | 'linkDockCloseAria' | 'linkDockUndock' | 'linkDockGone'
  | 'boardHandCount' | 'boardHandDeleted' | 'boardHandTrashAsk' | 'boardHandPurgeAsk' | 'boardGroup'
  | 'boardPictureSome'
  | 'graftKnobTip' | 'graftPairedPage' | 'graftNoBoards'
  // TU1 S2/S3/S4/S5 — the Tutor (components/Tutor.tsx), the sliver's own
  // mirror on the paper's right edge. One seam, all of the Tutor's static
  // chrome — the lenses' own DYNAMIC observation text (Consistency's
  // "X / Y both appear.", Structure's home/membership lines, nudge
  // sentences) is composed in code from real page data and cannot be a
  // flat lexicon lookup; only the surrounding labels/disclosures live here.
  | 'tutorOpen' | 'tutorClose' | 'tutorTitle'
  // PHASE 1 (S3) - the right drawer's tab row. 'drawerLinks' is the per-theme word that replaces "Connections" (Arbor: Grafts, Flux: Links).
  | 'tutorTabTutor' | 'drawerLinks' | 'drawerRightTabsLabel' | 'drawerBoardTabsLabel'
  | 'tutorDockClose'
  | 'tutorLensConsistency' | 'tutorLensStructure' | 'tutorLensFragments'
  | 'tutorLensConsistencyEmpty' | 'tutorLensFragmentsEmpty' | 'tutorLensFragmentsNote'
  // TU5 S3 — the book's Bible (L4): section header, a one-line note, empty
  // state, the add-input placeholder + button, and the per-fact
  // edit/delete/save/cancel affordances. All writer-facing chrome, all here.
  | 'tutorBibleTitle' | 'tutorBibleEmpty'
  | 'tutorBibleAddPlaceholder' | 'tutorBibleAdd'
  | 'tutorBibleEdit' | 'tutorBibleDelete' | 'tutorBibleSave' | 'tutorBibleCancel'
  // TUTOR item 7 step 1 — the Tutor's notes on file (components/TutorNotes.tsx): section words, the four kinds, her yes/no on a proposal, the one wipe confirm.
  | 'tutorNotesTitle' | 'tutorNotesNote' | 'tutorNotesEmpty' | 'tutorNotesLoading' | 'tutorNotesError' | 'tutorNotesFailed'
  | 'tutorNotesAddPlaceholder' | 'tutorNotesKindLabel'
  | 'tutorNotesKindTendency' | 'tutorNotesKindInterest' | 'tutorNotesKindBlocker' | 'tutorNotesKindGoal'
  | 'tutorNotesProposed' | 'tutorNotesYes' | 'tutorNotesNo'
  | 'tutorNotesWipe' | 'tutorNotesWipeAsk' | 'tutorNotesWipeYes'
  | 'tutorConversationTitle' | 'tutorConversationPlaceholder' | 'tutorConversationSend'
  | 'tutorConversationEmpty' | 'tutorConversationSending'
  | 'tutorConversationOffline' | 'tutorConversationError'
  | 'tutorConversationUnborn'
  // the Free Write roster's preset labels are strings of record; the fourth member is the composer taking focus, so it has no string [deskLexicon §7]
  | 'tutorFreeWriteRoster' | 'tutorFreeWritePrompt' | 'tutorFreeWriteUnblock'
  | 'tutorFreeWriteTips' | 'tutorFreeWriteRefill'
  // the Draft roster's four asks are strings of record, asserted byte-exact (item84b.mjs); tutorDraftAskStretch's own words name what its wire sends [deskLexicon §8]
  | 'tutorDraftRoster' | 'tutorDraftAskDrag' | 'tutorDraftAskLoadBearing'
  | 'tutorDraftAskThreadSlip' | 'tutorDraftAskStretch' | 'tutorDraftAskStretchLabel'
  | 'tutorDraftStretchNeedsSelection' | 'tutorSelectionTruncated'
  | 'tutorDisclosureTitle' | 'tutorDisclosureBody' | 'tutorDisclosureAck'
  // the disclosure's v2 body, kept beside the later versions as their history [deskLexicon §9]
  | 'tutorDisclosureBodyV2'
  // the disclosure's v3 body: v2 plus the writer's Bible as a third traveler [deskLexicon §10]
  | 'tutorDisclosureBodyV3'
  // the disclosure's v4 body, rendered above v3 (v3 stands verbatim beneath it, unedited) [deskLexicon §11]
  | 'settingsFreePrompts' | 'fbOnPage' | 'fbTitle' | 'fbAsk' | 'fbAskNote' | 'fbReadyReader' | 'fbReadyFacts' | 'fbReadySlow' | 'fbOwn' | 'fbChecks' | 'fbChecksSub' | 'fbKeeps' | 'fbFactsOne' | 'fbFactsMany'
  | 'tutorDisclosureBodyV4'
  // the agreement before her first send, and the line under Ask [components/TutorAgree.tsx]
  | 'tutorAgreeLine' | 'tutorAgreeYes' | 'tutorMadeByAi'
  // TU2 S2 — the listener's own honesty line: shown in the panel's quiet
  // UI copy whenever a send's delta had to be tail-capped (the model's
  // own copy of that same honesty travels in the delta block's plain-data
  // header text instead — that one is not writer-facing chrome and so
  // does NOT route through this lexicon, per the brief's own distinction).
  | 'tutorDeltaTruncated' | 'tutorReadNothingNew' | 'tutorReadWhole' | 'tutorReadNew' | 'tutorReadNewOne' | 'tutorReadChosen' | 'tutorReadChosenAndNew'
  // TU2 S5 — the session meter's own foot-of-panel line (Tutor.tsx, one
  // quiet line after each model reply, fading ~4s — see that file's own
  // header comment). 'tutorMeterTurnCost'/'tutorMeterSessionTotal' are the
  // two labels used when the just-used model has a cost-table entry
  // (store/tutorCostEstimates.ts); 'tutorMeterTokensOnly' is the honest
  // fallback label when it does not — raw token counts, never an invented
  // dollar figure, per the brief's own words. 'tutorMeterTokensUnit'
  // mirrors 'goalUnitLines' above (a bare, reusable unit word, not a full
  // sentence) rather than baking "tokens" into every label string.
  | 'tutorMeterTurnCost' | 'tutorMeterSessionTotal' | 'tutorMeterTokensOnly' | 'tutorMeterTokensUnit'
  // FX6 S2 — the doors. (a) The cascade's Page section (CascadePanels.tsx's
  // PagePanel) gains an unmissable "New Page" action at its head —
  // 'cascadePageNewPage' — a SEPARATE door from the pre-existing Journal-
  // category one (cascadeJournalNewPage above); 'cascadePlanJustAPage' is
  // the quiet one-line pointer at it from the Plan panel's no-project
  // branch (S2c). (b) The Board's own hand tools (Sliver.tsx's 'board'
  // section) gain a second tool alongside the existing Add card
  // ('boardNewPageCard'): a real page, created AND pinned to this board in
  // one act. 'boardCanvasEmpty' is the empty board's own quiet one-line
  // pointer at both board-side tools (S2c).
  | 'syncTooLargeOne' | 'syncTooLargeMany'
  // a local write failure, by which of three states it is, plus the one-time near-full heads-up [deskLexicon §12]
  | 'syncStorageFullPending' | 'syncStorageFullSynced' | 'syncStorageFullAnon'
  | 'syncStorageNearFull' | 'syncStorageNearFullAnon'
  // ITEM 224(a), SYNC INTEGRITY — a record the server itself refused to
  // store (not a size problem); kept dirty, retried, and named here.
  | 'syncRejectedOne' | 'syncRejectedMany'
  // B10.1 - the safety net's diagnostic (counts only) and the stale-client banner.
  | 'syncPullShort' | 'staleClientBody' | 'staleClientReload'
  // LOGOUT SAFETY — a sign-out refused while records have not reached the account, and its second step.
  | 'logoutBlockedBody' | 'logoutBlockedRejected' | 'logoutStay' | 'logoutAnyway' | 'logoutAnywayConfirm' | 'logoutAnywayBack'
  | 'logoutBlockedBodyOne' | 'logoutAnywayOne' | 'logoutAnywayConfirmOne' | 'logoutSigningOut'
  | 'cascadePageNewPage' | 'boardNewPageCard'
  // ITEM 83 M3 (R6) — the Page drawer's PAGE SETUP zone: the sheet's own
  // dimension (margins, leading, numbers, headers, footers), as opposed to
  // Revise's face+size, which is the page's VOICE (the F5 split). Every
  // string here is themable by construction — a literal in JSX would be
  // invisible to Flux and to every register after it (§1.4).
  | 'pageSetupHeading' | 'pageSetupMargins' | 'pageSetupMarginsNormal'
  | 'pageSetupMarginsNarrow' | 'pageSetupMarginsWide' | 'pageSetupLineSpacing'
  | 'pageSetupNumbers' | 'verseLineNumbers' | 'pageSetupNumbersPlacementBottomCenter'
  | 'pageSetupNumbersPlacementBottomRight' | 'pageSetupNumbersPlacementTopRight'
  | 'pageSetupHeaders' | 'pageSetupFooters' | 'pageSetupHeaderText'
  | 'pageSetupFooterText' | 'pageSetupSaveDefaults' | 'pageSetupSavedDefaults'
  | 'pageSetupOn' | 'pageSetupOff' | 'pageSetupExportNote' | 'scriptLayoutNote'
  // ITEM 83 M4 — STYLING (R1), the Typewriter menu (R3, names per F1's
  // default), and the three-instrument foot (R5/R12).
  | 'stylingHeading' | 'stylingOpen' | 'stylingClose' | 'stylingBold' | 'stylingItalic' | 'stylingUnderline'
  | 'stylingStrike'
  // card-close-x - the card pop-up's corner X: its accessible name.
  | 'boardPopupClose'
  | 'twForwardLock'
  | 'twLineFade'
  | 'twPageScroll'
  // ITEM 83 M5 (R4/DR3) — Draft's grown roster and its conversion verb.
  | 'draftHeading' | 'draftHeadingUp' | 'draftHeadingDown' | 'draftBullet' | 'draftBulletCircle' | 'draftBulletSquare' | 'draftBulletStyles' | 'draftListBullets' | 'draftListNumbers' | 'draftListNumbersHead' | 'draftListLevelsHead' | 'draftListStartAt' | 'draftListCarry' | 'draftListStartUp' | 'draftListStartDown' | 'draftBulletDash' | 'draftBulletArrow' | 'draftBulletTick' | 'draftListBulletsHead' | 'draftQuote' | 'draftIndent' | 'draftOutdent' | 'draftSpacing'
  | 'railTemplates' | 'templateOutline' | 'templateBibliography' | 'templateTitlePage' | 'templateBlank' | 'templateScreenplay' | 'templateOpenedNewBack'
  | 'helpOutline' | 'helpTitlePage' | 'helpTemplateBlank' | 'helpTemplateScreenplay' | 'helpTemplateBibliography'
  | 'comingSoon' | 'railTypeface' | 'goalUnitWords' | 'railPageKind'
  // PHASE 1 - the Actions section of the left drawer.
  | 'railActions' | 'actionTags' | 'actionCopy' | 'actionDelete' | 'actionHeaderFooter' | 'actionTagRemove'
  | 'footSettings' | 'footMenuTypewriter' | 'footMenuProgress' | 'footMenuFlicker'
  // PHASE 1 (S4) - the two mode toggles beside the drawer's "..." button. Their names are what a screen reader hears; on/off is aria-pressed.
  | 'modeToggleTypewriter' | 'modeToggleProgress' | 'formatLockedByTypewriter'
  | 'draftAlignment' | 'draftAlignLeft' | 'draftAlignCenter' | 'draftAlignRight'
  // ITEM 207 — the Type control's accessible names. NO visible captions: his law is a strip menu with the fewest marks,
  // so each control's name lives in its aria-label, never as helper text.
  | 'typeGroup' | 'typeFace' | 'typeSmaller' | 'typeLarger' | 'typeSize' | 'typeSizeWord'
  // FONT-SPAN - the Typeface section's two scopes (the approved font-choices mockup)
  | 'typeScope' | 'typeScopeSelection' | 'typeScopeWholeDocument' | 'typeScopeWholeCard'
  // the page's declared kind and its style guide; the two sub-labels say which control describes the page and which acts on it [deskLexicon §13]
  | 'structureStyleGuideLabel'
  | 'kindNormal' | 'kindScreenplay' | 'kindResearch'
  | 'styleGuideMla' | 'styleGuideApa' | 'styleGuideChicago' | 'styleGuideAp'
  | 'reorgTextLines' | 'reorgEyeHidden' | 'reorgEyeShown'
  // THE TEXT MENU (EXPORT, Dec 25)
  | 'reorgMoreTools' | 'reorgMoreLists' | 'reorgMoreCount' | 'reorgPageLetter' | 'reorgSceneBreak' | 'reorgAaQuote' | 'reorgClearFormat' | 'reorgHeadings' | 'settingsNoErasing'
  // HER MARKS (Marks tip 1, Dec 23): the list at the head of Feedback, its colours and its eye
  | 'figuresHead' | 'figuresOnPage' | 'figuresNone'
  | 'figuresPicture' | 'figuresAnother' | 'figuresCaption' | 'figuresAlt' | 'figuresAltFor' | 'figuresAltHint' | 'figuresNote' | 'figuresNoteHint' | 'figuresWidth' | 'figuresFull' | 'figuresTwoThirds' | 'figuresHalf' | 'figuresBack' | 'figuresUp' | 'figuresDown' | 'figuresRemove' | 'figuresOpen'
  | 'figuresTable' | 'figuresRow' | 'figuresColumn' | 'figuresHeadRow' | 'figuresRowAbove' | 'figuresRowBelow' | 'figuresColLeft' | 'figuresColRight' | 'figuresDeleteRow' | 'figuresDeleteCol' | 'figuresTableHint' | 'figuresNoteTableHint'
  | 'figuresMoved' | 'figuresMovedSay' | 'figuresMovedSayOne' | 'figuresChangeAll' | 'figuresLeave'
  // THE CHART FROM THE FIGURES TAB (Figures tip 4, FIX)
  | 'figuresChart' | 'figuresFigure' | 'chartBars' | 'chartLine' | 'chartPie' | 'chartDots' | 'chartColours' | 'chartAllEight' | 'chartInkBlue' | 'chartClay' | 'chartPine' | 'chartOchre' | 'chartPlum' | 'chartSea' | 'chartMadder' | 'chartHeather' | 'chartInk' | 'chartOwnColour' | 'chartName' | 'chartNumber' | 'chartHint' | 'chartCaptionHint' | 'chartHere' | 'chartEightAtMost' | 'chartNoNegative'
  | 'marksHead' | 'marksBlue' | 'marksRose' | 'marksStone' | 'marksComment' | 'marksCommentDelete' | 'marksChip' | 'marksShow' | 'marksHide' | 'marksBin' | 'marksNone' | 'marksAtCap' | 'marksGoneNote' | 'marksOthers' | 'marksClose' | 'marksBoxLabel' | 'marksMoreLabel'
  | 'reorgTypeLabel' | 'reorgTypeBlank' | 'reorgTypeStory' | 'reorgTypePoem' | 'reorgTypePaper' | 'reorgTypeWork' | 'reorgTypeArticle' | 'reorgMiddleTabLabel' | 'reorgMiddleNames' | 'reorgMiddleFigures'
  | 'styleNumbersOff' | 'styleNumbersFoot' | 'styleNumbersHead' | 'reorgStyleSetBy' | 'reorgStyleSetByChanged' | 'reorgStyleChange' | 'reorgStyleBackTo' | 'reorgStyleSays'
  // ITEM 83 M6 (R13.ii) — the board's Place-page list. The heading is a VERB
  // PHRASE by S13's precedent: a bare noun list in a drawer reproduces the
  // GO-versus-PUT confusion the Places redesign exists to close.
  // ITEM 170 — the list became the way to OPEN a page, so its heading names
  // what the list IS; the put it still offers is named by its own verb.
  | 'openPagesSort' | 'openPagesMore' | 'openPagesPlace'
  // BIG PROJECTS 1a - the place block, the switcher and the Pages pop-out (Arbor words; Flux follows in its own words pass).
  | 'sectionsHeading' | 'sectionsOrder' | 'sectionsNewSet' | 'sectionsNewSetName' | 'sectionsPresets'
  | 'sectionsNewBoard' | 'sectionsEmptyBoards'
  // FLUX V2 - the top drawer's display word (Arbor: its own name; Flux: Root, only while the name is still the default).
  | 'placeRootName'
  | 'sectionsMoved' | 'sectionsUndo' | 'sectionsTakeOut' | 'sectionsEmpty' | 'sectionsReorder'
  | 'switcherHeading' | 'switcherDrawers' | 'switcherJournals' | 'switcherNewDrawer' | 'switcherNewDrawerName' | 'switcherUnsorted'
  // ITEM 83 M7 (PP1) — the Home zone's heading, which until now existed only
  // as an aria-label the eye could not hear.
  // the Trash board's own terms; system boards name their own home (describePageHome knows nothing of them) [deskLexicon §14]
  | 'drawerPlaceTrash' | 'cascadeTrashOpen' | 'boardRestore'
  | 'boardHomeLabelJournal' | 'boardHomeLabelTrash'
  // B2 S1/S2 — the Shelf Board (the third system Board, B1's own laws
  // reused by the same code paths). 'boardHomeLabelShelf' joins the
  // Journal/Trash pair above; 'shelfBoardEmpty' is the Shelf's own quiet
  // one-line empty state (S2's own words — "one quiet fact," not the
  // ordinary board's tool-naming empty line, which would name tools the
  // Shelf structurally never has). 'boardPinToBoard' is the Shelf's own
  // selected-card action (reuses PinToBoardSheet verbatim; the label
  // mirrors 'pageFacePin' — same verb, a second doorway to it).
  | 'boardHomeLabelShelf' | 'shelfBoardEmpty' | 'trashBoardEmpty'
  // B2 S5 gave the Board's Add flow "Existing page…" beside FX6's New page
  // card. (The Page pop-out's own "New Journal Entry" action, added here by
  // B2 S5, was RETIRED by FX15 S3 — dead SV6 vocabulary; see CascadePanels.)
  | 'boardAddExistingPage'
  // B2 S4 — the Places panel: a Home zone (single-select) + a Boards zone
  // (true checkboxes), superseding the old "Add to…" Moves flow's single-
  // page doorway from the Page pop-out (A16 verbatim: checkboxes write
  // ONLY membership; only the Home zone's own explicit act writes
  // projectId; nothing ever writes origin).
  | 'placesTitle' | 'placesHomeZoneLabel' | 'placesLoose'
  | 'placesNewDrawer' | 'placesNewDrawerPlaceholder' | 'placesNewDrawerCreate' | 'placesNewDrawerCancel'
  | 'placesBoardsTitle' | 'placesBoardsZoneLabel' | 'placesBoardsEmpty'
  // B2 S7 — the Drawers panel (A17's chrome): a large-tile cascade panel,
  // never a route. Tiles carry a title + an abstract kind mark only (no
  // counts/badges/timestamps) — 'drawersKindBoard'/'drawersKindDoc' name
  // the mark for assistive tech (aria-label), not visible text.
  // 'drawersLooseGroup' labels the loose-docs cluster; the Shelf's own
  // first tile and each project's own cluster header both read their OWN
  // title (a proper noun — not lexicon vocabulary).
  // the Drawer terms: key names stay (internal ids), string values carry the writer's word [deskLexicon §15]
  | 'createDrawerEyebrow' | 'createDrawerTitleLabel'
  // B3 S1 — the deck engine's own chrome (components/DeckWizard.tsx): the
  // two doors' own labels, the library step, the room headings, and the
  // "Start Here" hint (R6's own wayfinding mark). Every deck NAME/prompt/
  // option/card string lives in its own dedicated block below (one per
  // deck, in catalog order) — this block is only the engine's shared frame.
  | 'deckWizardStartFromDeck' | 'deckWizardFromDeck' | 'deckWizardChooseTitle'
  | 'deckWizardBack' | 'deckWizardCancel' | 'deckWizardContinue' | 'deckWizardClose'
  | 'deckStartHereLabel'
  | 'deckRoomFiction' | 'deckRoomSpeculative' | 'deckRoomScreen'
  | 'deckRoomAcademy' | 'deckRoomBusiness' | 'deckRoomNewsroom'
  // B3 S2 — the seven decks' own names (the library's one-line-each roster).
  | 'deckNameThreeAct' | 'deckNameWorldbuilding' | 'deckNameFeatureScreenplay'
  | 'deckNameThesis' | 'deckNameGrant' | 'deckNameFeatureStory' | 'deckNameCharacterStudy'
  // B3 S2 — Three-Act Structure (decks/library/threeAct.ts): wizard (novel/
  // novella/short story, dealing proportionately per that file's own
  // header comment) + the nine beat cards' own title/one-line-prompt pairs.
  | 'deckThreeActQPrompt' | 'deckThreeActOptNovel' | 'deckThreeActOptNovella' | 'deckThreeActOptShortStory'
  | 'deckThreeActHookTitle' | 'deckThreeActHookBody'
  | 'deckThreeActIncitingTitle' | 'deckThreeActIncitingBody'
  | 'deckThreeActThresholdTitle' | 'deckThreeActThresholdBody'
  | 'deckThreeActComplicationsTitle' | 'deckThreeActComplicationsBody'
  | 'deckThreeActMidpointTitle' | 'deckThreeActMidpointBody'
  | 'deckThreeActDarkestTitle' | 'deckThreeActDarkestBody'
  | 'deckThreeActClimaxTitle' | 'deckThreeActClimaxBody'
  | 'deckThreeActResolutionTitle' | 'deckThreeActResolutionBody'
  | 'deckThreeActFinalImageTitle' | 'deckThreeActFinalImageBody'
  // B3 S2 — Worldbuilding (decks/library/worldbuilding.ts): wizard (fantasy/
  // SF/other) tunes the Rules card's own prompt only (catalog's own
  // wording) — the other six cards' prompts are genre-agnostic.
  | 'deckWorldbuildingQPrompt' | 'deckWorldbuildingOptFantasy' | 'deckWorldbuildingOptSF' | 'deckWorldbuildingOptOther'
  | 'deckWorldbuildingRulesTitle'
  | 'deckWorldbuildingRulesBodyFantasy' | 'deckWorldbuildingRulesBodySF' | 'deckWorldbuildingRulesBodyOther'
  | 'deckWorldbuildingHistoryTitle' | 'deckWorldbuildingHistoryBody'
  | 'deckWorldbuildingPlacesTitle' | 'deckWorldbuildingPlacesBody'
  | 'deckWorldbuildingCulturesTitle' | 'deckWorldbuildingCulturesBody'
  | 'deckWorldbuildingPowerTitle' | 'deckWorldbuildingPowerBody'
  | 'deckWorldbuildingLanguageTitle' | 'deckWorldbuildingLanguageBody'
  | 'deckWorldbuildingIcebergTitle' | 'deckWorldbuildingIcebergBody'
  // B3 S2 — Feature Screenplay (decks/library/featureScreenplay.ts): Save
  // the Cat's 15, always dealt regardless of the wizard's own feature/pilot
  // answer — picking Pilot only surfaces `deckScreenplayPilotNote` inline
  // (routes pilot-seekers onward in COPY ONLY, per this ticket's brief; the
  // TV Pilot deck itself is a second-wave non-goal).
  | 'deckScreenplayQPrompt' | 'deckScreenplayOptFeature' | 'deckScreenplayOptPilot' | 'deckScreenplayPilotNote'
  | 'deckScreenplayOpeningImageTitle' | 'deckScreenplayOpeningImageBody'
  | 'deckScreenplayThemeStatedTitle' | 'deckScreenplayThemeStatedBody'
  | 'deckScreenplaySetupTitle' | 'deckScreenplaySetupBody'
  | 'deckScreenplayCatalystTitle' | 'deckScreenplayCatalystBody'
  | 'deckScreenplayDebateTitle' | 'deckScreenplayDebateBody'
  | 'deckScreenplayBreakTwoTitle' | 'deckScreenplayBreakTwoBody'
  | 'deckScreenplayBStoryTitle' | 'deckScreenplayBStoryBody'
  | 'deckScreenplayFunGamesTitle' | 'deckScreenplayFunGamesBody'
  | 'deckScreenplayMidpointTitle' | 'deckScreenplayMidpointBody'
  | 'deckScreenplayBadGuysTitle' | 'deckScreenplayBadGuysBody'
  | 'deckScreenplayAllIsLostTitle' | 'deckScreenplayAllIsLostBody'
  | 'deckScreenplayDarkNightTitle' | 'deckScreenplayDarkNightBody'
  | 'deckScreenplayBreakThreeTitle' | 'deckScreenplayBreakThreeBody'
  | 'deckScreenplayFinaleTitle' | 'deckScreenplayFinaleBody'
  | 'deckScreenplayFinalImageTitle' | 'deckScreenplayFinalImageBody'
  // B3 S2 — Thesis / Dissertation (decks/library/thesis.ts): wizard
  // (humanities/sciences) — five base cards always deal; the sciences
  // branch swaps the four generic chapter cards for IMRaD chapter shapes
  // (catalog's own wording), same total count either way.
  | 'deckThesisQPrompt' | 'deckThesisOptHumanities' | 'deckThesisOptSciences'
  | 'deckThesisQuestionTitle' | 'deckThesisQuestionBody'
  | 'deckThesisLitReviewTitle' | 'deckThesisLitReviewBody'
  | 'deckThesisMethodologyTitle' | 'deckThesisMethodologyBody'
  | 'deckThesisEvidenceTitle' | 'deckThesisEvidenceBody'
  | 'deckThesisCitationTitle' | 'deckThesisCitationBody'
  | 'deckThesisChapterOneTitle' | 'deckThesisChapterOneBody'
  | 'deckThesisChapterTwoTitle' | 'deckThesisChapterTwoBody'
  | 'deckThesisChapterThreeTitle' | 'deckThesisChapterThreeBody'
  | 'deckThesisConclusionTitle' | 'deckThesisConclusionBody'
  | 'deckThesisIntroTitle' | 'deckThesisIntroBody'
  | 'deckThesisMethodsTitle' | 'deckThesisMethodsBody'
  | 'deckThesisResultsTitle' | 'deckThesisResultsBody'
  | 'deckThesisDiscussionTitle' | 'deckThesisDiscussionBody'
  // B3 S2 — Grant Application (decks/library/grant.ts): the catalog names
  // no wizard for this deck (Law 5 still requires one) — a light funder-
  // type question tunes only the Funder Alignment card's own prompt.
  | 'deckGrantQPrompt' | 'deckGrantOptFoundation' | 'deckGrantOptGovernment' | 'deckGrantOptCorporate'
  | 'deckGrantNeedTitle' | 'deckGrantNeedBody'
  | 'deckGrantObjectivesTitle' | 'deckGrantObjectivesBody'
  | 'deckGrantMethodsTitle' | 'deckGrantMethodsBody'
  | 'deckGrantEvaluationTitle' | 'deckGrantEvaluationBody'
  | 'deckGrantBudgetTitle' | 'deckGrantBudgetBody'
  | 'deckGrantAlignmentTitle'
  | 'deckGrantAlignmentBodyFoundation' | 'deckGrantAlignmentBodyGovernment' | 'deckGrantAlignmentBodyCorporate'
  // B3 S2 — Feature Story (decks/library/featureStory.ts): same pattern as
  // Grant — a light feature-type question tunes only the Nut Graf prompt.
  | 'deckFeatureStoryQPrompt' | 'deckFeatureStoryOptProfile' | 'deckFeatureStoryOptTrend' | 'deckFeatureStoryOptInvestigative'
  | 'deckFeatureStoryNutGrafTitle'
  | 'deckFeatureStoryNutGrafBodyProfile' | 'deckFeatureStoryNutGrafBodyTrend' | 'deckFeatureStoryNutGrafBodyInvestigative'
  | 'deckFeatureStoryLedeATitle' | 'deckFeatureStoryLedeABody'
  | 'deckFeatureStoryLedeBTitle' | 'deckFeatureStoryLedeBBody'
  | 'deckFeatureStoryLedeCTitle' | 'deckFeatureStoryLedeCBody'
  | 'deckFeatureStorySourceOneTitle' | 'deckFeatureStorySourceOneBody'
  | 'deckFeatureStorySourceTwoTitle' | 'deckFeatureStorySourceTwoBody'
  | 'deckFeatureStorySceneOneTitle' | 'deckFeatureStorySceneOneBody'
  | 'deckFeatureStorySceneTwoTitle' | 'deckFeatureStorySceneTwoBody'
  | 'deckFeatureStoryKickerATitle' | 'deckFeatureStoryKickerABody'
  | 'deckFeatureStoryKickerBTitle' | 'deckFeatureStoryKickerBBody'
  // Character Study: dealt pre-threaded (connection boxes); per character the four self-card types; one Relationship card per adjacent pair [deskLexicon §16]
  | 'deckCharacterStudyQPrompt' | 'deckCharacterStudyOptTwo' | 'deckCharacterStudyOptThree' | 'deckCharacterStudyOptFour'
  | 'deckCharacterStudyLabel'
  // the Tier 1 decks' chrome (names, wizard prompts, step titles); questions, "?" sentences and examples are deck content (decks/content.ts), not lexicon [deskLexicon §17]
  | 'deckNameHeroJourney' | 'deckNameStoryCircle' | 'deckNameSceneSequel' | 'deckNameArgumentEssay'
  | 'deckNameResearchPaper' | 'deckNameBusinessProposal' | 'deckNameFromMyPages' | 'deckRoomEvery'
  | 'deckHeroQPrompt' | 'deckHeroOptNovel' | 'deckHeroOptShortStory' | 'deckSceneSequelQPrompt'
  | 'deckSceneSequelOptOne' | 'deckSceneSequelOptThree' | 'deckSceneSequelOptFive' | 'deckSceneSequelLabel'
  | 'deckArgumentQPrompt' | 'deckArgumentOptShort' | 'deckArgumentOptFull' | 'deckScreenplayOptNovel'
  | 'deckHeroOrdinaryWorldTitle' | 'deckHeroCallTitle' | 'deckHeroRefusalTitle' | 'deckHeroMentorTitle'
  | 'deckHeroThresholdTitle' | 'deckHeroTestsTitle' | 'deckHeroApproachTitle' | 'deckHeroOrdealTitle'
  | 'deckHeroRewardTitle' | 'deckHeroRoadBackTitle' | 'deckHeroResurrectionTitle' | 'deckHeroReturnTitle'
  | 'deckCircleYouTitle' | 'deckCircleNeedTitle' | 'deckCircleGoTitle' | 'deckCircleSearchTitle'
  | 'deckCircleFindTitle' | 'deckCircleTakeTitle' | 'deckCircleReturnTitle' | 'deckCircleChangeTitle'
  | 'deckSceneSequelGoalTitle' | 'deckSceneSequelConflictTitle' | 'deckSceneSequelDisasterTitle' | 'deckSceneSequelReactionTitle'
  | 'deckSceneSequelDilemmaTitle' | 'deckSceneSequelDecisionTitle' | 'deckArgumentClaimTitle' | 'deckArgumentCounterclaimTitle'
  | 'deckArgumentEvidence1Title' | 'deckArgumentEvidence2Title' | 'deckArgumentEvidence3Title' | 'deckArgumentSynthesisTitle'
  | 'deckArgumentSoWhatTitle' | 'deckImradIntroductionTitle' | 'deckImradMethodsTitle' | 'deckImradResultsTitle'
  | 'deckImradDiscussionTitle' | 'deckImradAbstractTitle' | 'deckProposalProblemTitle' | 'deckProposalSolutionTitle'
  | 'deckProposalMarketTitle' | 'deckProposalAskTitle' | 'deckProposalTimelineTitle' | 'deckProposalBudgetTitle'
  | 'deckProposalObjectionsTitle'
  // W3 - the step '?' (components/StepHelp.tsx): its glyph, its 'more' (hands the question to the Tutor) and the ask it stages.
  | 'deckStepHelpGlyph' | 'deckStepHelpMore' | 'deckStepHelpLabel' | 'deckStepHelpAsk'
  // W3 - From my pages' page step in the deck wizard (components/DeckWizard.tsx): its prompt, its deal button, and the line when there is nothing to pick.
  | 'deckFromMyPagesQPrompt' | 'deckFromMyPagesDeal' | 'deckFromMyPagesNone'
  // PRESETS-B item 4: the eight new decks
  | 'deckNameRelationshipMap'
  | 'deckRelationshipMapQPrompt'
  | 'deckRelationshipMapOptThree'
  | 'deckRelationshipMapOptFour'
  | 'deckRelationshipMapOptFive'
  | 'deckRelationshipMapPersonTitle'
  | 'deckRelationshipMapTieTitle'
  | 'deckNoteRelationshipMapLine'
  | 'deckNoteRelationshipMapDoes'
  | 'deckNameTimeline'
  | 'deckTimelineQPrompt'
  | 'deckTimelineOptThree'
  | 'deckTimelineOptFive'
  | 'deckTimelineOptSeven'
  | 'deckTimelineEventTitle'
  | 'deckNoteTimelineLine'
  | 'deckNoteTimelineDoes'
  | 'deckNameLiteratureMap'
  | 'deckLiteratureMapQPrompt'
  | 'deckLiteratureMapOptThree'
  | 'deckLiteratureMapOptFour'
  | 'deckLiteratureMapOptFive'
  | 'deckLiteratureMapThemeTitle'
  | 'deckNoteLiteratureMapLine'
  | 'deckNoteLiteratureMapDoes'
  | 'deckNameNarrowMyQuestion'
  | 'deckNarrowMyQuestionTopicTitle'
  | 'deckNarrowMyQuestionCuriousTitle'
  | 'deckNarrowMyQuestionWhoCaresTitle'
  | 'deckNarrowMyQuestionOneQuestionTitle'
  | 'deckNarrowMyQuestionFindOutTitle'
  | 'deckNoteNarrowMyQuestionLine'
  | 'deckNoteNarrowMyQuestionDoes'
  | 'deckNamePitchStory'
  | 'deckPitchStoryProblemTitle'
  | 'deckPitchStoryWhyNowTitle'
  | 'deckPitchStorySolutionTitle'
  | 'deckPitchStoryProofTitle'
  | 'deckPitchStoryAskTitle'
  | 'deckNotePitchStoryLine'
  | 'deckNotePitchStoryDoes'
  | 'deckNameLogicModel'
  | 'deckLogicModelInputsTitle'
  | 'deckLogicModelActivitiesTitle'
  | 'deckLogicModelOutputsTitle'
  | 'deckLogicModelOutcomesTitle'
  | 'deckLogicModelImpactTitle'
  | 'deckNoteLogicModelLine'
  | 'deckNoteLogicModelDoes'
  | 'deckNameInterviewNotes'
  | 'deckInterviewNotesQPrompt'
  | 'deckInterviewNotesOptTwo'
  | 'deckInterviewNotesOptThree'
  | 'deckInterviewNotesOptFour'
  | 'deckInterviewNotesInterviewTitle'
  | 'deckNoteInterviewNotesLine'
  | 'deckNoteInterviewNotesDoes'
  | 'deckNameMemoryMap'
  | 'deckMemoryMapQPrompt'
  | 'deckMemoryMapOptThree'
  | 'deckMemoryMapOptFive'
  | 'deckMemoryMapOptSeven'
  | 'deckMemoryMapMemoryTitle'
  | 'deckNoteMemoryMapLine'
  | 'deckNoteMemoryMapDoes'
  | 'deckNameSourceMap'
  | 'deckSourceMapQPrompt'
  | 'deckSourceMapOptThree'
  | 'deckSourceMapOptFour'
  | 'deckSourceMapOptFive'
  | 'deckSourceMapSourceTitle'
  | 'deckNoteSourceMapLine'
  | 'deckNoteSourceMapDoes'
  | 'deckNameFactCheckLedger'
  | 'deckFactCheckLedgerQPrompt'
  | 'deckFactCheckLedgerOptThree'
  | 'deckFactCheckLedgerOptFive'
  | 'deckFactCheckLedgerOptSeven'
  | 'deckFactCheckLedgerClaimTitle'
  | 'deckNoteFactCheckLedgerLine'
  | 'deckNoteFactCheckLedgerDoes'
  | 'deckNameCollectionOrder'
  | 'deckNoteCollectionOrderLine'
  | 'deckNoteCollectionOrderDoes'
  | 'deckNoteCollectionOrderQuestion'
  | 'deckNameImageBank'
  | 'deckImageBankQPrompt'
  | 'deckImageBankOptThree'
  | 'deckImageBankOptFive'
  | 'deckImageBankOptSeven'
  | 'deckImageBankImageTitle'
  | 'deckNoteImageBankLine'
  | 'deckNoteImageBankDoes'
  | 'deckNameComparableBooks'
  | 'deckComparableBooksQPrompt'
  | 'deckComparableBooksOptThree'
  | 'deckComparableBooksOptFour'
  | 'deckComparableBooksOptFive'
  | 'deckComparableBooksBookTitle'
  | 'deckNoteComparableBooksLine'
  | 'deckNoteComparableBooksDoes'
  | 'deckNameStakeholderMap'
  | 'deckStakeholderMapQPrompt'
  | 'deckStakeholderMapOptThree'
  | 'deckStakeholderMapOptFour'
  | 'deckStakeholderMapOptFive'
  | 'deckStakeholderMapStakeholderTitle'
  | 'deckNoteStakeholderMapLine'
  | 'deckNoteStakeholderMapDoes'
  | 'deckCharacterStudyWantNeedTitle' | 'deckCharacterStudyWantNeedBody'
  | 'deckCharacterStudyWoundTitle' | 'deckCharacterStudyWoundBody'
  | 'deckCharacterStudyContradictionTitle' | 'deckCharacterStudyContradictionBody'
  | 'deckCharacterStudyVoiceTitle' | 'deckCharacterStudyVoiceBody'
  | 'deckCharacterStudyRelationshipTitle' | 'deckCharacterStudyRelationshipBody'
  // M2 S1 — the Progress-style setting (Bar | Rhizome), offered only when
  // Progress is Words (M1 R1's own precedent). Every string this ticket
  // introduces routes through this seam per the brief's own instruction,
  // even though the neighboring pre-existing Seg calls in ModeStage.tsx's
  // SettingsPanel/Sliver.tsx's InstrumentsPanel hardcode their OWN terse
  // option strings inline (the FX3 S5 precedent, left as-is — this ticket
  // adds a new control, it does not retrofit its neighbors).
  // GLITCH v2: Docs › Session's rows for Flux
  | 'sessionMeterStyle' | 'sessionGlitchHint' | 'sessionBarHint' | 'sessionFlickerHint'
  // GLITCH v3: Flux's Screen tears
  // a part that did not arrive (components/later.tsx)
  | 'laterMissing' | 'laterAgain'
  // KEYBOARD SHORTCUTS (wave four)
  | 'keysTitle' | 'keysGroupWriting' | 'keysGroupMoving' | 'keysGroupBoards' | 'keysGroupWindows' | 'keysBold' | 'keysItalic' | 'keysUnderline'
  | 'keysStrike' | 'keysUndo' | 'keysRedo' | 'keysWordDelete' | 'keysIndent' | 'keysOutdent' | 'keysIndentParagraph' | 'keysSelectionMenu'
  | 'keysScriptKind' | 'keysScriptNext' | 'keysScriptBack' | 'keysOfferName' | 'keysNewNote' | 'keysNewSection' | 'keysKeepNote' | 'keysQuickAdd' | 'keysLeave'
  | 'keysRowMove' | 'keysRowNest' | 'keysRowHandle' | 'keysStep' | 'keysFindNext' | 'keysFindBack' | 'keysNameCard' | 'keysLeavePage'
  | 'keysZoomIn' | 'keysZoomOut' | 'keysZoomTrue' | 'keysOpenCard' | 'keysCardMenu' | 'keysCardChoose' | 'keysCardMove' | 'keysCardMoveSmall' | 'keysLineChoose' | 'keysDeleteChosen' | 'keysLetGo' | 'keysPen'
  | 'keysEraser' | 'keysSelect' | 'keysTurn' | 'keysTurnFar' | 'keysSplitZoom' | 'keysFindOrDo' | 'keysAtNotFreeWrite' | 'keysFrontMenu' | 'keysBackMenu' | 'keysExport'
  | 'keysPrint' | 'keysExportChoose' | 'keysRowMenu' | 'keysClose' | 'keysAtPageOrCard' | 'keysAtWalkNote' | 'keysAtPage' | 'keysAtPageOrScript' | 'keysAtDraft'
  | 'keysAtScript' | 'keysAtOffer' | 'keysAtAnywhere' | 'keysAtPlainRail' | 'keysAtNewNote' | 'keysAtQuickForm' | 'keysAtFreeWrite' | 'keysAtRows'
  | 'keysAtNestRows' | 'keysAtHandles' | 'keysAtWalk' | 'keysAtFind' | 'keysAtName' | 'keysAtBoardOrMap' | 'keysAtPenOn' | 'keysAtBoard'
  | 'keysAtChosenCard' | 'keysAtLineOut' | 'keysAtTurnHandle' | 'keysAtSplitBoard' | 'keysAtFrontMenu' | 'keysAtNomad' | 'keysAtExportable' | 'keysAtExport' | 'keysAtListRow'
  | 'keysAtOpenWindow'
  | 'sessionTears' | 'sessionTearsHint'
  | 'themesCustomize' | 'themesDfAbout' | 'themesDfHead' | 'themesDfArbor' | 'themesDfFlux' | 'themesDfMachina' | 'themesDfStays' | 'themesPergola' | 'themesPergolaHint' | 'themesPergolaShadow' | 'themesPergolaShadowHint' | 'themesLeaves' | 'themesLeavesHint' | 'themesRhizome' | 'themesRhizomeHint' | 'themesGlitch' | 'themesGlitchHint' | 'themesFlickerHint' | 'themesTearsHint' | 'themesGround' | 'themesGroundHint' | 'themesHologram' | 'themesHologramHint' | 'themesGrid' | 'themesGridHint' | 'themesShade' | 'themesShadeCool' | 'themesShadeWarm' | 'themesRunStrip' | 'themesRunStripHint' | 'themesTabs' | 'themesPagePick' | 'themesAccent' | 'themesGarden' | 'themesOlive' | 'themesBlue' | 'themesCream' | 'themesWhite' | 'themesParchment' | 'themesHoney' | 'themesTaupe' | 'themesNavy' | 'themesBlack' | 'themesPale' | 'themesSteel' | 'themesSand' | 'themesSage' | 'themesIvory' | 'themesSlate' | 'themesOwn' | 'themesOwnPick' | 'themesMovedPage' | 'themesMoved' | 'themesPageTaken' | 'themesAsSet' | 'themesGlow' | 'themesCyan' | 'themesPink' | 'themesMint'
  | 'themesDfNomad' | 'themesDfFugue' | 'fugueHow' | 'themesLight' | 'themesLightHint' | 'themesHorizon' | 'themesHorizonHint' | 'themesEmber' | 'themesEmberHint'
  | 'nomadOneSign'
  | 'themesSky' | 'themesSkyHint' | 'themesCalm' | 'themesCalmHint' | 'themesCalmPointer' | 'themesCalmGoal' | 'themesLastGoal' | 'themesLastGoalHint' | 'themesLookUp' | 'nomadSkyStar' | 'nomadSkyCame' | 'themesTransition' | 'themesTransitionHint' | 'themesClearEach' | 'themesClearEachHint' | 'themesMenusOnPage' | 'themesMenusOnPageHint' | 'themesMenusLaidOut' | 'themesMenusLaidOutHint' | 'themesClearSky' | 'themesClearSkyHint' | 'themesClearSkyDo' | 'themesClearSkyUndo'
  | 'progressStyleLabel' | 'progressStyleBar' | 'progressStyleRhizome' | 'progressDrawer'
  // the Recede-depth and Timer rows' own words, out of inline strings so a theme can name them [deskLexicon §18]
  | 'timerLabel'
  // one plain sentence per themed word, behind its own "?" (store/help.ts, HelpButton) [deskLexicon §19]
  | 'helpGrafts' | 'helpGathered' | 'helpTemplates' | 'helpFreeWrite' | 'helpPublish'
  | 'tutorConversationRetry' | 'pageHomeLoose' | 'pageHomeJournal' | 'pageHomeProject' | 'pageHomeAlso'
  // E1 S2 — Publish's copy path, working and legible. A brief confirmation
  // (the existing ActionToast quiet-line pattern) after a genuine copy
  // success, split by button so a writer always knows WHICH one just
  // fired; one honest failure line, reused by both, for the genuine (if
  // rare) case neither the Clipboard API nor the execCommand fallback
  // actually landed the text anywhere — S1's own live finding was silence
  // on success, not brokenness, but "failure is reported honestly, never
  // silently swallowed" is a standing requirement regardless of how often
  // it fires.
  | 'publishCopyWordsConfirm' | 'publishCopyFormattedConfirm' | 'publishCopyFailed'
  // E1 S3 — the Download action, the ticket's own reason for existing. One
  // section label + one button label per scope; 'publishDownloadBinder'
  // only ever renders when the open page has a binder home (no project ->
  // no button, per the house's own no-greyed-states law — see
  // PageEditor.tsx/ScriptEditor.tsx's own conditional). Success/failure
  // lines are shared across every scope (the SAME toast the copy path
  // uses) — a real file landing is its own confirmation in the OS's own
  // download UI, but a quiet in-app line matches S2's "say so" philosophy
  // and gives a genuine failure (e.g. nothing left to export) an honest
  // home instead of a silent no-op.
  | 'publishDownloadTitle' | 'publishDownloadPageMd' | 'publishDownloadPageTxt'
  | 'publishDownloadBinder' | 'publishDownloadEverything'
  | 'publishDownloadConfirm' | 'publishDownloadFailed'
  // SCRIPT #16: the screenplay's PDF
  | 'publishPdfPage' | 'publishPdfScript' | 'publishPdfMissing' | 'publishPdfNoTitle'
  // SCRIPT batch 3, item 12
  | 'publishFountain' | 'publishFdx'
  // E1 S4 — the "coming soon" copy moves BELOW the (now real) download
  // actions rather than leading the dialog; the sentence itself is
  // unchanged verbatim (still true, per the brief), only its position and
  // its route through this lexicon are new.
  | 'publishComingSoon'
  // the board's own modes: three tabs in the page-bar's grammar, the two doors (the arrow is a glyph, never prose), the telos line, the empty lane copy [deskLexicon §20]
  | 'boardModeOpen' | 'boardModeStoryboard' | 'boardModeOutline'
  // W1 (the Walk, board kinds and "Show as"): the three new views' words (a Board's Walk; a Book's Flip and Thumbnails), the Show-as label, the Walk's own chrome, and the Deck's progress fact.
  | 'boardModeWalk' | 'boardModeFlip' | 'boardModeThumbs' | 'showAsLabel'
  | 'boardModeTable' | 'cardTableName' | 'cardTableAdd' | 'cardTableChip' | 'cardTableCount' | 'cardTableCountOne' | 'cardTableSorted' | 'cardTableNone'
  | 'walkNotes' | 'walkPrev' | 'walkNext' | 'walkRail' | 'walkResize' | 'walkOpen' | 'flipEmpty' | 'deckFact'
  // PAGE BREAKS (the Wrizors' spec draft 3, section 3): the page the caret is on, out of the Doc's pages, one reading in every theme
  | 'pageOfPages' | 'wordsChosen'
  // W2 (Write this / Place a page... / Place this...): the Walk's two doors, the page's own door, and the two filtered pickers' search words.
  | 'walkWrite' | 'walkPlace' | 'graftPlaceThis' | 'graftPlaceSearchPages' | 'graftPlaceSearchSteps'
  // W5 (gaps, rewards, Lit): the Deck header's line (its lead words and Flux's STACK) and the writer's own finished-mark door (never a verdict: she says it, the app does not)
  | 'gapsLead' | 'deckStack' | 'walkLit' | 'walkUnlit'
  // TOOLS #9 - MACHINA STEP (m1-m4): the readout row above the Block, the keys hint under it, the Plans row's kind word, the "?" box's example label. Canonical English; only Machina draws them.
  | 'walkReadoutAgenda' | 'walkReadoutPlan' | 'walkBlockOf' | 'walkKeysHint' | 'deckFactKind' | 'deckStepHelpEg'
  | 'boardPageDoor' | 'boardPlanFlag' | 'pagePlanDoor' | 'pageEscHint'
  | 'pageInkAway'
  | 'partNotDrawn' | 'partWordsSaved' | 'partToPages' | 'partClose' | 'partReload'
  | 'boardLaneDefault' | 'boardStoryboardEmpty' | 'boardOutlineEmpty'
  | 'boardPairWithPage'
  | 'boardRenameLabel'
  // the empty board's doors and the empty page's start-words are door NAMES, not tasks; the child-card words per deck [deskLexicon §21]
  | `kidDoor_${ChildWord}` | `kidPlural_${ChildWord}` | `kidTitle_${ChildWord}` | `kidQ_${ChildWord}` | 'kidQ_section_story'
  | 'kidHowMany' | 'kidKicker' | 'kidNote' | 'kidAdd' | 'kidReadout'
  | 'beginNewCard' | 'beginLoadDeck' | 'beginConnectPage'
  | 'beginNewLane'
  // ITEM 224 — sign-up by invite code, until launch. Arrival.tsx's own
  // fields are placeholder-only (no labels) today; this one matches that
  // existing shape exactly rather than introducing a labelled field alone.
  | 'authInviteCodePlaceholder'
  // ITEM 224, ROUND 2 — shown instead of the whole form when no codes are
  // configured, so the gate reads as a quiet fact, never a submit-and-fail.
  | 'authSignupByInvitation'
  // THE SIGN-IN POP-OUT (the Wrizors' spec, Nov 18): the words of the panel that opens over the splash for sign-in and sign-up, moved here from Arrival.tsx unchanged; `authSignIn` is the splash door's word and the panel's button (Arbor "Sign in", Flux "Log in", Machina "Sign in"), `authPanelTag` is
  // Flux's node tag (empty elsewhere), and the two adult lines are the 18+ tick on the create-account face (nothing is stored)
  | 'authWelcomeBack' | 'authSignIn' | 'authSigningIn' | 'authNewHere' | 'authIntakeNew' | 'authIntakeWrite' | 'authBack' | 'authPanelTag'
  // THE INTAKE'S TWO DOORS (piece B; Nick, Dec 5): Arbor and Machina's front doors; Flux's drawn doors take the same two rows (FIX), Nomad's wait for a drawing
  | 'authTagline' | 'authDoorStart' | 'authDoorResume'
  | 'authDoorWrite' | 'authDoorOpen' | 'authDoorCreate' | 'authEmailPlaceholder' | 'authPasswordPlaceholder' | 'authSignInFailed'
  | 'authCreateHeading' | 'authCreateSub' | 'authNamePlaceholder' | 'authNewPasswordPlaceholder' | 'authCreateSubmit' | 'authCreateFailed'
  | 'authAdultConfirm' | 'authAdultRequired'
  // TRUST T5: forgot-password and choose-a-new-password, the two faces added to the sign-in pop-out
  | 'authForgot' | 'authForgotHeading' | 'authForgotSub' | 'authForgotSend' | 'authForgotSent' | 'authForgotFailed'
  | 'authResetHeading' | 'authResetPlaceholder' | 'authResetAgainPlaceholder' | 'authResetSubmit' | 'authResetShort' | 'authResetMismatch' | 'authResetInvalid' | 'authResetFailed' | 'authResetDone'
  // TRUST T4: the consent line under the create-account form, and the privacy and terms links in Settings (and who to write to inside the 14 days)
  | 'authConsentLead' | 'authConsentTerms' | 'authConsentAnd' | 'authConsentPrivacy'
  // TRUST piece D: the one question about words written signed out (components/KeptWordsAsk.tsx), and the line when a browser has no room to set another writer's words aside
  | 'keptWordsOne' | 'keptWordsMany' | 'keptWordsStays' | 'keptWordsAdd' | 'keptWordsNotMine' | 'keptWordsNoRoom' | 'authNoRoom'
  // TRUST (Dec 6): the line a start shows when the server has asked it to wait for a while, and its button
  | 'startBusy' | 'startBusyTry'
  | 'settingsPrivacy' | 'settingsTerms' | 'settingsDeleteWriteTo'
  // TRUST Q5: the Alpha record's one-time card, and its switch in Settings
  | 'noticeChangedLine' | 'noticeChangedRead' | 'noticeChangedClose'
  | 'alphaCardAsk' | 'alphaCardYes' | 'alphaCardNo' | 'alphaCardFailed' | 'settingsShareDoors' | 'settingsShareDoorsNote'
  // TRUST S7a Q12: the "Leave me out of the totals" switch in Settings (store/totalsOut.ts); the words are Nick's to read before any turn-on
  | 'settingsTotalsOut' | 'settingsTotalsOutNote'
  // TRUST S7c Q14: what staff did on her account, the list in Settings (store/staffActions.ts); proposed words, Nick's to read
  | 'settingsSendCopy' | 'settingsSendCopyNote' | 'supportCopySent' | 'supportCopyLimit' | 'supportCopyTooBig' | 'supportCopyFailed'
  | 'settingsStaffList' | 'settingsStaffNone' | 'staffWhatAccountRestored' | 'staffWhatPasswordSet' | 'staffWhatAlphaInvited'
  // the splash's cycling loading line, four phrases per theme [deskLexicon §22]
  | 'splashLoading1' | 'splashLoading2' | 'splashLoading3' | 'splashLoading4'
  // FLUX'S SPLASH, v5 (S5): its status line, tagline and two doors of its own (LOG IN is authSignIn); drawn in capitals, the brackets are the drawing's
  | 'splashWiringIn' | 'splashTagline' | 'splashDoorCompose' | 'splashDoorResume'
  | 'splashFluxLaunch' | 'splashFluxReload' | 'splashFluxSource' | 'splashFluxCodes' | 'splashFluxDoc' | 'splashFluxInput' | 'splashFluxShip'
  // W4 (Help me choose) - the panel's chrome words and the questions' answers (labels + hints) and the deck cover lines.
  | 'formsIntakeHint' | 'formsFoot' | 'formsFootBlocks'
  | 'helpDialogLabel'
  | 'helpKicker'
  | 'helpPickKicker'
  | 'helpMaking'
  | 'helpQ1Prompt'
  | 'helpQ2Prompt'
  | 'helpQ3Prompt'
  | 'helpBegin'
  | 'helpAlt'
  | 'helpBrowse'
  | 'helpClose'
  | 'helpBack'
  | 'helpStepOf'
  // the font list's first row: {face} is the face that really renders when nothing is chosen (read from --font-prose) [deskLexicon §23]
  | 'typeFaceDefault' | 'typeAddFont' | 'typeAddFontName' | 'typeAddFontLookup' | 'typeAddFontAdd' | 'typeFaceMissing'
  | 'helpFieldsNote' | 'helpFieldsCount' | 'helpFieldDocument' | 'helpFieldCarried' | 'helpFieldBriefing' | 'helpChoose' | 'helpNoCarried' | 'helpBlocksN'
  | 'helpANovel'
  | 'helpHNovel'
  | 'helpAShortStory'
  | 'helpHShortStory'
  | 'helpAScreenplay'
  | 'helpHScreenplay'
  | 'helpAEssay'
  | 'helpHEssay'
  | 'helpAResearchPaper'
  | 'helpHResearchPaper'
  | 'helpAThesis'
  | 'helpHThesis'
  | 'helpAProposal'
  | 'helpHProposal'
  | 'helpAArticle'
  | 'helpHArticle'
  | 'helpAWorldOrCast'
  | 'helpHWorldOrCast'
  | 'helpAPoems'
  | 'helpHPoems'
  | 'helpAPersonChange'
  | 'helpHPersonChange'
  | 'helpAEventsPressure'
  | 'helpHEventsPressure'
  | 'helpAWorldSystem'
  | 'helpHWorldSystem'
  | 'helpARelationshipCast'
  | 'helpHRelationshipCast'
  | 'helpAImageVoice'
  | 'helpHImageVoice'
  | 'helpAFeature'
  | 'helpHFeature'
  | 'helpAPilot'
  | 'helpHPilot'
  | 'helpAPosition'
  | 'helpHPosition'
  | 'helpAQuestion'
  | 'helpHQuestion'
  | 'helpAQuestionMethod'
  | 'helpHQuestionMethod'
  | 'helpAArgumentChapters'
  | 'helpHArgumentChapters'
  | 'helpAProblemSolution'
  | 'helpHProblemSolution'
  | 'helpAFunderPriorities'
  | 'helpHFunderPriorities'
  | 'helpAPerson'
  | 'helpHPerson'
  | 'helpATrend'
  | 'helpHTrend'
  | 'helpAFound'
  | 'helpHFound'
  | 'helpAWorld'
  | 'helpHWorld'
  | 'helpAPeople'
  | 'helpHPeople'
  | 'helpALittle'
  | 'helpHLittle'
  | 'helpAShape'
  | 'helpHShape'
  | 'helpAEverything'
  | 'helpHEverything'
  | 'helpCoverThreeAct'
  | 'helpCoverStoryCircle'
  | 'helpCoverHeroJourney'
  | 'helpCoverWorldbuilding'
  | 'helpCoverCharacterStudy'
  | 'helpCoverSceneSequel'
  | 'helpCoverFeatureScreenplay'
  | 'helpCoverArgumentEssay'
  | 'helpCoverResearchPaper'
  | 'helpCoverThesis'
  | 'helpCoverBusinessProposal'
  | 'helpCoverGrant'
  | 'helpCoverFeatureStory'
  | 'helpCoverFromMyPages'
  | 'helpCoverRelationshipMap'
  | 'helpCoverTimeline'
  | 'helpCoverLiteratureMap'
  | 'helpCoverNarrowMyQuestion'
  | 'helpCoverPitchStory'
  | 'helpCoverLogicModel'
  | 'helpCoverInterviewNotes'
  | 'helpCoverMemoryMap'
  | 'helpCoverSourceMap'
  | 'helpCoverFactCheckLedger'
  | 'helpCoverCollectionOrder'
  | 'helpCoverImageBank'
  | 'helpCoverComparableBooks'
  | 'helpCoverStakeholderMap'
  // one "why" line per pick [deskLexicon §24]
  | 'helpWhyStoryCircle'
  | 'helpWhyThreeAct'
  | 'helpWhyWorldbuilding'
  | 'helpWhyCharacterStudy'
  | 'helpWhyFromMyPages'
  | 'helpWhyThreeActShortStory'
  | 'helpWhyCharacterStudyTwo'
  | 'helpWhyFeatureScreenplayFeature'
  | 'helpWhyFeatureScreenplayPilot'
  | 'helpWhyArgumentEssayFull'
  | 'helpWhyResearchPaper'
  | 'helpWhyThesisHumanities'
  | 'helpWhyThesisSciences'
  | 'helpWhyBusinessProposal'
  | 'helpWhyGrant'
  | 'helpWhyFeatureStoryProfile'
  | 'helpWhyFeatureStoryTrend'
  // THE GUIDE (PRESETS-B, Nov 25)
  | 'guideRow'
  | 'guideStartGuided'
  | 'guideStartWriting'
  | 'guideWalkAhead'
  | 'guideEnterGuided'
  | 'guideWalkDialog'
  | 'guideWalkHead'
  | 'guideWalkFormat'
  | 'guideWalkFormatHead'
  | 'guideWalkBold'
  | 'guideWalkItalic'
  | 'guideWalkUnderline'
  | 'guideWalkStrike'
  | 'guideWalkNotedOf'
  | 'guideWalkSkippedCount'
  | 'guideWalkAddEnd'
  | 'guideWalkNewStep'
  | 'guideWalkTrail'
  | 'guideWalkStateNoted'
  | 'guideWalkStateSkipped'
  | 'guideWalkStateEmpty'
  | 'guideWalkEndHead'
  | 'guideWalkEndNoted'
  | 'guideWalkEndSkipped'
  | 'guideWalkEndEmpty'
  | 'guideWalkGoTo'
  | 'guideWalkWriteFirst'
  | 'guideWalkStays'
  | 'guideWalkMore'
  | 'guideWalkAddAfter'
  | 'guideWalkNotSkipped'
  | 'guideWalkDrop'
  | 'guideWalkDropNote'
  | 'guideWalkDropped'
  | 'guideWalkNoteLabel'
  | 'guideWalkPlaceholder'
  | 'guideWalkWrite'
  | 'guideWalkKept'
  | 'guideWalkStepOf'
  | 'guideWalkNext'
  | 'guideWalkSkip'
  | 'guideWalkChip'
  | 'guideProjQWhat' | 'guideProjHead' | 'pnSearch' | 'pnName' | 'pnStory' | 'pnStoryLine' | 'pnScreen' | 'pnScreenLine' | 'pnWorldLine' | 'pnFind' | 'pnFindLine' | 'pnOften' | 'pnOftenLine' | 'pnGather' | 'pnGatherLine' | 'pnSchool' | 'pnSchoolLine' | 'pnWork' | 'pnWorkLine' | 'pnStartHere' | 'guideProjWhyTermPaper' | 'guideProjAnsColumnBlog' | 'guideProjAnsCollection' | 'guideProjAnsBook' | 'guideProjAnsGrantPitch' | 'guideProjAnsWorkProject' | 'guideProjAnsGame' | 'guideProjHintWorldbuilding' | 'guideProjHintResearch' | 'guideProjHintColumnBlog' | 'guideProjHintClass' | 'guideProjHintSerial' | 'guideProjHintCollection' | 'guideProjQForWhat' | 'guideProjQWhich' | 'guideProjQTaking' | 'guideProjQKind' | 'guideProjQOfWhat' | 'guideProjAnsPaper' | 'guideProjAnsReporting' | 'guideProjAnsGathering' | 'guideProjAnsColumn' | 'guideProjAnsTaking' | 'guideProjAnsTeaching' | 'guideProjAnsWebSerial' | 'guideProjAnsTvSeries' | 'guideProjAnsShow' | 'guideProjAnsArt' | 'guideProjAnsPoems' | 'guideProjAnsStories' | 'guideProjAnsEssays' | 'guideProjAnsNonfiction' | 'guideProjAnsPictureBook' | 'guideProjAnsBusinessProposal' | 'guideProjAnsBookProposal' | 'guideProjAnsJobSearch' | 'guideProjAnsProjectRun' | 'guideProjAnsProductLaunch' | 'guideProjAnsVideoGame' | 'guideProjAnsTabletop' | 'guideProjWorldbuilding' | 'guideProjResearch' | 'guideProjResearchPaper' | 'guideProjThesis' | 'guideProjBlog' | 'guideProjNewsletter' | 'guideProjClass' | 'guideProjSerial' | 'guideProjBookSeries' | 'guideProjArtCollection' | 'guideProjNovel' | 'guideProjMemoir' | 'guideProjScreenplay' | 'guideProjGrant' | 'guideProjWhyWorldbuilding' | 'guideProjWhyResearch' | 'guideProjWhyResearchPaper' | 'guideProjWhyThesis' | 'guideProjWhyBlog' | 'guideProjWhyNewsletter' | 'guideProjWhyClass' | 'guideProjWhySerial' | 'guideProjWhyBookSeries' | 'guideProjWhyArtCollection' | 'guideProjWhyNovel' | 'guideProjWhyMemoir' | 'guideProjWhyScreenplay' | 'guideProjWhyGrant' | 'guideProjPageWorldBible' | 'guideProjPageNotes' | 'guideProjPagePost' | 'guideProjPageIssue' | 'guideProjPageAssignment' | 'guideProjPageClassNotes' | 'guideProjPageEpisode' | 'guideProjPageStoryBible' | 'guideProjPageBookOne' | 'guideProjPageStatement' | 'guideProjPageListOfWorks' | 'guideProjPageFeature' | 'guideProjBoardWorldbuilding' | 'guideProjBoardCharacterStudy' | 'guideProjBoardTimeline' | 'guideProjBoardNarrow' | 'guideProjBoardClippings' | 'guideProjBoardLiteratureMap' | 'guideProjBoardThesis' | 'guideProjBoardStoryIdeas' | 'guideProjBoardHandouts' | 'guideProjBoardSeriesArc' | 'guideProjBoardPieces' | 'guideProjBoardSketches' | 'guideProjBoardFifteenBeats' | 'guideProjBoardMemoryMap' | 'guideProjBoardGrant' | 'guideProjBoardFunder' | 'guideProjEmpty' | 'guideProjEmptyLine' | 'guideProjCardLong' | 'guideProjCardLongQ' | 'guideProjCardEpisode' | 'guideProjCardBook' | 'guideProjCardTurnQ' | 'guideProjCardIdea' | 'guideProjCardIdeaQ' | 'guideWalkOpenPlan'
  | 'templGroup' | 'templManuscript' | 'templBookTitle' | 'templReportCover' | 'templCustom'
  | 'templApaStudent' | 'templApaPro' | 'templChicago' | 'templMla' | 'templShow'
  | 'templFTitle' | 'templFSubtitle' | 'templFAuthor' | 'templFName' | 'templFAffiliation'
  | 'templFCourse' | 'templFInstructor' | 'templFDate' | 'templFOrganization' | 'templFNote'
  | 'templDissertation' | 'templFUniversity' | 'templFDegree' | 'templFAdvisor'
  | 'worldDrawn' | 'worldInInk' | 'worldInColor' | 'worldFrom' | 'worldCharacters' | 'worldPeopleOne' | 'worldPeopleMany' | 'worldNoneNamed' | 'worldBuildAsk' | 'worldTimeline' | 'worldEventsOne' | 'worldEventsMany' | 'worldNoEvents' | 'worldHeadLine' | 'worldWords' | 'worldEvents' | 'worldYourOrder' | 'worldUpTo' | 'worldMoved' | 'worldCardGone' | 'worldBorn' | 'worldAlsoCalled' | 'worldWhatShows' | 'worldPartLines' | 'worldPartLine' | 'worldPartPortraits' | 'worldPartPortrait' | 'worldCardTrashed' | 'worldPartHouses' | 'worldPartHouse' | 'worldPartBorn' | 'worldPartAlso' | 'worldPartFullNames' | 'worldPartFullName' | 'worldOnPage' | 'worldTrueOne' | 'worldCardChanged' | 'worldOnCardNow' | 'worldTakeIt' | 'worldBio' | 'worldBioWords' | 'worldAddSection' | 'worldMore' | 'worldMapName' | 'worldPlacesOne' | 'worldPlacesMany' | 'worldLandNone' | 'worldStands' | 'worldUpright' | 'worldTurned' | 'worldTitle' | 'worldNamedHere' | 'worldYourLabels' | 'worldLookOver' | 'worldDrawing' | 'worldMapToday' | 'worldPlacesName' | 'worldPartPictures' | 'worldPartPicture' | 'worldNoPlaceNamed' | 'worldTreeName' | 'worldAllOfHouse' | 'worldInTree' | 'worldTreeLines' | 'worldLineParent' | 'worldLinePartner' | 'worldTreeNone' | 'worldBack' | 'worldFromLabel' | 'worldInPage' | 'worldNotInPage' | 'worldFirstIn' | 'worldAlsoHere' | 'worldFind' | 'worldOrder' | 'worldOrderFirst' | 'worldOrderAz' | 'refsTitle' | 'refsTyping' | 'refsPick' | 'refsPaste' | 'refsRead' | 'wordsPresetName' | 'wordsPresetLine' | 'worldKindWord' | 'wordFieldMeans' | 'wordFieldSaid' | 'wordFieldWhose' | 'openWordAlso' | 'openWordMeans' | 'openWordSaid' | 'openWordWhose' | 'worldGlossary' | 'worldWordsOne' | 'worldWordsMany' | 'worldNoWordNamed' | 'wordsPresetDone' | 'wordsPresetHeld'
  | 'refsNone' | 'refsAsTyped' | 'refsCheck' | 'refsSame' | 'refsAdd' | 'refsCancel'
  | 'refsBoard' | 'refsFAuthors' | 'refsFYear' | 'refsFTitle' | 'refsFContainer'
  | 'refsFPublisher' | 'refsTooBig'
  | 'guideProjPageColumn' | 'guideProjPageSyllabus' | 'guideProjPageWeek' | 'guideProjPagePilot'
  | 'guideProjPageSampleChapter' | 'guideProjBoardSourceMap' | 'guideProjBoardFactCheck' | 'guideProjBoardCollectionOrder'
  | 'guideProjBoardImageBank' | 'guideProjBoardFromMyPages' | 'guideProjBoardInterviewNotes' | 'guideProjBoardBusinessProposal'
  | 'guideProjBoardComparableBooks' | 'guideProjBoardStakeholderMap' | 'guideProjQHalfHour' | 'guideProjAnsHalfHour'
  | 'guideProjAnsHour' | 'guideProjInvestigation' | 'guideProjWhyInvestigation' | 'guideProjColumn'
  | 'guideProjWhyColumn' | 'guideProjCourse' | 'guideProjWhyCourse' | 'guideProjTvSeries'
  | 'guideProjWhyTvSeries' | 'guideProjShow' | 'guideProjWhyShow' | 'guideProjPoetryCollection'
  | 'guideProjWhyPoetryCollection' | 'guideProjStoryCollection' | 'guideProjWhyStoryCollection' | 'guideProjEssayCollection'
  | 'guideProjWhyEssayCollection' | 'guideProjNonfictionBook' | 'guideProjWhyNonfictionBook' | 'guideProjBusinessProposal'
  | 'guideProjWhyBusinessProposal' | 'guideProjBookProposal' | 'guideProjWhyBookProposal' | 'guideProjJobSearch'
  | 'guideProjWhyJobSearch' | 'guideProjWorkProject' | 'guideProjWhyWorkProject' | 'guideProjProductLaunch'
  | 'guideProjWhyProductLaunch'
  // SESSION TO STORY (build step 3, slice S3; behind ?plans=1)
  | 'reorgKindNoteSessionNotesDoes' | 'reorgStoryOpen' | 'reorgStoryTitle' | 'reorgStoryLine' | 'reorgStoryNote' | 'reorgStoryMake' | 'reorgStoryChapter' | 'reorgStoryBoardName'
  | 'reorgStoryFrom' | 'reorgStoryMade' | 'reorgStoryQ1' | 'reorgStoryQ2' | 'reorgStoryQ3' | 'reorgStoryQ4'
  | 'reorgStoryQ5' | 'reorgStoryH1' | 'reorgStoryH2' | 'reorgStoryH3' | 'reorgStoryH5'
  // THE PROJECT ROOM (build step 3, slice T3; behind ?plans=1)
  | 'reorgRoomOpen' | 'guideProjRoomNew' | 'guideProjRoomTtLine' | 'guideProjRoomTtFoot' | 'guideProjRoomTtTip' | 'guideProjRoomTtBible'
  | 'guideProjRoomTtNotes' | 'guideProjRoomTtRules' | 'guideProjRoomTtHandout' | 'guideProjRoomTtWorld' | 'guideProjRoomTtPeople'
  | 'guideProjRoomTtPlaces' | 'guideProjRoomTtThreads' | 'guideProjRoomTtPrep'
  | 'guideProjRoomNovLine' | 'guideProjRoomNovPage' | 'guideProjRoomNovCast' | 'guideProjRoomScrLine' | 'guideProjRoomScrPage' | 'guideProjRoomScrBeats' | 'guideProjRoomSerLine'
  | 'guideProjRoomSerEpisode' | 'guideProjRoomSerBible' | 'guideProjRoomSerArc' | 'guideProjRoomSerCast' | 'guideProjRoomPapLine' | 'guideProjRoomPapPage' | 'guideProjRoomPapLit' | 'guideProjRoomPapNarrow'
  | 'guideProjRoomWbLine' | 'guideProjRoomWbBible' | 'guideProjRoomWbWorld' | 'guideProjRoomWbTimeline' | 'guideProjRoomWbPeople' | 'guideProjRoomWbPlaces' | 'guideProjRoomBsLine' | 'guideProjRoomBsBookOne' | 'guideProjRoomBsArc' | 'guideProjRoomBsCast'
  | 'guideProjRoomArtLine' | 'guideProjRoomArtStatement' | 'guideProjRoomArtList' | 'guideProjRoomArtPieces' | 'guideProjRoomArtSketches' | 'guideProjRoomInvLine' | 'guideProjRoomInvPage' | 'guideProjRoomInvSources'
  | 'guideProjRoomInvTimeline' | 'guideProjRoomInvFacts' | 'guideProjRoomWorkLine' | 'guideProjRoomWorkBrief' | 'guideProjRoomWorkStatus' | 'guideProjRoomWorkMinutes' | 'guideProjRoomWorkStake' | 'guideProjRoomResLine'
  | 'guideProjRoomResNotes' | 'guideProjRoomResClippings' | 'guideProjRoomTheLine' | 'guideProjRoomThePage' | 'guideProjRoomTheBoard' | 'guideProjRoomClsLine' | 'guideProjRoomClsAssignment' | 'guideProjRoomClsNotes'
  | 'guideProjRoomClsHandouts' | 'guideProjRoomMemLine' | 'guideProjRoomMemPage' | 'guideProjRoomMemMap' | 'guideProjRoomGrLine' | 'guideProjRoomGrPage' | 'guideProjRoomGrBoard' | 'guideProjRoomGrFunder'
  | 'guideProjRoomCrsLine' | 'guideProjRoomCrsSyllabus' | 'guideProjRoomCrsWeek' | 'guideProjRoomCrsHandouts' | 'guideProjRoomTvLine' | 'guideProjRoomTvBible' | 'guideProjRoomTvPilot' | 'guideProjRoomPoLine'
  | 'guideProjRoomPoPage' | 'guideProjRoomPoOrder' | 'guideProjRoomPoImages' | 'guideProjRoomNfLine' | 'guideProjRoomNfPage' | 'guideProjRoomNfInterviews' | 'guideProjRoomBpLine' | 'guideProjRoomBpProposal'
  | 'guideProjRoomBpCase' | 'guideProjRoomBpBoard' | 'guideProjRoomBkLine' | 'guideProjRoomBkProposal' | 'guideProjRoomBkSample' | 'guideProjRoomBkComparable' | 'guideProjRoomPlLine' | 'guideProjRoomPlSpec'
  | 'guideProjRoomPlPress' | 'guideProjRoomPlFaq' | 'guideProjRoomBlLine' | 'guideProjRoomBlPost' | 'guideProjRoomBlIdeas' | 'guideProjRoomNlLine' | 'guideProjRoomNlIssue' | 'guideProjRoomNlIdeas'
  | 'guideProjRoomColLine' | 'guideProjRoomColPage' | 'guideProjRoomColIdeas' | 'guideProjRoomShLine' | 'guideProjRoomShEpisode' | 'guideProjRoomShIdeas' | 'guideProjRoomStoLine' | 'guideProjRoomStoPage'
  | 'guideProjRoomStoOrder' | 'guideProjRoomEsLine' | 'guideProjRoomEsPage' | 'guideProjRoomEsOrder' | 'guideProjRoomJobLine' | 'guideProjRoomJobLetter' | 'guideProjRoomJobBio'
  // THE TABLETOP CAMPAIGN TYPE (build step 3, slice T1; behind ?plans=1)
  | 'guideProjWhyTabletop' | 'guideProjPageCampaignBible' | 'guideProjPageSessionNotes' | 'guideProjPageHouseRules'
  | 'guideProjPagePlayerHandout' | 'guideProjBoardTtWorld' | 'guideProjBoardTtPeople' | 'guideProjBoardTtPlaces'
  | 'guideProjBoardTtThreads' | 'guideProjBoardTtSessionPrep' | 'guideProjCardTtPlots' | 'guideProjCardTtPlotsQ'
  | 'guideProjCardTtPromises' | 'guideProjCardTtPromisesQ' | 'guideProjCardTtClocks' | 'guideProjCardTtClocksQ'
  | 'guideProjCardTtScenes' | 'guideProjCardTtEncounters' | 'guideProjCardTtSecrets' | 'guideProjCardTtLoose'
  | 'guideWalkContinue'
  | 'guideWalkContinueLine'
  | 'guideWalkRename'
  | 'guideWalkLocked'
  | 'guideWalkForget'
  | 'guideWalkAskHint'
  | 'guideWalkAsked'
  | 'guideWalkAskTravels'
  | 'guideWalkAskTravelsLabel'
  | 'doorBlank' | 'doorStory' | 'doorScript' | 'doorPaper' | 'doorWork' | 'doorHintBlank' | 'doorHintStory' | 'doorHintScript'
  | 'doorHintPaper' | 'doorHintWork' | 'doorHintGuide' | 'doorChannel' | 'doorKicker' | 'doorItMakes' | 'doorNoteDoes' | 'doorNoteEg' | 'doorNoteFrom' | 'doorWhich' | 'doorMore' | 'doorBack'
  | 'doorCount' | 'doorPartOne' | 'doorPartMany' | 'doorMoreStory' | 'doorMoreScript' | 'doorMorePaper' | 'doorMoreWork' | 'doorSearch'
  | 'doorFoundOne' | 'doorFoundMany' | 'doorRecent' | 'doorAll' | 'doorTicksLabel' | 'doorTickQuestions' | 'doorTickPlan' | 'doorTickBoard'
  | 'doorFamFiction' | 'doorFamPoetry' | 'doorFamNonfiction' | 'doorFamScript' | 'doorFamAcademic' | 'doorFamBusiness' | 'doorFamGame' | 'doorFamJournalism'
  | 'guideDialogLabel'
  | 'guideKicker'
  | 'guideStepOf'
  | 'guideOpenedSr'
  | 'guideLandingSr'
  | 'guideBack'
  | 'guideClose'
  | 'guideSomethingElse'
  | 'guideNotSure'
  | 'guideStart'
  | 'guideOr'
  | 'guideBlank'
  | 'guideBlankLine'
  | 'guideWith'
  | 'guideWithPlan'
  | 'guideHead'
  | 'guideHeadResult'
  | 'guideNothingKept'
  | 'guidePartsOne'
  | 'guidePartsMany'
  | 'guidePlanRowsOne'
  | 'guidePlanRowsMany'
  | 'guideYouSaid'
  | 'guideNoteBack'
  | 'guideQWhat'
  | 'guideQLength'
  | 'guideQSoFar'
  | 'guideQScript'
  | 'guideQPoem'
  | 'guideQThread'
  | 'guideQPaper'
  | 'guideQStyleSchool'
  | 'guideQResearch'
  | 'guideQStyleResearch'
  | 'guideQWork'
  | 'guideQGrant'
  | 'guideQArticle'
  | 'guideQGame'
  | 'guideAnsStory'
  | 'guideAnsScript'
  | 'guideAnsPoem'
  | 'guideAnsEssay'
  | 'guideAnsPaper'
  | 'guideAnsWork'
  | 'guideAnsResearch'
  | 'guideAnsGrant'
  | 'guideAnsArticle'
  | 'guideAnsGame'
  | 'guideAnsNotSureYet'
  | 'guideAnsStoryPage'
  | 'guideAnsStoryFew'
  | 'guideAnsStoryBook'
  | 'guideAnsSoFarPerson'
  | 'guideAnsSoFarPuzzle'
  | 'guideAnsSoFarTwo'
  | 'guideAnsSoFarImage'
  | 'guideAnsSoFarPieces'
  | 'guideAnsSoFarNothing'
  | 'guideAnsFilm'
  | 'guideAnsTvHalf'
  | 'guideAnsTvHour'
  | 'guideAnsShort'
  | 'guideAnsStage'
  | 'guideAnsAudio'
  | 'guideAnsPoemOne'
  | 'guideAnsPoemGroup'
  | 'guideAnsEssayEssay'
  | 'guideAnsEssayBook'
  | 'guideAnsThreadOne'
  | 'guideAnsThreadSeveral'
  | 'guideAnsPaperArgument'
  | 'guideAnsPaperAnalysis'
  | 'guideAnsPaperComparison'
  | 'guideAnsPaperLab'
  | 'guideAnsNotSure'
  | 'guideAnsStyleMla'
  | 'guideAnsStyleApa'
  | 'guideAnsStyleChicago'
  | 'guideAnsStyleNo'
  | 'guideAnsResProposal'
  | 'guideAnsResPaper'
  | 'guideAnsResReview'
  | 'guideAnsResThesis'
  | 'guideAnsWorkDecide'
  | 'guideAnsWorkKnow'
  | 'guideAnsWorkApprove'
  | 'guideAnsWorkDo'
  | 'guideAnsGrantFoundation'
  | 'guideAnsGrantFunder'
  | 'guideAnsGrantFellowship'
  | 'guideAnsGrantJob'
  | 'guideAnsArtNews'
  | 'guideAnsArtFeature'
  | 'guideAnsArtOpinion'
  | 'guideAnsArtBlog'
  | 'guideAnsArtNewsletter'
  | 'guideAnsGameIdea'
  | 'guideAnsGameDesign'
  | 'guideAnsGameWorld'
  | 'guideAnsGameQuest'
  | 'guideAnsGameBranching'
  // THE COMPANION (MOBILE-B)
  | 'mobileDesk'
  | 'mobileOnDesk'
  | 'mobileWrite'
  | 'mobileDone' | 'mobileWriteOn'
  | 'mobileSketch' | 'mobilePhoto' | 'mobileAddPhoto' | 'mobileRemovePhoto' | 'mobilePhotoUnreadable' | 'mobilePhotoFailed' | 'mobilePhotoFull'
  | 'boardPictureSignIn' | 'boardPictureTooLarge' | 'boardPictureFull' | 'boardPictureOnly' | 'boardPictureFailed' | 'boardPictureTooMany'
  | 'mobileCommentsThere' | 'mobileHighlightsThere' | 'mobileMarksThere' | 'mobileDrawingThere' | 'mobileSectionThere' | 'mobileLandThere' | 'mobileKeptThere' | 'mobileMapAlt' | 'mobileMapOpen' | 'mobileComment' | 'mobileMarksMoved' | 'mobileShare' | 'mobileShareSome' | 'mobileShareLost' | 'mobileShareCant' | 'mobileShow' | 'mobileShowWhich' | 'mobileShowCode' | 'mobileShowGo' | 'mobileShowHome' | 'mobileShowDone' | 'mobileShowAsk' | 'mobileShowWrong' | 'mobileShowWait' | 'mobileShowPassword' | 'mobileShowEmail' | 'mobileShowNoSignal' | 'mobileShowBadPassword' | 'mobileShowSmaller' | 'mobileShowLarger'   // what the phone says is on the computer (mobile/phonePage.ts)
  | 'mobileUndo'
  | 'mobileLibrary'
  | 'mobileDocs'
  | 'mobileProjects'
  | 'mobileUnfiled'
  | 'mobileFind'
  | 'mobilePinned'
  | 'mobileRecent'
  | 'mobileRead'
  | 'mobilePlan'
  | 'mobileAssets'
  | 'mobileAll'
  | 'mobileCards'
  | 'mobileBoards'
  | 'mobileSendTo'
  | 'mobileChange'
  | 'mobileSend'
  | 'mobileNote'
  | 'mobileMobile'
  | 'mobileMenu' | 'mobileMinimalView' | 'mobileAccount' | 'mobilePhotos' | 'mobilePhotosSmaller' | 'mobileLogOutHeld' | 'mobileLogOutHeldOne' | 'mobileNewNote' | 'mobileNew' | 'mobileOpen' | 'mobilePages' | 'mobileSearch' | 'mobilePage' | 'mobileNewCard' | 'mobileKeptIn' | 'mobileDraw' | 'mobileMostRecent' | 'mobileKeyboard' | 'mobileEdit' | 'mobileListen' | 'mobileSections' | 'mobileLetterSize'
  | 'mobileWaiting'
  | 'mobileShowAs'
  | 'mobileWall'
  | 'mobileList'
  | 'mobileAddCard'
  | 'mobileNoPart'
  | 'mobileAddName'
  | 'mobileBack'
  | 'mobileNoteLabel'
  | 'mobileNothingHere'
  | 'mobileNoResults'
  | 'mobileNotKept'
  | 'mobileSignIn'
  | 'mobileNewHere'
  | 'mobileDocNoBoard'
  | 'mobileLeaveUnfiled'
  | 'mobileDoc'
  | 'mobileBoard'
  | 'mobileCard'
  | 'mobileTitleHint'
  | 'mobileTitle'
  | 'mobileClose'
  | 'mobileToday'
  | 'mobileYesterday'
  | 'mobileHere'
  | 'mobilePart'
  // PRESETS-B: a Board's four Visual presets (decks/visual.ts)
  | 'visualHeading' | 'visualThumbName' | 'visualComicName' | 'visualStoryName' | 'visualMapName' | 'visualThumbMakes' | 'visualComicMakes' | 'visualStoryMakes' | 'visualMapMakes' | 'visualAskPages' | 'visualCharacterName' | 'visualCharacterMakes' | 'visualCharacterLine' | 'visualCharacterDoes' | 'visualCharacterEg' | 'visualCharacterPrompt' | 'visualBeatsName' | 'visualBeatsMakes' | 'visualBeatsLine' | 'visualBeatsDoes' | 'visualBeatsEg' | 'visualBeatsPrompt' | 'visualDummyName' | 'visualDummyMakes' | 'visualDummyLine' | 'visualDummyDoes' | 'visualDummyEg' | 'visualDummyPrompt' | 'visualSpreadName' | 'visualSpreadMakes' | 'visualSpreadLine' | 'visualSpreadDoes' | 'visualSpreadEg' | 'visualEkonteName' | 'visualEkonteMakes' | 'visualEkonteLine' | 'visualEkonteDoes' | 'visualEkonteEg' | 'visualEkontePrompt' | 'visualChartName' | 'visualChartMakes' | 'visualChartLine' | 'visualChartDoes' | 'visualChartEg' | 'visualChartPrompt' | 'visualGraphicName' | 'visualGraphicMakes' | 'visualGraphicLine' | 'visualGraphicDoes' | 'visualGraphicEg' | 'visualGraphicPrompt' | 'visualLoopName' | 'visualLoopMakes' | 'visualLoopLine' | 'visualLoopDoes' | 'visualLoopEg' | 'visualLoopPrompt' | 'visualLoopMinute' | 'visualLoopSession' | 'visualLoopGame' | 'visualSplashName' | 'visualSplashMakes' | 'visualSplashLine' | 'visualSplashDoes' | 'visualSplashEg' | 'visualMangaName' | 'visualMangaMakes' | 'visualMangaLine' | 'visualMangaDoes' | 'visualMangaEg' | 'visualYonkomaName' | 'visualYonkomaMakes' | 'visualYonkomaLine' | 'visualYonkomaDoes' | 'visualYonkomaEg' | 'visualScrollName' | 'visualScrollMakes' | 'visualScrollLine' | 'visualScrollDoes' | 'visualScrollEg' | 'visualAskPlan' | 'visualEachSection' | 'visualEachSectionOne' | 'visualEachScene' | 'visualEachSceneOne' | 'visualMissingSheets' | 'visualMissingSheetOne' | 'visualMissingFrames' | 'visualMissingFrameOne' | 'visualAskFrames' | 'visualAskMany' | 'visualMakeAll' | 'visualNotNow' | 'visualCount4' | 'visualCount8' | 'visualCount12' | 'visualCount16' | 'visualCount24' | 'visualThumbPrompt' | 'visualStoryPrompt' | 'visualMapPrompt' | 'visualThumbLine' | 'visualThumbDoes' | 'visualThumbEg' | 'visualComicLine' | 'visualComicDoes' | 'visualComicMust' | 'visualComicEg' | 'visualStoryLine' | 'visualStoryDoes' | 'visualStoryEg' | 'visualMapLine' | 'visualMapDoes' | 'visualMapEg'
  // PEOPLE AND HOUSES (decks/people.ts, store/peopleKinds.ts): the row in a Board's Presets, its two kinds and their fields
  // A SOURCE'S BOXES (store/sourceKind.ts)
  | 'citeMissing' | 'citeNoDetails' | 'citeCited' | 'citeNotCited' | 'citeDo' | 'citeCheck' | 'citeDraftOnly' | 'citeOpenCard' | 'citeImport' | 'citeBoxPage' | 'citeBoxName' | 'citeBoxBrackets' | 'citeBoxSentence' | 'citeNotes' | 'citeNone' | 'citeNotInNote' | 'citeAdd' | 'refsBuildsItself' | 'refsEditYourself' | 'refsUndo' | 'refsBuildAsk' | 'deleteDialogConfirmReplace'
  | 'sourceKind' | 'sourceTypeBook' | 'sourceTypeArticle' | 'sourceTypeChapter' | 'sourceTypeWeb' | 'sourceMore' | 'sourceFieldType' | 'sourceFieldAuthors' | 'sourceFieldEditors' | 'sourceFieldYear' | 'sourceFieldDate' | 'sourceFieldTitle' | 'sourceFieldContainer' | 'sourceFieldDatabase' | 'sourceFieldPublisher' | 'sourceFieldVolume' | 'sourceFieldPages' | 'sourceFieldLink'
  | 'peopleFieldAlsoCalled' | 'placeKind' | 'placeFieldSize' | 'placeFieldCondition' | 'placeFieldTerrain' | 'placeFieldWeather' | 'placesPresetName' | 'placesPresetLine' | 'placesPresetMakes' | 'placesPresetDone' | 'placesPresetHeld'
  | 'worldKindRule' | 'worldKindCanon' | 'worldKindFaction' | 'ruleFieldDoes' | 'ruleFieldCosts' | 'ruleFieldCant' | 'ruleFieldWho' | 'canonFieldSays' | 'canonFieldFrom' | 'canonFieldWhere' | 'canonFieldMine' | 'factionFieldLeader' | 'factionFieldAnswers' | 'factionFieldSign' | 'factionFieldAlly' | 'factionFieldRival' | 'rulesPresetName' | 'rulesPresetLine' | 'rulesPresetDone' | 'rulesPresetHeld' | 'canonPresetName' | 'canonPresetLine' | 'canonPresetDone' | 'canonPresetHeld' | 'factionsPresetName' | 'factionsPresetLine' | 'factionsPresetDone' | 'factionsPresetHeld' | 'worldPresetMakes'
  | 'peoplePresetName' | 'peoplePresetLine' | 'peoplePresetMakes' | 'peoplePresetDone' | 'peoplePresetHeld' | 'peopleKindPerson' | 'peopleKindHouse' | 'peopleFieldParent' | 'peopleFieldOtherParent' | 'peopleFieldPartner' | 'peopleFieldBorn' | 'peopleFieldPortrait' | 'peopleFieldBio' | 'peopleFieldCrest' | 'peopleFieldHistory' | 'peopleFieldSeat'
  // PRESETS-B: a Board's Presets panel (components/BoardPresets.tsx)
  | 'boardPresetsSearch' | 'boardPresetsBack' | 'boardPresetsFoot' | 'boardPresetsFootOne' | 'boardPresetsMakes' | 'boardPresetsMakesRange' | 'boardPresetsMakesPages' | 'boardPresetsCount' | 'boardPresetsVisualHint' | 'boardPresetsGuideHint'
  // Randomize Terrain on a Map Board (TUTOR-B; studio/map/TerrainTray.tsx): the door and the tray. No word names a Board, a Page or a Card.
  | 'terrainDoor' | 'terrainMore' | 'terrainKeep' | 'terrainBack' | 'terrainTag' | 'terrainClose' | 'terrainCoast' | 'terrainIsland' | 'terrainIslands' | 'terrainInlandSea' | 'terrainHeadland' | 'terrainTab' | 'terrainKindLand' | 'terrainKindStars' | 'terrainKindTown' | 'terrainCluster' | 'terrainArm' | 'terrainRift' | 'terrainChain' | 'terrainRing' | 'terrainHarbor' | 'terrainRiver' | 'terrainCrossroads' | 'terrainHill' | 'terrainCastle'
  // FILE IT (TUTOR-B; store/fileIt.ts): the name of the Places Board it makes where the Project has none
  | 'fileItPlaces'
  // Draw Terrain (TUTOR-B; studio/map/DrawTray.tsx): its door and the first brushes. No word names a Board, a Page or a Card.
  | 'drawDoor' | 'drawLand' | 'drawWater' | 'drawRaise' | 'drawLower' | 'drawSize' | 'drawWoods' | 'drawMarsh' | 'drawClear' | 'drawRiver' | 'drawRoad' | 'drawBorder' | 'drawPlace' | 'drawName' | 'drawHamlet' | 'drawVillage' | 'drawTown' | 'drawCity' | 'drawTower' | 'drawBridge' | 'drawRuin'
  // DICTATE (TUTOR-B; components/DictateButton.tsx): Free Write's microphone, its states and the one line about the speech pack. No word names a Board, a Page or a Card.
  | 'dictate' | 'dictateListening' | 'dictateHearing' | 'dictatePack' | 'dictateGet' | 'dictateClose' | 'dictateGetting' | 'dictateFailed' | 'dictateNone'
  // the Map's ruler (TUTOR-B; studio/map/MapRuler.tsx): its button and the one question a map with no scale asks. No word names a Board, a Page or a Card.
  | 'mapRuler' | 'mapNoScale' | 'mapScaleAsk' | 'mapScaleSet'
  // the Map's strip of tools (MAPS; studio/map/MapStrip.tsx): its own name, and the tools no other word says yet
  | 'mapTools' | 'mapShape' | 'mapName' | 'mapAPage'
  // the new map over a Map Board (MAPS; studio/atlas/Atlas.tsx). No word names a Board, a Page or a Card.
  | 'atlasSea' | 'atlasHills' | 'atlasLockPart' | 'atlasLockSay'
  | 'atlasAddLand' | 'atlasRemoveLand' | 'atlasOpenSea' | 'atlasHand' | 'atlasMountains' | 'atlasWords' | 'atlasEraser' | 'atlasEmpty' | 'atlasWhole' | 'atlasDrawAround' | 'atlasFlatten' | 'atlasBrush' | 'atlasRub' | 'atlasTextBox' | 'atlasTyped' | 'atlasHandwritten' | 'atlasBend' | 'atlasDone' | 'atlasSun' | 'atlasTilt' | 'atlasRain' | 'atlasRandomize' | 'atlasAny' | 'atlasRivers' | 'atlasPlaces' | 'atlasEverything' | 'atlasPaint' | 'atlasPaintLand' | 'atlasRiverSay' | 'atlasRoadSay' | 'atlasBorderSay' | 'atlasWriteSay' | 'atlasBoxSay' | 'atlasWriteHere'
  | 'atlasLegend' | 'atlasStops' | 'atlasOff' | 'atlasOffPut' | 'atlasNameMap' | 'atlasRename' | 'atlasEdit' | 'atlasTurn' | 'atlasLayout' | 'atlasSmaller' | 'atlasLarger' | 'atlasDelete'
  // the Map's 2D, 3D and Look (MAPS; studio/map/looks/MapLooks.tsx). No word names a Board, a Page or a Card.
  | 'mapView2d' | 'mapView3d' | 'mapLook' | 'mapLookTheme' | 'mapLookInk' | 'mapLookChart' | 'mapLookHex' | 'mapLookLocked'
  // and her map saved as a picture (MAPS; studio/map/looks/MapLooks.tsx)
  | 'mapSavePicture' | 'mapSaving' | 'mapSaveFailed' | 'mapSave3d' | 'mapSave3dNote' | 'mapSave3dClose'
  // a person's road across her map (MAPS; studio/map/follow/). No word names a Board, a Page or a Card.
  | 'followName' | 'followPlay' | 'followPause' | 'followOffMap'
  // how long a way takes (MAPS; studio/map/howlong/). No word names a Board, a Page or a Card.
  | 'howFoot' | 'howHorse' | 'howCart' | 'howShip' | 'howFootSaid' | 'howHorseSaid' | 'howCartSaid' | 'howShipSaid' | 'howFrom' | 'howPlain' | 'howSays' | 'howFar' | 'howSplit' | 'howDay' | 'howDays' | 'howHalf' | 'howFew' | 'howNoWay' | 'howADay' | 'howAsk' | 'howAskShip' | 'howClear'
  // STUDIO's dice (TUTOR-B; studio/dice/): the mark at a Board's foot and its tray. None names a Board, a Page or a Card, so one set of words stands in every theme.
  | 'rollTitle' | 'rollWhat' | 'rollPersonSay' | 'rollPlaceSay' | 'rollScene' | 'rollSceneSay' | 'rollNewPerson' | 'rollNewPlace' | 'rollName' | 'rollAge' | 'rollOne' | 'rollHow' | 'rollSounds' | 'rollPersonIs'
  | 'diceDice' | 'worldRoll' | 'diceRoll' | 'diceRoom' | 'diceNames' | 'dicePlace' | 'dicePerson' | 'diceAgain' | 'diceSounds' | 'diceRolled' | 'diceLock' | 'diceUnlock' | 'diceClose' | 'diceUndo' | 'diceNameAdded' | 'diceFilled' | 'diceFill' | 'diceAdd' | 'diceTwo' | 'diceVowel' | 'diceFew' | 'diceSize' | 'diceCondition' | 'diceTerrain' | 'diceWeather' | 'diceRole' | 'diceManner' | 'diceWant' | 'diceTime' | 'diceLight' | 'diceWays' | 'diceSil' | 'diceSilAny' | 'diceSilMany' | 'diceSilColor' | 'diceSilBefore' | 'diceSilSheet' | 'diceSilWorlds' | 'diceSilNone' | 'diceSilFace' | 'diceSilHair' | 'diceSilBeard' | 'diceSilHat' | 'diceSilBuild' | 'diceSilClothes' | 'diceSilItem' | 'diceSilSkin' | 'diceSilLetGo' | 'diceSilKeep' | 'diceSilKeepNew' | 'diceSilKept' | 'diceWorldF' | 'diceWorldA' | 'diceWorldM' | 'diceWorldH' | 'diceWorldW' | 'diceWorldN' | 'diceWorldG' | 'diceWorldP' | 'diceWorldC' | 'diceWorldR' | 'diceWorldK' | 'diceWorldT' | 'diceWorldS'
  // FACES (INK; studio/faces/): the window, its words and its four lights. None names a Board, a Page or a Card.
  | 'facesDoor' | 'facesClose' | 'facesWho' | 'facesWhoSub' | 'facesHeld' | 'facesStartOver' | 'facesRoll' | 'facesAge' | 'facesPress' | 'facesParts' | 'facesLight' | 'facesDay' | 'facesMoon' | 'facesNoir' | 'facesCandle' | 'facesHair' | 'facesHairColor' | 'facesHead' | 'facesNose' | 'facesEyes' | 'facesBrows' | 'facesMouth' | 'facesBeard' | 'facesSkin' | 'facesWeight' | 'facesMood' | 'facesEars' | 'facesClothes' | 'facesLook' | 'facesFace' | 'facesWhole' | 'facesWorld' | 'facesAnyone' | 'facesEyeColor' | 'facesHats' | 'facesGlasses' | 'facesJewels' | 'facesMarks' | 'facesMore' | 'facesCoats' | 'facesBottoms' | 'facesShoes' | 'facesInHand' | 'facesWorn' | 'facesPose' | 'facesPosture' | 'facesChair' | 'facesLittle' | 'facesAnywhere' | 'facesGaunt' | 'facesLean' | 'facesEven' | 'facesStout' | 'facesVeryStout' | 'facesKeptSaid' | 'facesHand' | 'facesNovel' | 'facesLino' 
  // the screenplay's Elements list (TUTOR-B; reorg/ScriptElements.tsx): the eight kinds of line, in the order of their keys. No word names a Board, a Page or a Card.
  | 'scriptElements' | 'scriptElScene' | 'scriptElAction' | 'scriptElCharacter' | 'scriptElParen' | 'scriptElDialogue' | 'scriptElTransition' | 'scriptElShot' | 'scriptElGeneral'
  // a stage play's names for four of them
  | 'scriptElStageScene' | 'scriptElDirection' | 'scriptElBlackout' | 'scriptElAtRise'
  // and its Names tab (reorg/ScriptNamesTab.tsx)
  // a story's Names tab (reorg/StoryNamesTab.tsx)
  | 'storyNamesSectionsCol' | 'storyNamesMentionsCol' | 'storyNamesEmpty'
  // first names (reorg/FirstNameOffer.tsx): what the offer says, and the line after it
  | 'storyNamesOffer' | 'storyNamesOfferOne' | 'storyBibleOffer' | 'storyBibleOfferOne' | 'storyNamesTaken' | 'storyNamesUndo'
  // Read Aloud and Table Read, in Feedback (reorg/ReadAloudMark.tsx)
  | 'readAloud' | 'tableRead' | 'readNoVoices' | 'readBack' | 'readPause' | 'readGoOn' | 'readForward' | 'readSlower' | 'readFaster' | 'readVoice' | 'readNarrator' | 'readClose'
  // Track Changes (reorg/TrackChanges.tsx)
  // SAVE A COPY (Nick, Dec 26; reorg/copies/)
  | 'youTitle' | 'youCustomize' | 'youDone' | 'youAsOthers' | 'youHint' | 'youTheirs' | 'youNoName' | 'youLineHint' | 'youSince' | 'youWord' | 'youWords' | 'youGoals' | 'youWork' | 'youNumbers' | 'youEarned' | 'youMark' | 'youLetters' | 'youColor' | 'youColorTheme' | 'youColorAny' | 'youArt' | 'youArtRings' | 'youArtSquares' | 'youArtSignal' | 'youArtSky' | 'youArtStrokes' | 'youEyeOpen' | 'youEyeShut' | 'youMoveUp' | 'youMoveDown' | 'youMoveOver' | 'youTakeAway' | 'youSetGoal' | 'youGoal' | 'youGoalGone' | 'youKindWords' | 'youKindHabit' | 'youMakeWords' | 'youMakeIn' | 'youMakeAll' | 'youMakeBy' | 'youMakeDays' | 'youSet' | 'youCancel' | 'youOf' | 'youBy' | 'youReached' | 'youEveryDay' | 'youOneDay' | 'youDaysWeek' | 'youDaySoFar' | 'youDaysSoFar' | 'youNumbersNone' | 'youStatWords' | 'youStatDay' | 'youStatDays' | 'youStatSitting' | 'youStatSittings' | 'youStatLongest' | 'youStatBest' | 'youStatQuickest' | 'youStatHour' | 'youHoursMinutes' | 'youHours' | 'youMinutes' | 'youSeconds' | 'youThemeOpen' | 'youNext' | 'youAddPage' | 'youFindPage' | 'youNoPage' | 'youWorkGone'
  // WORKSHOP'S RIGHT SIDE (circle/; Fable, Dec 30)
  | 'circSaidRead' | 'circSignedOut' | 'circTaken' | 'circKept' | 'circKeptOnly' | 'circThisPage' | 'circCircle' | 'circPeople' | 'circYou' | 'circYouSmall' | 'circAnd' | 'circRead' | 'circReadShort' | 'circDone' | 'circFrom' | 'circNobodyYet' | 'circSend' | 'circCloses' | 'circNoRounds' | 'circNamed' | 'circBlind' | 'circChoose' | 'circInvite' | 'circOther' | 'circLeave' | 'circStart' | 'circHaveInvite' | 'circNobodySees' | 'circAtDesk' | 'circReading' | 'circTalk' | 'circTalkName' | 'circTalkUp' | 'circTalkDown' | 'circSay' | 'circSayIt' | 'circReport' | 'circNobodyHas' | 'circWith' | 'circChanged' | 'circSendNew' | 'circToday' | 'circYesterday' | 'circReader' | 'circThisReader' | 'circWhole' | 'circAnswer' | 'circAnswerTo' | 'circHelped' | 'circNotNow' | 'circArrive' | 'circArriveHelp' | 'circComeIn' | 'circCharter' | 'circCharterHere' | 'circName' | 'circHow' | 'circFriends' | 'circFriendsSay' | 'circOpen' | 'circOpenSay' | 'circDay' | 'circSun' | 'circMon' | 'circTue' | 'circWed' | 'circThu' | 'circFri' | 'circSat' | 'circNoDay' | 'circLater' | 'circStartIt' | 'circBring' | 'circBringHow' | 'circLinkHere' | 'circLinkStop' | 'circCopy' | 'circCopied' | 'circDoneWord' | 'circSendTo' | 'circWhat' | 'circSection' | 'circWholePage' | 'circWord' | 'circWordHint' | 'circSigned' | 'circSignedBlind' | 'circSendIt' | 'circLeaveIt' | 'circStay' | 'circStays' | 'circGoes' | 'circLeaveSay' | 'circLeavePlain' | 'circComment' | 'circSayAbout' | 'circTakeBack' | 'circAsks' | 'circWholeHint' | 'circFile' | 'circHaveRead' | 'circFiled' | 'circTyped' | 'circSlow' | 'circBusy' | 'circAgain' | 'circNoGo' | 'circWent' | 'circNoPost' | 'circYours' | 'circOpenRead' | 'circSentStays' | 'circLook' | 'circPaste' | 'circNotLink' | 'circJoinIt' | 'circAlready' | 'circInvitedBy' | 'circReported' | 'circSignedTick' | 'circReaderHere' | 'circReadOn' | 'circNoticeGrief' | 'circNoticeViolence' | 'circNoticeSexual' | 'circNoticeHarm' | 'circNoticeOther' | 'circShow'
  | 'noteFromPhone' | 'savedCopies' | 'copyNameHint' | 'copySave' | 'copyHelpLabel' | 'copyHelp' | 'copyToday' | 'copyWordOne' | 'copyWordMany' | 'copyDelete' | 'copyDeleted' | 'copyUndo' | 'copyBringBack' | 'copyMakePage' | 'copyClose' | 'copyMade' | 'copyOpen' | 'copySectionsLabel'
  | 'trackChanges' | 'trackSince' | 'trackTakenOut' | 'trackAdded' | 'trackAccept' | 'trackGiveBack' | 'trackTakeOut' | 'trackAcceptAll' | 'trackAcceptAllAsk' | 'trackNone' | 'trackOffAsk' | 'trackTurnOff' | 'trackKeep' | 'trackTooBig' | 'trackAcceptOne' | 'trackAcceptMany' | 'trackPutBack' | 'trackBoxClose' | 'trackChangesOne' | 'trackChangesMany' | 'trackGiveBackAll' | 'trackTakeOutAll' | 'trackNow' | 'trackShowAll'
  // Where Did I Say That?, in Feedback (reorg/WhereSaid.tsx)
  | 'whereSaid' | 'whereSaidProject' | 'whereSaidBack' | 'whereSaidFind' | 'whereSaidHere' | 'whereSaidLines' | 'whereSaidMore' | 'whereSaidOne' | 'whereSaidMany' | 'whereSaidOnOne' | 'whereSaidOnMany'
  | 'whereSaidThisPage' | 'whereSaidLooks' | 'zoomOutProject' | 'zoomOutAll' | 'zoomOutOneBoard' | 'zoomOutBoards' | 'zoomOutOnePage' | 'zoomOutPages' | 'zoomOutFluxProject' | 'zoomOutFluxAll' | 'fillLine' | 'fillPress' | 'fillMoved' | 'saidCards' | 'saidConnected' | 'saidNotConnected' | 'saidConnect' | 'saidOneCard' | 'saidManyCards' | 'whereSaidAnd' | 'whereSaidNone' | 'whereSaidNoCards'
  // the Continuity Check, in Feedback (reorg/ContinuityCheck.tsx)
  | 'ccEmpty' | 'ccTooMuch'
  | 'ccName' | 'ccFinds' | 'ccSends' | 'ccWords' | 'ccCards' | 'ccOneCard' | 'ccOfCards' | 'ccWithWords' | 'ccWithWordsOne' | 'ccLarge'
  | 'ccLargeOrder' | 'ccCutShort' | 'ccCutOnly' | 'ccTo' | 'ccMaker' | 'ccMakerSays' | 'ccKeeps' | 'ccKeepsWhat' | 'ccCheck' | 'ccNothingChanges'
  | 'ccReading' | 'ccAsked' | 'ccPairOne' | 'ccPairs' | 'ccKin' | 'ccAge' | 'ccDate' | 'ccPlace' | 'ccNameKind' | 'ccRule'
  | 'ccBothRight' | 'ccAgain' | 'ccRead' | 'ccReadOne' | 'ccReadLarge' | 'ccMiss' | 'ccNone' | 'ccNoCards' | 'ccNoCardsSay' | 'ccStay'
  | 'ccUndo' | 'ccOffline' | 'ccFailed' | 'ccLimit' | 'ccOff'
  | 'scriptNames' | 'scriptCharacters' | 'scriptLocations' | 'scriptScenesCol' | 'scriptSpeechesCol' | 'scriptNextPlace' | 'scriptNewScene' | 'scriptNewAct' | 'scriptNoScenes' | 'scriptNewTitle' | 'scriptHerCard' | 'scriptNamesEmpty'
  | 'exportTitle' | 'exportClose' | 'exportWaysOut' | 'exportWord' | 'exportWordFor' | 'exportPdf' | 'exportPdfFor'
  | 'exportEpub' | 'exportEpubFor' | 'exportGoEpub' | 'exportNoteEpub' | 'exportMakesEpub' | 'exportCarriesEpub' | 'exportLeavesEpub' | 'exportLooksEpub'
  | 'exportWeb' | 'exportWebFor' | 'exportMd' | 'exportMdFor' | 'exportTxt' | 'exportTxtFor' | 'exportWhat' | 'exportSectionsOf'
  | 'exportPlan' | 'exportSources' | 'exportAttached' | 'exportComments' | 'exportChanges' | 'exportChangesNote' | 'exportChoose' | 'exportNothingFlag' | 'exportFlags' | 'exportStop' | 'exportTickAll'
  | 'exportName' | 'exportGoDocx' | 'exportGoPdf' | 'exportGoHtml' | 'exportGoMd' | 'exportGoTxt' | 'exportPageOf' | 'exportPrev'
  | 'exportNext' | 'exportPagesWords' | 'exportWords' | 'exportPageWords'
  | 'exportHead' | 'exportSteps'
  // the Export window, tip 1 (EXPORT, Dec 23; reorg/ExportWindow.tsx and its parts)
  | 'exportNoSources' | 'exportNow' | 'exportOpenTip' | 'exportBack' | 'exportCopyText' | 'exportCopyFormatted' | 'exportCopied' | 'exportCopyFailed'
  | 'exportOwn' | 'exportKeepsOwn' | 'exportMoveSection' | 'exportRename' | 'exportNothingPreview' | 'exportNoteWeb'
  | 'exportNoteMd' | 'exportNoteTxt' | 'exportBxHead' | 'exportBxNothingStops' | 'exportBxPlanOne' | 'exportBxPlanMany'
  | 'exportBxEmptyOne' | 'exportBxEmptyMany' | 'exportBxSourceOne' | 'exportBxSourceMany' | 'exportBxCardOne' | 'exportBxCardMany' | 'exportMakes' | 'exportCarries'
  | 'exportLeaves' | 'exportLooks' | 'exportMakesDocx' | 'exportMakesPdf' | 'exportMakesHtml' | 'exportMakesMd'
  | 'exportMakesTxt' | 'exportCarriesDocx' | 'exportCarriesPdf' | 'exportCarriesHtml' | 'exportCarriesMd' | 'exportCarriesTxt'
  | 'exportLeavesDocx' | 'exportLeavesPdf' | 'exportLeavesHtml' | 'exportLeavesMd' | 'exportLeavesTxt' | 'exportLooksDocx'
  // NO FILE WITHOUT HER WORDS (EXPORT, L130; reorg/leftOut.ts)
  | 'exportBxLeftOut' | 'exportBxHeld' | 'exportAnyway' | 'exportBxThe' | 'exportBxStays' | 'exportBxStay' | 'exportBxAnd' | 'exportBxStaysOut' | 'exportBxStayOut' | 'formatTitleRow' | 'formatNamePage' | 'formatUnderTitle' | 'exportBxNoTitle'
  | 'exportLooksPdf' | 'exportLooksHtml' | 'exportLooksMd' | 'exportLooksTxt'
  | 'exportStagePlay' | 'exportPlayPage' | 'exportPlayPages'
  | 'reorgPresetGroupStage' | 'planStagePlay' | 'planOneAct' | 'planTenMinute' | 'planStageCharacters' | 'planStageCharactersP' | 'planStageSetting' | 'planStageSettingP' | 'planStageActOne' | 'planStageActTwo' | 'planStageScene1' | 'planStageScene2' | 'planStageScene3' | 'planStageSceneP' | 'planStageThePlay' | 'planStageThePlayP'
  | 'exportKeysN' | 'exportScreenplay' | 'exportScreenplayPage' | 'exportScreenplayPages' | 'exportPdfPage'
  | 'exportPdfPageFor' | 'exportPdfScript' | 'exportPdfScriptFor' | 'exportFountain' | 'exportFountainFor' | 'exportFdx'
  | 'exportFdxFor' | 'exportGoFountain' | 'exportGoFdx' | 'exportTitleSheet' | 'exportLeftEmpty' | 'exportNoWords' | 'exportLeftProse'
  | 'exportLeftTitle' | 'exportScriptLayout' | 'exportScriptLayoutNote' | 'exportSceneNumbers' | 'exportNumbersOff' | 'exportNumbersLeft' | 'exportNumbersBoth' | 'exportWithStoryboard' | 'exportMakesPdfPage' | 'exportMakesPdfScript' | 'exportMakesFountain'
  | 'exportMakesFdx' | 'exportCarriesPdfPage' | 'exportCarriesPdfScript' | 'exportCarriesFountain' | 'exportCarriesFdx' | 'exportLeavesPdfPage'
  | 'exportLeavesPdfScript' | 'exportLeavesFountain' | 'exportLeavesFdx' | 'exportLooksScriptPdf' | 'exportLooksFountain' | 'exportLooksFdx'
  | 'figOutPicture' | 'figOutMissing'
  // your world in the Export window (EXPORT; reorg/ExportWorldPack.tsx)
  | 'exportScopeProject' | 'exportProjectHeadOne' | 'exportProjectHead' | 'exportProjectOf' | 'exportProjectSections' | 'exportProjectScript' | 'exportProjectSettings' | 'exportProjectZip' | 'exportTickAllPages'
  | 'topNoteWord' | 'exportTopTip' | 'exportTopTipScript' | 'publishNothingPosted'
  | 'exportScopePage' | 'exportScopeWorld' | 'exportWorldName' | 'exportPackIn' | 'exportPackCard' | 'exportPackCards' | 'exportPackNone' | 'exportPackSecrets' | 'exportNotesFolder' | 'exportNotesFolderFor' | 'exportGoNotes' | 'exportNotesPicture' | 'exportPackConnected' | 'exportPackChart'
  // this Board, its Sheets (EXPORT; reorg/ExportBoard.tsx)
  | 'exportScopeBoard' | 'exportSheetOne' | 'exportSheets' | 'exportStaysOutOne' | 'exportStaysOut' | 'exportDrawingSheets'
  | 'exportCbz' | 'exportCbzFor' | 'exportGoCbz' | 'exportStrip' | 'exportStripFor' | 'exportGoStrip' | 'exportComicPage' | 'exportStripOf' | 'exportComicLeft' | 'exportCast' | 'exportCastFor' | 'exportGoCast' | 'exportCastNames' | 'exportCastGround' | 'exportCastPaper' | 'exportCastClear' | 'exportCastAlt' | 'exportDrawingCast' | 'exportPersonOne' | 'exportPeople' | 'exportCastOutOne' | 'exportCastOut' | 'exportKeysOne'
  | 'storyGroup' | 'storyLetter' | 'storyNewspaper' | 'storyAskDate' | 'storyAskGreeting' | 'storyAskBody' | 'storyAskSignoff' | 'storyAskMasthead' | 'storyAskDateline' | 'storyAskHeadline' | 'storyAskStory' | 'storyLog' | 'storyTelegram' | 'storyAskEntry' | 'storyAskWire' | 'storyAskSender'
  | 'scriptCheck' | 'scriptCheckUnsaid' | 'scriptCheckUnnamed' | 'scriptCheckBracket' | 'scriptCheckEmpty' | 'scriptCheckWhere' | 'scriptCheckWhen' | 'scriptCheckTwins' | 'scriptCheckNone'
  | 'scriptRename' | 'scriptRenameBack' | 'scriptRenameOld' | 'scriptRenameNew' | 'scriptRenamePlaces' | 'scriptRenamePlaceOne' | 'scriptRenameScene' | 'scriptRenameStands' | 'scriptRenameGo' | 'scriptRenameCancel' | 'scriptRenameNothing'
  | 'castElsewhere' | 'castElsewhereScript' | 'castPlaces' | 'castLineHere' | 'castLinesHere' | 'castForge' | 'castRenamePlaces' | 'castRenamePlaceOne'
  | 'scriptRenameDone' | 'scriptRenameDonePlaces' | 'scriptRenameDonePlaceOne' | 'scriptRenameLeft' | 'scriptRenameLeftOne' | 'scriptRenameUndo' | 'scriptRenameCardAsk' | 'scriptRenameCardAdd' | 'scriptRenameCardDone' | 'scriptRenameUndone' | 'scriptRenameUndoLeft'
  // the Event Card (store/eventKind.ts)
  | 'eventKind' | 'eventFieldWhen'
  // her Index (reorg/IndexWindow.tsx)
  | 'idxTitle' | 'idxSheetTitle' | 'idxWordOne' | 'idxWordMany' | 'idxClose' | 'idxFromCards' | 'idxAddWord' | 'idxAddHint' | 'idxAdd' | 'idxCancel' | 'idxEntryOne' | 'idxEntryMany' | 'idxMentionOne' | 'idxMentionMany' | 'idxNotSaid' | 'idxRename' | 'idxJoin' | 'idxUnder' | 'idxSee' | 'idxOut' | 'idxJoinWith' | 'idxUnderWhich' | 'idxSeeWhich' | 'idxChoose' | 'idxUnderNone' | 'idxJoined' | 'idxPutUnder' | 'idxOnItsOwn' | 'idxTookOut' | 'idxSeeAlsoLine' | 'idxEmpty' | 'idxUndo' | 'idxListNote' | 'idxPagesNote' | 'idxAll' | 'idxDrop' | 'idxDropped' | 'idxOpen' | 'idxNoCardNames' | 'idxEdit' | 'idxPrintSee' | 'idxPrintSeeAlso' | 'idxAddToIndex' | 'idxInIndex' | 'idxSaidAdded'
  // the World room (reorg/world/)
  | 'worldRoom' | 'worldToPages' | 'worldToWorld' | 'worldWhoLives' | 'worldWhatHappened' | 'worldNoWhen' | 'worldAddPerson' | 'worldAddEvent' | 'worldOtherBoard' | 'worldBackNext' | 'worldBuiltIn' | 'leftOpen' | 'leftNothing' | 'openPortrait' | 'openAlsoCalled' | 'openParent' | 'openParent2' | 'openPartner' | 'openHouse' | 'openWhen' | 'openBio' | 'openCrest' | 'openHistoryHouse' | 'openSeat' | 'openPicture' | 'openSize' | 'openCondition' | 'openTerrain' | 'openWeather' | 'openHistoryPlace'
  // and Story Bible beside them (reorg/StoryBible.tsx)
  | 'storyBibleScene' | 'storyBibleScenes' | 'storyBibleMore' | 'storyBibleMoreLoose' | 'storyBibleAddPerson' | 'storyBibleAddPlace' | 'storyBibleName' | 'storyBibleAdded' | 'storyBibleAddedNew' | 'storyBibleNoPeople' | 'storyBibleNoPlaces'
  // her Index in a Word file (reorg/ExportWindow.tsx)
  | 'exportIndexAsks' | 'exportDrawingStays' | 'sectionQuestions' | 'bookLineCopyright' | 'bookLineDedication' | 'bookLineEpigraph' | 'bookLineAbout'
  | 'formatTitle' | 'formatKept' | 'formatMixed' | 'formatSize' | 'formatSmaller' | 'formatLarger' | 'formatAlign' | 'formatLeft' | 'formatCenter' | 'formatJustified' | 'formatNone' | 'formatParas' | 'formatSpace' | 'formatIndent' | 'formatNames' | 'formatNamesProject' | 'formatCaps' | 'formatThird' | 'formatFresh' | 'formatFreshProject' | 'formatMore' | 'formatBreaks' | 'formatAsWritten' | 'formatBreakSpace' | 'formatPaper' | 'formatLetter' | 'formatA4' | 'formatPaper5x8' | 'formatPaper55x85' | 'formatPaper6x9' | 'exportForPrint' | 'exportPagesOf' | 'exportCover' | 'exportCoverChoose' | 'exportCoverFirst' | 'exportPerSheet' | 'exportAuthor' | 'formatNote' | 'formatStandIn' | 'formatOnlyHere' | 'formatReaders' | 'formatBack' | 'formatOpenings' | 'formatPlain' | 'formatDropCap' | 'formatSmallCaps' | 'exportHeadLeft' | 'exportHeadRight' | 'exportContentsNumbers'
  // As a Submission, the standard manuscript (EXPORT, Dec 24; reorg/ExportSettings.tsx)
  | 'exportSubmission' | 'exportSubFont' | 'exportSubTimes' | 'exportSubCourier' | 'exportSubName' | 'exportSubContact' | 'exportSubOnce' | 'exportSubLeft' | 'exportSubScenes'
  // To Read Aloud (EXPORT, Dec 27; reorg/ExportSettings.tsx)
  | 'exportAloud'
  // a screenplay with no Title Page (EXPORT, Dec 27; reorg/ExportBefore.tsx)
  | 'exportBxNoTitlePage' | 'exportBxAddOne'
  | 'exportPrint' | 'exportPrintFailed' | 'exportPrintNoTitle'
  | 'helpWhyFeatureStoryInvestigative' | 'modeNoticeOn' | 'modeNoticeTurnOff' | 'modeNoticeOff' | 'modeNoticeBack' | 'modeNoticeWhere' | 'modeNoticeQuiet' | 'sessionQuiet' | 'sessionQuietHint' | 'sessionQuietOn' | 'quietWords' | 'quietWord' | 'fluxGlitchSwitch' | 'fluxGlitchSwitchName';


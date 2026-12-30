// KEYBOARD SHORTCUTS (Nick's wave four, section 7; Fable, Dec 24, 4:14 pm: "yes, all ten, and both defaults"): the one table of the keys the app answers to, a row a shortcut.
// Settings' page lists these rows and nothing else. Listed: every Ctrl or Cmd, Alt and function key, and the plain keys that are commands. Not listed: typing, and the arrows inside a menu or a list
// (the three lists that move a row with plain Up and Down are named, so she can find them).
// NOT YET TRUE: the handlers still name their own keys. They read these rows on L117's tree (the same keys, no new behavior), and a source check then turns red on a key decided anywhere else.

import type { DeskTermId } from './lexicon/terms';

export type ShortcutGroup = 'writing' | 'moving' | 'boards' | 'windows';
export const SHORTCUT_GROUPS: readonly ShortcutGroup[] = ['writing', 'moving', 'boards', 'windows'];

export interface Shortcut {
  id: string;
  group: ShortcutGroup;
  /** Each entry is one way to do it; keys held together are joined by "+". "Mod" is Ctrl, or the Command key on a Mac. */
  keys: readonly string[];
  /** A Mac's ways, where they are not the same keys under other names. */
  mac?: readonly string[];
  /** What it does, and where it answers. */
  name: DeskTermId;
  where: DeskTermId;
}

const row = (group: ShortcutGroup, id: string, keys: readonly string[], name: DeskTermId, where: DeskTermId, mac?: readonly string[]): Shortcut => ({ id, group, keys, name, where, ...(mac ? { mac } : {}) });

export const SHORTCUTS: readonly Shortcut[] = [
  row('writing', 'bold', ['Mod+B'], 'keysBold', 'keysAtPageOrCard'),
  row('writing', 'italic', ['Mod+I'], 'keysItalic', 'keysAtPageOrCard'),
  row('writing', 'underline', ['Mod+U'], 'keysUnderline', 'keysAtPageOrCard'),
  row('writing', 'strike', ['Mod+S'], 'keysStrike', 'keysAtWalkNote'),
  row('writing', 'undo', ['Mod+Z'], 'keysUndo', 'keysAtPageOrCard'),
  row('writing', 'redo', ['Mod+Shift+Z', 'Mod+Y'], 'keysRedo', 'keysAtPageOrCard'),
  row('writing', 'word-delete', ['Ctrl+Backspace', 'Ctrl+Delete'], 'keysWordDelete', 'keysAtPageOrCard', ['Alt+Backspace', 'Alt+Delete']),
  row('writing', 'indent', ['Tab'], 'keysIndent', 'keysAtPage'),
  row('writing', 'outdent', ['Shift+Tab'], 'keysOutdent', 'keysAtPage'),
  row('writing', 'indent-paragraph', ['Tab+1'], 'keysIndentParagraph', 'keysAtPage'),
  row('writing', 'selection-menu', ['Shift+F10'], 'keysSelectionMenu', 'keysAtDraft'),
  row('writing', 'script-kind', ['Mod+1…8'], 'keysScriptKind', 'keysAtScript'),
  row('writing', 'script-next', ['Tab'], 'keysScriptNext', 'keysAtScript'),
  row('writing', 'script-back', ['Shift+Tab'], 'keysScriptBack', 'keysAtScript'),
  row('writing', 'offer-name', ['Tab'], 'keysOfferName', 'keysAtOffer'),
  row('writing', 'new-note-here', ['Alt+N'], 'keysNewNote', 'keysAtAnywhere', ['Ctrl+Option+N']),
  row('writing', 'new-note', ['Alt+J'], 'keysNewNote', 'keysAtAnywhere'),
  row('writing', 'new-note-rail', ['N'], 'keysNewNote', 'keysAtPlainRail'),
  row('writing', 'new-section', ['Mod+Enter'], 'keysNewSection', 'keysAtDraft'),
  row('writing', 'keep-note', ['Mod+Enter'], 'keysKeepNote', 'keysAtNewNote'),
  row('writing', 'quick-add', ['Mod+Enter'], 'keysQuickAdd', 'keysAtQuickForm'),
  row('writing', 'leave', ['F9', 'Esc'], 'keysLeave', 'keysAtFreeWrite'),

  row('moving', 'row-move', ['Alt+Up', 'Alt+Down'], 'keysRowMove', 'keysAtRows'),
  row('moving', 'row-nest', ['Alt+Left', 'Alt+Right'], 'keysRowNest', 'keysAtNestRows'),
  row('moving', 'row-handle', ['Up', 'Down'], 'keysRowHandle', 'keysAtHandles'),
  row('moving', 'step', ['Left', 'Right', 'PageUp', 'PageDown'], 'keysStep', 'keysAtWalk'),
  row('moving', 'find-page', ['Mod+F'], 'findInPage', 'keysAtPage'),
  row('moving', 'find-replace', ['Mod+H'], 'findReplace', 'keysAtPage', ['Mod+Shift+H']),
  row('moving', 'find-next', ['Enter'], 'keysFindNext', 'keysAtFind'),
  row('moving', 'find-back', ['Shift+Enter'], 'keysFindBack', 'keysAtFind'),
  row('moving', 'name-card', ['Mod+Click'], 'keysNameCard', 'keysAtName'),
  row('moving', 'leave-page', ['Esc'], 'keysLeavePage', 'keysAtPage'),

  row('boards', 'board-undo', ['Mod+Z'], 'keysUndo', 'keysAtBoardOrMap'),
  row('boards', 'drawing-redo', ['Mod+Shift+Z'], 'keysRedo', 'keysAtPenOn'),
  row('boards', 'zoom-in', ['Mod+='], 'keysZoomIn', 'keysAtBoard'),
  row('boards', 'zoom-out', ['Mod+-'], 'keysZoomOut', 'keysAtBoard'),
  row('boards', 'zoom-true', ['Mod+0'], 'keysZoomTrue', 'keysAtBoard'),
  row('boards', 'open-card', ['Enter'], 'keysOpenCard', 'keysAtChosenCard'),
  row('boards', 'card-menu', ['Shift+F10'], 'keysCardMenu', 'keysAtChosenCard'),
  row('boards', 'card-choose', ['Left', 'Right', 'Up', 'Down'], 'keysCardChoose', 'keysAtBoard'),
  row('boards', 'card-move', ['Alt+Left', 'Alt+Right', 'Alt+Up', 'Alt+Down'], 'keysCardMove', 'keysAtChosenCard'),
  row('boards', 'card-move-small', ['Alt+Shift+Left', 'Alt+Shift+Right', 'Alt+Shift+Up', 'Alt+Shift+Down'], 'keysCardMoveSmall', 'keysAtChosenCard'),
  row('boards', 'line-choose', ['Tab', 'Enter'], 'keysLineChoose', 'keysAtLineOut'),
  row('boards', 'card-delete', ['Delete', 'Backspace'], 'keysDeleteChosen', 'keysAtBoard'),
  row('boards', 'let-go', ['Esc'], 'keysLetGo', 'keysAtBoard'),
  row('boards', 'pen', ['P'], 'keysPen', 'keysAtPenOn'),
  row('boards', 'eraser', ['E'], 'keysEraser', 'keysAtPenOn'),
  row('boards', 'select', ['S'], 'keysSelect', 'keysAtPenOn'),
  row('boards', 'turn', ['Left', 'Right'], 'keysTurn', 'keysAtTurnHandle'),
  row('boards', 'turn-far', ['Shift+Left', 'Shift+Right'], 'keysTurnFar', 'keysAtTurnHandle'),
  row('boards', 'split-zoom', ['+', '-', '0'], 'keysSplitZoom', 'keysAtSplitBoard'),

  row('windows', 'find-or-do', ['Mod+K'], 'keysFindOrDo', 'keysAtNotFreeWrite'),   // TRUST, piece J: the one box (reorg/find/FindOrDo.tsx)
  row('windows', 'front-menu', ['Mod+/'], 'keysFrontMenu', 'keysAtFrontMenu'),
  // PARKED, NOT DELETED (Fable, Dec 25, 1:42 am: "Ctrl + [ and ] go to every look"; their ids stay, the checks know them):
  //> row('windows', 'nomad-front', ['Mod+['], 'keysFrontMenu', 'keysAtNomad'),
  //> row('windows', 'nomad-back', ['Mod+]'], 'keysBackMenu', 'keysAtNomad'),
  row('windows', 'nomad-front', ['Mod+['], 'keysFrontMenu', 'keysAtFrontMenu'),
  row('windows', 'nomad-back', ['Mod+]'], 'keysBackMenu', 'keysAtFrontMenu'),
  row('windows', 'export', ['Mod+Shift+E'], 'keysExport', 'keysAtExportable'),
  row('windows', 'print', ['Mod+P'], 'keysPrint', 'keysAtPageOrScript'),
  row('windows', 'export-choose', ['1…9', 'Enter'], 'keysExportChoose', 'keysAtExport'),
  row('windows', 'row-menu', ['Shift+F10'], 'keysRowMenu', 'keysAtListRow'),
  row('windows', 'close', ['Esc'], 'keysClose', 'keysAtOpenWindow'),
];

/** A Mac, a phone or a tablet of Apple's: the Command key's machines. */
export const onMac = (): boolean => typeof navigator !== 'undefined' && /^(Mac|iPhone|iPad)/.test(navigator.platform);

const CAP: Record<string, string> = { Up: '↑', Down: '↓', Left: '←', Right: '→', PageUp: 'Page Up', PageDown: 'Page Down' };
const MAC_CAP: Record<string, string> = { Mod: '⌘', Ctrl: '⌃', Alt: '⌥', Shift: '⇧', Backspace: '⌫', Enter: '↩' };

/** One way's keys as they are drawn, a cap each ("Mod+Shift+Z" is three). The plus and minus keys are keys too. */
export function keyCaps(way: string, mac: boolean): string[] {
  const parts = way === '+' ? ['+'] : way.split('+').filter((k) => k !== '');
  return parts.map((k) => (mac ? MAC_CAP[k] : k === 'Mod' ? 'Ctrl' : undefined) ?? CAP[k] ?? k);
}

/** A row's ways on this machine. */
export const waysOf = (s: Shortcut, mac: boolean): readonly string[] => (mac && s.mac ? s.mac : s.keys);

/** Settings' page, asked for from somewhere else (the "?" in the More menu): the rail opens Settings, and the page's fold opens with it. */
export const OPEN_SHORTCUTS = 'wz-open-shortcuts';
let asked = false;
export function openShortcuts(): void { asked = true; window.dispatchEvent(new Event(OPEN_SHORTCUTS)); }
/** Whether the page has been asked for and no fold has taken the asking yet. */
export const shortcutsAsked = (): boolean => asked;
/** True once after the page was asked for: the fold that draws it takes the asking. */
export function takeShortcutsAsk(): boolean { const was = asked; asked = false; return was; }

// THE WAYS INTO THE EXPORT WINDOW (Nick, Dec 21, his default 3): Publish's Export button (reorg/PublishView.tsx), Export on This Page in the Pages menu
// (reorg/panels/DocsPanel.tsx), and Ctrl + Shift + E (and Ctrl + P, which prints her Page without opening it). The window is mounted by the Page's own editor (pages/PageEditor.tsx; a screenplay's, components/ScriptEditor.tsx), which saves what she typed first.
// Nothing here runs on her typing: the listener reads a chord and stops at once on any other key.
import { createElement, useEffect, useRef, useState } from 'react';
import { later } from '../components/later';
import { laterCode } from '../store/laterCode';
import { getJournalEntry } from '../store/persistence';
import { flushAll } from '../store/flushRegistry';
import { goesOut } from '../store/boardGoesOut';
import { partsOfDoc } from './partsSeam';
import { useReorgPiece } from './themeGate';

export const EXPORT_OPEN = 'wz-export-open';

/** Ask for the Export window of this Page: the editor that holds it answers. */
export const openExportWindow = (entryId: string): void => { window.dispatchEvent(new CustomEvent(EXPORT_OPEN, { detail: { entryId } })); };

/** Ctrl + Shift + E (Cmd on a Mac). A layout whose E key types another alphabet still counts its E key; a Latin layout counts only the letter it types. */
export const isExportChord = (e: KeyboardEvent): boolean => {
  if (!(e.ctrlKey || e.metaKey) || !e.shiftKey || e.altKey || e.repeat) return false;
  const k = (e.key || '').toLowerCase();
  return k === 'e' || (e.code === 'KeyE' && !/^[a-z]$/.test(k));
};

/** Ctrl + P (Cmd on a Mac), by the same rule for other alphabets. */
export const isPrintChord = (e: KeyboardEvent): boolean => {
  if (!(e.ctrlKey || e.metaKey) || e.shiftKey || e.altKey) return false;
  const k = (e.key || '').toLowerCase();
  return k === 'p' || (e.code === 'KeyP' && !/^[a-z]$/.test(k));
};

/**
 * The Page's editor answers both ways in while `on` (a theme that has the window). Over an open window neither does anything.
 * With `save` (a Page's editor gives it; a Board's does not) Ctrl + P prints her Page as the window's printer would, where the computer's own print would print the screen.
 */
export function useExportDoor(entryId: string, on: boolean, open: () => void, save?: () => void): void {
  const run = useRef(open);
  run.current = open;
  const keep = useRef(save);
  keep.current = save;
  const printing = useRef(false);
  useEffect(() => {
    if (!on) return undefined;
    const go = () => { if (!document.querySelector('[data-export-window]')) run.current(); };
    const asked = (e: Event) => { if ((e as CustomEvent<{ entryId?: string }>).detail?.entryId === entryId) go(); };
    // Ctrl + P (Fable, Dec 24): an open window's own printer, where it shows one; else her Page, saved first, its pages built and handed over (reorg/printPage.ts, fetched on the press). Where no pages
    // can be made the window opens: it says why
    const print = () => {
      const button = document.querySelector<HTMLButtonElement>('[data-export-window] [data-export-print]');
      if (button) { button.click(); return; }
      if (printing.current) return;
      printing.current = true;
      keep.current?.();
      void printer().then((m) => m.printPage(entryId)).then((printed) => { if (!printed) go(); }, () => go()).finally(() => { printing.current = false; });
    };
    const chord = (e: KeyboardEvent) => {
      if (keep.current && isPrintChord(e)) { e.preventDefault(); e.stopPropagation(); if (!e.repeat) print(); return; }
      if (!isExportChord(e)) return;
      e.preventDefault(); e.stopPropagation(); go();
    };
    window.addEventListener(EXPORT_OPEN, asked);
    window.addEventListener('keydown', chord, true);
    return () => { window.removeEventListener(EXPORT_OPEN, asked); window.removeEventListener('keydown', chord, true); };
  }, [entryId, on]);
}

type WindowProps = { entryId: string; onClose: () => void; /** opened by a screenplay's Publish (Fable, Dec 25): the window says first that nothing is posted */ fromPublish?: boolean; /** opened from a Project's own ⋯ (Fable, Dec 26): on This Project */ thisProject?: boolean; /** opened from a Section of a play that is not a script: the script's window, without This Page */ fromProse?: boolean };

// The windows come in their own files, by themselves once the app is quiet (Fable, Dec 26: until now they were asked for at her first press, so with no connection that press did nothing at all)
const shut = (p: WindowProps) => p.onClose();
const PageWindow = later<WindowProps>(2, () => import('./ExportWindow').then((m) => m.ExportWindow), shut);
const ScriptWindow = later<WindowProps>(5, () => import('./ExportScript').then((m) => m.ExportScript), shut);
const BoardWindow = later<WindowProps>(13, () => import('./ExportBoard').then((m) => m.ExportBoardWindow), shut);
const printer = laterCode(13, () => import('./printPage'));

/** ONE PLAY, ONE KIND OF FILE (Fable, Dec 27, 5:43): where any Section of the Page is a script, its window is the script's, whichever Section is open, and reads from a script Section. */
const windowFor = (entryId: string): { id: string; kind: string | undefined } => {
  const e = getJournalEntry(entryId);
  if (!e || e.pageType === 'script' || e.pageType === 'board') return { id: entryId, kind: e?.pageType };
  const script = partsOfDoc(e).parts.find((p) => p.kind === 'script');
  return script ? { id: script.id, kind: 'script' } : { id: entryId, kind: e.pageType };
};

/** The window for what this Page is, as it is when she opens it. */
export function ExportWindowDoor(props: WindowProps) {
  // (from a Project's own menu the window opens on This Project, which takes a play among her other Pages as before)
  const [{ id, kind }] = useState(() => (props.thisProject ? { id: props.entryId, kind: getJournalEntry(props.entryId)?.pageType } : windowFor(props.entryId)));
  return createElement(kind === 'script' ? ScriptWindow : kind === 'board' ? BoardWindow : PageWindow, { ...props, entryId: id, fromProse: id !== props.entryId });
}

/** A Project's ⋯, Export (Fable, Dec 26): the window on This Project, from whatever she is on; `entryId` is a Page of that Project. */
export const PROJECT_EXPORT = 'wz-export-project';
export const exportProject = (entryId: string): void => { window.dispatchEvent(new CustomEvent(PROJECT_EXPORT, { detail: { entryId } })); };
export function ProjectExportDoor() {
  const [entryId, setEntryId] = useState<string | null>(null);
  useEffect(() => {
    const asked = (e: Event) => { const id = (e as CustomEvent<{ entryId?: string }>).detail?.entryId; if (!id || document.querySelector('[data-export-window]')) return; flushAll(); setEntryId(id); };
    window.addEventListener(PROJECT_EXPORT, asked);
    return () => window.removeEventListener(PROJECT_EXPORT, asked);
  }, []);
  return entryId ? createElement(ExportWindowDoor, { entryId, thisProject: true, onClose: () => setEntryId(null) }) : null;
}

/** A Board that holds Sheets, or keeps a Face, goes out too (reorg/ExportBoard.tsx): Ctrl + Shift + E and the Pages menu's Export answer while it is open. A Board with none answers neither with a window. */
export function BoardExportDoor({ entryId }: { entryId: string }) {
  const uplink = useReorgPiece('uplink'), top = useReorgPiece('top');
  const [open, setOpen] = useState(false);
  // a Sheet just made may still be waiting to be saved
  useExportDoor(entryId, uplink && top, () => { flushAll(); if (goesOut(getJournalEntry(entryId))) setOpen(true); });
  return open ? createElement(ExportWindowDoor, { entryId, onClose: () => setOpen(false) }) : null;
}

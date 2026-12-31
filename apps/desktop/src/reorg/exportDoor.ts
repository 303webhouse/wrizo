// THE WAYS INTO THE EXPORT WINDOW (Nick, Dec 21, his default 3): Publish's Export button (reorg/PublishView.tsx), Export on This Page in the Pages menu
// (reorg/panels/DocsPanel.tsx), and Ctrl + Shift + E (and Ctrl + P, which prints her Page without opening it). The window is mounted by the Page's own editor (pages/PageEditor.tsx; a screenplay's, components/ScriptEditor.tsx), which saves what she typed first.
// Nothing here runs on her typing: the listener reads a chord and stops at once on any other key.
import { createElement, useEffect, useRef, useState } from 'react';
import { later } from '../components/later';
import { laterCode } from '../store/laterCode';
import { getBinderPages, getJournalEntry } from '../store/persistence';
import { compareSections } from '../store/place';
import { scriptFormOf } from '../store/scriptMetrics';
import type { JournalEntry } from '../types';
import { specialOf } from './docKinds';
import { flushAll } from '../store/flushRegistry';
import { goesOut } from '../store/boardGoesOut';
import { partsOfDoc } from './partsSeam';
import { useReorgPiece } from './themeGate';

export const EXPORT_OPEN = 'wz-export-open';

/** Ask for the Export window of this Page: the editor that holds it answers. No editor holds a Page she is not on (its row's own list, a Card on the Shelf): the app's one door answers then, below, and until Dec 31 nobody did (Fable). */
export const openExportWindow = (entryId: string): void => {
  const detail: { entryId: string; taken?: boolean } = { entryId };
  window.dispatchEvent(new CustomEvent(EXPORT_OPEN, { detail }));
  if (!detail.taken) window.dispatchEvent(new CustomEvent(EXPORT_ELSEWHERE, { detail: { entryId } }));
};
const EXPORT_ELSEWHERE = 'wz-export-elsewhere';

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
    const asked = (e: Event) => { const d = (e as CustomEvent<{ entryId?: string; taken?: boolean }>).detail; if (d?.entryId !== entryId) return; d.taken = true; go(); };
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

type WindowProps = { entryId: string; onClose: () => void; /** opened by a screenplay's Publish (Fable, Dec 25): the window says first that nothing is posted */ fromPublish?: boolean; /** opened from a Project's own ⋯ (Fable, Dec 26): on This Project */ thisProject?: boolean; /** the script's window, opened from a Section that is not a script: without This Page */ fromProse?: boolean; /** the Section she is on, where the window reads from another */ openId?: string };

// The windows come in their own files, by themselves once the app is quiet (Fable, Dec 26: until now they were asked for at her first press, so with no connection that press did nothing at all)
const shut = (p: WindowProps) => p.onClose();
const PageWindow = later<WindowProps>(2, () => import('./ExportWindow').then((m) => m.ExportWindow), shut);
const ScriptWindow = later<WindowProps>(5, () => import('./ExportScript').then((m) => m.ExportScript), shut);
const BoardWindow = later<WindowProps>(13, () => import('./ExportBoard').then((m) => m.ExportBoardWindow), shut);
const printer = laterCode(13, () => import('./printPage'));

// Front and Back Matter, a Title Page among them, stand on neither side of the count below
const isMatter = (e: JournalEntry): boolean => !!specialOf({ id: e.id, name: e.pageSettings?.name ?? '', template: e.pageSettings?.template ?? null }) || /^(front|back|end) matter$/i.test((e.pageSettings?.name ?? '').trim());
/** A stage play's Characters and Setting, the Sections before its first scene: store/scriptPdf.ts playFront by the same rule (not imported: that file is a writer, and this one is always loaded). */
const castAndSetting = (projectId: string): ReadonlySet<string> => {
  const all = getBinderPages(projectId).slice().sort(compareSections);
  const first = all.findIndex((e) => e.pageType === 'script');
  return new Set(first < 0 || !all.some((e) => scriptFormOf(e) === 'stage') ? [] : all.slice(0, first).map((e) => e.id));
};

/**
 * ONE PLAY, ONE KIND OF FILE (Fable, Dec 27, 6:10): the script's window where the script Sections hold at least as many of her words as the prose ones (Front and Back Matter, a Title Page, and a play's
 * Characters and Setting counted on neither side; with no words yet, where there are at least as many script Sections as prose ones). Otherwise the Page's window, the script Sections going out in it as
 * they do. One window for a Page, whichever Section is open: it is read from a Section of its own kind.
 */
const windowFor = (entryId: string): { id: string; kind: string | undefined } => {
  const e = getJournalEntry(entryId);
  const asIs = { id: entryId, kind: e?.pageType };
  if (!e || e.pageType === 'board') return asIs;
  const { doc, parts } = partsOfDoc(e);
  if (parts.length < 2) return asIs;
  const front = castAndSetting(doc.id);
  const counted = parts.filter((p) => { const s = getJournalEntry(p.id); return !!s && !front.has(p.id) && !isMatter(s); });
  const held = (kind: 'script' | 'text') => counted.filter((p) => p.kind === kind).reduce((n, p) => ({ sections: n.sections + 1, words: n.words + p.words }), { sections: 0, words: 0 });
  const script = held('script'), prose = held('text');
  const play = script.sections > 0 && (script.words + prose.words > 0 ? script.words >= prose.words : script.sections >= prose.sections);
  if (play === (e.pageType === 'script')) return asIs;
  const kind = play ? 'script' : 'text';
  const other = counted.find((p) => p.kind === kind) ?? parts.find((p) => p.kind === kind);
  return other ? { id: other.id, kind: getJournalEntry(other.id)?.pageType } : asIs;
};

/** The window for what this Page is, as it is when she opens it. */
export function ExportWindowDoor(props: WindowProps) {
  // (from a Project's own menu the window opens on This Project, which takes a play among her other Pages as before)
  const [{ id, kind }] = useState(() => (props.thisProject ? { id: props.entryId, kind: getJournalEntry(props.entryId)?.pageType } : windowFor(props.entryId)));
  return createElement(kind === 'script' ? ScriptWindow : kind === 'board' ? BoardWindow : PageWindow, { ...props, entryId: id, fromProse: kind === 'script' && id !== props.entryId, openId: props.entryId });
}

/** A Project's ⋯, Export (Fable, Dec 26): the window on This Project, from whatever she is on; `entryId` is a Page of that Project. And Export on a Page she is not on: the same door, on that Page. */
export const PROJECT_EXPORT = 'wz-export-project';
export const exportProject = (entryId: string): void => { window.dispatchEvent(new CustomEvent(PROJECT_EXPORT, { detail: { entryId } })); };
export function ProjectExportDoor() {
  const [on, setOn] = useState<{ entryId: string; thisProject?: boolean } | null>(null);
  useEffect(() => {
    const asked = (e: Event) => { const id = (e as CustomEvent<{ entryId?: string }>).detail?.entryId; if (!id || document.querySelector('[data-export-window]')) return; flushAll(); setOn(e.type === PROJECT_EXPORT ? { entryId: id, thisProject: true } : { entryId: id }); };
    window.addEventListener(PROJECT_EXPORT, asked); window.addEventListener(EXPORT_ELSEWHERE, asked);
    return () => { window.removeEventListener(PROJECT_EXPORT, asked); window.removeEventListener(EXPORT_ELSEWHERE, asked); };
  }, []);
  return on ? createElement(ExportWindowDoor, { ...on, onClose: () => setOn(null) }) : null;
}

/** A Board that holds Sheets, or keeps a Face, goes out too (reorg/ExportBoard.tsx): Ctrl + Shift + E and the Pages menu's Export answer while it is open. A Board with none answers neither with a window. */
export function BoardExportDoor({ entryId }: { entryId: string }) {
  const uplink = useReorgPiece('uplink'), top = useReorgPiece('top');
  const [open, setOpen] = useState(false);
  // a Sheet just made may still be waiting to be saved
  useExportDoor(entryId, uplink && top, () => { flushAll(); if (goesOut(getJournalEntry(entryId))) setOpen(true); });
  return open ? createElement(ExportWindowDoor, { entryId, onClose: () => setOpen(false) }) : null;
}

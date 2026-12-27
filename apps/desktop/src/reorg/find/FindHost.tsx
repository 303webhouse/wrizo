// FIND OR DO, WHERE THE APP HEARS FOR IT: Ctrl + K opens the box, Ctrl + F and Ctrl + H open Search on her Page. The box itself (FindOrDo.tsx) comes by itself once the app is quiet, and stands from its first opening on (it lights a find on
// the Page after it has shut).
import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { later } from '../../components/later';
import { useWriteQuiet } from '../../flux3/jackIn';
import { getJournalEntry } from '../../store/persistence';
import { pageHere } from '../../store/pageHere';
import { holdForField } from '../search/searchBack';
import { opensHere } from './findHere';
import { box, closeFind, findStands, openFind, searchHere, thenSearch, typeAhead, useShown, workshopStands } from './findDoor';

const FindOrDo = later(1, () => import('./FindOrDo').then((m) => m.FindOrDo), () => closeFind());
/** Find in the Page, as findTools.ts has it (find-or-do-unit holds the two together): the keys ask before that list is here. */
export const FIND_HERE = { id: 'find', needs: 'menu' } as const;

export function FindHost() {
  const open = useShown(), quiet = useWriteQuiet();
  const { pathname } = useLocation();
  const [opened, setOpened] = useState(false);
  useEffect(() => { if (open) setOpened(true); }, [open]);
  // asked for in the first moments, before its file is here: what she types is kept for the box and never lands in her words
  useEffect(() => {
    if (!open || box.here) return undefined;
    const hold = (e: KeyboardEvent) => {
      if (box.here || e.ctrlKey || e.metaKey || e.altKey || e.isComposing || e.key === 'Shift') return;
      e.preventDefault(); e.stopPropagation();
      if (e.key === 'Escape') closeFind(); else typeAhead(e.key);
    };
    window.addEventListener('keydown', hold, true);
    return () => window.removeEventListener('keydown', hold, true);
  }, [open]);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!(e.ctrlKey || e.metaKey) || e.altKey) return;
      const key = e.key.toLowerCase();
      // CTRL + F AND CTRL + H (Fable, Dec 25): Search was said to be on Ctrl + F and no key was there, so the browser's own bar came, which reads one Section and replaces nothing. A Mac keeps Command + H for itself: there it is with Shift
      const ask = key === 'k' && !e.shiftKey ? 'box' : key === 'f' && !e.shiftKey ? 'find' : key === 'h' && e.shiftKey === (e.metaKey && !e.ctrlKey) ? 'replace' : null;
      if (!ask) return;
      if (quiet) return;   // never in Free Write, Wire In or Sprint
      if (document.querySelector('.wz-splash')) return;   // the first run's drawing: a chord reaches the page untouched (Fable, Dec 7)
      if (ask === 'box') { e.preventDefault(); openFind(); return; }
      const here = pageHere(pathname);   // asked at the key: the Page may have been born since this was drawn
      if (e.defaultPrevented || !here || !opensHere(FIND_HERE, getJournalEntry(here) ?? null) || workshopStands(here) || document.querySelector('.wz-delete-dialog, [aria-modal="true"]')) return;   // no Page here, Workshop's side in its place, or a window over it: the browser's own
      e.preventDefault();
      holdForField();
      if (findStands()) thenSearch(here, ask === 'replace'); else searchHere(here, ask === 'replace');
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [quiet, pathname]);
  return opened ? <FindOrDo /> : null;
}

// THE SCREENPLAY'S NAMES (TUTOR-B; Fable, Dec 22, 7:26 pm, script-menus-brief-dec22.md section 2; the Wrizors' pictures menus-r2-03 to 05): her characters and places, the whole script's, with their counts.
// COUNTED when the tab opens and again two seconds after she stops: never on a key (a key only puts the count off), and never while the menu is shut. A press on a name goes to its next place from her caret.
// Drawn as faces by MOBILE-B (Dec 25, the build brief's piece C: ./names/CastView.tsx): who speaks in this Section stands at the top with how many times; a press on one of them who has a Card opens their page
// beside hers, and one with no Card goes to their next line. A row's marks show under the pointer or the focus: the next place, her Card where a Board of this Project has one by that name (store/cardNames.ts, PRESETS-B's one rule), and Rename Everywhere (SCRIPT, Dec 23;
// reorg/ScriptRename.tsx), which takes the tab while it is open. After a rename a line says what changed, with one Undo. At a narrow menu the marks take the counts' place.
import { memo, useCallback, useEffect, useRef, useState, type MouseEvent } from 'react';
import { ScriptRename } from './ScriptRename';
import { keepRename, lastRename, undoRename, type Renamed } from './renameEverywhere';
import { cardFor } from './renameCard';
import { addBibleCard, takeFirstName } from '../store/storyBibleStore';
import { getJournalEntry, flushNow } from '../store/persistence';
import { liveBoxes } from '../store/boxTombstones';
import { CastView, type CastFace } from './names/CastView';
import { saidKept, saidKind, saidPicture } from './whereSaidRead';
import { summonSaid } from './whereSaidState';
import { useTheme } from '../store/theme';
import { fromCharacter, screenOn } from './character/door';
import { openSplit, besideFits, splitBlocked } from './split/splitStore';
import { characterKey, locationKey } from '../store/scriptNames';
import type { RenamePlace } from '../store/scriptRename';
import { useDeskLexicon } from '../store/deskLexicon';
import { cardsNamed, type NamedCard } from '../store/cardNames';
import { askRename, useAskedRename } from './scriptHost';
import { namesView, nextPlace, type NamePlace, type NameRow, type NamesView } from './scriptNamesView';
import type { ScriptEl } from '../types';

/** What the tab asks of the script page it stands beside. One unchanging object: the host reads this render's state inside. */
export interface NamesHost {
  /** the whole script, its Sections in her order, this one as it is now */
  sections: () => { id: string; elements: readonly ScriptEl[] }[];
  here: () => { section: string; element: string } | null;
  go: (place: NamePlace) => void;
  /** the Cards on this Project's Boards, by their names */
  cards: () => NamedCard[];
  openCard: (board: string, card: string) => void;
  /** which script this is, for its one kept rename */
  script: () => string;
  /** underline these places on the open page (an empty list takes the lines off) */
  underline: (places: readonly RenamePlace[]) => void;
}

const holdFocus = (e: MouseEvent) => e.preventDefault();
const AFTER_MS = 2000;

const Arrow = () => (<svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.4"><path d="M2.5 8h10M9 4.5L12.5 8 9 11.5" /></svg>);
const Pen = () => (<svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.4"><path d="M10.5 2.5l3 3-8 8H2.5v-3z" /></svg>);
const Card = () => (<svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.4"><path d="M2 3.5h12v9H2zM4.5 6.5h7M4.5 9.5h4.5" /></svg>);

export const ScriptNamesTab = memo(function ScriptNamesTab({ host, open }: { host: NamesHost; open: boolean }) {
  const { t } = useDeskLexicon();
  const [counted, setCounted] = useState<{ view: NamesView; cards: NamedCard[]; ms: number; n: number } | null>(null);
  const times = useRef(0);
  const [renaming, setRenaming] = useState<string | null>(null);
  // Check This Script asks for a rename from Feedback (reorg/scriptHost.ts): the seldom name, with the other one offered as the new
  const asked = useAskedRename();
  useEffect(() => { if (asked && open) { setSaid(null); setRenaming(asked.name); } }, [asked, open]);   // eslint-disable-line react-hooks/exhaustive-deps
  const theme = useTheme();
  const [said, setSaid] = useState<string | null>(null);
  const count = useCallback(() => {
    const from = performance.now();
    const view = namesView(host.sections());
    const cards = host.cards();
    times.current += 1;
    setCounted({ view, cards, ms: Math.round((performance.now() - from) * 10) / 10, n: times.current });
  }, [host]);
  useEffect(() => {
    if (!open) return undefined;
    count();
    let timer = 0;
    const later = () => { window.clearTimeout(timer); timer = window.setTimeout(count, AFTER_MS); };
    document.addEventListener('input', later, true);
    document.addEventListener('keydown', later, true);
    return () => { window.clearTimeout(timer); document.removeEventListener('input', later, true); document.removeEventListener('keydown', later, true); };
  }, [open, count]);

  if (!counted) return <div className="wz-names" data-script-names="" data-counts={0} />;
  if (renaming) {
    return <ScriptRename key={renaming} host={host} name={renaming} offered={asked?.name === renaming ? asked.to : undefined} open={open} onClose={() => { askRename(null); setRenaming(null); }} onDone={(done: Renamed) => { askRename(null); keepRename(host.script(), done); setSaid(null); setRenaming(null); count(); }} />;
  }
  const done = lastRename(host.script());
  const fill = (s: string, vals: Record<string, string | number>): string => s.replace(/\{(\w+)\}/g, (m, k: string) => (k in vals ? String(vals[k]) : m));
  const undo = () => {
    if (!done) return;
    done.card?.undo();   // one Undo puts everything back, her Card's line too (the drawing)
    const r = undoRename(done);
    keepRename(host.script(), null);
    setSaid(r.left ? fill(t('scriptRenameUndoLeft'), { n: r.left }) : t('scriptRenameUndone'));
    count();
  };
  // the last line (menus-2 11): her Card is offered the new name, once
  const offer = done && !done.card ? cardFor(host.cards(), done.from, done.to) : null;
  const add = () => {
    if (!done || !offer) return;
    const undo = takeFirstName(offer.board, offer.card.id, done.to, t);
    if (undo) keepRename(host.script(), { ...done, card: { name: offer.name, undo } });
    count();
  };
  // the row the rename just made, marked
  const made = done ? [characterKey(done.to), locationKey(done.to)] : [];
  const { view, cards } = counted;
  const go = (row: NameRow) => { const place = nextPlace(row.places, view.order, host.here()); if (place) host.go(place); };

  const section = host.here()?.section ?? host.sections()[0]?.id ?? '';
  const face = (row: NameRow, speaks: boolean): CastFace => {
    const card = cardsNamed(row.name, cards)[0];
    const boards = card ? [{ id: card.board, name: '', boxes: liveBoxes(getJournalEntry(card.board)?.boxes) }] : [];
    const beside = card && speaks && saidKind(boards, card.board, card.card.id) && screenOn('person', theme) && !splitBlocked(undefined) && besideFits();
    const count = speaks ? row.speeches : row.scenes;
    return {
      key: row.name, name: row.name, count, here: row.places.filter((p) => p.section === section).length,
      // her row's right-click: the marks' own acts, each a tick later (the menu gives the focus back as it shuts)
      menu: () => [
        { label: t('scriptNextPlace'), onSelect: () => { window.setTimeout(() => go(row), 0); }, group_: 'open' as const, icon: 'move' as const },
        card ? { label: t('scriptHerCard'), onSelect: () => { window.setTimeout(() => host.openCard(card.board, card.card.id), 0); }, group_: 'open' as const, icon: 'card' as const } : null,
        card && count ? { label: t('whereSaid'), onSelect: () => { window.setTimeout(() => summonSaid({ board: card.board, card: card.card.id }), 0); }, group_: 'open' as const, icon: 'find' as const } : null,
        { label: t('scriptRename'), onSelect: () => { window.setTimeout(() => { setSaid(null); setRenaming(row.name); }, 0); }, group_: 'change' as const, icon: 'edit' as const },
      ],
      picture: card ? saidPicture(boards, card.board, card.card.id) : undefined, kept: card ? saidKept(boards, card.board, card.card.id) : undefined, of: card?.board,
      onPress: beside ? () => { flushNow(); openSplit(section, { entryId: fromCharacter(card.board, card.card.id) }); } : () => go(row),
      onCount: card && count ? () => summonSaid({ board: card.board, card: card.card.id }) : undefined,
      marks: <>
        <button type="button" className="wz-name-mark" data-mark="next" aria-label={t('scriptNextPlace')} title={t('scriptNextPlace')} onMouseDown={holdFocus} onClick={() => go(row)}><Arrow /></button>
        {card && <button type="button" className="wz-name-mark" data-mark="card" aria-label={t('scriptHerCard')} title={t('scriptHerCard')} onMouseDown={holdFocus} onClick={() => host.openCard(card.board, card.card.id)}><Card /></button>}
        <button type="button" className="wz-name-mark" data-mark="rename" aria-label={t('scriptRename')} title={t('scriptRename')} onMouseDown={holdFocus} onClick={() => { setSaid(null); setRenaming(row.name); }}><Pen /></button>
      </>,
      made: made.includes(row.name),
    };
  };
  const people = view.characters.map((r) => face(r, true)), places = view.locations.map((r) => face(r, false));
  const addPerson = (name: string) => { if (section && addBibleCard(section, 'person', name, t)) count(); };

  return (
    <div className="wz-names wz-cast" data-script-names="" data-counts={counted.n} data-ms={counted.ms}>
      {done && (
        <div className="wz-rn-done" data-renamed="">
          <p>
            <b>{fill(t('scriptRenameDone'), { old: done.from.toLocaleUpperCase(), new: done.to.toLocaleUpperCase() })}</b>
            <span>{fill(t(done.places === 1 ? 'scriptRenameDonePlaceOne' : 'scriptRenameDonePlaces'), { n: done.places })}{done.left > 0 ? ' ' + fill(t(done.left === 1 ? 'scriptRenameLeftOne' : 'scriptRenameLeft'), { n: done.left }) : ''}</span>
          </p>
          <button type="button" data-rename-undo="" onClick={undo}>{t('scriptRenameUndo')}</button>
        </div>
      )}
      {offer && done && (
        <div className="wz-rn-done" data-rename-card="">
          <p><span>{fill(t('scriptRenameCardAsk'), { name: done.to.toLocaleUpperCase(), card: offer.name })}</span></p>
          <button type="button" data-rename-card-add="" onClick={add}>{t('scriptRenameCardAdd')}</button>
        </div>
      )}
      {done?.card && <p className="wz-rn-said" data-rename-card-done="">{fill(t('scriptRenameCardDone'), { name: done.to.toLocaleUpperCase(), card: done.card.name })}</p>}
      {said && <p className="wz-rn-said" role="status" data-rename-said="">{said}</p>}
      <CastView people={people} places={places} elsewhere={t('castElsewhereScript')} onAdd={addPerson}
        renames={[...view.characters, ...view.locations].map((r) => ({ key: r.name, name: r.name, onPress: () => { setSaid(null); setRenaming(r.name); } }))} />
    </div>
  );
});

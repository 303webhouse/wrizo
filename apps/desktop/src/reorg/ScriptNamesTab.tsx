// THE SCREENPLAY'S NAMES (TUTOR-B; Fable, Dec 22, 7:26 pm, script-menus-brief-dec22.md section 2; the Wrizors' pictures menus-r2-03 to 05): her characters and places, the whole script's, with their counts.
// COUNTED when the tab opens and again two seconds after she stops: never on a key (a key only puts the count off), and never while the menu is shut. A press on a name goes to its next place from her caret.
// A row's marks show under the pointer or the focus: the next place, and her Card where a Board of this Project has one by that name (store/cardNames.ts, PRESETS-B's one rule). Rename Everywhere is SCRIPT's and
// is left out until it works; its place in the row is kept. At a narrow menu the marks take the counts' place.
import { memo, useCallback, useEffect, useRef, useState, type MouseEvent } from 'react';
import { useDeskLexicon } from '../store/deskLexicon';
import { cardsNamed, type NamedCard } from '../store/cardNames';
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
}

const holdFocus = (e: MouseEvent) => e.preventDefault();
const AFTER_MS = 2000;

const Arrow = () => (<svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.4"><path d="M2.5 8h10M9 4.5L12.5 8 9 11.5" /></svg>);
const Card = () => (<svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.4"><path d="M2 3.5h12v9H2zM4.5 6.5h7M4.5 9.5h4.5" /></svg>);

export const ScriptNamesTab = memo(function ScriptNamesTab({ host, open }: { host: NamesHost; open: boolean }) {
  const { t } = useDeskLexicon();
  const [counted, setCounted] = useState<{ view: NamesView; cards: NamedCard[]; ms: number; n: number } | null>(null);
  const times = useRef(0);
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
  const { view, cards } = counted;
  const go = (row: NameRow) => { const place = nextPlace(row.places, view.order, host.here()); if (place) host.go(place); };

  const group = (head: 'characters' | 'locations', title: string, rows: NameRow[]) => {
    if (rows.length === 0) return null;
    const speeches = head === 'characters';
    return (
      <section className="wz-names-group" data-names-head={head} data-speeches={speeches ? 'true' : undefined}>
        <div className="wz-names-head">
          <span className="wz-names-title" data-names-title="">{title} <span data-names-count="">{rows.length}</span></span>
          <span className="wz-names-col wz-names-scenes-col" data-names-col="">{t('scriptScenesCol')}</span>
          {speeches && <span className="wz-names-col wz-names-speeches-col" data-names-col="">{t('scriptSpeechesCol')}</span>}
        </div>
        <ul className="wz-names-list">
          {rows.map((row) => {
            const card = cardsNamed(row.name, cards)[0];
            return (
              <li key={row.name} className="wz-name-row" data-name-row={row.name}>
                <button type="button" className="wz-name" data-name="" onMouseDown={holdFocus} onClick={() => go(row)}>{row.name}</button>
                <span className="wz-name-marks">
                  <button type="button" className="wz-name-mark" data-mark="next" aria-label={t('scriptNextPlace')} title={t('scriptNextPlace')} onMouseDown={holdFocus} onClick={() => go(row)}><Arrow /></button>
                  {card && <button type="button" className="wz-name-mark" data-mark="card" aria-label={t('scriptHerCard')} title={t('scriptHerCard')} onMouseDown={holdFocus} onClick={() => host.openCard(card.board, card.card.id)}><Card /></button>}
                  <span className="wz-name-mark wz-name-mark-kept" aria-hidden="true" />
                </span>
                <span className="wz-name-num wz-name-scenes" data-name-scenes="">{row.scenes}</span>
                {speeches && <span className="wz-name-num wz-name-speeches" data-name-speeches="">{row.speeches}</span>}
              </li>
            );
          })}
        </ul>
      </section>
    );
  };

  const none = view.characters.length === 0 && view.locations.length === 0;
  return (
    <div className="wz-names" data-script-names="" data-counts={counted.n} data-ms={counted.ms}>
      {none ? <p className="wz-names-empty" data-names-empty="">{t('scriptNamesEmpty')}</p> : (<>
        {group('characters', t('scriptCharacters'), view.characters)}
        {group('locations', t('scriptLocations'), view.locations)}
      </>)}
    </div>
  );
});

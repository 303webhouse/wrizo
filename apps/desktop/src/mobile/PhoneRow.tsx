// ONE ROW, FOUR BUTTONS, AND THE LIST THE FOURTH OPENS (MOBILE-B; Fable's phone brief, Dec 26, sections 1 and 2; Nick 4:18 and 4:26 pm). The same row at the foot of every screen: what she can do here,
// then Menu. A button that cannot work here yet is not drawn, and the row stays centred. The shapes and colours are the mock-up's (phone-note: foot.css, foot.js), worn by mobile.css from the look on <html>:
// Arbor's angled squares, Machina's one bar, Flux's boxes on a beam, Nomad's signs in circles with no word (a long press says the name).
import { useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import type { DeskTermId } from '../store/lexicon/terms';
import { NomadDunes } from './NomadDunes';
import { useBackCloses } from './backCloses';
import { RowMark, type MarkName } from './rowMarks';

export { ANEW_ON, anewHere, anewOn } from './anew';

export type RowButton = { key: string; word: string; mark: MarkName; onPress: () => void; data?: Record<string, string>; className?: string; /** done in her very press (a phone opens its picker only so) */ now?: boolean };
type MenuRow = { key: string; word: DeskTermId; mark: MarkName; onPress?: () => void; opens?: 'new' | 'open'; gap?: boolean };

export function PhoneRow({ t, buttons, recent, onNote, onPage, onBoard, onNotes, onPages, onSearch, onShow, onShare, onThemes, onSettings, minimal, onMinimal }: {
  t: (term: DeskTermId) => string; buttons: RowButton[];
  /** what Open lays out above the list; `leave` shuts the Menu and goes */ recent: (leave: (act: () => void) => void) => ReactNode;
  onNote: () => void; onPage: () => void; onBoard: () => void; onNotes: () => void; onPages: () => void; onSearch: () => void;
  /** on a Page: handing the phone over (it is not for every minute, so it stands here) */ onShow?: () => void; /** a picture of the Page or Board, shared as before */ onShare?: () => void;
  /** Themes, Settings and Minimal View (VISUAL-B; PhoneThemes.tsx, PhoneSettings.tsx) */ onThemes: () => void; onSettings: () => void; minimal: boolean; onMinimal: () => void;
}): ReactNode {
  const [sub, setSub] = useState<'list' | 'new' | 'open' | null>(null);
  // the phone's own Back closes the Menu, Open and New before it moves her anywhere (./backCloses.ts)
  const leave = useBackCloses(sub !== null, () => setSub(null));
  const shut = () => leave();
  const go = (act: () => void) => leave(act);
  // Open's panel ends where the lit Open row begins, whatever shape the look gives the list
  const openPanel = useRef<HTMLDivElement | null>(null);
  useLayoutEffect(() => {
    const panel = openPanel.current, row = document.querySelector('[data-menu-row="open"]');
    if (panel && row) panel.style.bottom = `${Math.round(window.innerHeight - row.getBoundingClientRect().top) + 8}px`;
  }, [sub]);
  const list: MenuRow[] = [
    { key: 'new', word: 'mobileNew', mark: 'plus', opens: 'new' },
    { key: 'open', word: 'mobileOpen', mark: 'open', opens: 'open' },
    { key: 'notes', word: 'drawerPlaceNotes', mark: 'notes', onPress: onNotes, gap: true },
    { key: 'pages', word: 'mobilePages', mark: 'pages', onPress: onPages },
    { key: 'search', word: 'mobileSearch', mark: 'find', onPress: onSearch },
    ...(onShow ? [{ key: 'show', word: 'mobileShow' as const, mark: 'show' as const, onPress: onShow, gap: true }] : []),
    ...(onShare ? [{ key: 'share', word: 'mobileShare' as const, mark: 'share' as const, onPress: onShare, gap: !onShow }] : []),
    { key: 'themes', word: 'stripChangeTheme', mark: 'themes', onPress: onThemes, gap: true },
    { key: 'settings', word: 'stripSettings', mark: 'settings', onPress: onSettings },
    { key: 'minimal', word: 'mobileMinimalView', mark: 'min', onPress: onMinimal },
  ];
  // New keeps its own row, lit, nearest the thumb; what it opens stands above it
  const news: MenuRow[] = [
    { key: 'note', word: 'mobileNote', mark: 'notes', onPress: onNote },
    { key: 'page', word: 'mobilePage', mark: 'pages', onPress: onPage },
    { key: 'board', word: 'mobileBoard', mark: 'board', onPress: onBoard },
    { key: 'new', word: 'mobileNew', mark: 'plus', onPress: () => setSub('list'), gap: true },
  ];
  const rows = sub === 'new' ? news : sub === 'open' ? list.filter((r) => r.key === 'open') : list;
  const n = rows.length;
  let lift = 0;
  const step = rows.map(() => 0);   // Arbor: a ladder of squares sharing their edges, one step for each row and one more at each gap
  for (let i = n - 1; i >= 0; i -= 1) { step[i] = n - 1 - i + lift; if (rows[i]!.gap) lift += 1; }
  // Fugue: each group of rows hangs on one slash, a row's half step to the right for every row above the group's foot
  const within = rows.map(() => 0);
  for (let i = n - 2; i >= 0; i -= 1) within[i] = rows[i + 1]!.gap ? 0 : within[i + 1]! + 1;
  return (
    <>
      <div className="mc-under" aria-hidden="true"><NomadDunes /></div>
      {sub && <div className="mc-fog" data-fog onClick={shut} />}
      {sub === 'open' && <div className="mc-open" ref={openPanel} data-open-panel onClick={(e) => { if (e.target === e.currentTarget) shut(); }}>{recent(go)}</div>}
      {sub && (
        <div className="mc-list4" role="menu" aria-label={t('mobileMenu')} onKeyDown={(e) => { if (e.key === 'Escape') shut(); }}>
          {rows.map((r, i) => (
            <button key={r.key} type="button" role={r.key === 'minimal' ? 'menuitemcheckbox' : 'menuitem'} aria-checked={r.key === 'minimal' ? minimal : undefined} data-menu-row={r.key} data-side={step[i]! % 2 ? 'near' : 'far'} style={{ ['--step' as string]: step[i], ['--in' as string]: within[i] }}
              className={`mc-li4${r.gap ? ' mc-gap' : ''}${sub === r.key || (r.key === 'minimal' && minimal) ? ' mc-lit' : ''}`}
              onClick={() => { if (sub === r.key) setSub('list'); else if (r.opens) setSub(r.opens); else go(r.onPress!); }}>
              <span className="mc-fx"><RowMark name={r.mark} /></span><span className="mc-nm">{t(r.word)}</span>
            </button>
          ))}
          <i className="mc-beam" aria-hidden="true" />
        </div>
      )}
      <nav className="mc-row4" aria-label="Wrizo" data-row4>
        <i className="mc-beam" aria-hidden="true" />
        {buttons.map((b) => (
          <button key={b.key} type="button" className={`mc-b4 ${b.className ?? ''}`} aria-label={b.word} title={b.word} {...b.data} onClick={() => { if (b.now) { shut(); b.onPress(); } else go(b.onPress); }}>
            <span className="mc-fx"><RowMark name={b.mark} /></span><span className="mc-wd">{b.word}</span>
          </button>
        ))}
        <button type="button" className={`mc-b4${sub ? ' mc-lit' : ''}`} data-menu aria-haspopup="menu" aria-expanded={!!sub} aria-label={t('mobileMenu')} title={t('mobileMenu')} onClick={() => { if (sub) shut(); else setSub('list'); }}>
          <span className="mc-fx"><RowMark name="menu" /></span><span className="mc-wd">{t('mobileMenu')}</span>
        </button>
      </nav>
    </>
  );
}

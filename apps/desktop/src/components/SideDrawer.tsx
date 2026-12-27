import { oldNomad } from '../nomad/newLand';
import { useRef, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { DrawerTabs, type DrawerTabItem } from './DrawerTabs';
import { useFolderTabsHost } from '../arbor2/folderTabs';
import { useTheme } from '../store/theme';
import type { DrawerSide } from '../store/drawerShell';
import { closeDrawer } from '../store/menusDrawers';
import { useDeskLexicon } from '../store/deskLexicon';
import { EdgeHead } from '../reorg/edge/PageEdge';

// PHASE 1 - THE SHARED DRAWER FRAME, one component for both hands (and, in S4, the card).
//
// WHAT IT IS, AND WHAT IT IS NOT. It is the SLIDING LAYER (S1): the visible box (background, border) that travels in from behind the
// fixed tab, plus the optional tab row and the body under it. The element around it - the panel - stays with its host (Sliver.tsx,
// Tutor.tsx) because that panel carries the dissolve classes, the pop-out-hold law, the open state and the clip/scroll; those must
// stay on one element and have long comments explaining why. So the host renders the panel and puts <SideDrawer> inside it.
//
// The tab row is optional: a surface with one tab (Draft, Revise, today's Tutor) shows none, never a single lonely tab.

export interface DrawerTabsConfig<T extends string> {
  /** her own press on a tab, where it means more than a change of tab (Tutor.tsx: it leaves a docked Card) */
  onPress?: (id: T) => void;
  items: readonly DrawerTabItem<T>[];
  /** Adornments beside a tab's word, keyed by tab (the "?" note). */
  notes?: Partial<Record<T, ReactNode>>;
  value: T;
  onChange: (next: T) => void;
  /** Accessible name of the tab row (a lexicon term, so it follows the theme). */
  label: string;
}

interface Props<T extends string> {
  side: DrawerSide;
  /** Prefix for ids; unique per drawer on a page ("wz-sliver", "wz-tutor"). */
  idPrefix: string;
  tabs?: DrawerTabsConfig<T>;
  children: ReactNode;
  /** Standing furniture that belongs to every tab (the goal foot, the instruments row) - rendered after the body, outside the tab panel. */
  foot?: ReactNode;
  /** THE EDGE (reorg/edge/PageEdge.tsx): the tab row stands on the Page's edge, so the menu keeps only its head: its word (none for `bare`: the tab's own first thing is the head) and the × */
  edge?: { bare?: boolean; /** its word, where the row does not say it (a Board's Bring In) */ word?: ReactNode };
  /** Shut, and she is typing on the same Page: what stands inside is not drawn again. */
  quiet?: { shut: boolean; typing: boolean; page?: string };
}

export function SideDrawer<T extends string>({ side, idPrefix, tabs, edge, quiet, ...inside }: Props<T>) {
  // A SHUT MENU STANDS STILL WHILE SHE TYPES (Fable, Dec 25). Its inside was drawn again at every key, unseen: a third of what a key cost in a book of sixty Sections. The last one drawn is handed back, and React passes it by;
  // the moment the menu opens, or the bars are back, it is drawn as things stand then. The first drawing after it shuts is always made: what stands inside is told that it is shut, and counts again when it is opened
  const drawn = useRef({ inside, shut: false, page: quiet?.page });
  if (!quiet?.shut || !quiet.typing || !drawn.current.shut || drawn.current.page !== quiet.page) drawn.current = { inside, shut: !!quiet?.shut, page: quiet?.page };
  const { children, foot } = drawn.current.inside;
  const hasTabs = !!tabs && tabs.items.length > 1;
  const theme = useTheme();
  const flux = theme === 'flux';
  // NOMAD'S OWN CLOSE (round 2, B; picture 04a: "pressing it again, the ×, or Esc folds it away"): drawn in Nomad only; its stylesheet shows it while the menu floats from her point
  const nomad = oldNomad(theme);
  const { t } = useDeskLexicon();
  // ARBOR v2 MOCKUP r17: Nick's C2 folder tabs stand off the drawer, so under the flag the row is drawn beside the opener (../arbor2/folderTabs.ts)
  const folderHost = useFolderTabsHost(side, idPrefix, hasTabs && !edge);
  return (
    // data-tabs (Flux only): this layer carries a tab row, so Flux draws its beam level with it (flux3/flux-chrome.css)
    <div className={`wz-drawer-slide wz-drawer-slide--${side}`} data-tabs={flux && hasTabs ? '' : undefined}>
      {edge && <EdgeHead idPrefix={idPrefix} word={edge.bare ? undefined : edge.word ?? tabs?.items.find((i) => i.id === tabs.value)?.label} />}
      {hasTabs && tabs && !folderHost && !edge && (
        <DrawerTabs items={tabs.items} notes={tabs.notes} value={tabs.value} onChange={tabs.onChange} onPress={tabs.onPress} label={tabs.label} idPrefix={idPrefix} />
      )}
      {hasTabs && tabs && folderHost && createPortal(
        <div className={`arbor2-c2 arbor2-c2--${side}`}>
          <DrawerTabs items={tabs.items} notes={tabs.notes} value={tabs.value} onChange={tabs.onChange} onPress={tabs.onPress} label={tabs.label} idPrefix={idPrefix} />
        </div>,
        folderHost,
      )}
      {nomad && (
        <button type="button" className="nomad-menu-close" aria-label={t('partClose')} onMouseDown={(e) => e.preventDefault()} onClick={() => closeDrawer(side === 'left' ? 'tools' : 'tutor')}>
          <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round"><path d="M3.5 3.5l9 9M12.5 3.5l-9 9" /></svg>
        </button>
      )}
      {hasTabs && tabs ? (
        <div className="wz-drawer-body" role="tabpanel" id={`${idPrefix}-panel`} aria-labelledby={`${idPrefix}-tab-${tabs.value}`}>
          {children}
        </div>
      ) : (
        <div className="wz-drawer-body" id={`${idPrefix}-panel`}>{children}</div>
      )}
      {foot}
    </div>
  );
}

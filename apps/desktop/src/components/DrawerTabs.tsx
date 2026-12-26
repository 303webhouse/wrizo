import { backToScript } from '../reorg/search/openScript';
import { useRef } from 'react';
import type { ReactNode } from 'react';

// a real tablist: role=tab, aria-selected and a roving tabindex; the chosen tab reads olive (where you are), brass stays for action controls; controlled by the host [DrawerTabs §1]

/** `disabled`: the tab is greyed and does nothing (the reorg's FINALIZE greys TEXT and INK; `title` says why). It stays in the row, so the row does not change shape. */
export interface DrawerTabItem<T extends string> {
  id: T;
  label: ReactNode;
  disabled?: boolean;
  title?: string;
  /** Locked: shown, greyed, and no press or arrow key chooses it (SPRINT's Back menu: Plan and Assets). */
  locked?: boolean;
  /** The id of the note that says why it is locked. */
  lockedNote?: string;
  /** A quiet dot on the tab: something new is behind it (the Assets tab, a note from the phone). Drawn by the tab's own colour; it moves and resizes nothing. */
  mark?: boolean;
}

/** Which tab a key press chooses. Pure so it is tested without a DOM. Null = the key means nothing here. */
export function nextTab<T extends string>(ids: readonly T[], current: T, key: string): T | null {
  if (ids.length === 0) return null;
  const at = Math.max(0, ids.indexOf(current));
  if (key === 'ArrowRight' || key === 'ArrowDown') return ids[(at + 1) % ids.length];
  if (key === 'ArrowLeft' || key === 'ArrowUp') return ids[(at - 1 + ids.length) % ids.length];
  if (key === 'Home') return ids[0];
  if (key === 'End') return ids[ids.length - 1];
  return null;
}

interface Props<T extends string> {
  items: readonly DrawerTabItem<T>[];
  /** Small adornments beside a tab's word (the "?" note), keyed by tab. They live OUTSIDE the tablist: a tablist owns tabs and nothing else. */
  notes?: Partial<Record<T, ReactNode>>;
  value: T;
  onChange: (next: T) => void;
  /** Accessible name of the whole row. */
  label: string;
  /** Prefix for the tab ids, so a panel can name the tab that labels it. */
  idPrefix: string;
  /** THE EDGE (reorg/edge/PageEdge.tsx): the row stands as icons on the Page's edge. `marks` draws one before the tab's word; `onPress` takes a press, which there also opens and shuts the menu. */
  marks?: (id: T) => ReactNode;
  onPress?: (id: T) => void;
  /** The menu is shut: the arrows only move among the icons, and Enter opens. (They chose each one as they passed it, and passing Ink put the pen in her hand.) */
  passing?: boolean;
}

export function DrawerTabs<T extends string>({ items, notes, value, onChange, label, idPrefix, marks, onPress, passing }: Props<T>) {
  const refs = useRef(new Map<T, HTMLButtonElement>());
  const ids = items.filter(i => !i.locked).map(i => i.id);
  const onKeyDown = (e: React.KeyboardEvent) => {
    // on the icon of a shut menu Esc gives her words back (NOMAD, Dec 26): it did nothing there, and nothing else did
    if (passing && e.key === 'Escape') { const page = document.querySelector<HTMLElement>('.forward-only-editor'); if (backToScript() || page) { e.preventDefault(); e.stopPropagation(); page?.focus({ preventScroll: true }); } return; }
    const at = passing ? ids.find((id) => refs.current.get(id) === document.activeElement) ?? value : value;
    const next = nextTab(ids, at, e.key);
    if (next === null) return;
    e.preventDefault();
    if (items.find(i => i.id === next)?.disabled) return;
    if (!passing) onChange(next);
    refs.current.get(next)?.focus();
  };
  const hasNotes = !!notes && items.some(it => notes[it.id] != null);
  return (
    <div className="wz-drawer-tabbar">
    <div className="wz-drawer-tabs" role="tablist" aria-label={label} aria-orientation={marks ? 'vertical' : undefined} data-long={items.length < 4 && items.some((i) => typeof i.label === 'string' && i.label.length > 10) ? '' : undefined} onKeyDown={onKeyDown}>
      {items.map(it => (
        <button
          key={it.id}
          ref={el => { if (el) refs.current.set(it.id, el); else refs.current.delete(it.id); }}
          type="button"
          role="tab"
          id={`${idPrefix}-tab-${it.id}`}
          className="wz-drawer-tab"
          aria-selected={value === it.id}
          aria-disabled={it.locked ? 'true' : undefined}
          aria-describedby={it.locked ? it.lockedNote : undefined}
          data-locked={it.locked ? 'true' : undefined}
          data-mark={it.mark ? 'true' : undefined}
          aria-controls={`${idPrefix}-panel`}
          tabIndex={value === it.id ? 0 : -1}
          data-on={value === it.id ? 'true' : 'false'}
          {...(it.disabled ? { 'data-disabled': 'true', 'aria-disabled': true, title: it.title } : {})}
          onClick={() => { if (!it.locked && !it.disabled) (onPress ?? onChange)(it.id); }}
        >
          {marks ? <><span className="wz-pgedge-mark" aria-hidden="true">{marks(it.id)}</span><span className="wz-pgedge-name">{it.label}</span></> : it.label}
        </button>
      ))}
    </div>
    {hasNotes && notes && (
      <div className="wz-drawer-tabnotes" style={{ gridTemplateColumns: `repeat(${items.length}, minmax(0, 1fr))` }}>
        {items.map(it => <div key={it.id} className="wz-drawer-tabnote-cell">{notes[it.id] ?? null}</div>)}
      </div>
    )}
    </div>
  );
}

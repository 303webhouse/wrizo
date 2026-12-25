import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useOpenContextMenu, closeContextMenu } from '../store/contextMenu';
import { InkTip } from './ink/InkTip';
import { useDeskLexicon } from '../store/deskLexicon';
import { arrange, MENU_WORDS } from './menu/menuOrder';
import { MenuIcon } from './menu/MenuIcon';

// BOARD CONTEXT MENU - the menu itself: a small themed list at the pointer, kept inside the viewport. Mounted ONCE (App.tsx). It closes on a press anywhere outside it, on Esc, on scroll or resize, and
// after a pick; Up/Down/Home/End move, Enter picks, and focus returns to where it was. Page primacy: it is an overlay (position:fixed in a portal) - it never moves or resizes anything beneath it.
export function ContextMenuHost() {
  const menu = useOpenContextMenu();
  const { t } = useDeskLexicon();
  const ref = useRef<HTMLDivElement | null>(null);
  const returnFocus = useRef<HTMLElement | null>(null);
  const [pos, setPos] = useState<{ left: number; top: number } | null>(null);

  useLayoutEffect(() => {
    if (!menu) { setPos(null); return; }
    const r = ref.current?.getBoundingClientRect();
    const w = r?.width ?? 160, h = r?.height ?? 80;
    setPos({
      left: Math.max(4, Math.min(menu.x, window.innerWidth - w - 4)),
      top: Math.max(4, Math.min(menu.y, window.innerHeight - h - 4)),
    });
  }, [menu]);

  useEffect(() => {
    if (!menu) return undefined;
    returnFocus.current = document.activeElement as HTMLElement | null;
    // the first line, not the small bar: a focused mark would raise its name over the line under it
    const raf = requestAnimationFrame(() => (ref.current?.querySelector<HTMLElement>('.wz-ctx-item:not(:disabled)') ?? ref.current?.querySelector<HTMLElement>('button'))?.focus());
    const onDown = (e: MouseEvent) => { if (!ref.current?.contains(e.target as Node)) closeContextMenu(); };
    const onKey = (e: KeyboardEvent) => {
      if (!ref.current) return;
      if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); closeContextMenu(); return; }
      const items = [...ref.current.querySelectorAll<HTMLElement>('button')];
      const i = items.indexOf(document.activeElement as HTMLElement);
      // a line of picks is one stop for Up and Down; Left and Right walk along it
      const line = (document.activeElement as HTMLElement | null)?.closest<HTMLElement>('.wz-ctx-picks') ?? null;
      const stops = items.filter((b) => !b.classList.contains('wz-ctx-pick') || b === b.parentElement?.firstElementChild);
      const at = stops.findIndex((b) => b === document.activeElement || (!!line && b.parentElement === line));
      if (e.key === 'ArrowDown') { e.preventDefault(); stops[(at + 1) % stops.length]?.focus(); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); stops[(at - 1 + stops.length) % stops.length]?.focus(); }
      else if (line && (e.key === 'ArrowRight' || e.key === 'ArrowLeft')) {
        e.preventDefault();
        const along = [...line.querySelectorAll<HTMLElement>('button')];
        along[(along.indexOf(document.activeElement as HTMLElement) + (e.key === 'ArrowRight' ? 1 : along.length - 1)) % along.length]?.focus();
      }
      else if (e.key === 'Home') { e.preventDefault(); items[0]?.focus(); }
      else if (e.key === 'End') { e.preventDefault(); items[items.length - 1]?.focus(); }
    };
    const close = () => closeContextMenu();
    document.addEventListener('mousedown', onDown, true);
    window.addEventListener('keydown', onKey, true);
    window.addEventListener('resize', close);
    window.addEventListener('scroll', close, true);
    window.addEventListener('blur', close);
    return () => {
      cancelAnimationFrame(raf);
      document.removeEventListener('mousedown', onDown, true);
      window.removeEventListener('keydown', onKey, true);
      window.removeEventListener('resize', close);
      window.removeEventListener('scroll', close, true);
      window.removeEventListener('blur', close);
      try { returnFocus.current?.focus?.(); } catch { /* gone */ }
    };
  }, [menu]);

  if (!menu) return null;
  const lines = arrange(menu.items, new Map(MENU_WORDS.map(([term, group, icon]) => [t(term), [group, icon] as const])));
  return createPortal(
    <><div
      ref={ref}
      className="wz-ctx"
      role="menu"
      aria-label={menu.label}
      {...menu.data}
      style={{ left: pos?.left ?? menu.x, top: pos?.top ?? menu.y, visibility: pos ? 'visible' : 'hidden' }}
      onContextMenu={(e) => e.preventDefault()}
    >
      {lines.map(({ item: it, icon }, i) => (it === null
        ? <div key={`s${i}`} className="wz-ctx-sep" role="separator" />
        : 'picks' in it
        ? <div key={`p${i}`} className={`wz-ctx-picks${it.word ? ' wz-ctx-picks--word' : ''}`} role="group" aria-label={it.group}>
            {it.word ? <><MenuIcon name={it.icon} /><span className="wz-ctx-word">{it.word}</span></> : null}
            {it.picks.map((p) => (
              <button key={p.id} type="button" role={p.checked === undefined ? 'menuitem' : 'menuitemradio'} aria-checked={p.checked}
                className={`wz-ctx-pick${p.colour !== undefined ? ' reorg-part-swatch' : ''}`} data-ctx-pick={p.id} data-tip={p.label} aria-label={p.label}
                data-colour={p.colour && p.colour !== 'none' ? p.colour : undefined} data-part-colour={p.colour} {...p.data}
                onClick={() => { closeContextMenu(); p.onSelect(); }}>{p.mark ? <span aria-hidden="true">{p.mark}</span> : null}</button>
            ))}
          </div>
        : <button key={`${i}-${it.label}`} type="button" role="menuitem" className="wz-ctx-item" disabled={it.disabled === true} aria-disabled={it.disabled === true ? 'true' : undefined} {...it.data} onClick={() => { if (it.disabled) return; closeContextMenu(); it.onSelect(); }}><MenuIcon name={icon} /><span className="wz-ctx-word">{it.label}</span>{it.hint ? <span className="wz-ctx-hint">{it.hint}</span> : null}</button>))}
    </div>
    <InkTip root={ref} /></>,
    document.body,
  );
}

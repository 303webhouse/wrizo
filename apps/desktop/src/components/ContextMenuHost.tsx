import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useOpenContextMenu, closeContextMenu, type ContextMenuItem } from '../store/contextMenu';
import { InkTip } from './ink/InkTip';
import { useDeskLexicon } from '../store/deskLexicon';
import { arrange, MENU_WORDS } from './menu/menuOrder';
import { MenuIcon } from './menu/MenuIcon';

// BOARD CONTEXT MENU - the menu itself: a small themed list at the pointer, kept inside the viewport. Mounted ONCE (App.tsx). It closes on a press anywhere outside it, on Esc, on scroll or resize, and
// after a pick; Up/Down/Home/End move, Enter picks, and focus returns to where it was. A line may hold a second list (`more`; Nick, Jan 1, 2027): it opens at the line's side, under her pointer or by Right and Enter; Left or Esc shuts it alone. Page primacy: it is an overlay (position:fixed in a portal) - it never moves or resizes anything beneath it.
export function ContextMenuHost() {
  const menu = useOpenContextMenu();
  const { t } = useDeskLexicon();
  const ref = useRef<HTMLDivElement | null>(null);
  const returnFocus = useRef<HTMLElement | null>(null);
  const [pos, setPos] = useState<{ left: number; top: number } | null>(null);
  const side = useRef<HTMLDivElement | null>(null), door = useRef<HTMLButtonElement | null>(null), wait = useRef(0);
  const [beside, setBeside] = useState<{ of: string; lines: ContextMenuItem[]; left: number; top: number; drawn?: boolean } | null>(null);
  /** the second list, at the line that holds it */
  const openSide = (of: string, lines: ContextMenuItem[], by: HTMLButtonElement, take = false) => {
    window.clearTimeout(wait.current); door.current = by;
    setBeside((b) => (b?.of === of ? b : { of, lines, left: -9999, top: 0 }));
    if (take) requestAnimationFrame(() => requestAnimationFrame(() => side.current?.querySelector<HTMLElement>('button:not(:disabled)')?.focus()));
  };
  const shutSide = (back = false) => { window.clearTimeout(wait.current); setBeside(null); if (back) door.current?.focus(); };
  useLayoutEffect(() => {
    if (!beside || beside.drawn || !door.current || !side.current) return;
    const r = door.current.getBoundingClientRect(), m = ref.current!.getBoundingClientRect(), s = side.current.getBoundingClientRect();
    const right = m.right + 2 + s.width <= window.innerWidth - 4;
    setBeside({ ...beside, drawn: true, left: right ? m.right + 2 : Math.max(4, m.left - 2 - s.width), top: Math.max(4, Math.min(r.top - 4, window.innerHeight - s.height - 4)) });
  }, [beside]);

  useLayoutEffect(() => {
    setBeside(null);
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
    const onDown = (e: MouseEvent) => { if (!ref.current?.contains(e.target as Node) && !side.current?.contains(e.target as Node)) closeContextMenu(); };
    const onKey = (e: KeyboardEvent) => {
      if (!ref.current) return;
      const aside = !!side.current?.contains(document.activeElement), on = document.activeElement as HTMLElement | null;
      if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); if (aside) { setBeside(null); door.current?.focus(); } else closeContextMenu(); return; }
      if (e.key === 'ArrowLeft' && aside) { e.preventDefault(); setBeside(null); door.current?.focus(); return; }
      if (e.key === 'ArrowRight' && on?.getAttribute('aria-haspopup') === 'menu') { e.preventDefault(); on.click(); return; }
      const items = [...(aside ? side.current! : ref.current).querySelectorAll<HTMLElement>('button:not(:disabled)')];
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
    const close = (e?: Event) => { if (e?.type === 'scroll' && side.current?.contains(e.target as Node)) return; closeContextMenu(); };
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
  const words = new Map(MENU_WORDS.map(([term, group, icon]) => [t(term), [group, icon] as const]));
  const lines = arrange(menu.items, words), second = beside ? arrange(beside.lines, words) : [];
  const draw = (L: typeof lines, nested: boolean) => L.map(({ item: it, icon }, i) => (it === null
    ? <div key={`s${i}`} className="wz-ctx-sep" role="separator" />
    : 'picks' in it
    ? <div key={`p${i}`} className={`wz-ctx-picks${it.word ? ' wz-ctx-picks--word' : ''}`} role="group" aria-label={it.group} onPointerEnter={nested ? undefined : () => shutSide()}>
        {it.word ? <><MenuIcon name={it.icon} /><span className="wz-ctx-word">{it.word}</span></> : null}
        {it.picks.map((p) => (
          <button key={p.id} type="button" role={p.checked === undefined ? 'menuitem' : 'menuitemradio'} aria-checked={p.checked}
            className={`wz-ctx-pick${p.colour !== undefined ? ' reorg-part-swatch' : ''}`} data-ctx-pick={p.id} data-tip={p.label} aria-label={p.label}
            data-colour={p.colour && p.colour !== 'none' ? p.colour : undefined} data-part-colour={p.colour} {...p.data}
            onClick={() => { closeContextMenu(); p.onSelect(); }}>{p.mark ? <span aria-hidden="true">{p.mark}</span> : null}</button>
        ))}
      </div>
    : 'more' in it
    ? <button key={`${i}-${it.label}`} type="button" role="menuitem" className="wz-ctx-item" aria-haspopup="menu" aria-expanded={beside?.of === it.label} data-ctx-more="" {...it.data}
        onPointerEnter={(e) => { const by = e.currentTarget; if (e.pointerType !== 'mouse') return; window.clearTimeout(wait.current); wait.current = window.setTimeout(() => openSide(it.label, it.more, by), 90); }} onPointerLeave={() => window.clearTimeout(wait.current)}
        onClick={(e) => openSide(it.label, it.more, e.currentTarget, e.detail === 0)}><MenuIcon name={icon} /><span className="wz-ctx-word">{it.label}</span><span className="wz-ctx-more" aria-hidden="true">›</span></button>
    : <button key={`${i}-${it.label}`} type="button" role={it.checked === undefined ? 'menuitem' : 'menuitemradio'} aria-checked={it.checked} className="wz-ctx-item" disabled={it.disabled === true} aria-disabled={it.disabled === true ? 'true' : undefined} {...it.data} onPointerEnter={nested ? undefined : () => shutSide()} onClick={() => { if (it.disabled) return; closeContextMenu(); it.onSelect(); }}><MenuIcon name={it.checked ? 'check' : icon} /><span className="wz-ctx-word">{it.label}</span>{it.hint ? <span className="wz-ctx-hint">{it.hint}</span> : null}</button>));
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
      {draw(lines, false)}
    </div>
    {beside && <div ref={side} className="wz-ctx wz-ctx-side" role="menu" aria-label={beside.of} style={{ left: beside.left, top: beside.top, visibility: beside.drawn ? 'visible' : 'hidden' }} onContextMenu={(e) => e.preventDefault()} onPointerEnter={() => window.clearTimeout(wait.current)}>{draw(second, true)}</div>}
    <InkTip root={ref} /></>,
    document.body,
  );
}

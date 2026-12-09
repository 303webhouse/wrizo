import { useEffect, useRef, useState, type ReactNode } from 'react';
import type { DeskTermId } from '../../store/lexicon/terms';
import { PlanIcon } from './sourceIcons';

// THE PLAN SWITCHER (mockup B4), drawn only when the Page has more than one Plan: the one showing, "This Page", and "+" for a new one. The list is "Plans for this Page", then "New Plan".
export interface PlanChoice { id: string; name: string; project?: boolean }

export function PlanSwitcher({ t, plans, showing, onChoose, onNew, walk }: { t: (k: DeskTermId) => string; plans: readonly PlanChoice[]; showing: string | null; onChoose: (id: string) => void; onNew: () => void; walk?: ReactNode }) {
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement | null>(null);
  const button = useRef<HTMLButtonElement | null>(null);
  const shown = plans.find((p) => p.id === showing);
  const name = shown?.name ?? '';
  // this Page's Plans, then the Project's series Plan (step 4 S5; mockup B8)
  const own = plans.filter((p) => !p.project);
  const ofProject = plans.filter((p) => p.project);
  const item = (p: PlanChoice) => (
    <button key={p.id} type="button" role="menuitemradio" className="wz-plan-switch-item" data-plan-choice={p.id} data-plan-project={p.project ? '' : undefined} aria-checked={p.id === showing} onClick={() => { close(); onChoose(p.id); }}>
      <PlanIcon name="flag" />
      <span className="wz-plan-switch-name">{p.name}</span>
      {p.id === showing && <span aria-hidden="true">✓</span>}
    </button>
  );
  const close = (): void => { setOpen(false); button.current?.focus(); };
  useEffect(() => {
    if (!open) return;
    root.current?.querySelector<HTMLElement>('[aria-checked="true"]')?.focus();
    const down = (e: PointerEvent): void => { if (!root.current?.contains(e.target as Node)) setOpen(false); };
    const key = (e: KeyboardEvent): void => {
      if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); close(); return; }
      const step = e.key === 'ArrowDown' ? 1 : e.key === 'ArrowUp' ? -1 : 0;
      if (!step || !root.current?.contains(document.activeElement)) return;
      e.preventDefault();
      e.stopPropagation();
      const items = [...root.current.querySelectorAll<HTMLElement>('[role^="menuitem"]')];
      items[(items.indexOf(document.activeElement as HTMLElement) + step + items.length) % items.length]?.focus();
    };
    window.addEventListener('pointerdown', down, true);
    window.addEventListener('keydown', key, true);
    return () => { window.removeEventListener('pointerdown', down, true); window.removeEventListener('keydown', key, true); };
  }, [open]);

  return (
    <div ref={root} className="wz-plan-switch">
      <button ref={button} type="button" className="wz-plan-switch-btn" data-plan-switcher="" aria-haspopup="menu" aria-expanded={open}
        aria-label={t('planSwitchLabel').replace('{name}', name)} title={name} onClick={() => setOpen((o) => !o)}>
        <PlanIcon name="flag" />
        <span className="wz-plan-switch-name" data-plan-switch-name="">{name}</span>
        <span className="wz-plan-switch-where" data-plan-switch-where="">{shown?.project ? t('planSwitchProject') : t('planSwitchHere')}</span>
        <span aria-hidden="true">▾</span>
      </button>
      {walk}
      <button type="button" className="wz-plan-switch-plus" data-plan-new="" aria-label={t('planNew')} title={t('planNew')} onClick={() => { setOpen(false); onNew(); }}>+</button>
      {open && (
        <div className="wz-plan-switch-menu" role="menu" data-plan-switch-menu="">
          {own.length > 0 && <div className="wz-plan-switch-head" data-plan-switch-head="">{t('planSwitchHead')}</div>}
          {own.map(item)}
          {ofProject.length > 0 && <div className="wz-plan-switch-head" data-plan-switch-project-head="">{t('planSwitchFromProject')}</div>}
          {ofProject.map(item)}
          <button type="button" role="menuitem" className="wz-plan-switch-item wz-plan-switch-new" data-plan-menu-new="" onClick={() => { close(); onNew(); }}><span aria-hidden="true">+</span>{t('planNew')}</button>
        </div>
      )}
    </div>
  );
}

import { useEffect, useRef, useState, type DragEvent, type KeyboardEvent } from 'react';
import { planName } from '../../components/PlanFlag';
import { getJournalEntry } from '../../store/persistence';
import { PinMenu } from '../PinMenu';
import { askedPin, clearAskedPin, useAskedPin } from '../pinAsked';
import { entryName, pinStands, usePins, type Pin } from '../pins';
import { RailBox } from '../RailBox';
import { movePinSaved } from '../railSaved';
import { fill, useOneWords } from './onePages';

// WHAT SHE HAS PINNED, AT THE TOP OF PROJECTS (Nick, Dec 30, 6:49 am: "remove the ability for Users to make edits to the pinned projects directly from the side rail, and instead, keep all of the customization options in the opened Projects
// menu and its pop-outs"; Fable, h). Every look. The rail only opens a pin now; here they are put in order by dragging (Alt + Up and Alt + Down by keys, as in the Sections list), and each row's ⋯ holds its box, its color and Unpin (PinMenu.tsx,
// the same menu the rail had). A right-click on a pin in the rail opens this list on its row with that menu open (pinAsked.ts).
const PIN_DRAG = 'application/x-wz-pin';

export function PinnedGroup({ onOpen, projectName }: { onOpen: (pin: Pin) => void; projectName: (id: string) => string }) {
  const { t } = useOneWords();
  const pins = usePins().filter((p) => pinStands(p.id, p.kind));
  const [menu, setMenu] = useState<{ id: string; left: number; top: number } | null>(null);
  const host = useRef<HTMLElement>(null), asked = useAskedPin();
  const openMenu = (id: string, from: Element): void => { const r = from.getBoundingClientRect(); setMenu({ id, left: Math.round(Math.min(r.right + 8, window.innerWidth - 248)), top: Math.round(r.top) }); };
  const row = (id: string): HTMLElement | null => host.current?.querySelector<HTMLElement>(`[data-pinned-row="${CSS.escape(id)}"]`) ?? null;
  // asked for from the rail: her row in sight, its menu open
  useEffect(() => {
    if (!asked) return undefined;
    const n = window.setTimeout(() => { const el = row(asked); if (!el) return; clearAskedPin(); el.scrollIntoView({ block: 'nearest' }); openMenu(asked, el.querySelector('[data-pin-more]') ?? el); }, 60);
    return () => window.clearTimeout(n);
  }, [asked]);
  useEffect(() => () => { if (askedPin()) clearAskedPin(); }, []);
  if (!pins.length) return null;
  const nameOf = (p: Pin): string => {
    if (p.kind === 'project') return projectName(p.id);
    const e = getJournalEntry(p.id);
    return (e && planName(e, t('cascadePlanOwnSuffix'))) || entryName(e, t(p.kind === 'board' ? 'reorgUntitledBoard' : 'reorgUntitled'));
  };
  const drop = (e: DragEvent<HTMLElement>, onto: string): void => {
    const id = e.dataTransfer.getData(PIN_DRAG); if (!id) return;
    e.preventDefault(); e.stopPropagation(); if (id === onto) return;
    const r = e.currentTarget.getBoundingClientRect(), ids = pins.map((p) => p.id).filter((x) => x !== id);
    movePinSaved(id, ids[ids.indexOf(onto) + (e.clientY > r.top + r.height / 2 ? 1 : 0)] ?? null);
  };
  const nudge = (e: KeyboardEvent, id: string): void => {
    if (!e.altKey || e.ctrlKey || e.metaKey || (e.key !== 'ArrowUp' && e.key !== 'ArrowDown')) return;
    e.preventDefault(); e.stopPropagation();
    const ids = pins.map((p) => p.id), from = ids.indexOf(id), to = from + (e.key === 'ArrowUp' ? -1 : 1); if (to < 0 || to >= ids.length) return;
    ids.splice(from, 1); movePinSaved(id, ids[to] ?? null);
    const which = (e.target as HTMLElement).matches('[data-pin-more]') ? '[data-pin-more]' : '.wz-one-open'; requestAnimationFrame(() => row(id)?.querySelector<HTMLElement>(which)?.focus());
  };
  const shown = menu && pins.find((p) => p.id === menu.id);
  const shut = (): void => { const id = menu?.id; setMenu(null); if (id) requestAnimationFrame(() => { if (!document.activeElement || document.activeElement === document.body) row(id)?.querySelector<HTMLElement>('[data-pin-more]')?.focus(); }); };
  return (
    <section ref={host} className="wz-one-pinned" data-pinned-group="" aria-label={t('olPinned')}>
      <h4 className="wz-one-pinned-head">{t('olPinned')}</h4>
      <ul className="wz-one-rows">
        {pins.map((p) => { const name = nameOf(p); return (
          <li key={p.id} className="wz-one-row wz-one-pin" data-pinned-row={p.id} data-pin-kind={p.kind} draggable
            onDragStart={(e) => { setMenu(null); e.dataTransfer.setData(PIN_DRAG, p.id); e.dataTransfer.effectAllowed = 'move'; }} onDragOver={(e) => { if (e.dataTransfer.types.includes(PIN_DRAG)) { e.preventDefault(); e.dataTransfer.dropEffect = 'move'; } }} onDrop={(e) => drop(e, p.id)}
            onKeyDown={(e) => nudge(e, p.id)} onContextMenu={(e) => { e.preventDefault(); openMenu(p.id, e.currentTarget.querySelector('[data-pin-more]') ?? e.currentTarget); }}>
            <button type="button" className="wz-one-open" onClick={() => onOpen(p)}><RailBox id={p.id} name={name} size="row" pin={p} /><span className="wz-one-name">{name}</span></button>
            <button type="button" className="wz-row-more" data-pin-more={p.id} aria-haspopup="dialog" aria-expanded={menu?.id === p.id} aria-label={fill(t('pinOptions'), { name })} title={fill(t('pinOptions'), { name })} onClick={(e) => (menu?.id === p.id ? setMenu(null) : openMenu(p.id, e.currentTarget))}>&#8943;</button>
          </li>); })}
      </ul>
      {menu && shown ? <PinMenu pin={shown} name={nameOf(shown)} at={menu} onClose={shut} /> : null}
    </section>
  );
}

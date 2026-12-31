// WORKSHOP'S RIGHT SIDE (Fable, Dec 30; Nick, 4:49 pm: "open up the entire Social side of the app"; the shape is his of Nov 30 and Dec 5: her Page on the left, her readers on the right). Three places: This Page, her Circle, Fellow Writers.
// This file is the face. What it shows it is handed (shapes.ts); what she presses it hands on (`asks`), and until the server is there both are an example's (gate.ts).
import { useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { useDeskLexicon } from '../store/deskLexicon';
import { exampleWorkshop } from './example';
import type { Circle, Workshop } from './shapes';
import { Table } from './Table';
import { Comments } from './Comments';
import { Reading } from './Reading';
import { FellowWriters } from './FellowWriters';
import { Arrive, Leave, SendTo, StartCircle } from './Windows';
import '../styles/79-circle.css';

type Place = 'page' | 'circle' | 'people';
type Window = 'send' | 'start' | 'leave' | 'arrive' | null;

export function CircleSide({ title, text, onClose }: { title: string; text: string; onClose: () => void }) {
  const { t } = useDeskLexicon();
  const first = useMemo(() => text.trim().replace(/\n+/g, '\n').slice(0, 260), [text]);
  const [shop] = useState<Workshop>(() => exampleWorkshop(title, first));
  const [place, setPlace] = useState<Place>(() => (shop.sent ? 'page' : 'circle'));
  const [open, setOpen] = useState<Window>(null), [at, setAt] = useState(0), [reads, setReads] = useState<string | null>(null);
  const circle: Circle | undefined = shop.circles[at], places: { key: Place; name: string }[] = [{ key: 'page', name: t('circThisPage') }, { key: 'circle', name: t('circCircle') }, ...(circle ? [{ key: 'people' as const, name: t('circPeople') }] : [])];
  const box = useRef<HTMLDivElement | null>(null), from = useRef<HTMLElement | null>(null);
  // a small window gives the keys back to what opened it, so that Escape then shuts the side
  const show = (w: Window): void => { if (w) { if (!open) from.current = document.activeElement as HTMLElement | null; setOpen(w); } else { setOpen(null); requestAnimationFrame(() => (from.current?.isConnected ? from.current : box.current?.querySelector<HTMLElement>('[role=tab][aria-selected=true]'))?.focus({ preventScroll: true })); } };
  // a window of this side is shut before the side is
  useEffect(() => { const el = box.current; if (!el) return; const esc = (e: KeyboardEvent): void => { if (e.key === 'Escape' && open) { e.preventDefault(); e.stopPropagation(); show(null); } }; el.addEventListener('keydown', esc, true); return () => el.removeEventListener('keydown', esc, true); }, [open]);   // eslint-disable-line react-hooks/exhaustive-deps
  const size = useSize(box);
  // the app's own mark in the corner stands aside while the side is up: this side's foot is there
  useEffect(() => { document.documentElement.setAttribute('data-circle-up', ''); return () => document.documentElement.removeAttribute('data-circle-up'); }, []);
  const body = (): ReactNode => {
    if (place === 'page') return <Comments shop={shop} title={title} circle={shop.circles.find((c) => c.id === shop.sent?.circle)} onSend={() => show('send')} onStart={() => show(shop.pen ? 'start' : 'arrive')} />;
    const sheet = place === 'circle' ? circle?.sheets.find((s) => s.id === reads) : undefined;
    if (circle && sheet) return <Reading key={sheet.id} sheet={sheet} by={circle.people.find((p) => p.id === sheet.by)} circle={circle.name} onBack={() => setReads(null)} />;
    if (place === 'people' && circle) return <FellowWriters circles={shop.circles} />;
    return <Table key={circle?.id ?? 'none'} circle={circle} others={shop.circles.length > 1 ? { names: shop.circles.map((c) => c.name), pick: setAt } : null} title={title} first={first} short={size.h < 700}
      onSend={() => show('send')} onMine={() => setPlace('page')} onRead={setReads} onStart={() => show(shop.pen ? 'start' : 'arrive')} onLeave={() => show('leave')} />;
  };
  return (
    <div className="wz-circle" ref={box} data-circle="" data-place={place}>
      <header className="wz-circle-head">
        <nav role="tablist" aria-label={t('modeWorkshop')}>
          {places.map((p) => <button key={p.key} type="button" role="tab" aria-selected={place === p.key} data-circle-tab={p.key} onClick={() => { setPlace(p.key); setReads(null); }}>{p.name}</button>)}
        </nav>
        <button type="button" className="wz-circle-x" data-workshop-close="" aria-label={t('reorgSplitClose')} title={t('reorgSplitClose')} onClick={onClose}><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 3l10 10M13 3L3 13" /></svg></button>
      </header>
      <div className="wz-circle-body">{body()}</div>
      {open && (
        <div className="wz-circle-veil" onMouseDown={(e) => { if (e.target === e.currentTarget) show(null); }}>
          {open === 'send' && circle && <SendTo circles={shop.circles} pen={shop.pen ?? ''} title={title} onClose={() => show(null)} />}
          {open === 'start' && <StartCircle onClose={() => show(null)} />}
          {open === 'leave' && circle && <Leave circle={circle} title={title} onClose={() => show(null)} />}
          {open === 'arrive' && <Arrive onClose={() => show(null)} />}
        </div>
      )}
    </div>
  );
}

/** The side's own size in its own pixels: she can pull it wider. */
export function useSize(ref: React.RefObject<HTMLElement | null>): { w: number; h: number } {
  const [size, setSize] = useState({ w: 0, h: 0 });
  useLayoutEffect(() => {
    const el = ref.current; if (!el) return;
    const read = (): void => setSize((was) => (was.w === el.clientWidth && was.h === el.clientHeight ? was : { w: el.clientWidth, h: el.clientHeight }));
    read(); const ro = new ResizeObserver(read); ro.observe(el); return () => ro.disconnect();
  }, [ref]);
  return size;
}

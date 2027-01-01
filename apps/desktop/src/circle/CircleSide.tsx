// WORKSHOP'S RIGHT SIDE (Fable, Dec 30; Nick, 4:49 pm: "open up the entire Social side of the app"; the shape is his of Nov 30 and Dec 5: her Page on the left, her readers on the right). Three places: This Page, her Circle, Fellow Writers.
// This file is the face. What it shows comes from source.ts, and what she presses goes back through it; until the server's half stands, a stand-in answers there (standin.ts).
import { useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { docOfPage } from '../reorg/pageActs';
import { entryName } from '../reorg/pins';
import { docCalled } from '../store/docName';
import { flushNow, getJournalEntry } from '../store/persistence';
import { wordCount } from '../store/wordCount';
import { useDeskLexicon } from '../store/deskLexicon';
import { useWorkshop, type Here } from './source';
import type { ExportOf } from './readExport';
import type { Circle, Sheet, Workshop } from './shapes';
import { Table } from './Table';
import { Comments } from './Comments';
import { Reading } from './Reading';
import { FellowWriters } from './FellowWriters';
import { Arrive, Elsewhere, Invite, Join, Leave, SendTo, StartCircle } from './Windows';
import '../styles/79-circle.css';

type Place = 'page' | 'circle' | 'people';
type Window = 'send' | 'start' | 'invite' | 'join' | 'leave' | 'arrive' | 'elsewhere' | null;
const NOBODY: Workshop = { pen: null, circles: [], sent: null, comments: [] };

/** What goes when she sends: the open Section, or every Section of the Page in her order, each under the Page's one `work`. The open one's words are the ones on her screen. */
function sectionsToSend(entryId: string, text: string, untitled: string, what: 'section' | 'page'): ExportOf[] {
  flushNow();
  const doc = docOfPage(entryId), at = new Date().toISOString(); if (!doc) return [];
  return doc.parts.map((p, position) => ({ p, position })).filter(({ p }) => what === 'page' || p.id === entryId).map(({ p, position }) => {
    const section = p.id === entryId ? { ...(getJournalEntry(p.id) ?? p), text } : getJournalEntry(p.id) ?? p;
    return { section, title: entryName(section, untitled), words: wordCount(section.text), at, ...(doc.set ? { work: { id: doc.set.id, title: docCalled(doc.set), position } } : {}) };
  });
}

export function CircleSide({ entryId, title, text, onClose }: { entryId: string; title: string; text: string; onClose: () => void }) {
  const { t } = useDeskLexicon();
  const first = useMemo(() => text.trim().replace(/\n+/g, '\n').slice(0, 260), [text]), name = title || entryName(getJournalEntry(entryId), t('reorgUntitled'));
  const here: Here = { pageId: docOfPage(entryId)?.set?.id ?? entryId, sectionId: entryId, text };
  const [at, setAt] = useState(0), { shop: came, phase, asks, again } = useWorkshop(here, at), shop = came ?? NOBODY;
  const [chosen, setPlace] = useState<Place | null>(null), place: Place = chosen ?? (shop.sent ? 'page' : 'circle');
  const [open, setOpen] = useState<Window>(null), [reads, setReads] = useState<string | null>(null), [other, setOther] = useState<Sheet | null>(null);
  const circle: Circle | undefined = shop.circles[at] ?? shop.circles[0], places: { key: Place; name: string }[] = [{ key: 'page', name: t('circThisPage') }, { key: 'circle', name: t('circCircle') }, ...(circle && shop.room ? [{ key: 'people' as const, name: t('circPeople') }] : [])];
  const box = useRef<HTMLDivElement | null>(null), from = useRef<HTMLElement | null>(null);
  // a small window gives the keys back to what opened it, so that Escape then shuts the side
  const show = (w: Window): void => { if (w) { if (!open) from.current = document.activeElement as HTMLElement | null; setOpen(w); } else { setOpen(null); requestAnimationFrame(() => (from.current?.isConnected ? from.current : box.current?.querySelector<HTMLElement>('[role=tab][aria-selected=true]'))?.focus({ preventScroll: true })); } };
  // a window of this side is shut before the side is
  useEffect(() => { const el = box.current; if (!el) return; const esc = (e: KeyboardEvent): void => { if (e.key === 'Escape' && open) { e.preventDefault(); e.stopPropagation(); show(null); } }; el.addEventListener('keydown', esc, true); return () => el.removeEventListener('keydown', esc, true); }, [open]);   // eslint-disable-line react-hooks/exhaustive-deps
  const size = useSize(box);
  // the app's own mark in the corner stands aside while the side is up: this side's foot is there
  useEffect(() => { document.documentElement.setAttribute('data-circle-up', ''); return () => document.documentElement.removeAttribute('data-circle-up'); }, []);
  const start = (): void => show(shop.pen ? 'start' : 'arrive'), join = (): void => show(shop.pen ? 'join' : 'arrive');
  const read = (id: string): void => { const s = circle?.sheets.find((x) => x.id === id); if (s?.kind) { setOther(s); show('elsewhere'); } else setReads(id); };
  const body = (): ReactNode => {
    if (!came) {
      if (phase === 'asking') return null;
      if (phase !== 'waiting') return <div className="wz-circle-out-of-reach" data-circle-out=""><p>{t(phase === 'busy' ? 'circBusy' : 'circSlow')}</p><button type="button" className="wz-circle-do" onClick={again}>{t('circAgain')}</button></div>;
    }
    if (place === 'page' && came) return <Comments shop={shop} title={name} circle={shop.circles.find((c) => c.id === shop.sent?.circle)} onSend={() => show('send')} onStart={start} onReport={asks.report} />;
    const sheet = place === 'circle' ? circle?.sheets.find((s) => s.id === reads) : undefined;
    if (circle && sheet) return <Reading key={sheet.id} sheet={sheet} by={circle.people.find((p) => p.id === sheet.by)} circle={circle} pen={shop.pen ?? ''} onBack={() => setReads(null)} />;
    if (place === 'people' && circle) return <FellowWriters circles={shop.circles} />;
    return <Table key={circle?.id ?? 'none'} circle={circle} quiet={!came} others={shop.circles.length > 1 ? { names: shop.circles.map((c) => c.name), pick: setAt } : null} title={name} first={first} short={size.h < 700}
      onSend={() => show('send')} onMine={() => setPlace('page')} onRead={read} onStart={start} onInvite={() => show('invite')} onJoin={join} onLeave={() => show('leave')} />;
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
          {open === 'send' && circle && <SendTo asks={asks} circles={shop.circles} pen={shop.pen ?? ''} title={name} sections={(what) => sectionsToSend(entryId, text, t('reorgUntitled'), what)} onClose={() => show(null)} />}
          {open === 'start' && <StartCircle asks={asks} onClose={() => show(null)} />}
          {open === 'invite' && circle && <Invite asks={asks} circle={circle} onClose={() => show(null)} />}
          {open === 'join' && <Join asks={asks} onClose={() => show(null)} />}
          {open === 'leave' && circle && <Leave asks={asks} circle={circle} title={name} byPiece={!!shop.byPiece} onClose={() => show(null)} />}
          {open === 'arrive' && <Arrive asks={asks} onClose={() => show(null)} />}
          {open === 'elsewhere' && other && <Elsewhere sheet={other} onClose={() => show(null)} />}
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

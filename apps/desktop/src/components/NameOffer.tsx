// LINKING A NAME AS SHE TYPES (MOBILE-B; Fable, Dec 24, links-web-index-brief-dec24.md B; the Wrizors' picture G20). Draft and Revise only: this is mounted nowhere else, and it says nothing in Minimal.
//   - She has typed a Card's whole name, or one it is Also Called, and that Card is not connected to this Page: after a rest the offer stands under her caret. Tab connects it (the same record dragging the Card to
//     the Page makes); Escape, or going on, lets it go and that name isn't offered again on this Page this visit. Tab is taken only while the offer stands; no other key means anything.
//   - Nothing is put into her words. The names are gathered when the Page opens and when a Card changes, never at a key: a key looks at the word before her caret and no more (store/nameOffer.ts).
//   - In Revise a connected name has a thin steel line under it, drawn over her words (the Highlight API, nothing written); Ctrl or Cmd and a press on it opens the Card beside the Page.
//   PAGE IS PRIMARY: a portal with position:fixed over the page. It never takes focus, and the page's rect is the same with it up and down.
import { useEffect, useRef, useState, type RefObject } from 'react';
import { createPortal } from 'react-dom';
import { getSelectionOffsets, rangeFromPlainOffsets } from '../store/caretOffset';
import { nameKey } from '../store/cardNames';
import { useDeskLexicon } from '../store/deskLexicon';
import { firstPlainLine } from '../store/entryText';
import { wordsOf } from '../store/firstNames';
import { distractionFree } from '../store/flourish';
import { isGrafted } from '../store/grafts';
import { editorPlainText } from '../store/lineRows';
import { setLinkDock } from '../store/linkDock';
import { mayName, namedAtCaret, offerIndex, type OfferCard, type OfferIndex } from '../store/nameOffer';
import { getOfferNames } from '../store/nameOfferPref';
import { flushNow, getBinderPages, getJournalEntries, getJournalEntry, getPageLinksOf, getPageLinksTo, getProject, isAutoSet, removePageLink, subscribe } from '../store/persistence';
import { findNames } from '../store/storyNames';
import { bibleBoards } from '../store/storyBibleStore';
import { getWriteQuiet } from '../flux3/jackIn';
import { connectAssetToPart } from '../reorg/assetConnect';
import { docAssetsOf } from '../reorg/docSettings';

const REST = 300;                       // how long she rests before the offer stands
const PAINT_REST = 500;                 // the steel lines are drawn again after this, never at a key
const DONE_MS = 6000;
const WIDTH = 300, HEIGHT = 92;
const LINES = ['wz-linked', 'wz-linked-pale'] as const;
type Registry = { set(name: string, lit: unknown): void; delete(name: string): boolean };
const registry = (): Registry | undefined => (CSS as unknown as { highlights?: Registry }).highlights;

// "not offered again on this Page this visit": kept in memory until she opens another Page
const visit = { doc: '', gone: new Set<string>() };

type Shown = { kind: 'offer'; left: number; top: number; card: OfferCard; key: string } | { kind: 'done'; left: number; top: number; line: string; linkId: string };

/** Her Page: its set where she made one, else the Section by itself (reorg/whereSaidRead.ts has the same rule). */
function pageOf(entryId: string): { doc: string; title: string; sections: string[] } {
  const entry = getJournalEntry(entryId);
  const set = entry?.projectId ? getProject(entry.projectId) : null;
  const made = set && !isAutoSet(set) ? set : null;
  const sections = made ? getBinderPages(made.id).filter((e) => e.pageType !== 'board' && !e.deletedAt).map((e) => e.id) : [entryId];
  const own = (entry?.pageSettings as { name?: string } | null | undefined)?.name?.trim() || made?.title || firstPlainLine(entry?.text ?? '');
  return { doc: made?.id ?? entryId, title: own, sections: sections.includes(entryId) ? sections : [...sections, entryId] };
}

/** Whether this Card itself is connected to this Page: from any of its Sections, or as one of the Page's own Assets. */
function connectedHere(entryId: string, sections: readonly string[], card: OfferCard): boolean {
  const target = { entryId: card.board, boxId: card.card };
  return sections.some((id) => isGrafted({ entryId: id }, target)) || docAssetsOf(entryId).some((a) => a.entryId === card.board && a.boxId === card.card);
}

const caretRect = (el: HTMLElement): DOMRect | null => {
  const sel = document.getSelection();
  if (!sel || !sel.rangeCount || !el.contains(sel.anchorNode)) return null;
  const own = sel.getRangeAt(0).getClientRects()[0];
  if (own && own.height) return own;
  const node = sel.anchorNode instanceof Element ? sel.anchorNode : sel.anchorNode?.parentElement;
  return node?.getBoundingClientRect() ?? null;
};
const under = (box: DOMRect): { left: number; top: number } => ({
  left: Math.round(Math.max(8, Math.min(window.innerWidth - WIDTH - 8, box.left - 24))),
  top: Math.round(box.bottom + 8 + HEIGHT <= window.innerHeight ? box.bottom + 8 : box.top - HEIGHT - 8),
});

export function NameOffer({ entryId, editorRef, mode, epoch }: { entryId: string; editorRef: RefObject<HTMLDivElement | null>; mode: 'drafting' | 'revise'; epoch: number }) {
  const { t } = useDeskLexicon();
  const [shown, setShown] = useState<Shown | null>(null);
  const now = useRef<Shown | null>(null);
  now.current = shown;
  const acts = useRef<{ connect(): void; undo(): void }>({ connect: () => {}, undo: () => {} });
  const untitled = t('reorgUntitled'), connected = t('reorgConnectedLine');

  useEffect(() => {
    let ix: OfferIndex | null = null;
    let lines: { range: Range; card: OfferCard }[] = [];
    let rest = 0, paintSoon = 0, dataSoon = 0, done = 0, swallowTab = false, seen = '';
    const at = pageOf(entryId);
    if (visit.doc !== at.doc) { visit.doc = at.doc; visit.gone = new Set(); }
    const show = (next: Shown | null) => { now.current = next; setShown(next); window.clearTimeout(done); if (next?.kind === 'done') done = window.setTimeout(() => show(null), DONE_MS); };
    const letGo = () => { const was = now.current; if (was?.kind === 'offer') visit.gone.add(was.key); if (was) show(null); };
    const quiet = () => !getOfferNames() || getWriteQuiet() || distractionFree();

    // THE STEEL LINES (Revise only)
    const unpaint = () => { lines = []; for (const name of LINES) registry()?.delete(name); };
    const paint = () => {
      unpaint();
      const el = editorRef.current, Lit = (window as unknown as { Highlight?: new (...r: Range[]) => unknown }).Highlight;
      if (mode !== 'revise' || !el || !ix || !Lit) return;
      const sections = pageOf(entryId).sections;
      const mine = ix.cards.filter((c) => connectedHere(entryId, sections, c));
      if (!mine.length) return;
      // a longer name of another Card keeps its own words (store/storyNames.ts): the others that share a word are looked for too
      const words = new Set(mine.flatMap((c) => c.forms.flatMap((f) => wordsOf(f).map(nameKey))));
      const others = ix.cards.filter((c) => !mine.includes(c)).flatMap((c) => c.forms).filter((f) => wordsOf(f).some((w) => words.has(nameKey(w))));
      const byKey = new Map(mine.flatMap((c) => c.forms.map((f) => [nameKey(f), c] as const)));
      for (const m of findNames(editorPlainText(el), [...mine.flatMap((c) => c.forms), ...others])) {
        const card = byKey.get(m.key), range = card && rangeFromPlainOffsets(el, m.at, m.end);
        if (card && range) lines.push({ range, card });
      }
      if (lines.length) registry()?.set(LINES[document.documentElement.getAttribute('data-page') === 'dark' ? 1 : 0], new Lit(...lines.map((l) => l.range)));
    };
    const repaint = () => { if (mode !== 'revise') return; window.clearTimeout(paintSoon); paintSoon = window.setTimeout(paint, PAINT_REST); };

    // THE NAMES: gathered when the Page opens and when a Card or a connection changes
    const sign = () => `${getJournalEntries().filter((e) => e.pageType === 'board' && !e.deletedAt).map((e) => `${e.id} ${e.updatedAt}`).join()}|${getPageLinksOf(entryId).length} ${getPageLinksTo(entryId).length} ${docAssetsOf(entryId).length}`;
    const gather = () => {
      const next = sign();
      if (next === seen) return;
      seen = next;
      ix = offerIndex(bibleBoards(entryId, untitled, pageOf(entryId).sections));
      paint();
    };
    const first = window.setTimeout(gather, 0);
    const unsubscribe = subscribe(() => { window.clearTimeout(dataSoon); dataSoon = window.setTimeout(gather, 600); });

    // THE OFFER
    const offer = () => {
      const el = editorRef.current;
      if (!el || !ix || quiet() || !el.contains(document.activeElement)) return;
      const caret = getSelectionOffsets(el);
      if (!caret || caret.start !== caret.end) return;
      if ([...document.querySelectorAll('[role="listbox"], [role="menu"]')].some((m) => m.getClientRects().length > 0)) return;   // a list that takes Tab is up
      const found = namedAtCaret(ix, editorPlainText(el).slice(0, caret.start));
      if (!found || visit.gone.has(found.key)) return;
      const sections = pageOf(entryId).sections;
      if (found.cards.some((c) => connectedHere(entryId, sections, c))) return;   // one of that name is here already: hers, most likely
      const box = caretRect(el);
      if (box) show({ kind: 'offer', card: found.cards[0], key: found.key, ...under(box) });
    };
    acts.current = {
      connect: () => {
        const was = now.current;
        if (was?.kind !== 'offer') return;
        visit.gone.add(was.key);
        const made = connectAssetToPart(entryId, { entryId: was.card.board, boxId: was.card.card });
        if (made.made !== 'link') { show(null); return; }
        flushNow();
        show({ kind: 'done', left: was.left, top: was.top, linkId: made.linkId, line: connected.replace('{title}', was.card.name).replace('{part}', pageOf(entryId).title || untitled) });
        repaint();
      },
      undo: () => { const was = now.current; if (was?.kind === 'done') { removePageLink(was.linkId); flushNow(); show(null); repaint(); } },
    };

    const inPage = (e: Event): HTMLElement | null => { const el = editorRef.current; return el && e.target instanceof Node && el.contains(e.target) ? el : null; };
    const onKeyDown = (e: KeyboardEvent) => {
      if (!inPage(e) || ['Shift', 'Control', 'Alt', 'Meta', 'CapsLock'].includes(e.key)) return;
      window.clearTimeout(rest);
      const was = now.current;
      if (!was) return;
      const bare = !e.shiftKey && !e.ctrlKey && !e.metaKey && !e.altKey && !e.isComposing;
      if (was.kind === 'offer' && e.key === 'Tab' && bare) { e.preventDefault(); e.stopImmediatePropagation(); swallowTab = true; acts.current.connect(); return; }
      if (was.kind === 'offer' && e.key === 'Escape' && bare) { e.preventDefault(); e.stopImmediatePropagation(); letGo(); return; }
      // the line's Undo is a button a key cannot reach without leaving her words: Ctrl+Z does what it does while the line stands (TRUST, the walk with no mouse)
      if (was.kind === 'done' && (e.ctrlKey || e.metaKey) && !e.shiftKey && !e.altKey && e.key.toLowerCase() === 'z') { e.preventDefault(); e.stopImmediatePropagation(); acts.current.undo(); return; }
      letGo();   // she goes on
    };
    const onKeyUp = (e: KeyboardEvent) => { if (swallowTab && e.key === 'Tab') { swallowTab = false; e.preventDefault(); e.stopImmediatePropagation(); } };
    const onInput = (e: Event) => {
      if (!inPage(e)) return;
      window.clearTimeout(rest);
      if (now.current) letGo();
      repaint();
      const how = (e as InputEvent).inputType ?? '';
      if ((how !== 'insertText' && how !== 'insertCompositionText') || !ix || quiet()) return;
      const sel = document.getSelection(), node = sel?.anchorNode;
      if (!sel || !node || node.nodeType !== Node.TEXT_NODE) return;
      const head = (node.textContent ?? '').slice(Math.max(0, sel.anchorOffset - 80), sel.anchorOffset);
      // the word before her caret, and no more; where the text node holds only the end of a word, the whole line is read at her rest
      if (!mayName(ix, head) && /[^\p{L}\p{M}\p{N}'’-]/u.test(head)) return;
      rest = window.setTimeout(offer, REST);
    };
    const onPointer = (e: PointerEvent) => { if (e.target instanceof Element && e.target.closest('[data-name-offer]')) return; window.clearTimeout(rest); letGo(); };
    const onClick = (e: MouseEvent) => {
      if (!(e.ctrlKey || e.metaKey) || !inPage(e)) return;
      const hit = lines.find((l) => Array.from(l.range.getClientRects()).some((r) => e.clientX >= r.left - 1 && e.clientX <= r.right + 1 && e.clientY >= r.top - 2 && e.clientY <= r.bottom + 4));
      if (!hit) return;
      e.preventDefault();
      setLinkDock(entryId, { entryId: hit.card.board, boxId: hit.card.card });
      document.dispatchEvent(new Event('wz-link-dock-open'));
    };
    const follow = () => { const was = now.current, el = editorRef.current, box = was?.kind === 'offer' && el ? caretRect(el) : null; if (was && box) show({ ...was, ...under(box) }); };
    document.addEventListener('keydown', onKeyDown, true);
    document.addEventListener('keyup', onKeyUp, true);
    document.addEventListener('input', onInput, true);
    document.addEventListener('pointerdown', onPointer, true);
    document.addEventListener('click', onClick, true);
    document.addEventListener('scroll', follow, true);
    // her words are drawn again by more than typing (undo, a format press): the lines follow
    const redrawn = new MutationObserver(repaint), tone = new MutationObserver(paint);
    const host = editorRef.current;
    if (mode === 'revise' && host) redrawn.observe(host, { childList: true, characterData: true, subtree: true });
    if (mode === 'revise') tone.observe(document.documentElement, { attributes: true, attributeFilter: ['data-page'] });
    return () => {
      window.clearTimeout(first); window.clearTimeout(rest); window.clearTimeout(paintSoon); window.clearTimeout(dataSoon); window.clearTimeout(done);
      unsubscribe(); redrawn.disconnect(); tone.disconnect(); unpaint();
      document.removeEventListener('keydown', onKeyDown, true); document.removeEventListener('keyup', onKeyUp, true); document.removeEventListener('input', onInput, true);
      document.removeEventListener('pointerdown', onPointer, true); document.removeEventListener('click', onClick, true); document.removeEventListener('scroll', follow, true);
      now.current = null; setShown(null);
    };
  }, [entryId, mode, epoch, editorRef, untitled, connected]);

  if (!shown || typeof document === 'undefined') return null;
  return createPortal(
    <div className="wz-link-offer" data-name-offer="" role="status" style={{ left: shown.left, top: shown.top, width: WIDTH }} onMouseDown={(e) => e.preventDefault()}>
      {shown.kind === 'offer' ? (<>
        <button type="button" className="wz-name-offer-row" data-name-connect="" onClick={() => acts.current.connect()}>
          <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.4"><path d="M6.5 9.5l3-3M7 4.8l1.3-1.3a2.6 2.6 0 0 1 3.7 3.7L10.7 8.5M9 11.2l-1.3 1.3a2.6 2.6 0 0 1-3.7-3.7L5.3 7.5" /></svg>
          <span className="wz-name-offer-words"><b>{shown.card.name}</b><span className="wz-name-offer-where">{[shown.card.kind, shown.card.boardName].filter(Boolean).join(' · ')}</span></span>
        </button>
        <div className="wz-name-offer-keys">{t('nameOfferKeys')}</div>
      </>) : (
        <div className="wz-name-offer-done"><span>{shown.line}</span><button type="button" data-name-undo="" onClick={() => acts.current.undo()}>{t('graftUndo')}</button></div>
      )}
    </div>,
    document.body,
  );
}

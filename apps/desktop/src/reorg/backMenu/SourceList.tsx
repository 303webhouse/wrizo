import { useEffect, useRef, useState } from 'react';
import { MoreMenu } from '../panels/MoreMenu';
import type { ContextMenuItem } from '../../store/contextMenu';
import type { CSSProperties, DragEvent, KeyboardEvent, ReactNode } from 'react';
import type { GraftRow, GraftTarget, SharedTagRow } from '../../store/grafts';
import type { DeskTermId } from '../../store/deskLexicon';
import type { AssetGroup, AssetItem } from './assetGroups';
import { writeAssetDrag } from '../assetConnect';
import { COLOUR_SLOTS, SLOT_WORD, slotLetter, type ColourSlot } from '../colourSlots';
import { colourPicks } from '../menuMarks';
import { assetHex } from '../assetColour';
import { pendingAssetsFocus, subscribeAssetsFocus, takeAssetsFocus, type AssetsFocus } from './assetsFocus';
import { readOpenKinds, sourceCount, writeOpenKinds, type SourceEntry, type SourceKind, type SourceSection } from './sourceKinds';
import { SourceIcon } from './sourceIcons';
import { InkTip } from '../../components/ink/InkTip';
import { besideFits } from '../split/splitStore';

// THE SOURCES TAB'S LIST (drawn by ConnectionsDrawerPanel under the reorg's `back` prop; Nick's Nov 30 review, section 10): "Sources (n)", then a group per KIND (sourceKinds.ts), each with its own icon and count,
// closed unless she opened it before (remembered on this device). It replaces the group per Section: a row connected to another Section of the Doc says that Section's name. It owns no state of her work and writes
// nothing: every act is handed in per owner, so each row's remove, hide, "-> Section" and drag stay what they were.

/** A Section a source can be connected to: the Doc's OTHER Sections, in her order, named as the Sections tab names them. */
export interface PartChoice { id: string; word: string }

/** What one owner's rows do (a Section's own connections, or the Doc's own list). */
export interface OwnerActs {
  onRemove: (row: GraftRow) => void;
  onHide: (boxId: string, title: string) => void;
  parts: readonly PartChoice[];
  onToPart: (asset: GraftTarget, title: string, partId: string) => void;
  /** The Doc's own list: its drags say so (assetConnect.ts assetDragFromDoc). */
  fromDoc?: boolean;
  /** The Section's name, said on its rows; null for her own Section and the Doc's list. */
  sectionName: string | null;
}

interface Props {
  sections: readonly SourceSection[];
  tags: readonly SharedTagRow[];
  t: (term: DeskTermId) => string;
  kindWord: (kind: AssetItem['kind']) => string;
  /** Whether this page has a split screen at all (a prose page in Draft or Revise); false draws no button. */
  besideOffered: boolean;
  /** Why "Open beside" cannot be pressed right now (Free Writing; the Typewriter is on), as a sentence; null when it can. */
  besideNote: string | null;
  onBeside: (entryId: string, boxId?: string) => void;
  onOpenBoard: (boardId: string) => void;
  actsFor: (owner: string) => OwnerActs;
  colourOf: (asset: GraftTarget) => ColourSlot | null;
  onColour: (asset: GraftTarget, slot: ColourSlot | null) => void;
  /** THE SOURCES "+" (AssetAddMenu.tsx), beside the head. */
  plus?: ReactNode;
  /** The sorts, under the head. */
  sortRow?: ReactNode;
  /** A Paper's (Fable, Dec 23): her sources stand above as Cited and Not Cited Yet, so this is the Boards and what else is linked, with no head of its own. */
  bare?: boolean;
}

const GROUP_WORD: Record<SourceKind, DeskTermId> = { boards: 'graftGroupBoards', cards: 'graftGroupCards', documents: 'reorgSourcesDocuments', images: 'reorgSourcesImages', linked: 'reorgSourcesLinked' };
// the accessor itself can throw (a private window, blocked storage): the groups then just start closed
const deviceStore = (): Storage | null => { try { return window.localStorage; } catch { return null; } };

export function SourceList({ sections, tags, t, kindWord, besideOffered, besideNote, onBeside, onOpenBoard, actsFor, colourOf, onColour, plus, sortRow, bare }: Props): ReactNode {
  // a Section row's link badge (assetsFocus.ts) opens the groups holding that Section's sources: at mount when the press drew this tab, or while drawn. Not remembered: only her own press is
  const [open, setOpen] = useState<ReadonlySet<SourceKind>>(() => readOpenKinds(deviceStore()));
  const [ask, setAsk] = useState<AssetsFocus | null>(() => pendingAssetsFocus());
  const rootRef = useRef<HTMLDivElement>(null);
  useEffect(() => subscribeAssetsFocus(() => { const f = pendingAssetsFocus(); if (f) setAsk(f); }), []);
  const flip = (kind: SourceKind) => {
    const was = open.has(kind) || shownByAsk.has(kind);
    const next = new Set(open); if (was) next.delete(kind); else next.add(kind);
    setOpen(next); setAsk(null);
    const kept = readOpenKinds(deviceStore()); if (was) kept.delete(kind); else kept.add(kind);
    writeOpenKinds(deviceStore(), kept);
  };
  const shownByAsk = new Set<SourceKind>(ask ? sections.filter((s) => s.entries.some((e) => e.owner === ask.partId)).map((s) => s.kind) : []);
  // the asked Section's first row brought to the top of the drawer's own scroller (never scrollIntoView: that also scrolls the page's ancestors); the
  // drawer may be opening in the same press, so a frame with no scroller holding more than it shows yet waits for the next (ten at most; none = all in view)
  useEffect(() => {
    if (!ask) return;
    takeAssetsFocus(ask.tick);
    let frames = 0;
    let raf = 0;
    const bring = () => {
      const row = rootRef.current ? [...rootRef.current.querySelectorAll<HTMLElement>('[data-source-owner]')].find((el) => el.getAttribute('data-source-owner') === ask.partId) : undefined;
      let sc: HTMLElement | null = row ? row.parentElement : null;
      while (sc && !(/auto|scroll/.test(getComputedStyle(sc).overflowY) && sc.scrollHeight > sc.clientHeight + 1)) sc = sc.parentElement;
      if (!row || !sc) { if (++frames < 10) raf = requestAnimationFrame(bring); return; }
      sc.scrollTop += row.getBoundingClientRect().top - sc.getBoundingClientRect().top;
    };
    raf = requestAnimationFrame(bring);
    return () => cancelAnimationFrame(raf);
  }, [ask]);

  // which row's "-> Section" or "Colour" list is open (one at a time); Escape closes it and gives the focus back to its button
  const [menuFor, setMenuFor] = useState<string | null>(null);
  const btnRefs = useRef(new Map<string, HTMLButtonElement>());
  const closeMenu = (key: string) => { setMenuFor(null); btnRefs.current.get(key)?.focus(); };
  const dragFrom = (asset: GraftTarget, fromDoc?: boolean) => (e: DragEvent) => { writeAssetDrag(e.dataTransfer, asset, fromDoc ? 'doc' : undefined); };
  const toPart = (key: string, asset: GraftTarget, title: string, acts: OwnerActs) => acts.parts.length > 0 && (
    <span className="wz-back-topart-wrap">
      <button type="button" className="wz-back-topart" data-to-part="" aria-haspopup="true" aria-expanded={menuFor === key ? 'true' : 'false'}
        aria-label={t('reorgToPartAria').replace('{title}', title)}
        ref={(el) => { if (el) btnRefs.current.set(key, el); else btnRefs.current.delete(key); }}
        onClick={() => setMenuFor((k) => (k === key ? null : key))}>{t('reorgToPart')}</button>
      {menuFor === key && (
        <span className="wz-back-topart-menu" data-to-part-menu="" role="group" aria-label={t('reorgToPartMenu')}
          onKeyDown={(e: KeyboardEvent) => { if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); closeMenu(key); } }}>
          {acts.parts.map((p, i) => (
            <button key={p.id} type="button" data-to-part-pick={p.id} autoFocus={i === 0}
              onClick={() => { setMenuFor(null); acts.onToPart(asset, title, p.id); btnRefs.current.get(key)?.focus(); }}>{p.word}</button>
          ))}
        </span>
      )}
    </span>
  );
  // the tag: the letter first (the signal), the colour second; its name for a screen reader and on hover
  const tag = (s: ColourSlot) => <span className="wz-back-tag" data-colour-slot={s} title={t(SLOT_WORD[s])} aria-label={t(SLOT_WORD[s])}>{slotLetter(s)}</span>;
  const tagOf = (asset: GraftTarget) => { const s = colourOf(asset); return s ? tag(s) : null; };
  // "Colour": a small swatch wearing the source's colour (Fable, Dec 5: icons before words), named for a screen reader and in the pop-up; it opens the one line of seven swatches the menus draw,
  // "no colour" first; the same one-open-at-a-time list as "-> Section" (key 'c:' + the row's key). Her own custom colour is worn as it is and marks none of the seven.
  const colour = (key: string, asset: GraftTarget, title: string) => {
    const k = `c:${key}`;
    const done = (s: ColourSlot | null) => { setMenuFor(null); onColour(asset, s); btnRefs.current.get(k)?.focus(); };
    const worn = colourOf(asset);
    const hex = assetHex(asset);
    return (
      <span className="wz-back-topart-wrap wz-back-colour-wrap">
        <button type="button" className="wz-back-colour reorg-part-swatch" data-asset-colour="" aria-haspopup="true" aria-expanded={menuFor === k ? 'true' : 'false'}
          data-colour={worn ?? undefined} data-part-colour={worn ?? (hex ? 'own' : 'none')} style={hex ? ({ '--part-hex': hex } as CSSProperties) : undefined}
          data-tip={t('reorgColour')} aria-label={t('reorgColourAria').replace('{title}', title)}
          ref={(el) => { if (el) btnRefs.current.set(k, el); else btnRefs.current.delete(k); }}
          onClick={() => setMenuFor((m) => (m === k ? null : k))} />
        {menuFor === k && (
          <span className="wz-back-topart-menu wz-back-colour-menu" data-asset-colour-menu="" role="group" aria-label={t('reorgColourMenu')}
            onKeyDown={(e: KeyboardEvent) => { if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); closeMenu(k); } }}>
            {([null, ...COLOUR_SLOTS] as const).map((s, i) => (
              <button key={s ?? 'none'} type="button" className="reorg-part-swatch" data-colour-pick={s ?? ''} data-colour={s ?? undefined} data-part-colour={s ?? 'none'} autoFocus={i === 0}
                data-tip={t(s ? SLOT_WORD[s] : 'reorgColourNone')} aria-label={t(s ? SLOT_WORD[s] : 'reorgColourNone')}
                aria-pressed={(s ? worn === s : !worn && !hex) ? 'true' : 'false'} onClick={() => done(s)} />
            ))}
          </span>
        )}
      </span>
    );
  };
  const beside = (entryId: string, boxId: string | undefined, title: string) => besideOffered && (
    // an icon, a split screen with a ">" (it opens beside the page); its words on hover and for a screen reader
    <button type="button" className="wz-graft-dock wz-back-beside" data-back-beside="" disabled={!!besideNote} title={besideNote ?? t('reorgSplitOpen')}
      aria-label={`${t('reorgSplitOpen')}: ${title}`} onClick={() => onBeside(entryId, boxId)}>
      <svg className="wz-back-icon" viewBox="0 0 16 16" width="14" height="14" aria-hidden="true" focusable="false">
        <rect x="1.5" y="2.5" width="13" height="11" fill="none" stroke="currentColor" strokeWidth="1.2" />
        <path d="M8 2.5v11" stroke="currentColor" strokeWidth="1.2" /><path d="M10 6l2 2-2 2" fill="none" stroke="currentColor" strokeWidth="1.2" />
      </svg>
      <span className="wz-sr-only">{t('reorgSplitOpen')}</span>
    </button>
  );
  // the row's one menu (Nick, Dec 1: its three dots, a right-click and the menu key open the same list). One flat list: open beside, a Section to send it to, a colour, remove.
  // The buttons on the row wake on hover or focus (28-menus-clean.css) and stay for the keyboard; the list is what the frame draws, flat until the host grows a submenu.
  const menuOf = (asset: GraftTarget, title: string, acts: OwnerActs, extra: { beside?: () => void; remove?: () => void; board?: () => void }): ContextMenuItem[] => [
    ...(extra.beside && besideFits() ? [{ label: t('reorgSplitOpen'), disabled: !!besideNote, onSelect: extra.beside } as ContextMenuItem] : []),
    ...(extra.board ? [{ label: t('reorgAssetsOpenBoard'), onSelect: extra.board } as ContextMenuItem] : []),
    ...acts.parts.map((p) => ({ label: `${t('reorgToPart')} ${p.word}`, onSelect: () => acts.onToPart(asset, title, p.id) } as ContextMenuItem)),
    null,
    colourPicks(t, colourOf(asset), !colourOf(asset) && !assetHex(asset), (c) => onColour(asset, c)),
    ...(extra.remove ? [null, { label: t('linksRemoveAria').replace(/:?\s*$/, ''), onSelect: extra.remove } as ContextMenuItem] : []),
  ];
  const sectionNote = (name: string | null) => name && <span className="wz-graft-place" data-source-section="">{name}</span>;
  const row = ({ owner, item }: SourceEntry & { item: AssetItem }) => {
    const acts = actsFor(owner);
    const r = item.row;
    const asset: GraftTarget = r.boxId ? { entryId: r.entryId, boxId: r.boxId } : { entryId: r.entryId };
    const key = `${owner}:${item.key}`;
    return (
      <li key={key} className="wz-links-item wz-graft-row wz-back-asset" data-back-asset={item.key} data-asset-kind={item.kind} data-source-owner={owner} draggable onDragStart={dragFrom(asset, acts.fromDoc)}
        data-link-via={r.via ?? (item.hideId ? 'plan' : undefined)} data-trashed={r.trashed ? 'true' : 'false'}
        data-graft-entry={r.entryId} {...(r.boxId ? { 'data-graft-box': r.boxId } : {})}>
        {tagOf(asset)}
        <span className="wz-links-label wz-graft-title" title={kindWord(item.kind)}>{r.title}</span>
        {r.placeDiffers && r.place && <span className="wz-graft-place">{r.place}</span>}
        {sectionNote(acts.sectionName)}
        {beside(r.entryId, r.boxId, r.title)}
        {toPart(`a:${key}`, asset, r.title, acts)}
        {colour(`a:${key}`, asset, r.title)}
        {item.hideId
          ? <button type="button" className="wz-links-x wz-graft-x" data-graft-hide="" aria-label={`${t('graftHideAria')}: ${r.title}`} onClick={() => acts.onHide(item.hideId as string, r.title)}>×</button>
          : <button type="button" className="wz-links-x wz-graft-x" aria-label={`${t('linksRemoveAria')}: ${r.title}`} onClick={() => acts.onRemove(r)}>×</button>}
        <MoreMenu id={r.boxId ?? r.entryId} name={r.title} items={() => menuOf(asset, r.title, acts, { beside: () => onBeside(r.entryId, r.boxId), remove: item.hideId ? () => acts.onHide(item.hideId as string, r.title) : () => acts.onRemove(r) })} />
      </li>
    );
  };
  const boardRow = (owner: string, grp: AssetGroup) => {
    const acts = actsFor(owner);
    const id = grp.boardId as string;
    const key = `${owner}:${grp.key}`;
    return (
      <li key={key} className="wz-back-group wz-source-board" data-back-group="board" data-back-board={id} data-back-own={grp.own ? 'true' : 'false'} data-source-owner={owner}>
        <div className="wz-back-boardhead" draggable onDragStart={dragFrom({ entryId: id }, acts.fromDoc)}>
          {tagOf({ entryId: id })}
          <span className="wz-back-boardname" data-back-board-name="">{grp.title}</span>
          {sectionNote(acts.sectionName)}
          {beside(id, undefined, grp.title)}
          {toPart(`b:${key}`, { entryId: id }, grp.title, acts)}
          {colour(`b:${key}`, { entryId: id }, grp.title)}
          <button type="button" className="wz-back-openboard" data-back-open-board={id} aria-label={`${t('reorgAssetsOpenBoard')}: ${grp.title}`} onClick={() => onOpenBoard(id)}>{t('reorgAssetsOpenBoard')}</button>
          {grp.head && !grp.own && (
            <button type="button" className="wz-links-x wz-graft-x wz-back-headx" aria-label={`${t('linksRemoveAria')}: ${grp.title}`} onClick={() => acts.onRemove(grp.head as GraftRow)}>×</button>
          )}
          <MoreMenu id={id} name={grp.title} row=".wz-back-boardhead" items={() => menuOf({ entryId: id }, grp.title, acts, { beside: () => onBeside(id, undefined), board: () => onOpenBoard(id), remove: grp.head && !grp.own ? () => acts.onRemove(grp.head as GraftRow) : undefined })} />
        </div>
      </li>
    );
  };

  return (
    <div ref={rootRef} className="wz-sources" data-sources="" data-back-assets="">
      <InkTip root={rootRef} />
      {bare ? (
        // (a Board there: the "+" stands on the Boards' own row; it stood by itself on a line above it, with nothing said beside it. Fable, Dec 31)
        !sections.some((s) => s.kind === 'boards') && (
          <div className="wz-back-assets-headrow">
            <div className="wz-graft-gh">{t('graftGroupBoards')}</div>
            {plus}
          </div>
        )
      ) : (
        <>
          <div className="wz-back-assets-headrow">
            <div className="wz-graft-gh wz-back-assets-head" data-back-assets-head="">{t('reorgAssetsHead').replace(/\s*\(\{n\}\)$/, '')}{sourceCount(sections) > 0 && <> <span className="wz-head-count">{sourceCount(sections)}</span></>}</div>
            {plus}
          </div>
          {sourceCount(sections) > 1 && sortRow /* nothing to sort, no sorts (the drawing) */}
        </>
      )}
      {sections.map((s) => {
        const on = open.has(s.kind) || shownByAsk.has(s.kind);
        const head = (
          <button type="button" className="wz-source-head" data-source-toggle="" aria-expanded={on ? 'true' : 'false'} onClick={() => flip(s.kind)}>
            <SourceIcon kind={s.kind} />
            <span className="wz-source-name">{t(GROUP_WORD[s.kind])}</span>
            <span className="wz-source-count" data-source-count="">{s.entries.length}</span>
            <span className="wz-source-fold" aria-hidden="true">{on ? '▾' : '▸'}</span>
          </button>
        );
        return (
          <section key={s.kind} className="wz-source-group" data-source-group={s.kind}>
            {bare && s.kind === 'boards' ? <div className="wz-source-headline">{head}{plus}</div> : head}
            {on && <ul className="wz-links-list" data-links-list="">{s.entries.map((e) => (e.item ? row({ ...e, item: e.item }) : boardRow(e.owner, e.board as AssetGroup)))}</ul>}
          </section>
        );
      })}
      {tags.length > 0 && (
        <div className="wz-graft-group wz-back-group" data-graft-group="SharedTags" data-back-group="tags">
          <div className="wz-graft-gh">{t('graftSharedTags')}</div>
          <ul className="wz-links-list">
            {tags.map((r) => (
              <li key={r.key} className="wz-graft-tagrow" data-graft-tag-entry={r.entryId}>
                <span className="wz-graft-tagm">#{r.tag}</span>
                <span className="wz-graft-title">{r.title}</span>
                {r.placeDiffers && r.place && <span className="wz-graft-place">{r.place}</span>}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

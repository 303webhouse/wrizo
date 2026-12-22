// FLUX3 S3 - THE DOC'S FRAME: the two corner brackets, and the box of the page's connections (flux-rulings-oct31.md q10; the spec's §5; Fable's S3 rulings C, D).
// Behind ?flux3=1, in Flux, on a writing page. Both are OVERLAYS in the page's column (.mode-pagecol, the page's positioned parent, which stands
// under the hands): they sit outside the page's edges, so the page's rect, scroll, caret and text never move, and the page is never their parent
// (its overflow clips). The brackets carry chrome-fade, so they follow the recede rule: 0 while she types, back on the pause.
//   - THE PAGE'S TOP LINE AND THE ROW OF SQUARES ARE GONE (Nick, Dec 2: A5-A7). The counts are in the footer (flux3/FluxFoot.tsx), from the app's one word
//     count; the one "+" stands there too, beside the page number.
//   - THE BOX (ruling C; #145: never over the page): pressed, the + opens it beside the page. It lists the page's connections, from its grafts
//     (store/grafts.ts graftsOf: the same list the Grafts pane shows; nothing new is stored). A connection opens to its preview; Dock (a card or page, the
//     pane's own dock); Disconnect (the pane's own remove, through the same confirm; it never deletes). Connect another is the pane's own graft picker.
//     Flux's words are the connect register (flux-v2 LX2b forbids "link" in Flux strings).
//     No "Open as hologram" (C), and no "Go to the Schema": a board has no return chip back to a page, so it would be a departure without a
//     return (page primacy, law 3) - handed up.
import { Fragment, useCallback, useEffect, useLayoutEffect, useRef, useState, type RefObject } from 'react';
import { createPortal } from 'react-dom';
import { useTheme } from '../store/theme';
import { useDeskLexicon } from '../store/deskLexicon';
import type { GraftRow } from '../store/grafts';
import { getJournalEntry, removePageLink } from '../store/persistence';
import { requestDelete } from '../store/deleteGate';
import { setLinkDock } from '../store/linkDock';
import { closeDrawer } from '../store/menusDrawers';
import { GraftPicker } from '../components/GraftPicker';
import { nodeHex } from './FluxNodeRecord';
import { liveBoxes } from '../store/boxTombstones';
import { useConnections } from './FluxFoot';
import { setFootBox, useFootBox } from './footBox';

/** A typing pause: the page is measured again this long after the last change to the text. */
export const GUTTER_PAUSE_MS = 700;

interface Props {
  /** The page (.mode-page). */
  paperRef: RefObject<HTMLElement | null>;
  /** The page's own entry id. */
  entryId: string;
}

export function FluxDoc(props: Props) {
  const theme = useTheme();
  return theme === 'flux' ? <Doc {...props} /> : null;
}

interface Frame { left: number; right: number; top: number; height: number; zoomed: boolean }

function Doc({ paperRef, entryId }: Props) {
  const [host, setHost] = useState<HTMLElement | null>(null);
  const [frame, setFrame] = useState<Frame | null>(null);
  const measures = useRef(0);
  const boxFor = useFootBox();

  // the column the page stands in: the overlay's positioned parent (it does not clip, and it stands under the hands)
  useEffect(() => { setHost(paperRef.current?.parentElement ?? null); }, [paperRef]);
  // the box belongs to this page: leaving it closes the box
  useEffect(() => () => setFootBox(null), [entryId]);

  const measure = useCallback(() => {
    const page = paperRef.current;
    if (!page || !host) return;
    measures.current += 1;
    const hr = host.getBoundingClientRect(), pr = page.getBoundingClientRect();
    setFrame({ left: pr.left - hr.left, right: pr.right - hr.left, top: pr.top - hr.top, height: pr.height, zoomed: host.dataset.zoom === 'true' });
  }, [paperRef, host]);

  useEffect(() => {
    const page = paperRef.current;
    if (!page || !host) return;
    let timer = 0, raf = 0;
    const later = () => { window.clearTimeout(timer); timer = window.setTimeout(measure, GUTTER_PAUSE_MS); };   // typing: only the timer moves
    const soon = () => { if (!raf) raf = requestAnimationFrame(() => { raf = 0; measure(); }); };
    const scroller = page.querySelector<HTMLElement>('.mode-scroll');
    const mo = new MutationObserver(later);
    mo.observe(page, { subtree: true, childList: true, characterData: true });
    const zoom = new MutationObserver(soon);
    zoom.observe(host, { attributes: true, attributeFilter: ['data-zoom'] });
    scroller?.addEventListener('scroll', soon, { passive: true });
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(soon) : null;
    ro?.observe(page);
    ro?.observe(host);
    later();
    document.addEventListener('wz-board-moved', soon);   // #145: the box and the brackets follow the page when it gives way
    return () => {
      document.removeEventListener('wz-board-moved', soon);
      window.clearTimeout(timer);
      cancelAnimationFrame(raf);
      mo.disconnect();
      zoom.disconnect();
      scroller?.removeEventListener('scroll', soon);
      ro?.disconnect();
    };
  }, [paperRef, host, measure]);

  const zoomed = !!frame?.zoomed;
  useEffect(() => { if (zoomed) setFootBox(null); }, [zoomed]);   // the Typewriter's zoom has no box

  if (!host || !frame) return null;
  // S4b L4: the mark says "this page wears the Flux 3 frame", so plain Flux's in-page ring, inset brackets and head stand down (flux-v3.css); it stays while the
  // page is zoomed (the Typewriter), where the frame itself is off, so the old frame never comes back in its place
  const mark = <i className="flux3-docframe-mark" data-flux3-docframe="" data-measures={measures.current} hidden />;
  if (frame.zoomed) return createPortal(mark, host);
  return createPortal(
    <>
      {mark}
      {/* S4b L4 - THE PAGE'S FRAME (the mockup's #page::before/::after): two corner brackets just outside the glass, in the room's cyan */}
      <span className="flux3-bracket flux3-bracket-tl chrome-fade" aria-hidden="true" data-flux3-bracket="tl" style={{ left: frame.left - 5, top: frame.top - 5 }} />
      <span className="flux3-bracket flux3-bracket-br chrome-fade" aria-hidden="true" data-flux3-bracket="br" style={{ left: frame.right - 11, top: frame.top + frame.height - 11 }} />
      {/* M1: the open menu's foot runs on to the page's edge (flux-v3.css); the brackets above are not drawn */}
      <span className="flux3-join flux3-join-l chrome-fade" aria-hidden="true" data-flux3-join="l" style={{ left: frame.left - JOIN_W, top: frame.top + frame.height - 2 }} />
      <span className="flux3-join flux3-join-r chrome-fade" aria-hidden="true" data-flux3-join="r" style={{ left: frame.right, top: frame.top + frame.height - 2 }} />
      {boxFor === entryId && <FootBox entryId={entryId} x={frame.right + BOX_GAP} y={frame.top + frame.height} most={frame.height} />}
    </>,
    host,
  );
}

/** #145 (Fable, Nov 27: an opened box never lies over the page): the box stands in the lane to the page's right, its foot level with the page's; BOX_GAP off the page's edge. */
const BOX_GAP = 8;
const JOIN_W = 16;   // M1: the lane between the page's edge and a menu's edge (the grip's 16 px)

/** A box standing open beside the page: the Back menu gives that lane up, and the page gives way if the lane is too narrow (DeskFrame, told as for a rail pop-out). */
function useBesidePage(open: boolean): void {
  useLayoutEffect(() => { if (open) closeDrawer('tutor'); }, [open]);
  useLayoutEffect(() => {
    if (!open) return undefined;
    document.dispatchEvent(new Event('wz-rail-popout'));
    return () => { window.setTimeout(() => document.dispatchEvent(new Event('wz-rail-popout')), 0); };   // gone from the page: it comes back
  }, [open]);
}

// S4b L5 - THE PORT BOX'S PREVIEW (the doc mockup's .pbox .node): the linked node itself, read-only, from what is already loaded (the stored page through getJournalEntry;
// a card is its board's own box): its address and kind, its name (the first line) in capitals, and a short body (the lines after it, clamped to three lines by CSS). A preset
// step is drawn in lime. A board shows its name only. No act lives here: Dock, Connect another and Disconnect stay the box's own; no hologram, no Go to the Schema (ruled).
function PortPreview({ row, kind, kindWord }: { row: GraftRow; kind: 'card' | 'board' | 'page'; kindWord: string }) {
  const entry = getJournalEntry(row.entryId);
  const card = kind === 'card' && row.boxId ? liveBoxes(entry?.boxes).find((b) => b.id === row.boxId) : undefined;   // a deleted card (a tombstone) is not previewed (box-tombstones T11)
  const raw = kind === 'card' ? (card?.text ?? '') : kind === 'page' ? (entry?.text ?? '') : '';
  const lines = raw.split('\n');
  const name = kind === 'board' ? row.title : (lines[0] || '').trim() || row.title;
  const body = kind === 'board' ? '' : lines.slice(1).join(' ').replace(/\s+/g, ' ').trim();
  const preset = !!card?.deckStep;
  return (
    <div className="flux3-port-node" data-flux3-port-node="" data-preset={preset ? 'true' : undefined}>
      <div className="flux3-port-node-h" data-port-node-h="">{kindWord} <span className="flux3-port-node-hex">0x{nodeHex(row.boxId ?? row.entryId)}</span></div>
      <div className="flux3-port-node-name" data-port-node-name="">{name}</div>
      {body && <div className="flux3-port-node-body" data-port-node-body="">{body}</div>}
    </div>
  );
}

// THE BOX THE "+" OPENS: the page's connections, one row each; a row pressed shows that connection's preview and its acts; Connect another at the foot. It adds no
// action and writes nothing of its own. Esc or a press elsewhere closes it. A chrome overlay in the page's column, beside the page: no rect of hers is its to move
// (the page gives way through DeskFrame, as for any box beside it).
function FootBox({ entryId, x, y, most }: { entryId: string; x: number; y: number; most: number }) {
  const { t } = useDeskLexicon();
  const rows = useConnections(entryId);
  const [at, setAt] = useState<string | null>(null);
  const [picking, setPicking] = useState(false);
  const boxRef = useRef<HTMLDivElement>(null);
  const linkRef = useRef<HTMLButtonElement>(null);
  useBesidePage(true);
  const kindOf = (r: GraftRow) => (r.group === 'Cards' ? 'card' : r.group === 'Boards' ? 'board' : 'page');
  const kindWord = (k: string) => (k === 'page' ? t('linksKindPage') : k === 'board' ? t('linksKindBoard') : t('linksKindCard'));

  // a press anywhere else, or Esc, closes the box (the picker keeps its own; the + closes it by its own press)
  useEffect(() => {
    if (picking) return undefined;
    const away = (e: PointerEvent) => {
      const el = e.target instanceof Element ? e.target : null;
      if (!el || (!boxRef.current?.contains(el) && !el.closest('[data-flux3-plus]'))) setFootBox(null);
    };
    const esc = (e: KeyboardEvent) => { if (e.key === 'Escape') setFootBox(null); };
    document.addEventListener('pointerdown', away, true);
    document.addEventListener('keydown', esc);
    return () => { document.removeEventListener('pointerdown', away, true); document.removeEventListener('keydown', esc); };
  }, [picking]);

  return (
    <div className="flux3-footbox chrome-fade" style={{ left: x, top: y }}>
      <div ref={boxRef} className="flux3-port-box flux3-plus-box" data-flux3-plus-box="" style={{ maxHeight: most }}>
        <div className="flux3-port-head" data-flux3-plus-head="">
          <span className="flux3-port-kind">{t('linksKindPage')}</span> · {rows.length} {rows.length === 1 ? t('flux3LinkOne') : t('flux3LinkMany')}
        </div>
        {rows.map((row) => (
          <Fragment key={row.key}>
            <button type="button" className="flux3-conn" data-flux3-conn="" data-port-kind={kindOf(row)} data-port-key={row.key} aria-expanded={at === row.key}
              onClick={() => { setPicking(false); setAt((o) => (o === row.key ? null : row.key)); }}>
              <span className="flux3-port-kind">{kindWord(kindOf(row))}</span> {row.title}
            </button>
            {at === row.key && (
              <div className="flux3-conn-open">
                <PortPreview row={row} kind={kindOf(row)} kindWord={kindWord(kindOf(row))} />
                {kindOf(row) !== 'board' && (
                  <button type="button" className="flux3-port-act" data-port-act="dock"
                    onClick={() => { setLinkDock(entryId, { entryId: row.entryId, ...(row.boxId ? { boxId: row.boxId } : {}) }); document.dispatchEvent(new Event('wz-link-dock-open')); setFootBox(null); }}>
                    {t('graftDock')}
                  </button>
                )}
                {row.linkId && (
                  <button type="button" className="flux3-port-act" data-port-act="unlink"
                    onClick={() => { const id = row.linkId as string; setFootBox(null); requestDelete(() => { removePageLink(id); }, { title: t('linksRemoveTitle'), always: true, noDontAsk: true }); }}>
                    {t('flux3PortDisconnect')}
                  </button>
                )}
              </div>
            )}
          </Fragment>
        ))}
        <button ref={linkRef} type="button" className="flux3-port-act" data-port-act="link" aria-expanded={picking} onClick={() => setPicking((v) => !v)}>
          {t('flux3PortConnectAnother')}
        </button>
      </div>
      {picking && <GraftPicker subject={{ entryId }} anchor={linkRef.current} cameFrom={null} onClose={() => setPicking(false)} />}
    </div>
  );
}

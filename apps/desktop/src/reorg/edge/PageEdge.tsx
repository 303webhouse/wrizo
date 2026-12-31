// THE EDGE (piece A of the menu build brief; pictures round-2, "Handle at Rest", "Handle Under the Pointer", "Text Menu"; Fable, Dec 25, 1:58 am). At rest one marked tab stands on each side of the Page: the menu's own
// handle (.wz-sliver-grip, .wz-tutor-grip), 30 by 60, and it is the tab last used there. The pointer on it for a tenth of a second unfolds the side's other tabs under it, down the Page's side; it stays as it is, in its place and its size
// (Nick, Dec 30, 5:26 pm). They go a third of a second after the pointer leaves. While they stand, or a menu is open, nothing changes places: the tab she used last comes to the top when they have gone. By keyboard the
// focus brings them out, by finger a tap. While the menu is open they stay, and that is how she changes tab: the menu's tab row, moved out to the Page's edge, the same ids, roles and words (components/DrawerTabs.tsx).
// A press on a closed tab opens the last menu used on that side; a press on the open one's icon, its × or Esc shuts it. The handle is the ×, too: one button, in the menu's head while the menu is open (styles/70-page-edge.css).
// Drawn in Machina, Arbor and Flux, on a Page and a script. A Board has its own strip (VISUAL-B), Nomad its own ways in. No key listener of its own, and nothing here runs while she writes.
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { createPortal, flushSync } from 'react-dom';
import { DrawerTabs, type DrawerTabItem } from '../../components/DrawerTabs';
import type { DrawerSide } from '../../store/drawerShell';
import { noteEdge, restTab } from '../../store/pageEdge';
import { useTheme } from '../../store/theme';

/** ONE RULE, ONE PLACE (Nick has still to say how the Edge rests): 'tab' is one marked tab a side; 'icons' would leave the three out. */
export const EDGE_AT_REST: 'tab' | 'icons' = 'tab';
const IN_MS = 100, OUT_MS = 333;

// Aa is written by the stylesheet, so a tab's text is still its word and nothing else
const Aa = <span className="wz-pgedge-aa" />;
const MARKS: Record<string, ReactNode> = {
  text: Aa,
  names: <><circle cx="7.4" cy="7" r="2.7" /><path d="M2.6 16.4c.3-3.1 2.1-4.8 4.8-4.8s4.5 1.7 4.8 4.8" /><circle cx="14" cy="7.8" r="2" /><path d="M14 11.7c2.1 0 3.3 1.2 3.5 3.5" /></>,
  ink: <path d="M3.5 16.5l1-3.5 9.5-9.5 2.5 2.5L7 15.5zM12 5.5l2.5 2.5" />,
  figures: <path d="M3 3.5v13h14M6.6 16v-4.5M10.2 16V7M13.8 16v-6.5" />,
  parts: <path d="M3 3.2h14v3.6H3zM3 8.2h14v3.6H3zM3 13.2h14v3.6H3z" />,
  plan: <path d="M2.8 5l1.3 1.3 2.3-2.6M2.8 10.4l1.3 1.3 2.3-2.6M2.8 15.8l1.3 1.3 2.3-2.6M9.2 5h8M9.2 10.4h8M9.2 15.8h8" />,
  links: <path d="M3 3h14v9.5L12.5 17H3zM17 12.5h-4.5V17M6 7h8M6 10.2h5" />,
  tutor: <path d="M3 4.5h14v9H9l-4 3v-3H3z" />,
  export: <path d="M10 3v9.5M6.4 9l3.6 3.6L13.6 9M3.5 13v4h13v-4" />,
};
const draw = (id: string): ReactNode => (id === 'text' ? Aa : <svg viewBox="0 0 20 20" width="19" height="19">{MARKS[id] ?? null}</svg>);

/** What the handle wears: the mark of the tab at rest (restTab), the × while its menu is open. */
export function EdgeHandleMark({ side, open, word, mark }: { side: DrawerSide; open: boolean; word?: ReactNode; mark?: string }) {
  if (open) return <svg className="wz-pgedge-x" viewBox="0 0 14 14" width="14" height="14" aria-hidden="true"><path d="M1.5 1.5l11 11M12.5 1.5l-11 11" /></svg>;
  return <span className="wz-pgedge-mark" aria-hidden="true">{draw(mark ?? (side === 'left' ? 'text' : 'plan'))}{word ? <span className="wz-pgedge-rest-word">{word}</span> : null}</span>;
}

interface EdgeProps {
  side: DrawerSide;
  /** the menu's tab row, as it stands on this surface */
  items: readonly DrawerTabItem<string>[];
  value: string;
  label: string;
  idPrefix: string;
  open: boolean;
  /** names on the icons (Settings) */
  named: boolean;
  onChange: (id: string) => void;
  /** a press on an icon: open its menu, change to it, or shut it */
  onPress: (id: string) => void;
}

export function PageEdge({ side, items, value, label, idPrefix, open, named, onChange, onPress }: EdgeProps) {
  const host = useRef<HTMLDivElement>(null);
  const [out, setOut] = useState(false);
  const standing = out || open || EDGE_AT_REST === 'icons';
  // the tab at rest leads, and the others follow it in their own order; the order holds as long as the column stands
  const rest = restTab(side, items), lead = useRef(rest);
  if (!standing || !items.some((i) => i.id === lead.current)) lead.current = rest;
  const first = lead.current, column = useMemo(() => [...items.filter((i) => i.id === first), ...items.filter((i) => i.id !== first)], [items, first]);
  // Nomad's one floating sign is told what stands here and what a press does (store/pageEdge.ts noteEdge)
  const pressNow = useRef(onPress), row = items.map((i) => `${i.id}${i.disabled ? '-' : ''}`).join(' ');
  pressNow.current = onPress;
  const theme = useTheme();
  useEffect(() => { if (theme !== 'nomad' && theme !== 'volant') return undefined; noteEdge(side, { side, mark: `#${idPrefix}-tab-*`, items, value, open, press: (id) => pressNow.current(id) }); return () => noteEdge(side, null); }, [theme, side, idPrefix, row, value, open]);
  const state = useRef({ out, open });
  state.current = { out, open };

  useEffect(() => {
    const el = host.current, zone = el?.parentElement, grip = zone?.querySelector<HTMLElement>('.wz-sliver-grip, .wz-tutor-grip');
    if (!el || !zone || !grip) return undefined;
    let timer = 0, held = false;   // held: a press on the handle is under way. The icons wait for its end: standing up between its down and its up, they took the up, and a quick hand opened nothing
    const mine = (t: EventTarget | null): boolean => t instanceof Node && (el.contains(t) || grip.contains(t));
    const after = (ms: number, next: boolean): void => { window.clearTimeout(timer); timer = window.setTimeout(() => { if (next ? !held : !el.querySelector(':focus-visible')) flushSync(() => setOut(next)); }, ms); };
    const down = (e: PointerEvent): void => { if (e.pointerType !== 'touch') { held = true; window.clearTimeout(timer); } };
    const up = (): void => { held = false; };
    const over = (e: PointerEvent): void => { if (e.pointerType !== 'touch' && !held && mine(e.target)) { if (state.current.out) window.clearTimeout(timer); else after(IN_MS, true); } };
    const left = (e: PointerEvent): void => { if (e.pointerType !== 'touch' && mine(e.target) && !mine(e.relatedTarget)) after(OUT_MS, false); };
    const focused = (e: FocusEvent): void => { if (mine(e.target) && (e.target as Element).matches(':focus-visible')) { window.clearTimeout(timer); setOut(true); } };
    const blurred = (e: FocusEvent): void => { if (mine(e.target) && !mine(e.relatedTarget)) after(0, false); };
    // by finger: the first tap brings the icons out, a tap elsewhere puts them away
    const tap = (e: MouseEvent): void => { if ((e as PointerEvent).pointerType === 'touch' && !state.current.open && !state.current.out) { e.stopPropagation(); e.preventDefault(); setOut(true); } };
    const elsewhere = (e: PointerEvent): void => { if (state.current.out && e.pointerType === 'touch' && !mine(e.target)) setOut(false); };
    zone.addEventListener('pointerover', over);
    zone.addEventListener('pointerout', left);
    zone.addEventListener('focusin', focused);
    zone.addEventListener('focusout', blurred);
    grip.addEventListener('click', tap, true);
    grip.addEventListener('pointerdown', down);
    document.addEventListener('pointerup', up, true);
    document.addEventListener('pointercancel', up, true);
    document.addEventListener('pointerdown', elsewhere, true);
    return () => {
      window.clearTimeout(timer);
      zone.removeEventListener('pointerover', over); zone.removeEventListener('pointerout', left);
      zone.removeEventListener('focusin', focused); zone.removeEventListener('focusout', blurred);
      grip.removeEventListener('click', tap, true); grip.removeEventListener('pointerdown', down);
      document.removeEventListener('pointerup', up, true); document.removeEventListener('pointercancel', up, true); document.removeEventListener('pointerdown', elsewhere, true);
    };
  }, []);

  // the tab at rest steps aside while the icons stand (it is under the first of them); the mark is on the box that holds them both
  useLayoutEffect(() => {
    const zone = host.current?.parentElement;
    zone?.toggleAttribute('data-edge-out', standing);
    zone?.setAttribute('data-edge-rest', rest);   // Arbor's tabs have a cloth each: the one at rest wears its own
    return () => { zone?.removeAttribute('data-edge-out'); zone?.removeAttribute('data-edge-rest'); };
  }, [standing, rest]);

  return (
    <div ref={host} className={`wz-pgedge wz-pgedge--${side} chrome-fade desk-dissolve`} data-out={standing ? 'true' : 'false'} data-open={open ? 'true' : 'false'} data-named={named ? '' : undefined}>
      <DrawerTabs items={column} value={value} onChange={onChange} onPress={onPress} passing={!open} marks={draw} label={label} idPrefix={idPrefix} />
    </div>
  );
}

/** The head of an open menu: its word, and a place at its right for one small tool, beside the × (the handle). A tab whose own first thing is the head (Names: her people) passes no word. */
export function EdgeHead({ idPrefix, word }: { idPrefix: string; word?: ReactNode }) {
  return (
    <div className="wz-pgedge-head" data-bare={word ? undefined : ''}>
      {word ? <h2 className="wz-pgedge-word">{word}</h2> : null}
      <div className="wz-pgedge-tools" id={`${idPrefix}-tools`} />
    </div>
  );
}
/** One small tool beside the × of a side menu (Feedback's Read Aloud). Where the menu has no such head, it is drawn where it stands. */
export function HeadTool({ side, children }: { side: DrawerSide; children: ReactNode }) {
  const [at, setAt] = useState<HTMLElement | null>(null);
  // and again when the look changes: a look with no head takes its place away while this stands, and the tool went with it (PRESETS-B, Dec 25: the Plan's tools on a switch to Nomad)
  const theme = useTheme();
  useLayoutEffect(() => { setAt(document.getElementById(side === 'left' ? 'wz-sliver-tools' : 'wz-tutor-tools')); }, [side, theme]);
  return at ? createPortal(children, at) : <>{children}</>;
}

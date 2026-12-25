import { useEffect, useRef, useState } from 'react';
import { useWriteQuiet } from '../flux3/jackIn';
import { useDeskLexicon } from '../store/deskLexicon';
import { FINAL } from './glyphs';
import { HERE_ATTR, foldAll } from './folds';

// "HERE", THE CAIRN (S2b; Nick, Nov 28, spec §0d: "The rail folds into Here (the cairn), bottom left. Pressing it (or focus, or a long-press) blows the rail's glyphs up the left edge, a little
// scattered, as if by wind; they fold back when the pointer leaves or on Esc."). The rail itself is the app's own (reorg/ReorgRail.tsx, unchanged): this sign sets two marks on <html> and
// styles/nomad-v1.css does the folding.
//   data-nomad-folds   set only while this cairn is on the page, so the rail is NEVER hidden without a way to open it
//   data-nomad-here    'open' while the rail stands
// Its word is her place's own name (the rail's "where" row), heard by a screen reader as "Here: <place>" and shown beside it on hover or keyboard focus. Free Write and Sprint are her page and nothing
// else (#147, #149), so no sign is drawn there. It reads no key (Esc is nomad/keys.ts's) and runs no frame loop.
// her place's name, from the rail row's own label ("You are in {name}", the lexicon's reorgWhereLabel) with the words round {name} taken off: no page text is read (typing-latency-readers-guard)
function placeName(template: string): string {
  const label = document.querySelector('.wz-reorg-rail .wz-reorg-where-item')?.getAttribute('aria-label') ?? '';
  const [pre, post = ''] = template.split('{name}');
  return label.startsWith(pre) && label.endsWith(post) ? label.slice(pre.length, label.length - post.length).trim() : '';
}

export function HereSign() {
  const quiet = useWriteQuiet();
  const { t } = useDeskLexicon();
  const template = t('reorgWhereLabel');
  const [place, setPlace] = useState('');
  const [world, setWorld] = useState(false);   // the World room has no glyph of Nick's, so its sign is the word itself (his rule of Dec 16; the Wrizors' picture 01)
  const [sand, setSand] = useState<'' | 'ridge' | 'land'>('');   // a person's own screen (#/who/): the sign stands on the ridge the Cast stands on, and a Place's on its land (styles/nomad-character.css)
  const [rail, setRail] = useState(false);
  const [open, setOpen] = useState(false);
  const wasOpen = useRef(false);
  const leave = useRef<number | undefined>(undefined);

  // is there a rail on this surface, and what is the place called? read on arrival, on each route and every two seconds (no key, no frame loop)
  useEffect(() => {
    const look = () => { const el = document.querySelector('.wz-reorg-rail'); setRail(!!el); const inWorld = /^#\/(world|who)\//.test(location.hash); setWorld(inWorld); setSand(!location.hash.startsWith('#/who/') ? '' : document.querySelector('.wz-who[data-who-kind="place"]') ? 'land' : 'ridge'); if (el) setPlace(inWorld ? t('worldRoom') : placeName(template)); setOpen(document.documentElement.getAttribute(HERE_ATTR) === 'open'); };
    const later = () => { foldAll(); window.setTimeout(look, 150); window.setTimeout(look, 700); };
    look();
    window.addEventListener('hashchange', later);
    // the app's own doors change the place without a hashchange: look soon after her press, not at the next turn of the clock (the World room said its glyph for up to two seconds)
    const pressed = () => { window.setTimeout(look, 60); window.setTimeout(look, 420); };
    document.addEventListener('click', pressed);
    const poll = window.setInterval(look, 2000);
    const marks = new MutationObserver(() => setOpen(document.documentElement.getAttribute(HERE_ATTR) === 'open'));
    marks.observe(document.documentElement, { attributes: true, attributeFilter: [HERE_ATTR] });
    return () => { window.removeEventListener('hashchange', later); document.removeEventListener('click', pressed); window.clearInterval(poll); marks.disconnect(); };
  }, []);

  const there = rail && !quiet;
  useEffect(() => {
    const root = document.documentElement;
    if (there) root.setAttribute('data-nomad-folds', ''); else { root.removeAttribute('data-nomad-folds'); foldAll(); }
    return () => { root.removeAttribute('data-nomad-folds'); };
  }, [there]);

  // while it stands: it folds back when the pointer has left both the rail and the cairn, or on a press anywhere else
  useEffect(() => {
    if (!open) return undefined;
    const inside = (t: EventTarget | null) => t instanceof Element && !!t.closest('.desk-frame-strip, .nomad-here, .wz-cascade-panel, [role=dialog], [role=menu]');
    const over = (e: PointerEvent) => {
      window.clearTimeout(leave.current);
      if (!inside(e.target)) leave.current = window.setTimeout(() => { if (!document.querySelector('.wz-cascade-panel[data-open="true"]')) foldAll(); }, 900);
    };
    const down = (e: PointerEvent) => { if (!inside(e.target)) foldAll(); };
    document.addEventListener('pointerover', over);
    document.addEventListener('pointerdown', down, true);
    return () => { window.clearTimeout(leave.current); document.removeEventListener('pointerover', over); document.removeEventListener('pointerdown', down, true); };
  }, [open]);

  if (!there) return null;
  const unfold = () => document.documentElement.setAttribute(HERE_ATTR, 'open');
  return (
    <button type="button" className="nomad-here" data-word={world ? '' : undefined} data-on-sand={sand || undefined} aria-expanded={open} aria-label={place ? `Here: ${place}` : 'Here'} title={place || 'Here'}
      onPointerDown={() => { wasOpen.current = document.documentElement.getAttribute(HERE_ATTR) === 'open'; }}
      onClick={(e) => {
        // A KEYBOARD PRESS (detail 0): the rail comes BEFORE the cairn in the page, so Tab alone could never reach it - open it and carry the focus into it; Esc folds it from there
        if (e.detail === 0) { unfold(); window.setTimeout(() => document.querySelector<HTMLElement>('.wz-reorg-rail button')?.focus(), 60); return; }
        if (wasOpen.current) { foldAll(); wasOpen.current = false; } else unfold();
      }}
      onFocus={(e) => { if (e.currentTarget.matches(':focus-visible')) unfold(); }}
      onContextMenu={(e) => { e.preventDefault(); unfold(); }}>
      <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="butt" strokeLinejoin="miter" dangerouslySetInnerHTML={{ __html: FINAL['18-where-you-are'] }} />
      <span className="nomad-here-word" aria-hidden="true">{place}</span>
    </button>
  );
}

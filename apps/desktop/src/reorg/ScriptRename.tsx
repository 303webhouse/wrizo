// RENAME EVERYWHERE, in the Names tab (Fable, Dec 23; the Wrizors' menus-r2 06). The old name and the new side by side; "37 Places · 36 Ticked"; every place on its own line of the script, the old word struck and
// the new one underlined in green; the places on the open page underlined there too; Rename 36 and Cancel; nothing changes until she presses Rename. The engine is store/scriptRename.ts; the writing and its one
// Undo are reorg/renameEverywhere.ts. The page is never touched to underline it: the browser's own highlight layer draws the lines, so no word, line or caret moves.
import { useEffect, useMemo, useRef, useState, type KeyboardEvent } from 'react';
import { useDeskLexicon } from '../store/deskLexicon';
import { renamePlaces, standsAlready, type RenamePlace } from '../store/scriptRename';
import { UPPERCASE_TYPES } from '../store/scriptMetrics';
import { renameEverywhere, type Renamed } from './renameEverywhere';
import type { NamesHost } from './ScriptNamesTab';
import type { ScriptEl } from '../types';

const fill = (s: string, vals: Record<string, string | number>): string => s.replace(/\{(\w+)\}/g, (m, k: string) => (k in vals ? String(vals[k]) : m));
const AFTER_MS = 2000;
const NOTHING = '⁣';   // an invisible stand-in for the new name, so the places are listed before she types one

/** Each element's scene number through the whole script (0 before the first heading), by "section element"; a blank heading is not yet a scene, as the top bar counts them. */
function sceneNumbers(sections: readonly { id: string; elements: readonly ScriptEl[] }[]): Map<string, number> {
  const out = new Map<string, number>();
  let n = 0;
  for (const s of sections) for (const el of s.elements) { if (el.t === 'scene' && el.text.trim()) n += 1; out.set(`${s.id} ${el.id}`, n); }
  return out;
}

// THE UNDERLINE ON HER SHEET, BY THE PAGE'S TONE (MOBILE-B; Fable, Dec 24): a name for each, both rules bare with plain colours (styles/57-script-elements.css). A ::highlight() rule with anything in front of it,
// or var() in it, is worked out again for every element the first key redraws (as reorg/greenLight.ts says).
let underlined: Range[] = [];
let turned: MutationObserver | null = null;
function paintUnderline(): void {
  const registry = (window as unknown as { CSS?: { highlights?: Map<string, unknown> } }).CSS?.highlights;
  const Highlight = (window as unknown as { Highlight?: new (...r: Range[]) => unknown }).Highlight;
  if (!registry || !Highlight) return;
  registry.delete('wz-rename');
  registry.delete('wz-rename-pale');
  if (!underlined.length) { turned?.disconnect(); turned = null; return; }
  registry.set(document.documentElement.getAttribute('data-page') === 'dark' ? 'wz-rename-pale' : 'wz-rename', new Highlight(...underlined));
  if (!turned) { turned = new MutationObserver(paintUnderline); turned.observe(document.documentElement, { attributes: true, attributeFilter: ['data-page'] }); }   // her page may turn dark while it is underlined
}

/** Underline these stretches of the open sheet (by the element's place in the Section), drawn over the words without changing them. An empty list takes the lines off. */
export function underlineOnSheet(spans: readonly { index: number; start: number; end: number }[]): void {
  const registry = (window as unknown as { CSS?: { highlights?: Map<string, unknown> } }).CSS?.highlights;
  const Highlight = (window as unknown as { Highlight?: new (...r: Range[]) => unknown }).Highlight;
  if (!registry || !Highlight) return;
  const ranges: Range[] = [];
  for (const s of spans) {
    document.querySelectorAll<HTMLElement>(`.script-sheet .script-el[data-doc-index="${s.index}"]`).forEach((node) => {
      let at = Number(node.getAttribute('data-char-offset') || 0);   // a speech cut by a page break: this part starts here in the element's words
      const walker = document.createTreeWalker(node, NodeFilter.SHOW_TEXT);
      for (let text = walker.nextNode() as Text | null; text; text = walker.nextNode() as Text | null) {
        const a = Math.max(s.start, at), b = Math.min(s.end, at + text.length);
        if (a < b) { const range = document.createRange(); range.setStart(text, a - at); range.setEnd(text, b - at); ranges.push(range); }
        at += text.length;
      }
    });
  }
  underlined = ranges;
  paintUnderline();
}

const LEAD = 28;   // characters kept before a name that stands far into its line
/** One listed line: the old word struck, the new one underlined; an unticked place reads as her line stands. */
function Line({ place, on, typed }: { place: RenamePlace; on: boolean; typed: boolean }) {
  const { start, removed, added } = place.edit;
  const rest = start + removed;
  // TWO LINES AT MOST, WITH THE NAME IN VIEW (Fable, Dec 23): a name far into its line is shown from a whole word a little before it, behind "…"; the two-line cut at the end is the stylesheet's
  const from = start > LEAD + 8 ? place.line.lastIndexOf(' ', start - LEAD) + 1 : 0;
  const head = (from > 0 ? '…' : '') + place.line.slice(from, start);
  if (!on) return <>{head}{place.line.slice(start)}</>;
  // before she types a name nothing is struck: the word that would change is only marked
  if (!typed) return <>{head}<b>{place.line.slice(start, rest)}</b>{place.line.slice(rest)}</>;
  return (
    <>
      {head}
      <s className="wz-rn-was">{place.line.slice(start, rest)}</s> <u className="wz-rn-now">{added}</u>
      {place.after ? <>{place.line.slice(rest, place.after.start)}<u className="wz-rn-now">{place.after.added}</u>{place.line.slice(place.after.start)}</> : place.line.slice(rest)}
    </>
  );
}

export function ScriptRename({ host, name, offered, open, onClose, onDone }: { host: NamesHost; name: string; /** a new name to begin with (Check This Script's "Two names, or one?"); nothing changes until she presses Rename */ offered?: string; open: boolean; onClose: () => void; onDone: (done: Renamed) => void }) {
  const { t } = useDeskLexicon();
  const [to, setTo] = useState(offered ?? '');
  const [sections, setSections] = useState(() => host.sections());
  const [picked, setPicked] = useState<Record<string, boolean>>({});
  const field = useRef<HTMLInputElement>(null), goBtn = useRef<HTMLButtonElement>(null);
  useEffect(() => { field.current?.focus({ preventScroll: true }); }, []);
  // her script read again two seconds after she stops, never on a key (the Names tab's own rule)
  useEffect(() => {
    let timer = 0;
    const later = (e: Event) => { if (e.target === field.current) return; window.clearTimeout(timer); timer = window.setTimeout(() => setSections(host.sections()), AFTER_MS); };
    document.addEventListener('input', later, true);
    return () => { window.clearTimeout(timer); document.removeEventListener('input', later, true); };
  }, [host]);
  const typed = to.trim();
  const places = useMemo(() => renamePlaces(sections, name, typed || NOTHING), [sections, name, typed]);
  const scenes = useMemo(() => sceneNumbers(sections), [sections]);
  const keyOf = (p: RenamePlace) => `${p.section} ${p.id} ${p.edit.start}`;
  const ticked = (p: RenamePlace) => picked[keyOf(p)] ?? p.ticked;
  const n = places.filter(ticked).length;
  const differs = !!typed && typed.toLocaleUpperCase() !== name.toLocaleUpperCase();
  const stands = useMemo(() => differs && standsAlready(sections, typed), [sections, typed, differs]);
  useEffect(() => { host.underline(open ? places.filter(ticked) : []); });   // the lines are the open menu's: closed, her page is clean
  useEffect(() => () => host.underline([]), [host]);
  const go = () => {
    if (!differs || !n) return;
    const done = renameEverywhere(places.map((p) => ({ ...p, ticked: ticked(p) })), name, typed, places.length);
    if (done) onDone(done);
  };
  // Enter in the box is Rename (NOMAD, Dec 26: it did nothing, and the button stood past every place's own tick). Where the new name is someone's already, the first Enter only goes to the button: two become one there
  const onEnter = (e: KeyboardEvent) => { if (e.key !== 'Enter' || e.nativeEvent.isComposing || !differs || !n) return; e.preventDefault(); if (stands) goBtn.current?.focus(); else go(); };
  const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); onClose(); } };

  return (
    <div className="wz-rn" data-rename="" onKeyDown={onKey}>
      <div className="wz-rn-top">
        <button type="button" className="wz-rn-back" data-rename-back="" aria-label={t('scriptRenameBack')} title={t('scriptRenameBack')} onClick={onClose}>
          <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.4"><path d="M13.5 8h-10M7 4.5L3.5 8 7 11.5" /></svg>
        </button>
        <span className="wz-rn-title">{t('scriptRename')}</span>
      </div>
      <div className="wz-rn-names">
        <input className="wz-rn-old" data-rename-old="" readOnly tabIndex={-1} value={name} aria-label={t('scriptRenameOld')} />
        <span aria-hidden="true" className="wz-rn-arrow">→</span>
        <input ref={field} className="wz-rn-new" data-rename-new="" value={to} aria-label={t('scriptRenameNew')} autoComplete="off" onChange={(e) => setTo(e.target.value)} onKeyDown={onEnter} />
      </div>
      {stands && <p className="wz-rn-stands" data-rename-stands="">{fill(t('scriptRenameStands'), { name: typed.toLocaleUpperCase() })}</p>}
      <p className="wz-rn-count" data-rename-count="">{fill(t(places.length === 1 ? 'scriptRenamePlaceOne' : 'scriptRenamePlaces'), { n: places.length, m: n })}</p>
      <ul className="wz-rn-list">
        {places.map((p) => (
          <li key={keyOf(p)}>
            <label className={`wz-rn-row${ticked(p) ? '' : ' is-off'}`} data-rename-place="">
              <input type="checkbox" checked={ticked(p)} onChange={() => setPicked((was) => ({ ...was, [keyOf(p)]: !ticked(p) }))} />
              <span className="wz-rn-scene">{fill(t('scriptRenameScene'), { n: scenes.get(`${p.section} ${p.id}`) ?? 0 })}</span>
              <span className="wz-rn-line" data-caps={UPPERCASE_TYPES.has(p.type) ? '' : undefined}><Line place={p} on={ticked(p)} typed={!!typed} /></span>
            </label>
          </li>
        ))}
      </ul>
      <div className="wz-rn-foot">
        <div className="wz-rn-acts">
          {differs && n > 0 && <button type="button" ref={goBtn} className="wz-rn-go" data-rename-go="" onClick={go}>{fill(t('scriptRenameGo'), { n })}</button>}
          <button type="button" className="wz-rn-cancel" data-rename-cancel="" onClick={onClose}>{t('scriptRenameCancel')}</button>
        </div>
        <p className="wz-rn-note">{t('scriptRenameNothing')}</p>
      </div>
    </div>
  );
}

// A SAVED COPY BESIDE HER PAGE (the brief, section 3; Fable, Dec 26). It stands in the Back menu's place, on the same paper and in the same type as her Page,
// and is read, not written in: she can select and copy. Words that are no longer in her Page stand grey with a line under them. Its head brings a Section
// back, makes the whole copy a Page, or closes it.
import { memo, useEffect, useLayoutEffect, useMemo, useRef, useState, useSyncExternalStore, type MouseEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDeskLexicon } from '../../store/deskLexicon';
import { getJournalEntry, subscribe } from '../../store/persistence';
import { sectionsIn } from '../../store/savedCopies';
import { copyText, headOf } from '../../store/persistence/copies';
import { bringAfterGoing, brought, closeCopy, readSection, type CopyBeside } from '../../store/copyBeside';
import { detachRows, editorPlainText, mountRows } from '../../store/lineRows';
import { numberFigures, type FigureBase } from '../../store/figureNumbers';
import { readFigures } from '../../store/figures';
import { rangeFromPlainOffsets } from '../../store/caretOffset';
import { pageTypeStyle, ensureFaceLoaded } from '../../store/fontRoster';
import { changesOf, TRACK_MAX } from '../../store/track';
import { stripLine } from '../../store/markRuns';
import { recordCopy } from '../../store/voiceWall';
import { routeForEntry } from '../../store/routeForEntry';
import { flattenScenes } from '../../store/scriptDoc';
import type { JournalEntry } from '../../types';
import { docOfPage } from '../pageActs';
import { bringSection, makePageFrom, pageTitle, writeScript, writeWords } from './copyActs';
import { dayOf, momentOf, wordsOf } from './copyWords';
import './copies.css';

const hold = (e: MouseEvent) => e.preventDefault();
const GONE = 'wz-copy-gone', GONE_PALE = 'wz-copy-gone-pale';
type Registry = { set(name: string, lit: unknown): void; delete(name: string): boolean };
const registry = (): Registry | undefined => (CSS as unknown as { highlights?: Registry }).highlights;
const paint = (ranges: Range[]): void => {
  const lit = registry(), Lit = (window as unknown as { Highlight?: new (...r: Range[]) => unknown }).Highlight;
  if (!lit || !Lit) return;
  lit.delete(GONE); lit.delete(GONE_PALE);
  if (ranges.length) lit.set(document.documentElement.getAttribute('data-page') === 'dark' ? GONE_PALE : GONE, new Lit(...ranges));
};

// HER PAGE'S OWN TEXT RULES, ON THE COPY. Tables, charts, figures' numbers, verse numbers and a template's rows are all drawn by rules that stand under
// .forward-only-editor. The copy is not an editor and must never be taken for one, so it wears the same rules under its own name, read from the app's sheets
// (never written out a second time: a rule changed there is changed here).
const EDITOR = '.forward-only-editor', OWN = '.wz-copy-text';
const forText = (selector: string, body: string): boolean => new RegExp('\\.forward-only-editor(\\s+|\\[data-(template|verse))').test(selector) || (selector.includes(EDITOR) && body.includes('counter-reset'));
let dressed = -1;
function dressAsHerPage(): void {
  if (dressed === document.styleSheets.length) return;
  const out: string[] = [];
  const walk = (rules: CSSRuleList, wrap: (css: string) => string): void => {
    for (const rule of Array.from(rules)) {
      if (rule instanceof CSSStyleRule) { if (forText(rule.selectorText, rule.style.cssText)) out.push(wrap(`${rule.selectorText.split(EDITOR).join(OWN)}{${rule.style.cssText}}`)); }
      else if (rule instanceof CSSMediaRule) walk(rule.cssRules, (css) => wrap(`@media ${rule.media.mediaText}{${css}}`));
    }
  };
  for (const sheet of Array.from(document.styleSheets)) { try { walk(sheet.cssRules, (css) => css); } catch { /* a sheet of another origin holds none of these */ } }
  let style = document.querySelector<HTMLStyleElement>('style[data-copy-dress]');
  if (!style) { style = document.createElement('style'); style.setAttribute('data-copy-dress', ''); document.head.appendChild(style); }
  style.textContent = out.join('\n');
  dressed = document.styleSheets.length;
}

const sectionName = (s: JournalEntry, at: number): string => s.pageSettings?.name?.trim() || s.text.split('\n').map((l) => stripLine(l).trim()).find(Boolean)?.slice(0, 40) || String(at + 1);

// SAME TYPE AS HER PAGE: the face, size and leading her editor is drawn in, at the size her eyes see it (the Page is painted larger by a transform)
function pageType(): { fontFamily?: string; fontSize?: string; lineHeight?: string } {
  const el = document.querySelector<HTMLElement>('.forward-only-editor') ?? document.querySelector<HTMLElement>('.script-el');
  if (!el || !el.offsetWidth) return {};
  const cs = getComputedStyle(el), k = el.getBoundingClientRect().width / el.offsetWidth || 1, size = parseFloat(cs.fontSize), lead = parseFloat(cs.lineHeight);
  return { fontFamily: cs.fontFamily, fontSize: `${(size * k).toFixed(2)}px`, ...(lead ? { lineHeight: (lead / size).toFixed(3) } : {}) };
}

/** Her Page's own words in that Section, as they stand now. */
const nowOf = (id: string): string => { const e = getJournalEntry(id); return e && !e.deletedAt ? e.text : ''; };

function Prose({ section, stamp, before }: { section: JournalEntry; stamp: string; /** the figures and tables of the Sections above it: its numbers run on from them */ before: FigureBase }) {
  const box = useRef<HTMLDivElement>(null);
  const face = section.pageSettings?.face, size = section.pageSettings?.size;
  const [hers, setHers] = useState(pageType);
  useEffect(() => { const h = window.setTimeout(() => setHers(pageType()), 320); return () => window.clearTimeout(h); }, [section.id, stamp]);   // once the Page has given way
  const own = face || size ? pageTypeStyle(face, size) : {};
  useEffect(() => { void ensureFaceLoaded(face?.name); }, [face?.name]);
  useLayoutEffect(() => {
    const el = box.current;
    if (!el) return undefined;
    dressAsHerPage();
    mountRows(el, section.text, null);
    numberFigures(el, before);
    return () => { detachRows(el); el.textContent = ''; };
  }, [section.id, section.text, before.f, before.t]);
  useLayoutEffect(() => {
    const el = box.current;
    if (!el) return undefined;
    const now = nowOf(section.id);
    const gone = section.text.length > TRACK_MAX || now.length > TRACK_MAX ? [] : changesOf(section.text, now).filter((c) => c.kind !== 'added');
    paint(gone.flatMap((c) => { const r = rangeFromPlainOffsets(el, c.keptFrom, c.keptTo); return r ? [r] : []; }));
    return () => paint([]);
  }, [section.id, section.text, stamp]);
  return <div ref={box} className="wz-copy-text" data-copy-text="" data-template={section.pageSettings?.template} style={{ ...hers, ...(own.fontFamily ? { fontFamily: own.fontFamily } : null) }} tabIndex={0} />;
}

function Script({ section }: { section: JournalEntry }) {
  const lines = section.script ? flattenScenes(section.script.scenes) : [];
  const now = getJournalEntry(section.id)?.script;
  const still = new Set(now ? flattenScenes(now.scenes).map((l) => l.text) : []);
  return (
    <div className="wz-copy-text wz-copy-script" data-copy-text="" data-copy-script="" tabIndex={0} style={pageType()}>
      {lines.map((l) => <div key={l.id} className="wz-copy-line" data-el={l.t} data-gone={l.text && !still.has(l.text) ? '' : undefined}>{l.text || ' '}</div>)}
    </div>
  );
}

// (memoised, and it reads the copy once: her keys redraw the Back menu, never this)
export const CopyView = memo(function CopyView({ entryId, beside, onClose }: { entryId: string; beside: CopyBeside; /** her place in her words comes back */ onClose: () => void }) {
  const { t } = useDeskLexicon();
  const navigate = useNavigate();
  const [said, setSaid] = useState<{ text: string; open?: string; undo?: () => void } | null>(null);
  const [beat, setBeat] = useState(0);   // her Page changed: the grey words are read again, at her pause
  useEffect(() => {
    let h = 0;
    const later = (): void => { window.clearTimeout(h); h = window.setTimeout(() => setBeat((n) => n + 1), 900); };
    document.addEventListener('input', later, true);
    window.addEventListener('wz-track-refresh', later);
    const off = subscribe(later);
    return () => { window.clearTimeout(h); document.removeEventListener('input', later, true); window.removeEventListener('wz-track-refresh', later); off(); };
  }, []);
  const row = useSyncExternalStore(subscribe, () => copyText(beside.copy));
  const copy = useMemo(() => (row ? headOf(row) : null), [row]);
  const sections = useMemo(() => (row ? sectionsIn(row) : []), [row]);
  const section = sections.find((s) => s.id === beside.section) ?? sections.find((s) => s.id === entryId) ?? sections[0];
  useEffect(() => { if (!copy) closeCopy(); }, [copy]);

  // a Bring This Back that had to go to the Section first: done once that Page's editor stands
  useEffect(() => {
    if (beside.bring !== entryId || !section || section.id !== entryId) return undefined;
    let tries = 0, h = 0;
    const go = (): void => {
      const el = document.querySelector<HTMLElement>('.forward-only-editor');
      if (section.script) { if (writeScript(entryId, section)) brought(); else if ((tries += 1) < 30) h = window.setTimeout(go, 100); return; }
      if (el && editorPlainText(el) === (getJournalEntry(entryId)?.text ?? '') && writeWords(entryId, section)) { brought(); return; }
      if ((tries += 1) < 30) h = window.setTimeout(go, 100); else brought();
    };
    h = window.setTimeout(go, 150);
    return () => window.clearTimeout(h);
  }, [beside.bring, entryId, section?.id]);

  if (!copy || !section) return null;
  const title = copy.name || dayOf(copy.at);
  const stamp = `${beat} ${nowOf(section.id).length}`;
  const before = sections.slice(0, sections.indexOf(section)).flatMap((s) => readFigures(s.text ?? '')).reduce<FigureBase>((n, x) => (x.kind === 'table' ? { ...n, t: n.t + 1 } : { ...n, f: n.f + 1 }), { f: 0, t: 0 });
  const goTo = (id: string): void => { const e = getJournalEntry(id); if (e) navigate(routeForEntry(e)); };
  const bring = (): void => {
    setSaid(null);
    if (section.id === entryId) { if (section.script) writeScript(entryId, section); else writeWords(entryId, section); return; }
    if (docOfPage(entryId)?.parts.some((p) => p.id === section.id)) { bringAfterGoing(section.id); goTo(section.id); return; }
    const made = bringSection(entryId, section);
    if (made) { readSection(made); goTo(made); }
  };
  const make = (): void => {
    const name = [pageTitle(entryId), title].filter(Boolean).join(' · ');
    const made = makePageFrom(entryId, sections, name, t('reorgUntitled'));
    if (made) setSaid({ text: t('copyMade').replace('{name}', () => name), open: made });
  };

  return (
    <div className="wz-copy" role="region" aria-label={`${t('savedCopies')}: ${title}`} data-copy-view={beside.copy} onCopy={() => { const sel = String(document.getSelection() || ''); if (sel) recordCopy(sel); }}
      onKeyDown={(e) => { if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); onClose(); } }}>
      <div className="wz-copy-head">
        <div className="wz-copy-of">
          <div className="wz-copy-name" data-copy-title="">{title}</div>
          {/* one line; where there is no room the count goes first (it wraps out of sight) */}
          <div className="wz-copy-meta"><span>{momentOf(t, copy.at)}</span><span>{` · ${wordsOf(t, copy.words)}`}</span></div>
        </div>
        <button type="button" className="wz-copy-bring" data-copy-bring="" onMouseDown={hold} onClick={bring}>
          <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><path d="M6 3.5 3 6.5l3 3M3 6.5h6.5a3.2 3.2 0 0 1 0 6.4H7.5" fill="none" stroke="currentColor" strokeWidth="1.3" /></svg>
          {t('copyBringBack')}
        </button>
        <button type="button" className="wz-copy-icon" data-copy-make="" aria-label={t('copyMakePage')} title={t('copyMakePage')} onMouseDown={hold} onClick={make}>
          <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><path d="M5.5 5.5h8v8h-8zM2.5 10.5v-8h8" fill="none" stroke="currentColor" strokeWidth="1.3" /></svg>
        </button>
        <button type="button" className="wz-copy-icon" data-copy-close="" aria-label={t('copyClose')} title={t('copyClose')} onMouseDown={hold} onClick={onClose}>
          <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><path d="M4 4l8 8M12 4l-8 8" fill="none" stroke="currentColor" strokeWidth="1.3" /></svg>
        </button>
      </div>
      {said && (
        <p className="wz-copy-said" role="status">
          {said.text}{said.open && <> <button type="button" data-copy-made-open="" onMouseDown={hold} onClick={() => { closeCopy(); goTo(said.open as string); }}>{t('copyOpen')}</button></>}
        </p>
      )}
      {sections.length > 1 && (
        <div className="wz-copy-parts" role="group" aria-label={t('copySectionsLabel')}>
          {sections.map((s, i) => <button key={s.id} type="button" data-copy-part={s.id} aria-pressed={s.id === section.id} onMouseDown={hold} onClick={() => readSection(s.id)}>{sectionName(s, i)}</button>)}
        </div>
      )}
      <div className="wz-copy-paper" data-copy-paper="">
        {section.script ? <Script section={section} /> : <Prose section={section} stamp={stamp} before={before} />}
      </div>
    </div>
  );
});

// THE TEXT TAB BY TYPE OF PAGE, AND THE EYE (Fable, Dec 22, 9:19 pm; menus-round2-dec22.md section 3; pictures 07, 11 to 15). INK's table (reorg/pageTypes.ts `menusFor`) says what stands out front and in what
// order, what is in More, what is hidden and what she has used and so keeps; this one piece of code draws it, and no type is named here. A group is a run of buttons a row never breaks inside. The words the
// table reads are read when the tab opens, never on a key. The eye at the foot: "6 Hidden", quiet; pressed, "6 Shown", and the hidden tools come back on a row of their own, each with a small eye until she
// uses it; remembered beside the type, on that Page only. NOT DRAWN YET: Numbers, until the formatter has it (INK's N-1).
import { useState, useSyncExternalStore, type ReactNode } from 'react';
import { useDeskLexicon } from '../store/deskLexicon';
import { flushNow, getJournalEntry, peekJournalEntry, subscribe } from '../store/persistence';
import type { FormatAction } from '../store/draftFormat';
import { docSettingsOf, setDocSetting } from './docSettings';
import { menusFor, TOOLS, type PageMenus, type PageType, type Tool } from './pageTypes';
import { pageSettingsOf, sectionIdsOf, writePageHere, writePageRest } from './pageSetupScope';
import { SymbolPicker, TextFold } from './TextFolds';
import { usePageType } from './styleHold';

/** The types whose Text tab the table lays out here. A Blank type keeps today's menus, as a Page with no type does; a script's is its Elements. */
const LAID: readonly PageType[] = ['story', 'poem', 'paper', 'work', 'article'];
const NOT_YET: ReadonlySet<Tool> = new Set<Tool>(['numbers']);
const drawable = (t: Tool): boolean => !NOT_YET.has(t) && t !== 'styleGuide' && t !== 'elements' && t !== 'tags';
// buttons of one family stand 2px apart; a wider gap, and the only place a row breaks, between families
const FAMILY: Partial<Record<Tool, string>> = { bold: 'letters', italic: 'letters', underline: 'letters', strike: 'letters', quote: 'letters', superscript: 'marks', subscript: 'marks', footnote: 'marks', endnote: 'marks',
  bullets: 'lists', numbers: 'lists', indent: 'lists', outdent: 'lists' };
const family = (t: Tool): string => FAMILY[t] ?? t;

const shownOf = (entryId: string): boolean => {
  const kept = (docSettingsOf(entryId) as { menuShown?: unknown }).menuShown ?? (peekJournalEntry(entryId)?.pageSettings as unknown as { menuShown?: unknown } | undefined)?.menuShown;
  return kept === true;
};

export interface TypedMenus { menus: PageMenus; shown: boolean; hidden: Tool[]; kept: Tool[] }
/** The table's answer for this Page, or null where today's tab stands. */
export function useTypedMenus(entryId: string | undefined, /** the menu is open: her words are read again each time it opens */ open = false): TypedMenus | null {
  const type = usePageType(entryId);
  const shown = useSyncExternalStore(subscribe, () => (entryId ? shownOf(entryId) : false));
  // her words, every Section's, as the menu opens (and as the Page or its type changes): never on a key
  const [read, setRead] = useState<{ key: string; texts: string[] }>({ key: '', texts: [] });
  const key = `${entryId ?? ''}|${type ?? ''}|${open}`;
  if (read.key !== key) setRead({ key, texts: entryId && type ? sectionIdsOf(entryId).map((id) => getJournalEntry(id)?.text ?? '') : [] });
  if (!entryId || !type || !LAID.includes(type)) return null;
  const menus = menusFor({ pageType: peekJournalEntry(entryId)?.pageType, menuType: type, texts: read.texts });
  return { menus, shown, hidden: menus.hiddenTools.filter(drawable), kept: menus.keptTools.filter(drawable) };
}

export interface TypedFormat { onFormat: (a: FormatAction) => void; boldOn?: boolean; italicOn?: boolean; underlineOn?: boolean; strikeOn?: boolean; supOn?: boolean; subOn?: boolean; headingLevel?: number }
type Mark = (kind: 'outdent' | 'indent' | 'left' | 'center' | 'right' | 'quote') => ReactNode;

export const EyeMark = ({ size = 14 }: { size?: number }) => (
  <svg viewBox="0 0 16 16" width={size} height={size} aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.4"><path d="M1.5 8C3.2 5 5.4 3.5 8 3.5S12.8 5 14.5 8C12.8 11 10.6 12.5 8 12.5S3.2 11 1.5 8Z" /><circle cx="8" cy="8" r="2" /></svg>
);

export function TypedTools({ entryId, typed, format, mark, bullet, paraBox, font, flush }: {
  entryId: string; typed: TypedMenus; format: TypedFormat; mark: Mark; bullet: ReactNode; /** the Paragraph box */ paraBox: ReactNode; /** the face and size */ font: ReactNode; flush: () => void;
}) {
  const { t } = useDeskLexicon();
  const { menus, shown, hidden, kept } = typed;
  const [used, setUsed] = useState<ReadonlySet<Tool>>(new Set());   // a shown tool she has just pressed loses its eye at once
  const [symbols, setSymbols] = useState(false);
  const level = format.headingLevel ?? 0;
  const f = (a: FormatAction) => () => format.onFormat(a);
  const on = (v: boolean | undefined) => ({ 'data-on': v ? 'true' : 'false', 'aria-pressed': !!v });
  const button = (tool: Tool): ReactNode => {
    switch (tool) {
      case 'bold': return <button type="button" className="mode-tbtn" {...on(format.boldOn)} title={t('stylingBold')} onClick={f('bold')}><b>B</b></button>;
      case 'italic': return <button type="button" className="mode-tbtn" {...on(format.italicOn)} title={t('stylingItalic')} onClick={f('italic')}><i>I</i></button>;
      case 'underline': return <button type="button" className="mode-tbtn" {...on(format.underlineOn)} title={t('stylingUnderline')} onClick={f('underline')}><u>U</u></button>;
      case 'strike': return <button type="button" className="mode-tbtn" {...on(format.strikeOn)} title={t('stylingStrike')} onClick={f('strike')}><s>S</s></button>;
      case 'superscript': return <button type="button" className="mode-tbtn" data-style-pick="sup" {...on(format.supOn)} title={t('reorgStyleSup')} aria-label={t('reorgStyleSup')} onClick={f('sup')}>x<sup>2</sup></button>;
      case 'subscript': return <button type="button" className="mode-tbtn" data-style-pick="sub" {...on(format.subOn)} title={t('reorgStyleSub')} aria-label={t('reorgStyleSub')} onClick={f('sub')}>x<sub>2</sub></button>;
      case 'quote': return <button type="button" className="mode-tbtn" data-format-glyph="quote" title={t('draftQuote')} aria-label={t('draftQuote')} onClick={f('quote')}>{mark('quote')}</button>;
      case 'indent': return <button type="button" className="mode-tbtn" data-format-glyph="indent" title={t('draftIndent')} aria-label={t('draftIndent')} onClick={f('indent')}>{mark('indent')}</button>;
      case 'outdent': return <button type="button" className="mode-tbtn" data-format-glyph="outdent" title={t('draftOutdent')} aria-label={t('draftOutdent')} onClick={f('outdent')}>{mark('outdent')}</button>;
      case 'align': return (<>{(['left', 'center', 'right'] as const).map((side) => {
        const word = t(side === 'left' ? 'draftAlignLeft' : side === 'center' ? 'draftAlignCenter' : 'draftAlignRight');
        return <button key={side} type="button" className="mode-tbtn" data-format-glyph={`align-${side}`} title={word} aria-label={word} onClick={f(`align-${side}`)}>{mark(side)}</button>;
      })}</>);
      case 'bullets': return bullet;
      case 'footnote': return <button type="button" className="mode-tbtn" data-note-pick="footnote" title={t('reorgNoteFootnote')} aria-label={t('reorgNoteFootnote')} onClick={f('footnote')}>ab<sup>1</sup></button>;
      case 'endnote': return <button type="button" className="mode-tbtn" data-note-pick="endnote" title={t('reorgNoteEndnote')} aria-label={t('reorgNoteEndnote')} onClick={f('endnote')}>ab<sup>i</sup></button>;
      case 'spacing': return <button type="button" className="mode-tbtn" title={t('draftSpacing')} aria-label={t('draftSpacing')} onClick={f('spacing')}>&para;</button>;
      case 'symbols': return <button type="button" className="mode-tbtn" data-symbols="" aria-expanded={symbols} aria-pressed={symbols} title={t('reorgTextSymbols')} aria-label={t('reorgTextSymbols')} onClick={() => setSymbols((o) => !o)}>&Omega;</button>;
      // on a heading line only, as before
      case 'headingSteps': return level ? (<>
        <button type="button" className="mode-tbtn" data-heading-step="up" title={t('draftHeadingUp')} aria-label={t('draftHeadingUp')} onClick={f('heading-up')}>H+</button>
        <button type="button" className="mode-tbtn" data-heading-step="down" title={t('draftHeadingDown')} aria-label={t('draftHeadingDown')} onClick={f('heading-down')}>H&minus;</button>
      </>) : null;
      case 'heading': return menus.headingLook === 'box' ? paraBox : (<>{([1, 2, 3] as const).map((n) => (
        <button key={n} type="button" className="mode-tbtn" data-para-pick={`h${n}`} {...on(level === n)} onClick={f(level === n ? 'para' : (`h${n}` as FormatAction))}>H{n}</button>
      ))}</>);
      default: return null;
    }
  };
  const lineRow = () => <PoemSpacing entryId={entryId} flush={flush} />;
  const isBlock = (tool: Tool) => tool === 'lineSpacing' || (tool === 'heading' && menus.headingLook === 'box');
  // one run of tools: inline ones flow as families; a block takes its own line
  const run = (tools: readonly Tool[], eyed: ReadonlySet<Tool> = new Set()): ReactNode[] => {
    const out: ReactNode[] = []; let flow: { fam: string; tools: Tool[] }[] = [];
    const wear = (tool: Tool, node: ReactNode) => (eyed.has(tool) && !used.has(tool)
      ? <span key={tool} className="reorg-eyed" data-eyed={tool} onClickCapture={() => setUsed((s) => new Set(s).add(tool))}>{node}<span className="reorg-eyed-mark"><EyeMark size={10} /></span></span>
      : <span key={tool} className="reorg-tool" data-tool={tool}>{node}</span>);
    const lay = () => {
      if (!flow.length) return;
      out.push(<div key={`flow-${out.length}`} className="reorg-typed-flow" onMouseDown={(e) => e.preventDefault()}>{flow.map((c) => <span key={c.fam + c.tools[0]} className="reorg-typed-group">{c.tools.map((x) => wear(x, button(x)))}</span>)}</div>);
      flow = [];
    };
    for (const tool of tools) {
      if (isBlock(tool)) { lay(); out.push(<div key={tool} className="reorg-typed-block" onMouseDown={(e) => { if (tool !== 'lineSpacing') e.preventDefault(); }}>{wear(tool, tool === 'lineSpacing' ? lineRow() : button(tool))}</div>); continue; }
      if (tool === 'headingSteps' && !level) continue;
      const fam = family(tool); const last = flow[flow.length - 1];
      if (last && last.fam === fam) last.tools.push(tool); else flow.push({ fam, tools: [tool] });
    }
    lay();
    return out;
  };
  // the type's own groups (the table's last group is what she has used: it stands with the shown ones, below)
  const own = (menus.frontGroups ?? []).slice(0, menus.keptTools.length ? -1 : undefined);
  const fontFirst = own[0]?.[0] === 'font';
  const segments: { font: boolean; tools: Tool[] }[] = [];
  for (const g of own) {
    if (g[0] === 'font') { segments.push({ font: true, tools: [] }); continue; }
    const tools = g.filter(drawable);
    if (!tools.length) continue;
    if (tools.includes('outdent')) tools.sort((a, z) => (a === 'outdent' ? -1 : z === 'outdent' ? 1 : 0));   // outdent before indent, so the pair reads left to right
    let seg = segments[segments.length - 1];
    if (!seg || (seg.font && fontFirst)) { seg = { font: false, tools: [] }; segments.push(seg); }
    seg.tools.push(...tools);
  }
  const extra = [...kept, ...(shown ? hidden : [])].sort((a, b) => TOOLS.indexOf(a) - TOOLS.indexOf(b));
  const more = (menus.more ?? []).filter(drawable);
  return (<>
    {segments.map((s, i) => (
      <div key={i} className={`wz-sliver-section reorg-typed${s.font ? ' wz-sliver-type' : ''}`} data-typed-seg={s.font ? 'font' : 'format'} {...(s.font ? {} : { 'data-v2-format': '' })}>
        <div className="wz-sliver-h">{t(s.font ? 'railTypeface' : s.tools.includes('lineSpacing') ? 'reorgTextLines' : 'railFormat')}</div>
        {s.font && font}
        {run(s.tools)}
        {i === segments.length - 1 && extra.length > 0 && <div className="reorg-typed-extra" data-typed-extra="">{run(extra, new Set(hidden))}</div>}
      </div>
    ))}
    {more.length > 0 && (
      <div className="wz-sliver-section reorg-typed-more">
        <TextFold k="more" on label={t('reorgTextMore')}>
          {run(more)}
          {symbols && <SymbolPicker />}
        </TextFold>
      </div>
    )}
  </>);
}

/** A Poem's line spacing stands out front: the Page's own, one save a gesture, as Page Settings writes it. */
function PoemSpacing({ entryId, flush }: { entryId: string; flush: () => void }) {
  const { t } = useDeskLexicon();
  const [live, setLive] = useState<number | null>(null);
  const stored = useSyncExternalStore(subscribe, () => pageSettingsOf(entryId).lineSpacing);
  const value = live ?? stored;
  const set = (n: number) => { writePageHere(entryId, { lineSpacing: n }); setLive(n); };
  const letGo = () => { if (live === null) return; writePageRest(entryId, { lineSpacing: live }); setLive(null); flush(); };
  return (
    <div className="wz-page-setup-row reorg-typed-spacing" data-typed-spacing="">
      <label className="wz-page-setup-label" htmlFor="wz-typed-leading">{t('pageSetupLineSpacing')}</label>
      <input id="wz-typed-leading" className="wz-page-setup-range" type="range" min="1" max="2.2" step="0.1" value={value}
        onChange={(e) => set(Number(e.target.value))} onPointerUp={letGo} onKeyUp={letGo} onBlur={letGo} />
      <span className="wz-page-setup-value">{value.toFixed(1)}</span>
    </div>
  );
}

/** In the menu's foot bar, right, across from Find (not in the part that scrolls): how many tools the type keeps out of sight, and the press that shows them on this Page. */
export function EyeFoot({ entryId, typed }: { entryId: string; typed: TypedMenus }) {
  const { t } = useDeskLexicon();
  const n = typed.hidden.length;
  if (!n) return null;
  return (
    <span className="reorg-foot-tail" data-drawn="">
      <button type="button" className="reorg-eye" data-eye="" aria-pressed={typed.shown} onMouseDown={(e) => e.preventDefault()}
        onClick={() => { setDocSetting(entryId, { menuShown: typed.shown ? null : true }); flushNow(); }}>
        <EyeMark /><span>{t(typed.shown ? 'reorgEyeShown' : 'reorgEyeHidden').replace('{n}', String(n))}</span>
      </button>
    </span>
  );
}

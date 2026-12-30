// THE TEXT MENU (EXPORT, Dec 25; laid anew for Nick, Dec 30, 7:14: her face first, since a writer who knows the keys and the right-click uses those for the marks). From the top: her face and its
// size; bold, italics, underline, strikethrough and the highlighter's three colors; align, bullets, numbers, outdent, indent; line spacing (the setting Page Settings writes), block quote, scene break,
// Clear Formatting; Headings, shut, with what her line is wearing at its right. Then the menu's one line, More Tools and Settings (Page Settings, Section Settings, Saved Copies, each as it was). A Paper's
// Footnote and Cite stay at the top; a tool her type keeps out of sight stays out of sight until the eye; nothing is saved here that was not saved before. Marks alone, but for Headings, More Tools, Settings.
import { useReducer, useRef, useState, type MouseEvent, type ReactNode } from 'react';
import { InkTip } from '../components/ink/InkTip';
import { useDeskLexicon, type DeskTermId } from '../store/deskLexicon';
import { TypeControl, type TypeControlProps } from '../components/TypeControl';
import { TagsArea } from '../components/DrawerActions';
import type { FormatAction } from '../store/draftFormat';
import type { PageActions } from '../store/pageActions';
import type { JournalEntry } from '../types';
import { peekJournalEntry } from '../store/persistence';
import { firstPlainLine } from '../store/entryText';
import { openDrawerNow } from '../store/menusDrawers';
import { pageSettingsOf, sectionIdsOf, writePageHere, writePageRest } from './pageSetupScope';
import { askMarks } from '../store/markEvents';
import { TOOLS, type Tool } from './pageTypes';
import { FootFold, SymbolPicker } from './TextFolds';
import { PageSetupFolds } from './PageSetupFolds';
import { StyleSection } from './StyleSection';
import { GUIDE_WORD } from './HeldRows';
import { useStyleHold } from './styleHold';
import { TrackSwitch } from './TrackChanges';
import { SavedCopies } from './copies/SavedCopies';
import { EyeFoot, EyeMark, type TypedMenus } from './TypedTextTab';
import { AaRow, type Mark, type TextMenuFormat } from './TextLines';

/** Always in sight here, so never counted by the eye. */
const ALWAYS: ReadonlySet<Tool> = new Set<Tool>(['heading', 'bold', 'italic', 'underline', 'quote', 'indent', 'outdent', 'align', 'font']);
/** What More Tools holds, in its order (the heading steps join on a heading line). */
const MORE: readonly Tool[] = ['footnote', 'endnote', 'superscript', 'subscript', 'spacing', 'symbols'];
/** The spacings the menu offers: the setting Page Settings writes (pageSettings.lineSpacing). */
const SPACINGS = [1, 1.15, 1.5, 2] as const;
const HIGHLIGHTS: ReadonlyArray<readonly [1 | 2 | 3, DeskTermId]> = [[1, 'marksBlue'], [2, 'marksRose'], [3, 'marksStone']];
const hold = (e: MouseEvent) => e.preventDefault();

/** HEADINGS, SHUT (Nick, Dec 30): its row says what her line is wearing; open, the Aa's stand under it. */
function Headings({ label, now, children }: { label: string; now: string; children: ReactNode }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="reorg-foot-fold reorg-tm-heads" data-tm-headings="">
      <button type="button" className="reorg-foot-row" data-text-fold="headings" aria-expanded={open ? 'true' : 'false'} onMouseDown={hold} onClick={() => setOpen((o) => !o)}>
        <span className="reorg-text-fold-word reorg-foot-word">{label}</span><span className="reorg-foot-quiet">{now}</span><span className="reorg-foot-mark" aria-hidden="true">›</span>
      </button>
      <div data-text-fold-body="headings" hidden={!open}>{children}</div>
    </div>
  );
}

export function TextMenu({ mode, entry, open, format, type, typed, actions, lists, mark, flush }: {
  mode: 'draft' | 'revise'; entry: JournalEntry; /** the drawer is open (Track Changes counts only then) */ open: boolean;
  /** Draft only */ format?: TextMenuFormat; type?: TypeControlProps; typed: TypedMenus | null; /** her tags */ actions?: PageActions;
  /** the lists' box, the drawer's own */ lists: ReactNode; /** the drawer's own glyphs */ mark: Mark; /** her unsaved words, saved before a setting is written */ flush: () => void;
}) {
  const { t } = useDeskLexicon();
  const { type: pageType, styled, guide } = useStyleHold(entry.id);
  const [used, setUsed] = useState<ReadonlySet<Tool>>(new Set());   // a shown tool she has just pressed loses its eye at once
  const root = useRef<HTMLDivElement>(null);   // every picture here names itself under a pointer or the keyboard's focus (Nick's rule, Dec 4)
  const hidden = TOOLS.filter((x) => !ALWAYS.has(x) && !!typed?.hidden.includes(x));
  const shows = (x: Tool) => !hidden.includes(x);
  const [, bump] = useReducer((n: number) => n + 1, 0);
  const spacing = pageSettingsOf(entry.id).lineSpacing;
  // the same write Page Settings makes, on every Section of her Page, her words saved first
  const space = (v: number) => () => { flush(); writePageHere(entry.id, { lineSpacing: v }); writePageRest(entry.id, { lineSpacing: v }); bump(); };
  const level = format?.headingLevel ?? 0;
  const f = (a: FormatAction) => () => format?.onFormat(a);
  const on = (v: boolean | undefined) => ({ 'data-on': v ? 'true' : 'false', 'aria-pressed': !!v });

  const button = (tool: Tool): ReactNode => {
    switch (tool) {
      case 'bullets': return lists;
      case 'footnote': return <button type="button" className="mode-tbtn" data-note-pick="footnote" data-tip={t('reorgNoteFootnote')} aria-label={t('reorgNoteFootnote')} onClick={f('footnote')}>ab<sup>1</sup></button>;
      case 'endnote': return <button type="button" className="mode-tbtn" data-note-pick="endnote" data-tip={t('reorgNoteEndnote')} aria-label={t('reorgNoteEndnote')} onClick={f('endnote')}>ab<sup>i</sup></button>;
      case 'strike': return <button type="button" className="mode-tbtn" {...on(format?.strikeOn)} data-tip={t('stylingStrike')} aria-label={t('stylingStrike')} onClick={f('strike')}><s>S</s></button>;
      case 'superscript': return <button type="button" className="mode-tbtn" data-style-pick="sup" {...on(format?.supOn)} data-tip={t('reorgStyleSup')} aria-label={t('reorgStyleSup')} onClick={f('sup')}>x<sup>2</sup></button>;
      case 'subscript': return <button type="button" className="mode-tbtn" data-style-pick="sub" {...on(format?.subOn)} data-tip={t('reorgStyleSub')} aria-label={t('reorgStyleSub')} onClick={f('sub')}>x<sub>2</sub></button>;
      case 'spacing': return <button type="button" className="mode-tbtn" data-spacing="" data-tip={t('draftSpacing')} aria-label={t('draftSpacing')} onClick={f('spacing')}>&para;</button>;
      default: return null;
    }
  };

  // her first line, in each face of the list: the Page's first Section's, else this one's
  const sample = () => firstPlainLine(peekJournalEntry(sectionIdsOf(entry.id)[0])?.text ?? '') ?? firstPlainLine(peekJournalEntry(entry.id)?.text ?? '') ?? '';

  const inMore = MORE.filter((x) => !hidden.includes(x) && !(styled && x === 'footnote'));
  const named = [inMore.includes('footnote') ? t('reorgNotesFoot') : inMore.includes('endnote') ? t('reorgNoteEndnote') : '', actions ? t('actionTags') : ''].filter(Boolean).join(', ');
  const rest = inMore.filter((x) => x !== 'footnote' && x !== 'endnote').length;
  const count = rest ? t('reorgMoreCount').replace('{n}', String(rest)) : '';
  const said = [named, count].filter(Boolean).join(', ');
  const moreSaid = said.charAt(0).toUpperCase() + said.slice(1).toLowerCase();

  // what her line is wearing, for the Headings row
  const wearing = level ? (level <= 3 ? t(`reorgParaH${level}` as DeskTermId) : `H${level}`) : format?.quoteOn ? t('reorgAaQuote') : t('reorgParaP');
  const press = (a: FormatAction, word: string, glyph: ReactNode, more: Record<string, unknown> = {}) => (
    <button type="button" className="mode-tbtn" {...more} data-tip={word} aria-label={word} onClick={f(a)}>{glyph}</button>
  );

  return (
    <div ref={root} className="wz-sliver-body reorg-tm" data-drawn="" data-text-menu="" data-text-type={pageType ?? undefined}>
      <InkTip root={root} />
      {styled && format && (
        <div className="reorg-tm-first" data-text-first="" onMouseDown={hold}>
          <button type="button" className="mode-tbtn" data-note-pick="footnote" title={t('reorgNoteFootnote')} onClick={f('footnote')}>{t('reorgNoteFootnote')}</button>
          <button type="button" className="mode-tbtn" data-text-cite="" title={t('citeDo')} onClick={() => { window.dispatchEvent(new CustomEvent('wz-show-sources')); openDrawerNow('tutor'); }}>{t('citeDo')}</button>
        </div>
      )}
      {/* (1) her face and its size: the drawer's own font control, its scope buttons out of sight (the pick follows her highlight) */}
      {type && <div className="reorg-tm-font" data-font-line=""><TypeControl {...type} scopeIcons={!!type.scope} line={{ sample }} /></div>}
      {format && (
        <div className="reorg-tm-rows" data-text-rows="" onMouseDown={hold}>
          {/* (2) the marks of her words, and the highlighter's three colors */}
          <div className="reorg-tm-eight" data-eight="" data-row="style" role="group">
            <span className="reorg-tm-run">
              {press('bold', t('stylingBold'), <b>B</b>, on(format.boldOn))}
              {press('italic', t('stylingItalic'), <i>I</i>, on(format.italicOn))}
              {press('underline', t('stylingUnderline'), <u>U</u>, on(format.underlineOn))}
              {shows('strike') && press('strike', t('stylingStrike'), <s>S</s>, on(format.strikeOn))}
            </span>
            <span className="reorg-tm-run" data-highlighter="">
              {HIGHLIGHTS.map(([c, term]) => (
                <button key={c} type="button" className="mode-tbtn" data-hl={c} data-tip={`${t('menuHighlight')}: ${t(term)}`} aria-label={`${t('menuHighlight')}: ${t(term)}`} onClick={() => askMarks(entry.id, { op: 'paint', c })}>
                  <span className="reorg-tm-dot" aria-hidden="true" />
                </button>
              ))}
            </span>
          </div>
          {/* (3) where the lines stand: align, the lists, the indents */}
          <div className="reorg-tm-eight" data-row="lines" role="group">
            <span className="reorg-tm-run">
              {(['left', 'center', 'right'] as const).map((side) => {
                const word = t(side === 'left' ? 'draftAlignLeft' : side === 'center' ? 'draftAlignCenter' : 'draftAlignRight');
                return <button key={side} type="button" className="mode-tbtn" data-format-glyph={`align-${side}`} data-tip={word} aria-label={word} onClick={f(`align-${side}`)}>{mark(side)}</button>;
              })}
            </span>
            {shows('bullets') && <span className="reorg-tm-run reorg-tm-lists">{lists}</span>}
            <span className="reorg-tm-run">
              {press('outdent', t('draftOutdent'), mark('outdent'), { 'data-format-glyph': 'outdent' })}
              {press('indent', t('draftIndent'), mark('indent'), { 'data-format-glyph': 'indent' })}
            </span>
          </div>
          {/* (4) the page: line spacing, a block quote, a scene break, and her words plain again */}
          <div className="reorg-tm-eight" data-row="page" role="group">
            <span className="reorg-tm-run" data-spacings="" role="group" aria-label={t('pageSetupLineSpacing')}>
              <svg className="wz-format-mark reorg-tm-lead" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.3" aria-hidden="true"><path d="M3.500 2.500v11M1.500 4.500l2-2 2 2M1.500 11.500l2 2 2-2M8 3.500h7M8 8h7M8 12.500h7" /></svg>
              {SPACINGS.map((v) => (
                <button key={v} type="button" className="mode-tbtn reorg-tm-space" data-spacing-is={v} {...on(Math.abs(spacing - v) < 0.001)} data-tip={`${t('pageSetupLineSpacing')} ${v}`} aria-label={`${t('pageSetupLineSpacing')} ${v}`} onClick={space(v)}>{v}</button>
              ))}
            </span>
            <span className="reorg-tm-run">
              {press('quote', t('reorgAaQuote'), <svg className="wz-format-mark" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path d="M2 8.200C2 5.600 3.500 3.900 6 3.300l.6 1.200C5.200 5 4.500 5.800 4.400 7H7v5H2zM9 8.200c0-2.600 1.500-4.300 4-4.900l.6 1.200c-1.400.5-2.100 1.300-2.200 2.500H14v5H9z" /></svg>, { 'data-format-glyph': 'quote', ...on(!level && format.quoteOn) })}
              {press('scene-break', t('reorgSceneBreak'), <span aria-hidden="true">⁂</span>, { 'data-scene-break': '' })}
              {press('clear', t('reorgClearFormat'), <svg className="wz-format-mark" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" aria-hidden="true"><path d="M3 3.5h8M7 3.5v9M10.5 10l3.5 3.5M14 10l-3.5 3.5" /></svg>, { 'data-clear-format': '' })}
            </span>
          </div>
        </div>
      )}
      {typed?.shown && hidden.length > 0 && format && (
        <div className="wz-sliver-format reorg-tm-extra" data-typed-extra="" onMouseDown={hold}>
          {hidden.map((x) => (used.has(x)
            ? <span key={x} className="reorg-tool" data-tool={x}>{button(x)}</span>
            : <span key={x} className="reorg-eyed" data-eyed={x} onClickCapture={() => setUsed((s) => new Set(s).add(x))}>{button(x)}<span className="reorg-eyed-mark"><EyeMark size={10} /></span></span>))}
        </div>
      )}

      {/* (5) Headings, shut */}
      {format && <Headings label={t('reorgHeadings')} now={wearing}><AaRow format={format} face={type?.face} headingsOnly /></Headings>}

      <div className="reorg-tm-foot" data-text-foot="">
        {mode === 'revise' && <TrackSwitch key={entry.id} entryId={entry.id} open={open} />}
        {styled && (
          <FootFold k="styleguide" label={guide === 'none' ? t('reorgDocStyleGuide') : t(GUIDE_WORD[guide])}><StyleSection entryId={entry.id} flush={flush} /></FootFold>
        )}
        {format && (
          <FootFold k="more" label={t('reorgMoreTools')} quiet={moreSaid}>
            <div className="wz-sliver-format reorg-tm-tools" onMouseDown={hold}>
              {inMore.filter((x) => x !== 'symbols').map((x) => <span key={x} className="reorg-tool" data-tool={x}>{button(x)}</span>)}
              {level ? (<>
                <button type="button" className="mode-tbtn" data-heading-step="up" data-tip={t('draftHeadingUp')} aria-label={t('draftHeadingUp')} onClick={f('heading-up')}>H+</button>
                <button type="button" className="mode-tbtn" data-heading-step="down" data-tip={t('draftHeadingDown')} aria-label={t('draftHeadingDown')} onClick={f('heading-down')}>H&minus;</button>
              </>) : null}
            </div>
            {inMore.includes('symbols') && <FootFold k="symbols" label={t('reorgTextSymbols')}><SymbolPicker /></FootFold>}
            {actions && <FootFold k="tags" label={t('actionTags')}><TagsArea actions={actions} /></FootFold>}
          </FootFold>
        )}
        <FootFold k="settings" label={t('stripSettings')} down>
          <PageSetupFolds entryId={entry.id} fallback={entry} seamHint={mode === 'draft'} flush={flush} foot />
          {/* SAVE A COPY (Nick, Dec 26) */}
          <SavedCopies key={`copies-${entry.id}`} entryId={entry.id} foot />
        </FootFold>
        {typed && <EyeFoot entryId={entry.id} typed={{ ...typed, hidden }} />}
      </div>
    </div>
  );
}

// THE TEXT MENU (EXPORT; Fable, Dec 25, 1:58 am, piece B: menu-review/build-brief.md, the pictures "Text Menu" and "Text Menu in Machina", findings/visual-rules.md). Daily things at the top, the rare ones at
// the foot under the menu's only line, air between: the five Aa's in her own face and the scene break, the row of eight, her face and its size; at the foot More Tools, Page Settings, Section Settings and the
// eye (in Revise, Track Changes first; on a Paper or an Article, Footnote and Cite at the top and her guide on one row). Machina, Arbor and Flux; Nomad keeps the drawer's own tab until it has its pictures.
// It stands where the drawer's Text tab stood: the same presses through the same editor acts, the same two setting folds; nothing is saved here that was not saved before. A tool her type keeps out of sight
// stays out of sight until the eye; the ones this menu always shows (the Aa's and the row of eight) are not counted.
import { useRef, useState, type MouseEvent, type ReactNode } from 'react';
import { InkTip } from '../components/ink/InkTip';
import { useDeskLexicon, type DeskTermId } from '../store/deskLexicon';
import { TypeControl, type TypeControlProps } from '../components/TypeControl';
import { TagsArea } from '../components/DrawerActions';
import type { FormatAction } from '../store/draftFormat';
import type { PageActions } from '../store/pageActions';
import type { JournalEntry } from '../types';
import { faceStack } from '../store/fontRoster';
import { peekJournalEntry } from '../store/persistence';
import { firstPlainLine } from '../store/entryText';
import { openDrawerNow } from '../store/menusDrawers';
import { sectionIdsOf } from './pageSetupScope';
import { TOOLS, type Tool } from './pageTypes';
import { FootFold, SymbolPicker } from './TextFolds';
import { PageSetupFolds } from './PageSetupFolds';
import { StyleSection } from './StyleSection';
import { GUIDE_WORD } from './HeldRows';
import { useStyleHold } from './styleHold';
import { TrackSwitch } from './TrackChanges';
import { EyeFoot, EyeMark, type TypedMenus } from './TypedTextTab';

export interface TextMenuFormat {
  onFormat: (a: FormatAction) => void; boldOn?: boolean; italicOn?: boolean; underlineOn?: boolean; strikeOn?: boolean; supOn?: boolean; subOn?: boolean; headingLevel?: number | null; quoteOn?: boolean;
}
type Mark = (kind: 'outdent' | 'indent' | 'left' | 'center' | 'right') => ReactNode;

/** Always in sight here, so never counted by the eye. */
const ALWAYS: ReadonlySet<Tool> = new Set<Tool>(['heading', 'bold', 'italic', 'underline', 'quote', 'indent', 'outdent', 'align', 'font']);
/** What More Tools holds, in its order (the heading steps join on a heading line). */
const MORE: readonly Tool[] = ['bullets', 'footnote', 'endnote', 'strike', 'superscript', 'subscript', 'spacing', 'symbols'];
const hold = (e: MouseEvent) => e.preventDefault();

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

  // THE Aa's: each in her own face, the one her line is wearing its line. Paragraph takes a heading off, or a quote where there is no heading.
  const face = faceStack(type?.face) ?? 'var(--font-prose)';
  const lit = level ? `h${level}` : format?.quoteOn ? 'quote' : 'para';
  const aa = (key: 'h1' | 'h2' | 'h3' | 'para' | 'quote', word: string, title: DeskTermId, press: () => void) => (
    <button type="button" className="mode-tbtn reorg-aa" data-size={key} {...(key === 'quote' ? { 'data-format-glyph': 'quote' } : { 'data-para-pick': key })} {...on(lit === key)} data-tip={t(title)} aria-label={t(title)} onClick={press}>
      <span className="reorg-aa-word" style={{ fontFamily: face }}>{word}</span>
    </button>
  );
  const paragraph = () => format?.onFormat(!level && format.quoteOn ? 'quote' : 'para');

  // her first line, in each face of the list: the Page's first Section's, else this one's
  const sample = () => firstPlainLine(peekJournalEntry(sectionIdsOf(entry.id)[0])?.text ?? '') ?? firstPlainLine(peekJournalEntry(entry.id)?.text ?? '') ?? '';

  const inMore = MORE.filter((x) => !hidden.includes(x) && !(styled && x === 'footnote'));
  const named = [inMore.includes('bullets') ? t('reorgMoreLists') : '', inMore.includes('footnote') ? t('reorgNotesFoot') : inMore.includes('endnote') ? t('reorgNoteEndnote') : '', actions ? t('actionTags') : ''].filter(Boolean).join(', ');
  const rest = inMore.filter((x) => x !== 'bullets' && x !== 'footnote' && x !== 'endnote').length;
  const count = rest ? t('reorgMoreCount').replace('{n}', String(rest)) : '';
  const said = [named, count].filter(Boolean).join(', ');
  const moreSaid = said.charAt(0).toUpperCase() + said.slice(1).toLowerCase();

  return (
    <div ref={root} className="wz-sliver-body reorg-tm" data-drawn="" data-text-menu="" data-text-type={pageType ?? undefined}>
      <InkTip root={root} />
      {styled && format && (
        <div className="reorg-tm-first" data-text-first="" onMouseDown={hold}>
          <button type="button" className="mode-tbtn" data-note-pick="footnote" title={t('reorgNoteFootnote')} onClick={f('footnote')}>{t('reorgNoteFootnote')}</button>
          <button type="button" className="mode-tbtn" data-text-cite="" title={t('citeDo')} onClick={() => { window.dispatchEvent(new CustomEvent('wz-show-sources')); openDrawerNow('tutor'); }}>{t('citeDo')}</button>
        </div>
      )}
      {format && (<>
        <div className="reorg-tm-aas" data-aa-row="" role="group" onMouseDown={hold}>
          {aa('h1', 'Aa', 'reorgParaH1', f('h1'))}
          {aa('h2', 'Aa', 'reorgParaH2', f('h2'))}
          {aa('h3', 'Aa', 'reorgParaH3', f('h3'))}
          {aa('para', 'Aa', 'reorgParaP', paragraph)}
          {aa('quote', '“Aa”', 'reorgAaQuote', f('quote'))}
          <button type="button" className="mode-tbtn reorg-aa" data-size="break" data-scene-break="" data-tip={t('reorgSceneBreak')} aria-label={t('reorgSceneBreak')} onClick={f('scene-break')}>
            <span className="reorg-aa-word" aria-hidden="true">⁂</span>
          </button>
        </div>
        <div className="reorg-tm-eight" data-eight="" role="group" onMouseDown={hold}>
          <span className="reorg-tm-run">
            <button type="button" className="mode-tbtn" {...on(format.boldOn)} data-tip={t('stylingBold')} aria-label={t('stylingBold')} onClick={f('bold')}><b>B</b></button>
            <button type="button" className="mode-tbtn" {...on(format.italicOn)} data-tip={t('stylingItalic')} aria-label={t('stylingItalic')} onClick={f('italic')}><i>I</i></button>
            <button type="button" className="mode-tbtn" {...on(format.underlineOn)} data-tip={t('stylingUnderline')} aria-label={t('stylingUnderline')} onClick={f('underline')}><u>U</u></button>
          </span>
          <span className="reorg-tm-run">
            {(['left', 'center', 'right'] as const).map((side) => {
              const word = t(side === 'left' ? 'draftAlignLeft' : side === 'center' ? 'draftAlignCenter' : 'draftAlignRight');
              return <button key={side} type="button" className="mode-tbtn" data-format-glyph={`align-${side}`} data-tip={word} aria-label={word} onClick={f(`align-${side}`)}>{mark(side)}</button>;
            })}
          </span>
          <span className="reorg-tm-run">
            <button type="button" className="mode-tbtn" data-format-glyph="outdent" data-tip={t('draftOutdent')} aria-label={t('draftOutdent')} onClick={f('outdent')}>{mark('outdent')}</button>
            <button type="button" className="mode-tbtn" data-format-glyph="indent" data-tip={t('draftIndent')} aria-label={t('draftIndent')} onClick={f('indent')}>{mark('indent')}</button>
          </span>
        </div>
      </>)}
      {/* one line: the drawer's own font control, its scope buttons out of sight (the pick follows her highlight) */}
      {type && <div className="reorg-tm-font" data-font-line=""><TypeControl {...type} scopeIcons={!!type.scope} line={{ sample }} /></div>}
      {typed?.shown && hidden.length > 0 && format && (
        <div className="wz-sliver-format reorg-tm-extra" data-typed-extra="" onMouseDown={hold}>
          {hidden.map((x) => (used.has(x)
            ? <span key={x} className="reorg-tool" data-tool={x}>{button(x)}</span>
            : <span key={x} className="reorg-eyed" data-eyed={x} onClickCapture={() => setUsed((s) => new Set(s).add(x))}>{button(x)}<span className="reorg-eyed-mark"><EyeMark size={10} /></span></span>))}
        </div>
      )}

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
        <PageSetupFolds entryId={entry.id} fallback={entry} seamHint={mode === 'draft'} flush={flush} foot />
        {typed && <EyeFoot entryId={entry.id} typed={{ ...typed, hidden }} />}
      </div>
    </div>
  );
}

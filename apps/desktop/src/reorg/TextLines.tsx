// THE TEXT MENU'S FIRST TWO LINES (EXPORT): the five Aa's in her face with the scene break, and the row of eight. The Text menu draws them (TextMenu.tsx), and a Card's window draws
// the same two beside the Card (Fable, Dec 25, 4:11 am: "It should be the Text menu's first two lines"). Their dress is styles/68-text-menu.css.
import type { MouseEvent } from 'react';
import type { ReactNode } from 'react';
import { useDeskLexicon, type DeskTermId } from '../store/deskLexicon';
import type { FormatAction } from '../store/draftFormat';
import { faceStack } from '../store/fontRoster';
import type { StoredFace } from '../types';

export interface TextMenuFormat {
  onFormat: (a: FormatAction) => void; boldOn?: boolean; italicOn?: boolean; underlineOn?: boolean; strikeOn?: boolean; supOn?: boolean; subOn?: boolean; headingLevel?: number | null; quoteOn?: boolean;
}
export type Mark = (kind: 'outdent' | 'indent' | 'left' | 'center' | 'right') => ReactNode;
const hold = (e: MouseEvent) => e.preventDefault();

export function AaRow({ format, face, headingsOnly }: { format: TextMenuFormat; /** the words' own face: the Aa's wear it */ face: StoredFace | undefined; /** the Text menu's Headings fold: the three headings and Paragraph (the quote and the break have their own row there) */ headingsOnly?: boolean }) {
  const { t } = useDeskLexicon();
  const level = format.headingLevel ?? 0;
  const f = (a: FormatAction) => () => format.onFormat(a);
  const on = (v: boolean | undefined) => ({ 'data-on': v ? 'true' : 'false', 'aria-pressed': !!v });

  // THE Aa's: each in her own face, the one her line is wearing its line. Paragraph takes a heading off, or a quote where there is no heading.
  const family = faceStack(face) ?? 'var(--font-prose)';
  const lit = level ? `h${level}` : format.quoteOn ? 'quote' : 'para';
  const aa = (key: 'h1' | 'h2' | 'h3' | 'para' | 'quote', word: string, title: DeskTermId, press: () => void) => (
    <button type="button" className="mode-tbtn reorg-aa" data-size={key} {...(key === 'quote' ? { 'data-format-glyph': 'quote' } : { 'data-para-pick': key })} {...on(lit === key)} data-tip={t(title)} aria-label={t(title)} onClick={press}>
      <span className="reorg-aa-word" style={{ fontFamily: family }}>{word}</span>
    </button>
  );
  const paragraph = () => format.onFormat(!level && format.quoteOn ? 'quote' : 'para');

  return (
    <div className="reorg-tm-aas" data-aa-row="" role="group" onMouseDown={hold}>
      {aa('h1', 'Aa', 'reorgParaH1', f('h1'))}
      {aa('h2', 'Aa', 'reorgParaH2', f('h2'))}
      {aa('h3', 'Aa', 'reorgParaH3', f('h3'))}
      {aa('para', 'Aa', 'reorgParaP', paragraph)}
      {!headingsOnly && aa('quote', '“Aa”', 'reorgAaQuote', f('quote'))}
      {!headingsOnly && <button type="button" className="mode-tbtn reorg-aa" data-size="break" data-scene-break="" data-tip={t('reorgSceneBreak')} aria-label={t('reorgSceneBreak')} onClick={f('scene-break')}>
        <span className="reorg-aa-word" aria-hidden="true">⁂</span>
      </button>}
    </div>
  );
}

export function TextLines({ format, face, mark }: { format: TextMenuFormat; face: StoredFace | undefined; /** the drawer's own glyphs */ mark: Mark }) {
  const { t } = useDeskLexicon();
  const f = (a: FormatAction) => () => format.onFormat(a);
  const on = (v: boolean | undefined) => ({ 'data-on': v ? 'true' : 'false', 'aria-pressed': !!v });
  return (<>
    <AaRow format={format} face={face} />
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
  </>);
}

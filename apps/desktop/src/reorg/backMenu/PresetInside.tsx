import { useEffect, useRef, type CSSProperties } from 'react';
import { createPortal } from 'react-dom';
import { useDeskLexicon } from '../../store/deskLexicon';
import type { DeskTermId } from '../../store/lexicon/terms';
import type { BoardShape, ShapeCard } from '../../store/boardPreset';
import { KIND_WORD } from '../boardKinds/kindParts';
import { InkTip } from '../../components/ink/InkTip';
import { presetBar, type MyPreset, type SectionForm } from './myPresets';
import type { MyBoardPreset } from './myBoardPresets';
import type { MyProjectPreset } from './myProjectPresets';
import type { ProjectShapeBoard } from './projectShape';

// WHAT'S IN IT (PRESETS-B; Fable, Dec 10, 11:29 pm: GO). A Board or Project preset of hers, opened and read: its Pages with their Sections and Plan, its Boards with their lanes, kinds of Card and the first lines it keeps.
// EVERY word the preset holds is here, so she can see what a saved one keeps. READ ONLY: nothing in this box writes anything. A Card that holds no words is counted, not listed.
// A PRESET COMING IN FROM A FILE (Fable, Dec 24, wave four 5.3) is shown here whole, a Page preset too, before anything is added: `onAdd` puts the two choices at the foot, and every word of the file is text, never markup.

const EYE = 'M1.5 7C3 4.2 4.9 3 7 3s4 1.2 5.5 4C11 9.8 9.1 11 7 11S3 9.8 1.5 7zM7 5.3a1.7 1.7 0 1 1 0 3.4 1.7 1.7 0 0 1 0-3.4z';
export const INSIDE_GLYPH = EYE;

const FORM_WORD: Record<SectionForm, DeskTermId> = { script: 'templateScreenplay', outline: 'templateOutline', title: 'templateTitlePage', bibliography: 'templateBibliography', letter: 'storyLetter', newspaper: 'storyNewspaper', log: 'storyLog', telegram: 'storyTelegram' };
const MARGIN_WORD = { normal: 'pageSetupMarginsNormal', narrow: 'pageSetupMarginsNarrow', wide: 'pageSetupMarginsWide' } as const;
const PLACE_WORD = { 'bottom-center': 'pageSetupNumbersPlacementBottomCenter', 'bottom-right': 'pageSetupNumbersPlacementBottomRight', 'top-right': 'pageSetupNumbersPlacementTopRight' } as const;
const STYLE_WORD = { mla: 'styleGuideMla', apa: 'styleGuideApa', chicago: 'styleGuideChicago', ap: 'styleGuideAp' } as const;
const TYPE_WORD = { story: 'reorgTypeStory', poem: 'reorgTypePoem', paper: 'reorgTypePaper', work: 'reorgTypeWork', article: 'reorgTypeArticle' } as const;

/** A Card's depth under its parents (positions in `cards`). */
const depthOf = (cards: ShapeCard[], at: number): number => {
  let depth = 0;
  for (let up = cards[at]?.parent; up !== undefined && depth < 8; up = cards[up]?.parent) depth += 1;
  return depth;
};

const Line = ({ text, level = 0, colour, side, blank }: { text: string; level?: number; colour?: string; side?: string; blank?: boolean }) => (
  <li className="wz-pfs-line" data-inside-line="">
    <span className="wz-pfs-bar" style={{ background: presetBar(colour) }} aria-hidden="true" />
    <span className={blank ? 'wz-pfs-name wz-bsap-blank' : 'wz-pfs-name'} style={{ paddingLeft: level * 16 } as CSSProperties}>{text}</span>
    {side && <span className="wz-bsap-lane">{side}</span>}
  </li>
);

export function PresetInside({ page, project, board, line, onClose, onAdd }: { page?: MyPreset; project?: MyProjectPreset; board?: MyBoardPreset; line: string; onClose: () => void; onAdd?: () => void }) {
  const { t } = useDeskLexicon();
  const root = useRef<HTMLDivElement | null>(null);
  const close = useRef<HTMLButtonElement | null>(null);
  const name = (project ?? board ?? page)?.name ?? '';
  useEffect(() => {
    const was = document.activeElement as HTMLElement | null;
    close.current?.focus();
    const key = (e: KeyboardEvent): void => {
      if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); onClose(); return; }
      if (e.key !== 'Tab' || !root.current) return;
      const items = [...root.current.querySelectorAll<HTMLElement>('button')];
      const at = items.indexOf(document.activeElement as HTMLElement);
      const next = e.shiftKey ? (at <= 0 ? items.length - 1 : at - 1) : (at < 0 || at === items.length - 1 ? 0 : at + 1);
      e.preventDefault();
      items[next]?.focus();
    };
    window.addEventListener('keydown', key, true);
    return () => { window.removeEventListener('keydown', key, true); if (was?.isConnected) was.focus(); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const head = (word: DeskTermId) => <div className="wz-pfs-colhead wz-inside-head">{t(word)}</div>;
  const asked = (text: string | undefined, level: number) => (text ? <li className="wz-inside-ask" style={{ paddingLeft: 16 + level * 16 }}>{text}</li> : null);

  const lanesAndKinds = (b: BoardShape) => (
    <>
      {b.lanes.some(Boolean) && <>{head('myPresetInsideLanes')}<ul className="wz-pfs-list">{b.lanes.filter(Boolean).map((l, i) => <Line key={i} text={l} />)}</ul></>}
      {b.kinds.length > 0 && <>{head('myPresetInsideKinds')}<ul className="wz-pfs-list">{b.kinds.map((k, i) => <Line key={i} text={k.name} side={k.fields.map((f) => f.name).join(', ')} />)}</ul></>}
    </>
  );
  const cards = (b: BoardShape) => {
    const held = b.cards.map((c, i) => ({ c, i })).filter(({ c }) => c.title || c.ask || c.hint);
    const blank = b.cards.length - held.length;
    return (
      <ul className="wz-pfs-list">
        {held.map(({ c, i }) => {
          const level = depthOf(b.cards, i);
          return [
            <Line key={i} text={c.title || t('myPresetBlankCard')} blank={!c.title} level={level} colour={c.colour} side={c.lane !== undefined ? b.lanes[c.lane] : undefined} />,
            <ul key={`${i}-asks`} className="wz-inside-asks">{asked(c.ask, level)}{asked(c.hint, level)}</ul>,
          ];
        })}
        {blank > 0 && <li className="wz-inside-blank" data-inside-blank="">{blank === 1 ? t('myPresetInsideBlankOne') : t('myPresetInsideBlank').replace('{n}', String(blank))}</li>}
      </ul>
    );
  };
  const kindOf = (b: BoardShape): DeskTermId | null => {
    const kind = b.boardKind as string | undefined;
    return kind && kind !== 'blank' ? (KIND_WORD as Record<string, DeskTermId>)[kind] ?? null : null;
  };
  const projectBoard = (b: ProjectShapeBoard, i: number, p: MyProjectPreset) => {
    const kind = kindOf(b);
    const goes = [...new Set([...(b.at !== undefined ? [b.at] : []), ...(b.links ?? []), ...(b.planOf !== undefined ? [b.planOf] : [])])]
      .map((at) => p.pages[at]?.name ?? t('myPresetUnnamedDoc'));
    return (
      <section key={i} className="wz-inside-block" data-inside-board="">
        <div className={b.name ? 'wz-psap-board' : 'wz-psap-board wz-bsap-blank'}>{b.name ?? t('myPresetUnnamedBoard')}</div>
        {kind && <div className="wz-inside-sub">{t(kind)}</div>}
        {goes.length > 0 && <div className="wz-inside-sub">{t('myPresetInsideWith').replace('{names}', () => goes.join(', '))}</div>}
        {onAdd && b.land && <div className="wz-inside-sub" data-inside-land="">{t('myPresetInsideLand')}</div>}
        {lanesAndKinds(b)}
        {cards(b)}
      </section>
    );
  };

  // a Page preset's setup, style and type, one line each: everything it would dress a new Page with
  const setupLines = (p: MyPreset): string[] => {
    const s = p.setup ?? {};
    const onOff = (on: boolean): string => t(on ? 'pageSetupOn' : 'pageSetupOff');
    return [
      p.type ? `${t('reorgTypeLabel')}: ${t(TYPE_WORD[p.type])}` : '',
      p.style ? `${t('structureStyleGuideLabel')}: ${t(STYLE_WORD[p.style])}` : '',
      s.margins ? `${t('pageSetupMargins')}: ${t(MARGIN_WORD[s.margins])}` : '',
      s.lineSpacing !== undefined ? `${t('pageSetupLineSpacing')}: ${s.lineSpacing}` : '',
      s.pageNumbers ? `${t('pageSetupNumbers')}: ${s.pageNumbers.on ? t(PLACE_WORD[s.pageNumbers.placement]) : onOff(false)}` : '',
      s.headers ? `${t('pageSetupHeaders')}: ${onOff(s.headers.on)}` : '',
      s.footers ? `${t('pageSetupFooters')}: ${onOff(s.footers.on)}` : '',
      s.face ? s.face.name : '',
      s.size !== undefined ? `${s.size} pt` : '',
    ].filter(Boolean);
  };
  const title = (onAdd ? t('myPresetComing') : t('myPresetInside')).replace('{name}', () => name);

  return createPortal(
    <div className="wz-pfs-scrim" data-preset-inside-scrim="" onKeyDown={(e) => e.stopPropagation()} onPointerDown={(e) => { e.stopPropagation(); if (e.target === e.currentTarget) onClose(); }}>
      <div ref={root} tabIndex={-1} className="wz-pfs wz-inside" role="dialog" aria-modal="true" aria-label={title} data-preset-inside="" data-preset-coming={onAdd ? '' : undefined}>
        <div className="wz-pfs-head">
          <svg className="wz-pfs-glyph" viewBox="0 0 14 14" width="14" height="14" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.1"><path d={EYE} /></svg>
          <span className="wz-pfs-title">{name}</span>
          <span className="wz-sap-kind wz-inside-kind">{line}</span>
          {project?.box?.letters && <span className="wz-inside-box" style={{ background: project.box.colour }}>{project.box.letters}</span>}
          <button type="button" className="wz-pfs-x" data-inside-x="" aria-label={t('myPresetInsideClose')} data-tip={t('myPresetInsideClose')} onClick={onClose}>×</button>
        </div>
        <div className="wz-pfs-body wz-inside-body">
          {page && (
            <>
              <div className="wz-pfs-col">
                {page.sections.length > 0 && (
                  <>
                    {head('myPresetInsideSections')}
                    <ul className="wz-pfs-list">{page.sections.map((s, at) => <Line key={at} text={s.name ?? t('myPresetUnnamed')} blank={!s.name} level={s.level} colour={s.colour} side={s.form ? t(FORM_WORD[s.form]) : undefined} />)}</ul>
                  </>
                )}
                {setupLines(page).length > 0 && (
                  <>
                    {head('pageSetupHeading')}
                    {setupLines(page).map((words, at) => <div key={at} className="wz-inside-sub" data-inside-setup="">{words}</div>)}
                  </>
                )}
              </div>
              <div className="wz-pfs-col">
                {page.rows.length > 0 && (
                  <>
                    {head('boardKindPlan')}
                    <ul className="wz-pfs-list">
                      {page.rows.map((r, at) => [
                        <Line key={at} text={r.name} level={r.level} colour={r.colour} />,
                        <ul key={`${at}-asks`} className="wz-inside-asks">{asked(r.ask, r.level)}</ul>,
                      ])}
                    </ul>
                  </>
                )}
              </div>
            </>
          )}
          {project && (
            <>
              <div className="wz-pfs-col">
                {head('myPresetInsideDocs')}
                {project.pages.map((p, i) => (
                  <section key={i} className="wz-inside-block" data-inside-page="">
                    <div className={p.name ? 'wz-psap-board' : 'wz-psap-board wz-bsap-blank'}>{p.name ?? t('myPresetUnnamedDoc')}</div>
                    {head('myPresetInsideSections')}
                    <ul className="wz-pfs-list">{p.sections.map((s, at) => <Line key={at} text={s.name ?? t('myPresetUnnamed')} blank={!s.name} level={s.level} colour={s.colour} />)}</ul>
                    {p.rows.length > 0 && (
                      <>
                        {head('boardKindPlan')}
                        <ul className="wz-pfs-list">
                          {p.rows.map((r, at) => [
                            <Line key={at} text={r.name} level={r.level} colour={r.colour} />,
                            <ul key={`${at}-asks`} className="wz-inside-asks">{asked(r.ask, r.level)}</ul>,
                          ])}
                        </ul>
                      </>
                    )}
                  </section>
                ))}
              </div>
              <div className="wz-pfs-col">
                {head('myPresetInsideBoards')}
                {project.boards.map((b, i) => projectBoard(b, i, project))}
              </div>
            </>
          )}
          {board && (
            <>
              <div className="wz-pfs-col">
                {onAdd && kindOf(board) && <div className="wz-inside-sub">{t(kindOf(board)!)}</div>}
                {onAdd && board.land && <div className="wz-inside-sub" data-inside-land="">{t('myPresetInsideLand')}</div>}
                {lanesAndKinds(board)}
              </div>
              <div className="wz-pfs-col">{head('myPresetInsideCards')}{cards(board)}</div>
            </>
          )}
        </div>
        <div className="wz-pfs-foot">
          <span className="wz-pfs-footnote">{onAdd ? t('myPresetComingNote') : ''}</span>
          <button ref={close} type="button" className={onAdd ? 'wz-pfs-btn' : 'wz-pfs-btn wz-pfs-make'} data-inside-close="" onClick={onClose}>{t(onAdd ? 'planSecCancel' : 'myPresetInsideClose')}</button>
          {onAdd && <button type="button" className="wz-pfs-btn wz-pfs-make" data-inside-add="" onClick={onAdd}>{t('myPresetAdd')}</button>}
        </div>
        <InkTip root={root} />
      </div>
    </div>,
    document.body,
  );
}

import { useEffect, useMemo, useRef, useState, type KeyboardEvent as ReactKeyboardEvent } from 'react';
import { createPortal } from 'react-dom';
import { useNavigate } from 'react-router-dom';
import type { DeskTermId } from '../../store/lexicon/terms';
import { copyText } from '../../store/clipboard';
import { flushNow, getJournalEntry } from '../../store/persistence';
import { routeForEntry } from '../../store/routeForEntry';
import { plansOn } from '../../store/plansGate';
import { openInText } from '../pageStage';
import { LEVELS, structureFacts, structureQuestions, type LevelId } from './analyzeFacts';
import { sizeAt } from '../../store/sizeAt';

// ANALYZE MY PROJECT (build step 5, the first slice; Fable, Dec 10, 7:31 am; drawings F18 and F19). A card at the top of Feedback and, on a press, a wide drawer beside the Back menu, over the page: nothing
// under it moves. NO AI is called. With AI on, "Ask" lays her question in Feedback's composer, unsent; with No AI on, "Copy My Question" copies it. NOTHING IS SAVED: where she was, her ticks and her typed
// questions last while the page is open (useAnalyzeKept), and no longer. × and Escape put her back at her caret.

export interface AnalyzeKept { page: string; level: LevelId; walked: ReadonlySet<LevelId>; asks: Partial<Record<LevelId, string>> }
const fresh = (page: string): AnalyzeKept => ({ page, level: LEVELS[0].id, walked: new Set(), asks: {} });

/** On where Plans is, like the other Plan surfaces: a theme joins when its styles for styles/47-analyze.css exist. */
export const analyzeOn = (theme: string): boolean => plansOn(theme);

/** Held by the Back menu itself, so it outlives a change of tab and ends with the page. */
export function useAnalyzeKept(page: string): [AnalyzeKept, (next: AnalyzeKept) => void] {
  const [kept, setKept] = useState<AnalyzeKept>(() => fresh(page));
  useEffect(() => { setKept((was) => (was.page === page ? was : fresh(page))); }, [page]);
  return [kept.page === page ? kept : fresh(page), setKept];
}

// the app's own padlock (Forward Lock's drawing, DrawerActions.tsx), never the emoji
const Padlock = () => <svg viewBox="0 0 16 16" width="12" height="12" fill="none" stroke="currentColor" strokeWidth="1.3"><rect x="3.5" y="7" width="9" height="7" rx="1" /><path d="M5.5 7V5a2.5 2.5 0 0 1 5 0v2" /></svg>;
const List = () => (
  <svg className="wz-an-icon" width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.2" aria-hidden="true">
    <path d="M1 3l1.2 1.2L4.4 2M6.5 3.2H13M1 7.5l1.2 1.2 2.2-2.2M6.5 7.7H13M6.5 12H13M1.5 12h2" />
  </svg>
);

/** The Plan row she was sent to, marked for a moment once the Plan has drawn it. */
function showRow(boxId: string, tries = 20): void {
  const row = document.querySelector(`[data-plan-row="${CSS.escape(boxId)}"]`);
  if (!row) { if (tries > 0) window.setTimeout(() => showRow(boxId, tries - 1), 60); return; }
  row.scrollIntoView({ block: 'nearest' });
  row.setAttribute('data-an-found', '');
  window.setTimeout(() => row.removeAttribute('data-an-found'), 2400);
}

interface Props {
  t: (k: DeskTermId) => string;
  entryId: string;
  noAi: boolean;
  /** Revise or Publish: the last three levels are open */
  late: boolean;
  /** she is in Draft (the lock line says so) */
  inDraft: boolean;
  /** the Back menu is open: the drawer goes when it does */
  menuOpen: boolean;
  kept: AnalyzeKept;
  onKeep: (next: AnalyzeKept) => void;
  onAsk: (text: string) => void;
  onShowPlan: () => void;
}

export function AnalyzeProject({ t, entryId, noAi, late, inDraft, menuOpen, kept, onKeep, onAsk, onShowPlan }: Props) {
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [place, setPlace] = useState<{ top: number; right: number; width: number; height: number } | null>(null);
  const [copied, setCopied] = useState<'yes' | 'no' | null>(null);
  const root = useRef<HTMLDivElement | null>(null);
  const card = useRef<HTMLButtonElement | null>(null);
  const caret = useRef<{ in: HTMLElement; at: Range } | null>(null);

  const at = LEVELS.findIndex((l) => l.id === kept.level);
  // a late level she stood on in Revise is not shown once she is back in Draft
  const level = LEVELS[at].late && !late ? LEVELS[0] : LEVELS[at];
  const index = LEVELS.indexOf(level);
  const structure = level.id === 'structure';
  const facts = useMemo(() => (open && structure ? structureFacts(entryId) : null), [open, structure, entryId]);
  const question = kept.asks[level.id] ?? '';
  const next = LEVELS.slice(index + 1).find((l) => late || !l.late) ?? null;
  const prev = index > 0 ? LEVELS[index - 1] : null;

  const close = (toCaret: boolean): void => {
    setOpen(false);
    const was = caret.current;
    caret.current = null;
    if (!toCaret) return;
    if (!was || !was.in.isConnected) { card.current?.focus({ preventScroll: true }); return; }
    was.in.focus({ preventScroll: true });
    if (!was.at.startContainer.isConnected) return;
    const sel = window.getSelection();
    sel?.removeAllRanges();
    sel?.addRange(was.at);
  };

  const openIt = (): void => {
    const sel = window.getSelection();
    const node = sel && sel.rangeCount ? sel.getRangeAt(0).startContainer : null;
    const editor = (node instanceof Element ? node : node?.parentElement)?.closest<HTMLElement>('[contenteditable="true"]') ?? null;
    caret.current = editor && sel ? { in: editor, at: sel.getRangeAt(0).cloneRange() } : null;
    flushNow();
    setCopied(null);
    setOpen(true);
  };

  useEffect(() => { if (!menuOpen) setOpen(false); }, [menuOpen]);

  useEffect(() => {
    if (!open) return;
    const measure = (): void => {
      const menu = card.current?.closest('.wz-tutor-panel')?.getBoundingClientRect();
      if (!menu) return;
      // a window with no room beside the menu: the drawer takes the window, and its × gives the menu back
      if (menu.left < 520) { setPlace({ top: 8, right: 8, width: window.innerWidth - 16, height: window.innerHeight - 16 }); return; }
      setPlace({ top: Math.round(menu.top), right: Math.round(window.innerWidth - menu.left), width: Math.round(Math.min(sizeAt(window.innerWidth, 694, 870), menu.left - 92)), height: Math.round(menu.height) });
    };
    measure();
    const key = (e: KeyboardEvent): void => { if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); close(true); } };
    // a press on the page or the desk puts the drawer away; a press in the Back menu is the menu's own
    const press = (e: PointerEvent): void => {
      const on = e.target as Element | null;
      if (on && !root.current?.contains(on) && !on.closest('.wz-tutor-panel')) setOpen(false);
    };
    window.addEventListener('resize', measure);
    window.addEventListener('keydown', key, true);
    window.addEventListener('pointerdown', press, true);
    return () => { window.removeEventListener('resize', measure); window.removeEventListener('keydown', key, true); window.removeEventListener('pointerdown', press, true); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  const go = (to: LevelId, walkedFrom?: LevelId): void => {
    setCopied(null);
    onKeep({ ...kept, level: to, walked: walkedFrom ? new Set([...kept.walked, walkedFrom]) : kept.walked });
  };
  const send = (): void => {
    const text = question.trim();
    if (!text) return;
    if (noAi) { void copyText(text).then((ok) => setCopied(ok ? 'yes' : 'no')); return; }
    close(false);
    onAsk(text);
  };
  const toRow = (boxId: string): void => { close(false); onShowPlan(); showRow(boxId); };
  const toPart = (id: string): void => {
    close(false);
    flushNow();
    openInText(id);
    const e = getJournalEntry(id);
    if (e) navigate(routeForEntry(e));
  };
  const count = (key: string, n: number, one: DeskTermId, many: DeskTermId, warn: boolean, shown = n) => (
    <div className="wz-an-count" data-an-count={key} data-an-warn={warn && n > 0 ? '' : undefined}>
      <b>{n}</b>
      <span>{t(n === 1 ? one : many).replace('{w}', String(shown))}</span>
    </div>
  );
  const questions = facts ? structureQuestions(t, facts) : [];
  const name = t('analyzeName');

  return (
    <>
      <button ref={card} type="button" className="wz-an-card" data-analyze-card="" aria-haspopup="dialog" aria-expanded={open}
        onMouseDown={(e) => e.preventDefault()} onClick={() => (open ? close(true) : openIt())}>
        <span className="wz-an-card-name"><List />{name}</span>
        <span className="wz-an-card-line">{t('analyzeCardLine')}</span>
      </button>
      {open && place && createPortal(
        <div ref={root} className="wz-an" role="dialog" aria-label={name} data-analyze="" data-analyze-level={level.id} style={place}
          onKeyDown={(e: ReactKeyboardEvent) => e.stopPropagation()}>
          <nav className="wz-an-side">
            <p className="wz-an-title"><List />{name}</p>
            <p className="wz-an-over">{t('analyzeOrder')}</p>
            {LEVELS.map((l, i) => {
              const locked = !!l.late && !late;
              const here = l.id === level.id;
              const walked = kept.walked.has(l.id) && !here && !locked;
              return (
                <button key={l.id} type="button" className="wz-an-level" data-an-level={l.id} disabled={locked} aria-current={here ? 'step' : undefined} data-an-walked={walked ? '' : undefined} onClick={() => go(l.id)}>
                  <span className="wz-an-mark" aria-hidden="true">{locked ? <Padlock /> : here ? '■' : walked ? '✓' : i + 1}</span>
                  <span data-an-name="">{t(l.name)}</span>
                </button>
              );
            })}
            {!late && <p className="wz-an-locked" data-an-locked="">{t('analyzeLocked')}{inDraft ? ` ${t('analyzeInDraft')}` : ''}</p>}
          </nav>
          <div className="wz-an-main">
            <div className="wz-an-top">
              <span data-an-of="">{t('analyzeLevelOf').replace('{n}', String(index + 1)).replace('{m}', String(LEVELS.length))}</span>
              {structure && <span className="wz-an-by">{t('analyzeCounted')}</span>}
              <button type="button" className="wz-an-x" data-an-close="" aria-label={t('analyzeClose')} title={t('analyzeClose')} onClick={() => close(true)}>×</button>
            </div>
            <div className="wz-an-scroll">
              <h2 className="wz-an-head" data-an-head="">{structure ? t('analyzeStructureHead') : t(level.name)}</h2>
              {facts && (
                <>
                  <p className="wz-an-over">{t('analyzeShows')}</p>
                  <div className="wz-an-counts">
                    {count('rows', facts.rows, 'analyzeRowsOne', 'analyzeRowsMany', false)}
                    {count('parts', facts.parts, 'analyzePartsOne', 'analyzePartsMany', false, facts.written)}
                    {count('bare', facts.bare.length, 'analyzeBareOne', 'analyzeBareMany', true)}
                    {count('stray', facts.stray.length, 'analyzeStrayOne', 'analyzeStrayMany', true)}
                  </div>
                </>
              )}
              {questions.length > 0 && (
                <>
                  <p className="wz-an-over" data-an-qhead="">{t(noAi ? 'analyzeQuestionsOff' : 'analyzeQuestions')}</p>
                  <ol className="wz-an-questions">{questions.map((q) => <li key={q} data-an-q="">{q}</li>)}</ol>
                </>
              )}
              <section className="wz-an-yours">
                <div className="wz-an-yours-top">
                  <b data-an-yours="">{t('analyzeYours')}</b>
                  <span data-an-says="">{t(noAi ? 'analyzeCircleLater' : 'analyzeBest')}</span>
                </div>
                <div className="wz-an-yours-row">
                  <input type="text" className="wz-an-field" data-an-field="" value={question} placeholder={t('analyzePlaceholder')} aria-label={t('analyzeYours')}
                    onChange={(e) => { setCopied(null); onKeep({ ...kept, level: level.id, asks: { ...kept.asks, [level.id]: e.target.value } }); }}
                    onKeyDown={(e) => { if (e.key === 'Enter' && !e.nativeEvent.isComposing) { e.preventDefault(); send(); } }} />
                  <button type="button" className="wz-an-solid" data-an-send="" disabled={!question.trim()} onClick={send}>
                    {t(!noAi ? 'analyzeAsk' : copied === 'yes' ? 'analyzeCopied' : copied === 'no' ? 'analyzeCopyFailed' : 'analyzeCopy')}
                  </button>
                </div>
              </section>
              {facts && (
                <div className="wz-an-go">
                  <span className="wz-an-over">{t('analyzeGoTo')}</span>
                  {facts.bare[0] && facts.bare[0].title && <button type="button" data-an-go="row" title={facts.bare[0].title} onClick={() => toRow(facts.bare[0].boxId)}>{facts.bare[0].title}</button>}
                  {facts.stray[0] && <button type="button" data-an-go="part" title={facts.stray[0].name} onClick={() => toPart(facts.stray[0].id)}>{facts.stray[0].name}</button>}
                  <button type="button" data-an-go="plan" onClick={() => { close(false); onShowPlan(); }}>{t('analyzeOpenPlan')}</button>
                </div>
              )}
            </div>
            <div className="wz-an-foot">
              {prev && <button type="button" className="wz-an-prev" data-an-prev="" aria-label={t('analyzePrevious')} title={t('analyzePrevious')} onClick={() => go(prev.id)}>←</button>}
              {next && <button type="button" className="wz-an-solid wz-an-next" data-an-next="" onClick={() => go(next.id, level.id)}>{t('analyzeNext').replace('{level}', () => t(next.name))}</button>}
            </div>
          </div>
        </div>,
        document.body,
      )}
    </>
  );
}

import { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useDeskLexicon, type DeskTermId } from '../store/deskLexicon';
import { useTheme } from '../store/theme';
import { PRESET_NOTES, STRUCTURE_NOTES, type PresetNote } from './presetNotes';
import { guideTree, walk, factsOf, kindOf, BLANK, NOT_SURE, type GuideAnswer, type GuideLanding, type GuidePick } from './presetGuide';
import { PLAN_PRESETS } from './backMenu/planPresets';
import { AnswerArt, pictureOfAnswer } from './doors/doorArt';
import { ShapeMark, structureMark, presetMark } from './doors/shapeMarks';
import { TILE_HINT, projectTree } from './projects/projectGuide';
import { ItMakes, ProjectLandingCard, ProjectNote, makesOfNode } from './projects/ProjectGuideViews';
import { useHeldTop } from './holdTop';

// THE GUIDE, ITS PANEL (PRESETS-B, Nov 25; the brief guide-brief-nov24.md). Its own small panel over the dimmed room: three questions at most, one press each, Back at every step, Esc closes; it ends on one preset, one alternative and "Just Start Blank".
// The LOGIC is presetGuide.ts (a fixed table: no model, the same answers give the same result); this file is the press-by-press flow in the door cards' dress (Nov 28, part 2: Arbor's olive alcove, Flux's diagnostic bar, Machina's intake with 1-9;
// the dress itself is styles/21-presets-guide.css; the pictures doors/doorArt.tsx; the marks doors/shapeMarks.tsx). LAWS: it NEVER opens itself (a host mounts it behind a press); NOTHING is stored (its state is local to this mount: no storage, no sync key, no draft); pressing Back or Close writes nothing (the host's
// `onStart` is the only way out that writes, and it is the host's); Esc closes it and focus RETURNS to what opened it; reduced motion means it simply appears (no slide: `data-still`).
export interface GuidePanelProps {
  /** Start: do this pick (the host makes the Doc and calls startGuide: presetGuideActs.ts). The pick's `kind` is `kindOf(pick)`. Blank is `BLANK`. */
  onStart: (pick: GuidePick) => void;
  /** Start guided: the same Start, then the walk over its Plan at step 1 (reorg/walk/). Offered only for a pick that has a Plan; absent, there is only Start. */
  onStartGuided?: (pick: GuidePick) => void;
  onClose: () => void;
  /** The door that opened this panel: focus returns to it on close. */
  returnFocusTo?: HTMLElement | null;
  /** THE PROJECTS GUIDE (reorg/projects/): this same panel over the Projects table. Present, `onStart` is never called: a type or an empty Project is the host's to make. */
  projects?: { onStart: (typeId: string, structure: string | null, pilot?: string | null) => void; onEmpty: () => void; /** her Project presets, under the types (PRESETS-B; absent = no such door) */ mine?: { count: number; open: () => void } };
}

type Variant = 'librarian' | 'diagnostic' | 'intake';
const NOTE_LINES: readonly { part: 'line' | 'does' | 'eg' | 'names' | 'must' | 'credit'; label: DeskTermId | null }[] = [
  { part: 'line', label: null }, { part: 'does', label: null }, { part: 'eg', label: 'reorgPreNoteEg' }, { part: 'names', label: 'reorgPreNoteNames' }, { part: 'must', label: null }, { part: 'credit', label: 'reorgPreNoteCredit' },
];
const pad = (n: number) => String(n).padStart(2, '0');
// the door a Flux plate says it came through, and that door's channel
const PLATE_DOOR: Readonly<Record<string, { word: DeskTermId; channel: number }>> = {
  story: { word: 'doorStory', channel: 2 }, script: { word: 'doorScript', channel: 3 }, paper: { word: 'doorPaper', channel: 4 }, work: { word: 'doorWork', channel: 5 }, blank: { word: 'doorBlank', channel: 1 },
};
// Arbor's scratch rule under a question
const ScratchRule = () => (
  <svg className="guide-scratch" viewBox="0 0 160 10" width="160" height="10" fill="none" stroke="currentColor" strokeWidth="1" strokeLinecap="round" aria-hidden="true">
    <path d="M4 6 C20 3 34 8 52 5.5 C62 4.2 70 5.5 76 5" /><path d="M84 5 C94 6 106 3.6 122 5.4 C136 6.8 146 4 156 4.8" /><circle cx="80" cy="5" r="1.8" fill="currentColor" stroke="none" />
  </svg>
);

// a *starred* span in a note's word is italic (a book's title in a credit), as PresetNote.tsx draws it
const emph = (s: string) => s.split(/(\*[^*]+\*)/).map((p, i) => (/^\*[^*]+\*$/.test(p) ? <em key={i}>{p.slice(1, -1)}</em> : p));

// THE WALK AHEAD (the Wrizors' frame, state A): the Plan's steps as marks under their headings, before anything is made
function WalkAhead({ structure, t }: { structure: string; t: (k: DeskTermId) => string }) {
  const rows = PLAN_PRESETS.find((p) => p.id === structure)?.rows ?? [];
  const groups: { name: string; steps: number }[] = [];
  rows.forEach((r, i) => {
    if (!r.depth && rows[i + 1]?.depth) { groups.push({ name: t(r.title), steps: 0 }); return; }
    if (!groups.length || (!r.depth && groups[groups.length - 1].name)) groups.push({ name: '', steps: 0 });
    groups[groups.length - 1].steps += 1;
  });
  return (
    <div className="guide-ahead" data-guide-ahead="">
      <div className="guide-ahead-head">{t('guideWalkAhead')}</div>
      <div className="guide-ahead-row" aria-hidden="true">
        {groups.map((g, i) => (
          <div key={i} className="guide-ahead-group" style={{ flexGrow: g.steps }}>
            <div className="guide-ahead-pips">{Array.from({ length: g.steps }, (_, k) => <i key={k} />)}</div>
            {g.name && <div>{g.name}</div>}
          </div>
        ))}
      </div>
    </div>
  );
}

export function GuidePanel({ onStart, onStartGuided, onClose, returnFocusTo, projects }: GuidePanelProps) {
  const { t } = useDeskLexicon();
  const theme = useTheme();
  const variant: Variant = theme === 'plateau' ? 'librarian' : theme === 'flux' ? 'diagnostic' : 'intake';
  const [path, setPath] = useState<string[]>([]);
  const [more, setMore] = useState(false);
  const [notSure, setNotSure] = useState(false);
  const [note, setNote] = useState<'pick' | null>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  useHeldTop(rootRef);
  const openerRef = useRef<HTMLElement | null>(null);
  const tree = useMemo(() => (projects ? projectTree() : guideTree()), []);
  const [rested, setRested] = useState<string | null>(null);   // the Projects guide: the type whose "It Makes" shows while she rests on its answer
  const step = notSure ? null : walk(path, undefined, tree);
  const landing: GuideLanding | null = notSure ? NOT_SURE : step && step.kind === 'landing' ? step.landing : null;
  const said = step && step.kind === 'landing' ? step.said : [];
  const still = true;   // the Guide never slides: reduced motion means it simply appears, and a cut is the same for everyone (the brief: "reduced motion means it simply appears")
  const q = step && step.kind === 'question' ? step : null;
  const stepKey = notSure ? 'blank' : landing ? 'landing' : String(path.length);
  const first = path.length === 0;
  const shown: readonly GuideAnswer[] = q ? (first && more ? [...q.question.answers, ...q.question.more] : q.question.answers) : [];
  const picture = pictureOfAnswer(path[0] ?? '');
  const makes = projects ? [...new Set(shown.map((a) => makesOfNode(a.next)).filter((id): id is string => !!id))] : [];

  // focus: remember what opened this, give it back on close; Esc closes (and nothing else hears it)
  useEffect(() => {
    openerRef.current = returnFocusTo ?? (document.activeElement as HTMLElement | null) ?? null;
    return () => { const el = openerRef.current; if (el && el.isConnected) el.focus(); };
  }, []);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') { e.stopPropagation(); e.preventDefault(); onClose(); } };
    document.addEventListener('keydown', onKey, true);
    return () => document.removeEventListener('keydown', onKey, true);
  }, [onClose]);
  // each new step lands its first answer (or the landing's Start) under focus: a keyboard writer never has to hunt for it
  useEffect(() => {
    const first = rootRef.current?.querySelector<HTMLElement>('[data-guide-option], [data-guide-start], [data-guide-note-back]');
    first?.focus();
  }, [stepKey, more, note]);

  const choose = (a: GuideAnswer) => { setPath((p) => [...p, a.id]); setNote(null); };
  const back = () => {
    if (note) { setNote(null); return; }
    if (notSure) { setNotSure(false); return; }
    if (path.length) setPath((p) => p.slice(0, -1));
  };
  const keys = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp' && e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
    const items = [...e.currentTarget.querySelectorAll<HTMLElement>('[data-guide-option]')];
    const at = items.indexOf(document.activeElement as HTMLElement);
    if (at < 0) return;
    const here = items[at];
    const column = items.filter((el) => el.offsetLeft === here.offsetLeft);
    const upDown = e.key === 'ArrowDown' || e.key === 'ArrowUp';
    const step = e.key === 'ArrowDown' || e.key === 'ArrowRight' ? 1 : -1;
    const next = (upDown ? column[column.indexOf(here) + step] : undefined) ?? items[Math.max(0, Math.min(items.length - 1, at + step))];
    if (next) { e.preventDefault(); next.focus(); }
  };

  const srLine = note ? t('guideKicker') : landing ? t('guideLandingSr') : q ? t('guideOpenedSr').replace('{n}', String(q.asked)).replace('{total}', String(q.of)).replace('{question}', t(q.question.word)) : '';
  const nameOf = (p: GuidePick): string => {
    const f = factsOf(p);
    if (!f.presetLabel) return t('guideBlank');
    return f.structureName ? t('guideWith').replace('{preset}', f.presetLabel).replace('{structure}', t(f.structureName)) : f.presetLabel;
  };
  const noteOf = (p: GuidePick): { name: string; note: PresetNote }[] => {
    const out: { name: string; note: PresetNote }[] = [];
    const f = factsOf(p);
    const pn = p.preset ? PRESET_NOTES[p.preset] : undefined;
    if (pn && f.presetLabel) out.push({ name: f.presetLabel, note: pn });
    const sn = p.structure ? STRUCTURE_NOTES[p.structure as keyof typeof STRUCTURE_NOTES] : undefined;
    if (sn && f.structureName) out.push({ name: t(f.structureName), note: sn });
    return out;
  };

  // HER KEYS STAY IN THE PANEL. A door that lives in a pop-out (the Docs panel) would be shut by any key heard from outside it (Cascade.tsx shuts on a keydown that did not start inside itself), taking the Guide with it: so nothing leaves this panel,
  // and Tab goes round inside it (it is a modal: the page behind is not hers to type on until it closes). Esc is the capture listener's above.
  const hold = (e: React.KeyboardEvent) => {
    e.stopPropagation();
    // Machina's intake answers to 1-9 (its tiles carry the numbers)
    if (variant === 'intake' && q && /^[1-9]$/.test(e.key) && !e.ctrlKey && !e.metaKey && !e.altKey) {
      const a = shown[Number(e.key) - 1];
      if (a) { e.preventDefault(); choose(a); }
      return;
    }
    if (e.key !== 'Tab') return;
    const items = [...(rootRef.current?.querySelectorAll<HTMLElement>('button:not([disabled])') ?? [])];
    if (!items.length) return;
    const at = items.indexOf(document.activeElement as HTMLElement);
    const to = e.shiftKey ? (at <= 0 ? items.length - 1 : -1) : (at < 0 || at === items.length - 1 ? 0 : -1);
    if (to >= 0) { e.preventDefault(); items[to].focus(); }
  };

  // ---- the header: the theme's name for the Guide, and where she is (three leaves, three nodes, or Machina's count)
  const of = q ? q.of : said.length;
  const lit = q ? q.asked : said.length;
  const head = (
    <div className="guide-top" data-guide-head={variant}>
      <span className="guide-top-name">{projects ? t('guideProjHead') : t('nwNotSure')}</span>
      {variant === 'intake'
        ? <span className="guide-top-count">{q ? `${pad(q.asked)} / ${pad(q.of)}` : t('guideHeadResult')}</span>
        : <span className="guide-marks" aria-hidden="true">{Array.from({ length: of }, (_, i) => <i key={i} data-lit={i < lit} />)}</span>}
    </div>
  );
  const art = (id: Parameters<typeof AnswerArt>[0]['id']) => <AnswerArt id={id} theme={theme} />;

  // ---- the three bodies
  let body;
  if (projects && landing) {
    body = note && landing.project
      ? <ProjectNote typeId={landing.project} t={t} onBack={() => setNote(null)} onClose={onClose} />
      : <ProjectLandingCard landing={landing} said={said} t={t} theme={theme} onStart={projects.onStart} onEmpty={projects.onEmpty} onWhy={() => setNote('pick')} onBack={back} onClose={onClose} />;
  } else if (note && landing) {
    const notes = noteOf(landing.pick);
    body = (
      <div className="guide-step" key="note" data-still="true" data-guide-view="note">
        {notes.map((n) => (
          <div key={n.name} className="guide-note" data-guide-note={n.name}>
            <h2 className="guide-note-name">{n.name}</h2>
            {NOTE_LINES.map(({ part, label }) => {
              const k = n.note[part];
              if (!k) return null;
              return <p key={part} className="guide-note-line" data-note-part={part}>{label && <><strong>{t(label)}</strong>{': '}</>}{part === 'line' ? <strong>{emph(t(k))}</strong> : emph(t(k))}</p>;
            })}
          </div>
        ))}
        <div className="guide-foot"><button type="button" className="guide-back" data-guide-note-back onClick={() => setNote(null)}>{t('guideNoteBack')}</button><button type="button" className="guide-close" data-guide-close onClick={onClose}>{t('guideClose')}</button></div>
      </div>
    );
  } else if (landing) {
    const f = factsOf(landing.pick);
    const hasNote = noteOf(landing.pick).length > 0;
    const parts = f.parts === 1 ? t('guidePartsOne') : t('guidePartsMany');
    const rows = f.planRows === 1 ? t('guidePlanRowsOne') : t('guidePlanRowsMany');
    const facts = [f.parts ? parts.replace('{n}', String(f.parts)) : '', f.planRows ? rows.replace('{n}', String(f.planRows)) : ''].filter(Boolean).join(' · ');
    const writing = () => onStart(landing.pick);
    const guided = !!onStartGuided && !!landing.pick.structure;
    const own = structureMark(landing.pick.structure);
    // the plate's picture: Machina draws the shape (the Plan's, else the preset's; none drawn, none shown), Arbor and Flux the answer's picture
    const shape = own ?? presetMark(landing.pick.preset);
    const plateArt = variant === 'intake' ? (shape ? <ShapeMark name={shape} theme={theme} size={54} /> : null) : art(landing.blank ? 'blank' : picture);
    const door = PLATE_DOOR[landing.blank ? 'blank' : picture] ?? PLATE_DOOR.story;
    const altRow = (pick: GuidePick) => {
      const mark = structureMark(pick.structure) ?? presetMark(pick.preset);
      return (
        <>
          {variant !== 'intake' && <span className="guide-or-art" aria-hidden="true">{art(picture)}</span>}
          {variant === 'intake' && <span className="guide-or-art" aria-hidden="true">{mark && <ShapeMark name={mark} theme={theme} size={16} />}</span>}
          <span className="guide-or-name">{nameOf(pick)}</span>
          {variant !== 'intake' && mark && <span className="guide-or-mark" aria-hidden="true"><ShapeMark name={mark} theme={theme} size={16} /></span>}
        </>
      );
    };
    body = (
      <div className="guide-step" key={landing.blank ? 'blank' : 'landing'} data-still="true" data-guide-view="landing">
        {said.length > 0 && <p className="guide-said" data-guide-said="">{t('guideYouSaid').replace('{said}', said.map((w) => t(w)).join(' · '))}</p>}
        <div className="guide-card" data-guide-pick={landing.blank ? 'blank' : landing.pick.preset ?? ''} data-guide-structure={landing.pick.structure ?? ''}>
          {variant === 'diagnostic' && <div className="guide-plate-bar" aria-hidden="true"><span>{t(door.word)}</span><span>{t('doorChannel').replace('{n}', pad(door.channel))}</span></div>}
          <div className="guide-plate">
            {plateArt && <span className="guide-plate-art" data-guide-plate-art="" aria-hidden="true">{plateArt}</span>}
            {landing.blank ? (
              <div className="guide-plate-text"><p className="guide-card-line">{t('guideBlankLine')}</p></div>
            ) : (
              <div className="guide-plate-text">
                <div className="guide-card-name">{f.presetLabel ?? t('guideBlank')}</div>
                {f.structureName && (
                  <div className="guide-with">
                    {variant !== 'intake' && own && <span className="guide-with-mark" aria-hidden="true"><ShapeMark name={own} theme={theme} size={14} /></span>}
                    <span>{t('guideWithPlan').replace('{structure}', t(f.structureName))}</span>
                  </div>
                )}
                <div className="guide-card-facts"><span>{facts}</span></div>
              </div>
            )}
            {!landing.blank && hasNote && <button type="button" className="guide-why" data-guide-why aria-label={t('reorgPreNoteLabel').replace('{name}', nameOf(landing.pick))} onClick={() => setNote('pick')}>?</button>}
          </div>
          {guided && <WalkAhead structure={landing.pick.structure as string} t={t} />}
          <div className="guide-card-act">
            {landing.blank ? (
              <button type="button" className="guide-start" data-guide-start onClick={() => onStart(BLANK)}>{t('guideStart')}</button>
            ) : guided ? (
              <>
                <button type="button" className="guide-start" data-guide-start data-guide-guided data-guide-kind={kindOf(landing.pick)} onClick={() => onStartGuided?.(landing.pick)}>{t('guideStartGuided')}</button>
                <button type="button" className="guide-start-small" data-guide-start-writing onClick={writing}>{t('guideStartWriting')}</button>
                <span className="guide-card-enter">{t('guideEnterGuided')}</span>
              </>
            ) : (
              <button type="button" className="guide-start" data-guide-start data-guide-kind={kindOf(landing.pick)} onClick={writing}>{t('guideStart')}</button>
            )}
          </div>
        </div>
        {!landing.blank && <div className="guide-or-head">{t('guideOr')}</div>}
        {landing.alt && (
          <div className="guide-or" data-guide-alt={landing.alt.preset ?? ''}>
            {altRow(landing.alt)}
            <button type="button" className="guide-start-small" data-guide-start-alt onClick={() => onStart(landing.alt as GuidePick)}>{t('guideStart')}</button>
          </div>
        )}
        {!landing.blank && (
          <div className="guide-or" data-guide-blank="">
            <span className="guide-or-art" aria-hidden="true">{variant === 'intake' ? <ShapeMark name="blank" theme={theme} size={16} /> : art('blank')}</span>
            <span className="guide-or-name">{t('guideBlank')}</span>
            <button type="button" className="guide-start-small" data-guide-start-blank onClick={() => onStart(BLANK)}>{t('guideStart')}</button>
          </div>
        )}
        <div className="guide-foot"><button type="button" className="guide-back" data-guide-back onClick={back}>{t('guideBack')}</button><button type="button" className="guide-close" data-guide-close onClick={onClose}>{t('guideClose')}</button></div>
      </div>
    );
  } else if (q) {
    body = (
      <div className="guide-step" key={stepKey} data-still="true" data-guide-view="question" data-guide-question={q.question.id}>
        <h2 className="guide-q">{t(q.question.word)}</h2>
        {variant === 'librarian' && <ScratchRule />}
        {first && variant !== 'intake' && <p className="guide-nothing">{t('guideNothingKept')}</p>}
        <div className="guide-answers" role="group" aria-label={t(q.question.word)} data-count={shown.length} data-pictures={first} onKeyDown={keys}>
          {shown.map((a, i) => (
            <button key={a.id} type="button" className="guide-ans" data-guide-option={a.id} aria-keyshortcuts={variant === 'intake' && i < 9 ? String(i + 1) : undefined} onClick={() => { setRested(null); choose(a); }}
              {...(projects ? { onPointerEnter: () => setRested(makesOfNode(a.next)), onFocus: () => setRested(makesOfNode(a.next)) } : {})}>
              {variant === 'diagnostic' && <span className="guide-ans-code" aria-hidden="true">{`[${pad(i + 1)}]`}</span>}
              {variant === 'intake' && i < 9 && <span className="guide-ans-num" aria-hidden="true">{i + 1}</span>}
              {first && <span className="guide-ans-art" data-guide-art="" aria-hidden="true">{art(pictureOfAnswer(a.id))}</span>}
              <span className="guide-ans-word">{t(a.word)}</span>
              {projects && first && TILE_HINT[a.id] && <span className="guide-ans-hint" data-guide-hint="">{t(TILE_HINT[a.id])}</span>}
            </button>
          ))}
        </div>
        {makes.length > 0 && <div className="guide-makes-all">{makes.map((id) => <ItMakes key={id} typeId={id} t={t} kept={id !== rested} />)}</div>}
        {first && projects?.mine && (
          <button type="button" className="wz-doors-more wz-doors-mine wz-guide-mine" data-guide-mine="" onClick={projects.mine.open}>
            <span>{t('myPresets')}</span><span data-mine-count="">{projects.mine.count}</span>
          </button>
        )}
        <div className="guide-foot">
          {!first && <button type="button" className="guide-back" data-guide-back onClick={back}>{t('guideBack')}</button>}
          {first && !more && q.question.more.length > 0 && <button type="button" className="guide-else" data-guide-more aria-expanded="false" onClick={() => setMore(true)}>{t('guideSomethingElse')}</button>}
          {first && <button type="button" className="guide-else" data-guide-not-sure onClick={() => setNotSure(true)}>{t('guideNotSure')}</button>}
          <button type="button" className="guide-close" data-guide-close onClick={onClose}>{t('guideClose')}</button>
        </div>
      </div>
    );
  } else {
    body = null;
  }

  return createPortal(
    <div className="help-backdrop guide-backdrop" role="presentation" onClick={onClose} onKeyDown={hold}>
      <div ref={rootRef} tabIndex={-1} className={`guide-panel guide-${variant}`} role="dialog" aria-modal="true" aria-label={t(projects ? 'guideProjHead' : 'guideDialogLabel')} data-guide="" data-guide-kind-of={projects ? 'projects' : 'pages'} data-guide-theme={variant} data-still={still ? 'true' : 'false'} onClick={(e) => e.stopPropagation()}>
        <div className="guide-sr" role="status" aria-live="polite">{srLine}</div>
        {head}
        {body}
      </div>
    </div>,
    document.body,
  );
}

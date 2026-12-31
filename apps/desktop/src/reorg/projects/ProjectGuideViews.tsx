import type { ReactNode } from 'react';
import type { DeskTermId } from '../../store/deskLexicon';
import { PRESETS } from '../docKinds';
import { ShapeMark, presetMark, structureMark } from '../doors/shapeMarks';
import type { GuideLanding, GuideNode } from '../presetGuide';
import { projectType, type ProjectType } from './projectTypes';
import './projectTypesGate';

// THE PROJECTS GUIDE'S OWN VIEWS inside the Guide's panel (components shared with the Pages Guide: reorg/GuidePanel.tsx draws the shell, the questions, the dress and the keys; Fable, Nov 30, 5:50 pm: "reuse the Pages guide's
// parts; don't copy them"). Here: "It Makes" (a type's Pages and Boards by name), the landing card with its "?", "Or" rows and Start. The classes are the Guide's own, so each theme dresses them as it dresses the Pages Guide.

type T = (k: DeskTermId) => string;
const pageNames = (type: ProjectType, t: T): string[] => type.pages.map((p) => (p.name ? t(p.name) : PRESETS.find((x) => x.id === p.preset)?.label ?? ''));
const markOf = (type: ProjectType, structure: string | null) => structureMark(type.plan?.structure ?? structure) ?? presetMark(type.pages.find((p) => p.preset)?.preset ?? null);

/** "It Makes": the Pages, then the Boards, by name. */
export function ItMakes({ typeId, t, kept }: { typeId: string; t: T; /** laid out but not shown: the room of the longest list is kept, so that the window never changes its height as she moves between the answers (Nick, Dec 31) */ kept?: boolean }): ReactNode {
  const type = projectType(typeId);
  if (!type) return null;
  return (
    <div className="guide-makes" {...(kept ? { 'data-kept': '', 'aria-hidden': true } : { 'data-guide-makes': type.id })}>
      <span className="guide-makes-label">{t('doorItMakes')}</span>
      <span className="guide-makes-list">
        {pageNames(type, t).map((name) => <span key={`p-${name}`} className="guide-makes-item" data-makes="page">{name}</span>)}
        {type.boards.map((b) => <span key={`b-${b.name}`} className="guide-makes-item" data-makes="board">{t(b.name)}</span>)}
      </span>
    </div>
  );
}

/** What resting on an answer shows: only an answer that lands at once has something to make. */
export const makesOfNode = (node: GuideNode): string | null => (node.kind === 'landing' ? node.landing.project ?? null : null);

export function ProjectLandingCard({ landing, said, t, theme, onStart, onEmpty, onWhy, onBack, onClose }: {
  landing: GuideLanding; said: readonly DeskTermId[]; t: T; theme: string;
  onStart: (typeId: string, structure: string | null, pilot?: string | null) => void; onEmpty: () => void; onWhy: () => void; onBack: () => void; onClose: () => void;
}): ReactNode {
  const type = projectType(landing.project);
  const alt = projectType(landing.altProject);
  const structure = landing.pick.structure;
  const mark = type ? markOf(type, structure) : null;
  return (
    <div className="guide-step" key={landing.blank ? 'blank' : 'landing'} data-still="true" data-guide-view="landing">
      {said.length > 0 && <p className="guide-said" data-guide-said="">{t('guideYouSaid').replace('{said}', said.map((w) => t(w)).join(' · '))}</p>}
      <div className="guide-card" data-guide-pick={landing.blank ? 'blank' : type?.id ?? ''} data-guide-structure={structure ?? ''}>
        <div className="guide-plate">
          {mark && <span className="guide-plate-art" data-guide-plate-art="" aria-hidden="true"><ShapeMark name={mark} theme={theme} size={54} /></span>}
          <div className="guide-plate-text">
            {landing.blank || !type ? <><div className="guide-card-name">{t('guideProjEmpty')}</div><p className="guide-card-line">{t('guideProjEmptyLine')}</p></> : <div className="guide-card-name">{t(type.word)}</div>}
          </div>
          {!landing.blank && type && <button type="button" className="guide-why" data-guide-why aria-label={t('reorgPreNoteLabel').replace('{name}', t(type.word))} onClick={onWhy}>?</button>}
        </div>
        {!landing.blank && type && <ItMakes typeId={type.id} t={t} />}
        <div className="guide-card-act">
          <button type="button" className="guide-start" data-guide-start onClick={() => (landing.blank || !type ? onEmpty() : onStart(type.id, structure, landing.pick.preset))}>{t('guideStart')}</button>
        </div>
      </div>
      {!landing.blank && <div className="guide-or-head">{t('guideOr')}</div>}
      {alt && (
        <div className="guide-or" data-guide-alt={alt.id}>
          <span className="guide-or-name">{t(alt.word)}</span>
          <button type="button" className="guide-start-small" data-guide-start-alt onClick={() => onStart(alt.id, null)}>{t('guideStart')}</button>
        </div>
      )}
      {!landing.blank && (
        <div className="guide-or" data-guide-blank="">
          <span className="guide-or-name">{t('guideProjEmpty')}</span>
          <button type="button" className="guide-start-small" data-guide-start-blank onClick={onEmpty}>{t('guideStart')}</button>
        </div>
      )}
      <div className="guide-foot"><button type="button" className="guide-back" data-guide-back onClick={onBack}>{t('guideBack')}</button><button type="button" className="guide-close" data-guide-close onClick={onClose}>{t('guideClose')}</button></div>
    </div>
  );
}

/** The "?" in place of the landing: the type's one line. */
export function ProjectNote({ typeId, t, onBack, onClose }: { typeId: string; t: T; onBack: () => void; onClose: () => void }): ReactNode {
  const type = projectType(typeId);
  if (!type) return null;
  return (
    <div className="guide-step" key="note" data-still="true" data-guide-view="note">
      <div className="guide-note" data-guide-note={type.id}>
        <h2 className="guide-note-name">{t(type.word)}</h2>
        <p className="guide-note-line"><strong>{t(type.why)}</strong></p>
      </div>
      <ItMakes typeId={type.id} t={t} />
      <div className="guide-foot"><button type="button" className="guide-back" data-guide-note-back onClick={onBack}>{t('guideNoteBack')}</button><button type="button" className="guide-close" data-guide-close onClick={onClose}>{t('guideClose')}</button></div>
    </div>
  );
}

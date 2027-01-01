import { useEffect, useRef, useState, type ReactNode } from 'react';
import { useLocation } from 'react-router-dom';
import type { CascadeContext } from '../../components/cascade/shared';
import { useDeskLexicon } from '../../store/deskLexicon';
import { useLexicon } from '../../store/themeLexicon';
import { isDefaultRoot } from '../../store/place';
import { NOTEBOOK, railProjects, type RailProject } from '../railData';
import { isPinned, setOpenList, togglePin, useRailMemory } from '../railMemory';
import { RailBox } from '../RailBox';
import { useTheme } from '../../store/theme';
import { useWhereSheIs } from '../ReorgRail';
import { BoxSettings } from './BoxSettings';
import { MoreMenu } from './MoreMenu';
import type { ContextMenuItem } from '../../store/contextMenu';
import { PinMark as PinIcon } from '../pinIcons';
import { later } from '../../components/later';
import { startEmptyProject, startProject, type ProjectStart } from '../projects/projectGuideActs';
import { readTicksNow } from '../doors/doorMemory';
import { getJournalEntry } from '../../store/persistence';
import { routeForEntry } from '../../store/routeForEntry';
import { projectType } from '../projects/projectTypes';
import { holdArrival, openRoom, useRoomOn } from '../room/roomDoor';
import { roomSize } from '../room/roomData';
import { InkTip } from '../../components/ink/InkTip';
import { plansOn } from '../../store/plansGate';
import { projectDoors } from '../backMenu/builtInDoors';
import { SaveProjectPreset } from '../backMenu/saveProjectPresetLater';
import { makeProjectFromPreset, useMyProjectPresets } from '../backMenu/myProjectPresets';

// (only a press shows it: it waits in a file of its own, fetched by itself once the app is quiet; late-parts-dec26.mjs)
const GuidePanel = later(9, () => import('../GuidePanel').then((m) => m.GuidePanel), (p) => p.onClose());
const ProjectNew = later(8, () => import('../newWindow/ProjectNew').then((m) => m.ProjectNew), (p) => p.onClose());
const PresetPicker = later(7, () => import('../backMenu/PresetPicker').then((m) => m.PresetPicker), (p) => p.onClose());

// PROJECTS (frame R4): All projects with a count; + New project; her pinned Projects (in the order she pinned them), then the rest (in her
// order), the Notebook LAST (the hidden Journal, a place of its own, its pin off: Nov 11, Q2). Each row: the box, the name, its Docs by the
// read-time rule, and a pin. Pins live in memory only (railMemory.ts). A row opens that Project's own list (step 3). BOX SETTINGS, for the
// Project she is in, is one closed drop-down at the foot (step 4). New project is today's own act (createDrawer, the switcher's route) and the
// only write here.
// PROJECT PRESETS (PRESETS-B; Fable, Dec 10, 6:25 pm), under ?plans=1 in Machina, two doors and no other: "Save as Preset" at the foot, beside Box Settings, for the Project she is in (never the Notebook or Unfiled), and
// "My Presets" in the New Project guide, whose "Start Project" makes a NEW Project (reorg/backMenu/myProjectPresets.ts).

// the Project room's door: a Project's cards, in a small mark
const RoomMark = () => <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true"><rect x="3" y="5" width="8" height="14" /><rect x="14" y="5" width="7" height="6" /><rect x="14" y="14" width="7" height="5" /></svg>;

const fillN = (s: string, n: number): string => s.replace('{n}', String(n));
const fillName = (s: string, name: string): string => s.replace('{name}', name);

function useRows(): RailProject[] {
  const { t } = useDeskLexicon();
  const lex = useLexicon();
  const all = railProjects(lex.t('journal')).map((p) => (p.drawer && isDefaultRoot(p.drawer) ? { ...p, name: t('placeRootName') } : p));
  // FLUX: the Log has its own door on the rail, so DRIVES lists only Drives, and the Log only while it is pinned, so she can unpin it (the Wrizors' rail pass 1, REAL 2)
  const flux = useTheme() === 'flux';
  const pins = useRailMemory().pins;
  return flux ? all.filter((r) => r.id !== NOTEBOOK || pins.includes(NOTEBOOK)) : all;
}

/** The pop-out head's count: how many Projects All projects lists (the Notebook is not a Project: not counted). */
export function ProjectsCount() {
  // FIX 1 (Fable, Nov 14, 3:52 pm): All projects counts its Projects; the Notebook is listed, never counted
  // FLUX counts exactly the rows DRIVES lists (the Log among them only while it is pinned)
  const rows = useRows();
  const flux = useTheme() === 'flux';
  return <span className="wz-reorg-head-count" data-reorg-count="">{flux ? rows.length : rows.filter((r) => r.id !== NOTEBOOK).length}</span>;
}

// IN THE ONE LIST (FIX; the menu review's piece E; reorg/panels/OneList.tsx): `inList` is this same panel under the list's Find, + New and tabs. The list's + New asks for a Project (newTick), a row
// opens that Project in the list (onPick), its ⋯ and right-click are the list's own menu for a Project (menuFor: the pin, the room, Box Settings, Save as Preset). The list holds only things to open:
// Box Settings and Save as Preset are in that menu, the two imports in the New window (Fable, 4:05 am). Without them, the panel is as it was.
export function ProjectsPanel({ subject, openCategory, navigate, closeCascade, inList, newTick, onPick, menuFor, fieldFor }: CascadeContext & { inList?: boolean; newTick?: number; onPick?: (id: string) => void; fieldFor?: (p: RailProject) => ReactNode; menuFor?: (p: RailProject) => () => ContextMenuItem[] }) {
  const { t } = useDeskLexicon();
  const rows = useRows();
  const memory = useRailMemory();
  const here = useWhereSheIs(subject.entry);
  const [galleryOpen, setGalleryOpen] = useState(false);   // New Project, as pictures (Fable, Jan 1)
  const [guideOpen, setGuideOpen] = useState(false);   // its Not Sure?: the Guide
  const roomOn = useRoomOn();
  const { pathname } = useLocation();
  const theme = useTheme();
  const ownOn = plansOn(theme);
  const mineCount = useMyProjectPresets().length;
  const [mineOpen, setMineOpen] = useState(false);
  const [saving, setSaving] = useState<string | null>(null);
  const [saved, setSaved] = useState<string | null>(null);
  const bodyRef = useRef<HTMLDivElement>(null);
  const asked = useRef(newTick ?? 0);
  useEffect(() => { if (newTick && newTick !== asked.current) { asked.current = newTick; setGalleryOpen(true); } }, [newTick]);
  const pinned = memory.pins.map((id) => rows.find((r) => r.id === id)).filter((r): r is RailProject => !!r);
  const rest = inList ? rows : rows.filter((r) => !memory.pins.includes(r.id));
  // THE PROJECTS GUIDE (Nick, Nov 30, 5:42 pm: "wherever the Pages guide is, the Projects guide is too"): "+" opens it; Start makes the Project and takes her to what it opens on, with one tap back to what she left
  const arrive = (made: ProjectStart | null, typeId?: string) => {
    setGuideOpen(false); setGalleryOpen(false);
    const open = made ? getJournalEntry(made.openId) : null;
    if (!open) return;
    const from = getJournalEntry(subject.entry.id);
    closeCascade?.();
    const title = from?.text.trim().split('\n')[0].slice(0, 60);
    const to = routeForEntry(open);
    navigate(to, from && title ? { state: { fromBoardId: from.id, fromBoardTitle: title } } : undefined);
    // T3: a type with a room of its own. It opens by itself only when four or more things arrived (Fable, Dec 10); with fewer she lands on the Page with the caret and the first look from the row says its lines
    if (made && typeId && roomOn && projectType(typeId)?.room) {
      const arrival = { typeId, pageIds: made.pageIds, boardIds: made.boardIds };
      if (roomSize(made.drawerId) >= 4) openRoom(made.drawerId, to.split('?')[0], arrival);
      else holdArrival(made.drawerId, arrival);
    }
  };
  const showRoom = (id: string) => { closeCascade?.(); openRoom(id, pathname); };
  // a Project made from her preset: she goes to it, with one tap back to what she left (a Board wears the Back box only where it is told to)
  const arriveFromMine = (openId: string) => {
    setMineOpen(false);
    const open = getJournalEntry(openId);
    if (!open) return;
    const from = getJournalEntry(subject.entry.id);
    closeCascade?.();
    const title = from?.text.trim().split('\n')[0].slice(0, 60);
    navigate(routeForEntry(open), from && title ? { state: { fromBoardId: from.id, fromBoardTitle: title, backHere: true } } : undefined);
  };
  const hers = ownOn && here != null && here !== NOTEBOOK && !!rows.find((r) => r.id === here)?.drawer ? here : null;
  const row = (r: RailProject) => {
    const pinnedNow = isPinned(r.id);
    return (
      <li key={r.id} className="wz-reorg-row" data-reorg-project={r.id} data-notebook={r.id === NOTEBOOK ? 'true' : undefined} aria-current={r.id === here ? 'location' : undefined}>
        {fieldFor?.(r) ? <div className="wz-reorg-row-open"><RailBox id={r.id} name={r.name} size="row" /><span className="wz-reorg-row-text">{fieldFor(r)}</span></div> : (
        <button type="button" className="wz-reorg-row-open" aria-label={fillName(t('reorgBoxOpen'), r.name)}
          onClick={() => { if (onPick) { onPick(r.id); return; } setOpenList(r.id); openCategory?.('reorg-list'); }}>
          <RailBox id={r.id} name={r.name} size="row" />
          <span className="wz-reorg-row-text">
            <span className="wz-reorg-row-name">{r.name}</span>
            <span className="wz-reorg-row-meta" data-reorg-docs={r.docs}>{r.docs ? fillN(t(r.docs === 1 ? 'reorgDocOne' : 'reorgDocMany'), r.docs) : null}</span>
          </span>
        </button>)}
        {inList ? (<>
          {pinnedNow && <span className="wz-one-pinned" aria-hidden="true"><PinIcon filled /></span>}
          {menuFor ? <MoreMenu id={r.id} name={r.name} items={menuFor(r)} /> : null}
        </>) : (<>
        {roomOn && r.drawer && (
          <button type="button" className="wz-reorg-row-room" data-room-door={r.id} aria-label={fillName(t('reorgRoomOpen'), r.name)} data-tip={fillName(t('reorgRoomOpen'), r.name)} onClick={() => showRoom(r.id)}>
            <RoomMark />
          </button>
        )}
        <button type="button" className="wz-reorg-row-pin" data-reorg-pin-toggle={r.id} aria-pressed={pinnedNow}
          aria-label={fillName(t(pinnedNow ? 'reorgUnpin' : 'reorgPin'), r.name)} title={fillName(t(pinnedNow ? 'reorgUnpin' : 'reorgPin'), r.name)}
          onClick={() => togglePin(r.id)}>
          <PinIcon filled={pinnedNow} />
        </button>
        </>)}
      </li>
    );
  };
  const imports = (<>
    {/* THE IMPORT DOOR (TRUST, Dec 19; Nick approved it): beside New Project. A departure: the Page she is on keeps its way back (scroll and caret), and Back on the screen brings her to it */}
    <button type="button" className="wz-reorg-new" data-import-draft onClick={() => { closeCascade?.(); navigate('/import', { state: { importFrom: subject.entry.id } }); }}>
      <span aria-hidden="true">↓</span> {t('reorgImportDraft')}
    </button>
    {/* A FOLDER OF NOTES (EXPORT; Fable's brief E): beside the draft door, and left the same way */}
    <button type="button" className="wz-reorg-new" data-import-notes onClick={() => { closeCascade?.(); navigate('/import-notes'); }}>
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" aria-hidden="true"><path d="M3 6h6l2 2h10v11H3z" /></svg> {t('reorgImportNotes')}
    </button>
  </>);
  return (
    <div ref={bodyRef} className="wz-cascade-panel-body wz-reorg-projects">
      {!inList && <button type="button" className="wz-reorg-new" data-new="project" onClick={() => setGalleryOpen(true)}>
        <span aria-hidden="true">+</span> {t('reorgNewProject')}
      </button>}
      {!inList && imports}
      {galleryOpen && <ProjectNew onStart={(id, structure, pilot, name) => arrive(startProject(id, structure, readTicksNow().plan, t, pilot, name), id)} onEmpty={(name) => arrive(startEmptyProject(t, name))}
        onGuide={() => { setGalleryOpen(false); setGuideOpen(true); }} onClose={() => setGalleryOpen(false)} mine={ownOn ? { count: mineCount, open: () => { setGalleryOpen(false); setMineOpen(true); } } : undefined} />}
      {guideOpen && <GuidePanel onStart={() => {}} onClose={() => { setGuideOpen(false); setGalleryOpen(true); }}
        projects={{ onStart: (id, structure, pilot) => arrive(startProject(id, structure, readTicksNow().plan, t, pilot), id), onEmpty: () => arrive(startEmptyProject(t)) }} />}
      {mineOpen && <PresetPicker title="reorgPlanPresets" action="myPresetStartProject" projects builtInDoors={projectDoors(t, { start: (id, pilot) => { setMineOpen(false); arrive(startProject(id, null, readTicksNow().plan, t, pilot), id); }, guide: () => { setMineOpen(false); setGuideOpen(true); } })} onClose={() => setMineOpen(false)} onStartProject={(preset) => arriveFromMine(makeProjectFromPreset(preset, t('reorgUntitled')).openId)} />}
      {saving && <SaveProjectPreset drawerId={saving} onClose={() => setSaving(null)} onSaved={(name) => { setSaving(null); setSaved(name); }} />}
      {/* in the one list the pins stand in a group of their own over this one, Pages and Boards among them (PinnedGroup.tsx): a pinned Project keeps its row here too, with its pin and its own ⋯, in the order it has */}
      {!inList && pinned.length > 0 && (
        <section className="wz-reorg-group" data-reorg-group="pinned" aria-label={t('reorgPinnedGroup')}>
          {!inList && <div className="wz-reorg-group-head" aria-hidden="true"><PinIcon filled /> {pinned.length}</div>}
          <ul className="wz-reorg-rows">{pinned.map(row)}</ul>
        </section>
      )}
      <section className="wz-reorg-group" data-reorg-group="rest" aria-label={t('reorgUnpinnedGroup')}>
        {!inList && pinned.length > 0 && <div className="wz-reorg-group-head" aria-hidden="true"><PinIcon filled={false} /> {rest.length}</div>}
        <ul className="wz-reorg-rows">{rest.map(row)}</ul>
      </section>
      {!inList && <BoxSettings id={here} name={here == null ? '' : rows.find((r) => r.id === here)?.name ?? ''} />}
      {hers && !inList && <button type="button" className="wz-reorg-chip wz-save-project" data-project-save-preset="" onClick={() => { setSaved(null); setSaving(hers); }}>{t('myPresetSave')}</button>}
      {saved && <p className="wz-save-project-done" role="status" data-project-saved="">{t('myPresetSaved').replace('{name}', () => saved)}</p>}
      {roomOn && <InkTip root={bodyRef} />}
    </div>
  );
}

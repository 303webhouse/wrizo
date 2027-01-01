// THE PROFILE'S ROOM (Fable, Dec 30): the rail and the top row as everywhere, the page between them; on a narrow window the page alone. What it shows is read once as it opens and again when her Pages have changed.
import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { DeskFrame, useDeskFrameViewport } from '../components/DeskFrame';
import { useCascade } from '../components/Cascade';
import { useDeskLexicon } from '../store/deskLexicon';
import { getCurrentUser } from '../store/currentUser';
import { getDrawers, getJournalEntry, getProject, getSessions, getSystemKind, peekJournalEntries, setUnbornEntry } from '../store/persistence';
import { mintUnbornId, readDescriptor, unbornEntry } from '../store/unbornPage';
import { getResumeTarget } from '../store/resume';
import { routeForEntry } from '../store/routeForEntry';
import { isNotePage } from '../store/notePages';
import { firstLine } from '../store/entryText';
import { wordCount } from '../store/wordCount';
import { subscribeSyncStatus } from '../store/sync';
import { useThemeUnlockStatus } from '../store/themeUnlock';
import { entryName } from '../reorg/pins';
import { projectOfEntry } from '../reorg/railData';
import { TopRail } from '../reorg/TopRail';
import { useProjectName } from '../reorg/ReorgRail';
import { useRoomSearch } from '../reorg/search/RoomSearch';
import type { JournalEntry } from '../types';
import { Profile } from './Profile';
import { readRecord, type PageMark } from './record';
import '../styles/78-profile.css';

const THEME_NAME = { plateau: 'Arbor', machina: 'Machina', flux: 'Flux', nomad: 'Nomad', volant: 'Fugue' } as const;

export default function ProfileRoom() {
  const [entry] = useState<JournalEntry>(() => {
    const r = getResumeTarget(), id = r && /\/page\/([^/?]+)/.exec(r.route)?.[1], hers = (id && getJournalEntry(decodeURIComponent(id))) || (peekJournalEntries().find((e) => !getSystemKind(e) && e.pageType !== 'board') as JournalEntry | undefined);
    if (hers) return hers;
    // no Page of hers yet (she came from her first blank one): the rail stands here as it stands beside that one, and nothing is made or kept (store/unbornPage.ts)
    const blank = unbornEntry(mintUnbornId(), readDescriptor(''), new Date().toISOString());
    setUnbornEntry(blank);
    return blank;
  });
  return <Room entry={entry} />;
}

function Room({ entry }: { entry: JournalEntry }) {
  const { t } = useDeskLexicon(), navigate = useNavigate(), framed = useDeskFrameViewport();
  const [mode, setMode] = useState<'mine' | 'theirs' | 'edit'>('mine');
  const cascade = useCascade({ subject: { kind: 'page', entry, homeLabel: firstLine(entry.text), memberships: [], onOpenPortToBoard: () => {}, onOpenPin: () => {} }, project: entry.projectId ? getProject(entry.projectId) ?? undefined : undefined, navigate });
  const roomSearch = useRoomSearch(entry), status = useThemeUnlockStatus(subscribeSyncStatus);
  const { record, words } = useMemo(() => {
    const pages: PageMark[] = [], words = new Map<string, number>();
    for (const e of peekJournalEntries()) {
      if (e.purgedAt || e.pageType === 'board' || getSystemKind(e as JournalEntry)) continue;
      const n = wordCount(e.text ?? ''), at = Date.parse(e.createdAt), home = projectOfEntry(e as JournalEntry);
      if (home) words.set(home, (words.get(home) ?? 0) + n);
      if (!Number.isNaN(at)) pages.push({ id: e.id, at, words: n, name: entryName(e as JournalEntry, t('reorgUntitled')), note: isNotePage(e as JournalEntry) });
    }
    return { record: readRecord(getSessions(), pages), words };
  }, [t]);
  const nameOf = useProjectName(), projects = useMemo(() => getDrawers().map((d) => ({ id: d.id, name: nameOf(d.id), words: () => words.get(d.id) ?? 0 })), [words]);   // eslint-disable-line react-hooks/exhaustive-deps
  const themes = useMemo(() => (Object.keys(THEME_NAME) as (keyof typeof THEME_NAME)[]).filter((x) => status?.themesOpened?.[x]).map((x) => THEME_NAME[x]), [status]);
  const name = getCurrentUser()?.name?.trim() || t('youNoName');
  useEffect(() => { const esc = (e: KeyboardEvent): void => { if (e.key === 'Escape' && !e.defaultPrevented) setMode('mine'); }; document.addEventListener('keydown', esc); return () => document.removeEventListener('keydown', esc); }, []);
  const open = (id: string): void => { const e = getJournalEntry(id); if (e) navigate(routeForEntry(e)); };
  const page = <Profile name={name} record={record} total={Math.max(status?.wordsWritten ?? 0, record.pageWords)} themes={themes} projects={projects} open={open} mode={mode} />;
  const views = (
    <>
      <button type="button" className="wz-you-top" data-you-as="" aria-pressed={mode === 'theirs'} onClick={() => setMode((m) => (m === 'theirs' ? 'mine' : 'theirs'))}>{t('youAsOthers')}</button>
      <button type="button" className="wz-you-top" data-you-customize="" aria-pressed={mode === 'edit'} onClick={() => setMode((m) => (m === 'edit' ? 'mine' : 'edit'))}>{t(mode === 'edit' ? 'youDone' : 'youCustomize')}</button>
    </>
  );
  return (
    <div className="desk-frame-host wz-you-host">
      <div className="chrome-fade chrome-top sprint-nav" style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: 12 }} data-reorg-top-row="true">
        <TopRail kind="notes" entry={entry} boardName={<span className="crumb-here" data-said="">{t('youTitle')}</span>} views={views} />
      </div>
      <div className="wz-who-gap" />
      {framed ? <DeskFrame pageKind="board" strip={cascade.strip} cascadeLayers={cascade.layers} tutor={roomSearch}>{page}</DeskFrame> : <div className="wz-you-bare">{page}</div>}
    </div>
  );
}

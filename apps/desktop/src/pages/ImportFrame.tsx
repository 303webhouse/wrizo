// THE SCREEN ROUND AN IMPORT THAT HAS A SCREEN OF ITS OWN (today's rail and its pop-outs, a DeskFrame): the folder of notes' (ImportNotes.tsx). Import itself is a window now (reorg/importWindow), so
// pages/ImportDraft.tsx, which stood here, is retired; what it lent its sister stays.
import type { ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';
import { getJournalEntries, getJournalEntry, getProject, getSystemKind } from '../store/persistence';
import { DeskFrame } from '../components/DeskFrame';
import { useCascade } from '../components/Cascade';
import { getWayBack } from '../store/wayBack';
import type { JournalEntry } from '../types';

/** The Page the rail stands on while the screen is open: the one she pressed the row on, else the one she last left, else her latest Page. Null when she has none (the screen then keeps the old, unframed look). */
export function standIn(fromId: string | undefined): JournalEntry | null {
  const named = fromId ? getJournalEntry(fromId) : null;
  if (named && !named.deletedAt) return named;
  const left = getWayBack()?.entryId;
  const gone = left ? getJournalEntry(left) : null;
  if (gone && !gone.deletedAt) return gone;
  const live = getJournalEntries().filter((e) => !e.deletedAt && !e.purgedAt && e.pageType !== 'board' && getSystemKind(e) === undefined);
  live.sort((a, b) => (b.updatedAt || b.createdAt || '').localeCompare(a.updatedAt || a.createdAt || ''));
  return live[0] ?? null;
}

const nothing = (): void => {};

/** Today's rail and its pop-outs round the screen (a tag's view does the same): a DeskFrame mounts, so the old DeskRail does not. */
export function Framed({ entry, children }: { entry: JournalEntry; children: ReactNode }) {
  const navigate = useNavigate();
  const project = entry.projectId ? getProject(entry.projectId) ?? null : null;
  const cascade = useCascade({ subject: { kind: 'page', entry, homeLabel: '', memberships: [], onOpenPortToBoard: nothing, onOpenPin: nothing }, project, navigate });
  return (
    <div className="desk-frame-host wz-import-host" data-import-frame>
      <DeskFrame pageKind="prose" strip={cascade.strip} cascadeLayers={cascade.layers}>
        <div className="import-draft is-framed">{children}</div>
      </DeskFrame>
    </div>
  );
}

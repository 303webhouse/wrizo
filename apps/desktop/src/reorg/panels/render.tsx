import type { ReactNode } from 'react';
import { renderCategoryPanel, type CategoryId, type CascadeContext } from '../../components/CascadePanels';
import { ProjectsCount, ProjectsPanel } from './ProjectsPanel';
import { ProjectListHead, ProjectListPanel } from './ProjectListPanel';
import { DocsPanel } from './DocsPanel';
import { OneList } from './OneList';
import { later } from '../../components/later';
import { UnfiledCount, UnfiledPanel } from './UnfiledPanel';

const SettingsRoom = later(3, () => import('./SettingsRoom').then((m) => m.SettingsRoom));   // it opens on a press

// The rail's pop-out bodies (the reorg, behind ?reorg=1 in Machina). Its own doors render here; THEME and SETTINGS are today's panels, unchanged.
export function renderReorgPanel(category: CategoryId, ctx: CascadeContext): ReactNode {
  switch (category) {
    case 'reorg-docs': return <OneList ctx={ctx} at="pages" old={<DocsPanel {...ctx} />} />;
    case 'reorg-projects': return <OneList ctx={ctx} at="projects" old={<ProjectsPanel {...ctx} />} />;
    case 'reorg-list': return <ProjectListPanel {...ctx} />;
    case 'reorg-unfiled': return <OneList ctx={ctx} at="shelf" old={<UnfiledPanel {...ctx} />} />;
    case 'plan': return <OneList ctx={ctx} at="boards" old={renderCategoryPanel(category, ctx)} />;
    case 'trash': return <OneList ctx={ctx} at="trash" old={renderCategoryPanel(category, ctx)} />;
    case 'settings': return <SettingsRoom navigate={ctx.navigate} entry={ctx.subject.entry} />;
    default: return renderCategoryPanel(category, ctx);
  }
}

/** What a rail pop-out's head shows after its title: All projects' count (frame R4), a Project's own list its name, Unfiled's count (R6). */
export function reorgHeadExtra(category: CategoryId): ReactNode {
  if (category === 'reorg-projects') return <ProjectsCount />;
  if (category === 'reorg-list') return <ProjectListHead />;
  if (category === 'reorg-unfiled') return <UnfiledCount />;
  return null;
}

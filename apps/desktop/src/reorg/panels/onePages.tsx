import { dayWord } from '../../store/dayWord';
import { fillsItself } from '../../store/fillsItself';
import { useEffect, useState, useSyncExternalStore, type ReactNode } from 'react';
import { bringInSightSoon } from '../inSight';
import { useDeskLexicon, type DeskTermId } from '../../store/deskLexicon';
import { isDefaultRoot } from '../../store/place';
import { headOf } from '../pageHead';
import { wordsInTotal } from '../../store/wordsInTotal';
import { sectionScenes } from '../../store/scriptScenes';
import { flushNow, getJournalEntry, getProject, patchJournalEntry, saveProject } from '../../store/persistence';
import type { JournalEntry } from '../../types';
import { listOf, railProjects, unfiledDocs, projectOfEntry, type RailDoc, type RailProject } from '../railData';
import { docCalled } from '../../store/docName';
import { planName } from '../../components/PlanFlag';
import { partsOfDoc, renamePart } from '../parts';
import { menuTypeOf } from '../docSettings';
import { TitleWords } from './TitleWords';
import { ProjectNameField } from './ProjectNameField';

// HER PAGES AS THE ONE LIST DRAWS THEM (FIX; the menu review's piece E): this Project first and open, its Pages by name with their kind's icon, words and when, Sections folded inside; then the other
// Projects, folded; then what is in no Project. OneList.tsx draws them with a ⋯ on every row. PagesPick is the same rows for a window that asks her to pick one (a Board's "A Page"): no menus, Pages only.

const P = { width: 16, height: 16, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.7, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const, 'aria-hidden': true };
export const ICON = {
  find: 'M11 4a7 7 0 1 0 0 14a7 7 0 0 0 0-14M16 16l4 4',
  projects: 'M4 6h11v11H4zM9 6V4h11v11h-5',
  pages: 'M6 3h8l4 4v14H6zM14 3v4h4',
  boards: 'M4 4h6v6H4zM14 4h6v6h-6zM9 15h6v5H9zM7 10v3h10v-3',
  shelf: 'M4 5h16l1 9v5H3v-5zM3 14h5l1 2h6l1-2h5',
  trash: 'M5 7h14M9 7V4h6v3M7 7l1 13h8l1-13',
  story: 'M12 6c-2-2-5-2-8-1v13c3-1 6-1 8 1c2-2 5-2 8-1V5c-3-1-6-1-8 1zM12 6v13',
  paper: 'M2 9l10-5l10 5l-10 5zM6 11v5c3 3 9 3 12 0v-5',
  script: 'M4 9h16v10H4zM4 9l2-4l14 2M8 5l2 4M13 6l2 3',
  poem: 'M5 7h9M5 11h12M5 15h7M5 19h10',
  work: 'M4 8h16v11H4zM9 8V5h6v3M4 13h16',
  section: 'M5 5h14v4H5zM5 10h14v4H5zM5 15h14v4H5z',
  board: 'M4 4h6v6H4zM14 14h6v6h-6zM10 7h4v7',
  person: 'M12 4a4 4 0 1 0 0 8a4 4 0 0 0 0-8M4 20c1-4 4-6 8-6s7 2 8 6',
};
export type Icon = keyof typeof ICON;
export const Mark = ({ d }: { d: string }) => <svg {...P}><path d={d} /></svg>;
const KIND_WORD: Record<string, DeskTermId> = { story: 'doorStory', script: 'doorScript', paper: 'doorPaper', work: 'doorWork', poem: 'nwPoem' };
export type Sort = 'changed' | 'name' | 'words';

export const fill = (s: string, map: Record<string, string | number>): string => s.replace(/\{(\w+)\}/g, (all, k) => (k in map ? String(map[k]) : all));
export const num = (n: number): string => n.toLocaleString('en-US');
export const newest = (a: JournalEntry, b: JournalEntry): number => b.updatedAt.localeCompare(a.updatedAt) || a.id.localeCompare(b.id);

/** Her Projects, each by the name its lists show (the first one is My Project, whatever its drawer is stored as). */
export const projectsNow = (t: (id: DeskTermId) => string): RailProject[] => railProjects('').map((p) => (p.drawer && isDefaultRoot(p.drawer) ? { ...p, name: t('placeRootName') } : p));
export function useProjects(): RailProject[] {
  const { t } = useDeskLexicon();
  return projectsNow(t);
}

/** The words the list says of a row: one set in every look. */
export function useOneWords() {
  const { t } = useDeskLexicon();
  const count = (n: number, one: DeskTermId, many: DeskTermId): string => fill(t(n === 1 ? one : many), { n: num(n) });
  const wordsStr = (n: number): string => count(n, 'reorgWordsOne', 'reorgWordsMany');
  const when = (iso: string): string => dayWord(iso, t);
  const titleOf = (e: JournalEntry): string => {
    const head = headOf(e);   // her own name for it, else its first line
    if (head) return head.slice(0, 240);   // (the row cuts at a whole word: TitleWords)
    if (e.pageType === 'board') return planName(e, t('cascadePlanOwnSuffix')) ?? t('reorgUntitledBoard');   // a Page's own Board with no name of its own goes by its Page's
    return (e.strokes?.length ?? 0) > 0 ? t('reorgSketch') : t('reorgUntitled');
  };
  const docName = (d: RailDoc): string => (d.set ? docCalled(d.set) : titleOf(d.parts[0]));
  const kindOfDoc = (d: RailDoc): string => (d.parts[0].pageType === 'script' ? 'script' : menuTypeOf(d.parts[0].id) ?? '');
  const wordsOfDoc = (d: RailDoc): number => d.parts.reduce((n, p) => n + wordsInTotal(p), 0);
  const changedOf = (d: RailDoc): string => d.parts.map((p) => p.updatedAt).sort().pop() as string;
  const kindWord = (d: RailDoc): string => { const k = KIND_WORD[kindOfDoc(d)]; return t(k ?? 'olPage'); };
  const metaOf = (d: RailDoc): string => {
    const kind = kindOfDoc(d), word = kindWord(d);
    if (kind === 'script') {
      const scenes = d.parts.reduce((n, p) => n + sectionScenes(p.id).length, 0);
      return scenes ? `${word}, ${count(scenes, 'olSceneOne', 'olSceneMany')}, ${when(changedOf(d))}` : word;
    }
    const words = wordsOfDoc(d);
    return words ? `${word}, ${wordsStr(words)}, ${when(changedOf(d))}` : word;
  };
  const sorted = (docs: RailDoc[], sort: Sort): RailDoc[] => {
    const by = docs.slice().sort((a, b) => changedOf(b).localeCompare(changedOf(a)) || a.parts[0].id.localeCompare(b.parts[0].id));
    if (sort === 'name') return by.sort((a, b) => docName(a).localeCompare(docName(b), undefined, { numeric: true, sensitivity: 'base' }));
    if (sort === 'words') return by.sort((a, b) => wordsOfDoc(b) - wordsOfDoc(a));
    return by;
  };
  // a Project's count in its own words: "12 poems" where every Page there is one, else Pages
  const countLine = (id: string): string => {
    const docs = listOf(id).docs, kinds = new Set(docs.map(kindOfDoc));
    if (!docs.length) return '';   // an empty Project says its name and nothing about a zero
    const one = docs.length > 0 && kinds.size === 1 ? [...kinds][0] : '';
    if (one === 'poem') return count(docs.length, 'olPoemOne', 'olPoemMany');
    if (one === 'script') return count(docs.length, 'olScriptOne', 'olScriptMany');
    return count(docs.length, 'olPageOne', 'olPageMany');
  };
  return { t, count, wordsStr, when, titleOf, docName, kindOfDoc, kindWord, wordsOfDoc, metaOf, sorted, countLine };
}

// THE ROW SHE IS NAMING (Fable, Dec 31): Rename stood in a Project's ⋯ and in no other row's, so a Page, a Section or a Board could be named only where it was open. One row at a time, in memory alone; the field is a Project's own.
let naming: string | null = null;
const heard = new Set<() => void>();
export const nameRow = (key: string | null): void => { naming = key; heard.forEach((f) => f()); };
const hear = (f: () => void): (() => void) => { heard.add(f); return () => { heard.delete(f); }; };
/** The row that is being named, or null. */
export const useNamed = (): string | null => useSyncExternalStore(hear, () => naming);
/** Her word for it, written where that thing's name is kept: a Page of Sections by its set's title, a Board by its own words, a Page or a Section by its name. */
function giveName(key: string, entryId: string | undefined, next: string): void {
  const set = getProject(key), e = getJournalEntry(entryId ?? key);
  if (set) saveProject({ ...set, title: next });
  else if (e?.pageType === 'board') patchJournalEntry(e.id, next, {});
  else renamePart(key, next);
  flushNow();
}

/** The name of a row as a field, where the name stood. */
export function NameField({ row, entryId, name }: { /** the row's key: its Doc, or the Page or Board itself */ row: string; entryId?: string; name: string }) {
  const { t } = useDeskLexicon();
  return <ProjectNameField name={name} label={fill(t('myPresetRename'), { name })} onDone={(next) => { const said = next?.trim(); if (said && said !== name) giveName(row, entryId, said); nameRow(null); }} />;
}

export function Row({ icon, mark, name, meta, right, tag, open, onPress, deep, current, entryId, docId, menu }: {
  icon: Icon; /** a Board's kind, in place of the one board glyph */ mark?: ReactNode; name: string; meta?: string; right?: string; tag?: ReactNode; open?: boolean; onPress: () => void; deep?: boolean; current?: boolean; entryId?: string; docId?: string; menu?: ReactNode;
}) {
  const key = docId ?? entryId, named = useNamed() === key && !!key;
  return (
    <li className="wz-one-row wz-reorg-list-row" data-deep={deep ? '' : undefined} data-current={current ? '' : undefined} data-entry-id={entryId} data-doc-row={docId} aria-current={current ? 'page' : undefined}>
      {named ? (
        <div className="wz-one-open is-naming">
          <span className="wz-one-icon" data-icon={icon}>{mark ?? <Mark d={ICON[icon]} />}</span>
          <span className="wz-one-text"><NameField row={key} entryId={entryId} name={name} />{meta ? <span className="wz-one-meta wz-reorg-row-meta">{meta}</span> : null}</span>
        </div>
      ) : (
      <button type="button" className="wz-one-open wz-reorg-list-open" aria-expanded={open} onClick={onPress}>
        <span className="wz-one-icon" data-icon={icon}>{mark ?? <Mark d={ICON[icon]} />}</span>
        <span className="wz-one-text"><span className="wz-one-name">{tag}<span className="wz-reorg-list-title"><TitleWords text={name} /></span></span>{meta ? <span className="wz-one-meta wz-reorg-row-meta">{meta}</span> : null}</span>
        {right ? <span className="wz-one-right">{right}</span> : null}
        {open !== undefined ? <span className="wz-one-chev" aria-hidden="true">{open ? '⌄' : '›'}</span> : null}
      </button>)}
      {menu}
    </li>
  );
}

/** A Project (or "not in a Project") folded under the list: a press unfolds it. */
export function Fold({ id, name, nameField, right, open, onToggle, projectId, menu, children }: { id: string; name: string; /** the name as a field, while she renames it */ nameField?: ReactNode; right: string; open: boolean; onToggle: () => void; projectId?: string; menu?: ReactNode; children: () => ReactNode }) {
  return (
    <li className="wz-one-fold" data-fold={id} data-reorg-project={projectId}>
      <div className="wz-one-fold-head">
        {nameField ? <div className="wz-one-open">{nameField}</div> : (
        <button type="button" className="wz-one-open" aria-expanded={open} onClick={onToggle}>
          <span className="wz-one-name" data-said={projectId ? undefined : ''}>{name}</span><span className="wz-one-right">{right}</span><span className="wz-one-chev" aria-hidden="true">{open ? '⌄' : '›'}</span>
        </button>)}
        {menu}
      </div>
      {open ? <ul className="wz-one-rows wz-reorg-rows">{children()}</ul> : null}
    </li>
  );
}

export interface PagesListProps {
  currentId: string;
  /** the Project she is in (null: none) */
  here: string | null;
  sort: Sort;
  onOpen: (e: JournalEntry) => void;
  /** which fold stands open ('none' is what is in no Project); absent: the list keeps its own */
  fold?: string | null | undefined;
  onFold?: (id: string | null) => void;
  head?: ReactNode;
  pageMenu?: (lead: JournalEntry, name: string, /** what the row is named by: its Doc, or the Page itself */ key: string) => ReactNode;
  sectionMenu?: (e: JournalEntry, name: string) => ReactNode;
  entryMenu?: (e: JournalEntry, name: string) => ReactNode;
  projectMenu?: (p: RailProject) => ReactNode;
  projectField?: (p: RailProject) => ReactNode;
}

/** A list's Docs as rows: a Page one row, its Sections folded under it (a Project's list, and what is in no Project). */
export function useDocRows({ currentId, sort, onOpen, pageMenu, sectionMenu }: Pick<PagesListProps, 'currentId' | 'sort' | 'onOpen' | 'pageMenu' | 'sectionMenu'>): (docs: RailDoc[]) => ReactNode[] {
  const w = useOneWords();
  const { t } = w;
  const [openDoc, setOpenDoc] = useState<Record<string, boolean>>({});
  return (docs: RailDoc[]): ReactNode[] => w.sorted(docs, sort).flatMap((d) => {
    const key = d.set?.id ?? d.parts[0].id;
    const mine = d.parts.find((p) => p.id === currentId);
    const lead = mine ?? d.parts.slice().sort(newest)[0];
    const many = d.parts.length > 1;
    const open = many && (openDoc[key] ?? !!mine);
    const kind = w.kindOfDoc(d);
    const name = w.docName(d);
    const row = (
      <Row key={key} icon={(kind in ICON ? kind : 'pages') as Icon} name={name} meta={w.metaOf(d)} current={!!mine} open={many ? open : undefined}
        entryId={many ? undefined : d.parts[0].id} docId={key} onPress={() => (many ? setOpenDoc((m) => ({ ...m, [key]: !open })) : onOpen(d.parts[0]))} menu={pageMenu?.(lead, name, key)} />
    );
    if (!open || !d.set) return [row];
    return [row, ...partsOfDoc(d.set.id).map((s) => {
      const e = d.parts.find((p) => p.id === s.id);
      if (!e) return null;
      return (
        <Row key={s.id} deep icon="section" name={s.name} right={s.words ? w.wordsStr(s.words) : t(fillsItself(e) ? 'refsBuildsItself' : 'olNotBegun')} current={s.id === currentId} entryId={s.id} onPress={() => onOpen(e)}
          menu={sectionMenu?.(e, s.name)} />
      );
    })];
  });
}

export function PagesList({ currentId, here, sort, onOpen, fold, onFold, head, pageMenu, sectionMenu, entryMenu, projectMenu, projectField }: PagesListProps) {
  const w = useOneWords();
  const { t } = w;
  const projects = useProjects();
  const project = projects.find((p) => p.id === here);
  const others = projects.filter((p) => p.id !== here);
  const [own, setOwn] = useState<string | null | undefined>(undefined);
  const docRows = useDocRows({ currentId, sort, onOpen, pageMenu, sectionMenu });
  // the row she is on is in sight as the list opens (her Section's, else her Page's)
  useEffect(() => { bringInSightSoon(() => document.querySelector('[data-onelist] li[data-current][data-deep]') ?? document.querySelector('[data-onelist] li[data-current]')); }, [currentId]);
  const none = unfiledDocs();   // what is in no Project, as Docs: a document made On Its Own is one row (Fable, Dec 25)
  const asked = onFold ? fold : own;
  const openFold = asked === undefined ? (project ? null : 'none') : asked;
  const toggle = (id: string) => (onFold ?? setOwn)(openFold === id ? null : id);

  const loose = (e: JournalEntry) => {
    const name = w.titleOf(e), words = wordsInTotal(e);
    return <Row key={e.id} icon="pages" name={name} entryId={e.id} current={e.id === currentId} onPress={() => onOpen(e)} meta={words ? `${w.wordsStr(words)}, ${w.when(e.updatedAt)}` : t('olPage')} menu={entryMenu?.(e, name)} />;
  };

  return (
    <>
      {head}
      {project ? <ul className="wz-one-rows wz-reorg-rows" data-this-project="">{docRows(listOf(project.id).docs)}</ul> : null}
      <ul className="wz-one-folds">
        {others.map((p) => <Fold key={p.id} id={p.id} name={p.name} right={w.countLine(p.id)} open={openFold === p.id} onToggle={() => toggle(p.id)} projectId={p.id} menu={projectMenu?.(p)} nameField={projectField?.(p)}>{() => docRows(listOf(p.id).docs)}</Fold>)}
        {none.length > 0 && <Fold id="none" name={t('olNotIn')} right={fill(t('olOnShelf'), { pages: w.count(none.length, 'olPageOne', 'olPageMany') })} open={openFold === 'none'} onToggle={() => toggle('none')}>{() => w.sorted(none, sort).flatMap((d): ReactNode[] => (d.set ? docRows([d]) : [loose(d.parts[0])]))}</Fold>}
      </ul>
    </>
  );
}

/** Her Pages to pick one from (a Board's "A Page"): the list's own rows, no menus; a press hands the Page (or Section) chosen to the window that asked. */
export function PagesPick({ currentId, onPick }: { currentId?: string; onPick: (entryId: string) => void }) {
  const current = currentId ? getJournalEntry(currentId) : null;
  const projects = useProjects();
  const at = current ? projectOfEntry(current) : null;
  const here = at && projects.some((p) => p.id === at) ? at : null;
  const project = projects.find((p) => p.id === here);
  return (
    <div className="wz-onelist wz-one-pick" data-pages-pick="">
      <PagesList currentId={currentId ?? ''} here={here} sort="changed" onOpen={(e) => onPick(e.id)}
        head={project ? <div className="wz-one-project"><span className="wz-one-text"><span className="wz-one-name">{project.name}</span></span></div> : null} />
    </div>
  );
}

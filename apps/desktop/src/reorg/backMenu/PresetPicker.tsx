import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { createPortal } from 'react-dom';
import { useDeskLexicon } from '../../store/deskLexicon';
import type { DeskTermId } from '../../store/lexicon/terms';
import { InkTip } from '../../components/ink/InkTip';
import { PresetsHeldNote } from '../PresetsHeldNote';
import { presetBar, removePreset, restorePreset, savePreset, useMyPresets, type MyPreset } from './myPresets';
import { removeBoardPreset, renameBoardPreset, restoreBoardPreset, saveBoardPreset, useMyBoardPresets, type MyBoardPreset } from './myBoardPresets';
import { removeProjectPreset, renameProjectPreset, restoreProjectPreset, saveProjectPreset, useMyProjectPresets, type MyProjectPreset } from './myProjectPresets';
import { later } from '../../components/later';
import { notesDoor } from './notesDoor';
import { useNoAi } from '../../store/noAi';
import { INSIDE_GLYPH, PresetInside } from './PresetInside';
import { triggerDownload } from '../../store/download';
import type { Brought } from './presetFile';
import { noteDoor } from '../../store/alphaRecord';
import { DECKS } from '../../decks/library';
import { bornParts, PRESETS } from '../docKinds';
import { DOOR_FAMILY, DOOR_LISTS, isListed, libraryItems, type ListedDoor } from '../doors/doorData';
import type { BuiltInCard, BuiltInDoor } from './builtInDoors';
import { nameRead } from '../../store/plainQuotes';

// a preset's own window and the presets for Notes open on a press
const PresetEditor = later(11, () => import('./PresetEditor').then((m) => m.PresetEditor), (p) => p.onClose());
const NotesPresetWindow = later(11, () => import('./NotesPresetWindow').then((m) => m.NotesPresetWindow), (p) => p.onClose());

// MY PRESETS (PRESETS-B, step 2 P2; mockup A1): her presets as cards, the sentence of what the chosen one holds, and one button. Two doors lead here, under ?plans=1: "My Presets" under the New Page doors (the button is "Make Page")
// and "My Presets" in the Plan tab's Presets list (the button is "Fill the Plan"). A card draws the preset's SHAPE, bars for its rows or Sections in their colours, never a word of them. The box writes nothing: the host does.
// The chosen card carries Edit, Duplicate and Delete (icons that name themselves): a delete leaves one line with Undo until the next act or the box closes. New Preset and Edit open the editor over the box (P3,
// PresetEditor.tsx), and this box's own keys wait while it is open.
//
// PROJECT PRESETS (Fable, Dec 10, 6:25 pm): `projects` shows her Project cards alone, from the New Project guide; the button is "Start Project", the icons Rename, Duplicate and Delete. A card draws a bar for each Page and a block for each Board.
//
// BOARD PRESETS (Fable, Dec 10, 11:30 am): `boards` "beside" puts her Board cards among the Page cards (the New Page door); "only" shows Board cards alone (a Board's Presets). A Board card draws its Cards'
// places; the button is "Make Board"; its icons are Rename (the editor does not edit a Board preset yet), Duplicate and Delete.

export type PickerDoor = 'blank' | 'story' | 'script' | 'paper' | 'work' | 'guide';
const DOORS: [PickerDoor, DeskTermId, string][] = [
  ['blank', 'myPresetBlank', 'M2.5 2.5h3M8.5 2.5h3v3M11.5 8.5v3h-3M5.5 11.5h-3v-3M2.5 5.5v-3'],
  ['story', 'doorStory', 'M3 1.5h5.5L11 4v8.5H3zM5 7h4M5 9.5h3'],
  ['script', 'doorScript', 'M3 1.5h8v11H3zM5.5 4.5h3M5.5 7h3M5.5 9.5h3'],
  ['paper', 'doorPaper', 'M3.5 1.5h7v11h-7zM5 4h4M5 6h4M5 8h4M5 10h2'],
  ['work', 'doorWork', 'M2 4.5h10v8H2zM5 4.5v-2h4v2'],
  ['guide', 'nwNotSure', 'M7 1.5a5.5 5.5 0 1 0 0 11a5.5 5.5 0 1 0 0-11zM9.2 4.8L8 8L4.8 9.2L6 6z'],
];
const Glyph = ({ d }: { d: string }) => <svg className="wz-pfs-glyph" viewBox="0 0 14 14" width="14" height="14" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.1"><path d={d} /></svg>;
const SHOWN_LINES = 7;

const FILE_OUT = 'M7 2v7M4 6.5L7 9.5l3-3M2.5 12h9';
const FILE_IN = 'M7 9.5v-7M4 5l3-3l3 3M2.5 12h9';
const MineGlyph = () => <Glyph d="M2 1.5h10v11H2zM4.5 4.5h5M4.5 7h5M4.5 9.5h2.5" />;

const linesOf = (p: MyPreset): { level: number; length: number; colour?: string }[] =>
  p.rows.length
    ? p.rows.map((r) => ({ level: r.level, length: r.name.length, colour: r.colour ?? (r.section !== undefined ? p.sections[r.section]?.colour : undefined) }))
    : p.sections.map((s) => ({ level: s.level, length: s.name?.length ?? 12, colour: s.colour }));

type Shown = { id: string; preset: MyPreset; board?: undefined; project?: undefined } | { id: string; preset?: undefined; board: MyBoardPreset; project?: undefined } | { id: string; preset?: undefined; board?: undefined; project: MyProjectPreset };
const madeOf = (x: Shown): string => String((x.project ?? x.board ?? x.preset).made);
const nameOf = (x: Shown): string => (x.project ?? x.board ?? x.preset).name;

// a Board preset's card: its Cards where they stand, or lane by lane where it has lanes
function plotOf(p: MyBoardPreset): { left: number; top: number; width: number; height: number; colour?: string }[] {
  if (p.lanes.length) {
    const down = new Map<number, number>();
    const wide = 100 / Math.max(p.lanes.length, 1);
    return p.cards.flatMap((c) => {
      if (c.lane === undefined) return [];
      const n = down.get(c.lane) ?? 0;
      down.set(c.lane, n + 1);
      return n < 4 ? [{ left: c.lane * wide, top: n * 25, width: wide * 0.86, height: 19, colour: c.colour }] : [];
    });
  }
  const right = Math.max(...p.cards.map((c) => c.x + c.w), 0.01);
  const bottom = Math.max(...p.cards.map((c) => c.y + c.h), 0.01);
  return p.cards.slice(0, 40).map((c) => ({ left: (c.x / right) * 100, top: (c.y / bottom) * 100, width: (c.w / right) * 100, height: (c.h / bottom) * 100, colour: c.colour }));
}

export function PresetPicker({ bring, title, action, onUse, onDoor, onMakeBuiltIn, builtInDoors, onClose, boards, onMakeBoard, projects, onStartProject }: { /** open with the file chooser asking: the New window's "Bring One In" */ bring?: boolean;
  title: DeskTermId; action: DeskTermId; onUse?: (preset: MyPreset) => void; onClose: () => void;
  /** Board presets among her cards ("beside") or alone ("only"); absent: Page presets alone */
  boards?: 'beside' | 'only'; onMakeBoard?: (preset: MyBoardPreset) => void;
  /** her Project presets alone (the New Project guide's door) */
  projects?: boolean; onStartProject?: (preset: MyProjectPreset) => void;
  /** the New Page box only: the built-in doors beside her presets. With `onMakeBuiltIn` a door that has presets shows them here, as cards (one picker, A1); any other door press goes to that door. */
  onDoor?: (door: PickerDoor) => void;
  onMakeBuiltIn?: (presetId: string) => void;
  /** the other three places (the Plan tab, a Board, the New Project guide): their own built-ins beside her presets (builtInDoors.tsx) */
  builtInDoors?: readonly BuiltInDoor[];
}) {
  const { t } = useDeskLexicon();
  const pages = useMyPresets();
  const myBoards = useMyBoardPresets();
  const myProjects = useMyProjectPresets();
  const all: Shown[] = (projects
    ? myProjects.map((x): Shown => ({ id: x.id, project: x.preset }))
    : [
      ...(boards === 'only' ? [] : pages.map((x): Shown => ({ id: x.id, preset: x.preset }))),
      ...(boards ? myBoards.map((x): Shown => ({ id: x.id, board: x.preset })) : []),
    ]).sort((a, b) => madeOf(b).localeCompare(madeOf(a)));
  const [renaming, setRenaming] = useState<{ id: string; name: string } | null>(null);
  const renamingRef = useRef(renaming);
  renamingRef.current = renaming;
  const [query, setQuery] = useState('');
  const [picked, setPicked] = useState<string | null>(null);
  const [doorId, setDoor] = useState<string | null>(null);   // the built-in door whose presets the box is showing; null: My Presets
  const [pickedBuiltIn, setPickedBuiltIn] = useState<string | null>(null);
  const [gone, setGone] = useState<Shown | null>(null);   // the one delete that can still be undone
  const undo = useRef<HTMLButtonElement | null>(null);
  useEffect(() => { if (gone) undo.current?.focus(); }, [gone]);
  const [editing, setEditing] = useState<{ id: string | null; preset: MyPreset | null; notes?: boolean } | null>(null);   // the editor open: a preset of hers, a new one, or one from her notes
  const noAi = useNoAi();
  const road = noAi ? null : notesDoor();
  const editingRef = useRef(editing);
  editingRef.current = editing;
  const [inside, setInside] = useState<Shown | null>(null);   // "What's in It", open: a Board or Project preset being read
  const insideRef = useRef(inside);
  insideRef.current = inside;
  const [full, setFull] = useState(false);   // a Duplicate that found no room
  // A PRESET AS A FILE (Fable, Dec 24, wave four 5.3): the file read, shown whole, and added only on her press; a refusal or an arrival is said in one line
  const [coming, setComing] = useState<Brought | null>(null);
  const comingRef = useRef(coming);
  comingRef.current = coming;
  const [said, setSaid] = useState<string | null>(null);
  const filed = useRef<HTMLInputElement | null>(null);
  const field = useRef<HTMLInputElement | null>(null);
  const root = useRef<HTMLDivElement | null>(null);
  useEffect(() => {
    const was = document.activeElement as HTMLElement | null;
    field.current?.focus();
    const key = (e: KeyboardEvent): void => {
      if (editingRef.current || insideRef.current || comingRef.current) return;
      if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); if (renamingRef.current) { renamingRef.current = null; setRenaming(null); } else onClose(); return; }
      if (e.key !== 'Tab' || !root.current) return;
      const items = [...root.current.querySelectorAll<HTMLElement>('input, button:not(:disabled)')];
      if (!items.length) return;
      const at = items.indexOf(document.activeElement as HTMLElement);
      const next = e.shiftKey ? (at <= 0 ? items.length - 1 : at - 1) : (at < 0 || at === items.length - 1 ? 0 : at + 1);
      e.preventDefault();
      items[next].focus();
    };
    window.addEventListener('keydown', key, true);
    return () => { window.removeEventListener('keydown', key, true); if (was?.isConnected) was.focus(); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const q = nameRead(query.trim());
  const shown = q ? all.filter((x) => nameRead(nameOf(x)).includes(q)) : all;
  const count = (n: number, one: DeskTermId, many: DeskTermId): string => (n === 1 ? t(one) : t(many).replace('{n}', String(n)));
  // a New Page door's presets: its own five in the rail's order, then the rest of its family
  const pageCards = (d: ListedDoor): BuiltInCard[] => [...DOOR_LISTS[d], ...libraryItems(t, DECKS).filter((x) => x.kind === 'preset' && x.family === DOOR_FAMILY[d] && !(DOOR_LISTS[d] as readonly string[]).includes(x.id)).map((x) => x.id)]
    .flatMap((id) => PRESETS.filter((x) => x.id === id)).map((x) => {
      const parts = bornParts(x);
      return {
        id: x.id, name: x.label, kind: count(parts.length, 'myPresetCardSectionOne', 'myPresetCardSections'),
        sum: t('myPresetSum').replace('{name}', () => x.label).replace('{facts}', () => count(parts.length, 'myPresetSectionOne', 'myPresetSections')),
        map: parts.slice(0, SHOWN_LINES).map((name, i) => <span key={i} className="wz-mine-bar" style={{ width: `${Math.min(92, 34 + name.length * 2)}%`, '--bar': presetBar(undefined) } as CSSProperties} />),
      };
    });
  const column: readonly BuiltInDoor[] | undefined = builtInDoors ?? (onDoor && DOORS.map(([d, word, path]): BuiltInDoor => (onMakeBuiltIn && isListed(d)
    ? { id: d, word: t(word), path, cards: () => pageCards(d), use: onMakeBuiltIn }
    : { id: d, word: t(word), path, go: () => onDoor(d) })));
  const door = column?.find((d) => d.id === doorId && d.cards) ?? null;
  const builtIns = (door?.cards?.() ?? []).filter((x) => !q || nameRead(x.name).includes(q));
  const builtIn = builtIns.find((x) => x.id === pickedBuiltIn) ?? builtIns[0] ?? null;
  const goTo = (next: string | null): void => {
    if (onDoor && next && next !== doorId && isListed(next as PickerDoor)) noteDoor(`new:${next as ListedDoor}`);
    setDoor(next); setPickedBuiltIn(null); setQuery(''); setGone(null); setFull(false); setRenaming(null);
    field.current?.focus();
  };
  const pressDoor = (d: BuiltInDoor): void => { if (d.cards) goTo(d.id); else d.go?.(); };
  // after a delete nothing is chosen until she picks: the next card would otherwise slide under her pointer with its own Delete, and a double press would take two
  const chosen = shown.find((x) => x.id === picked) ?? (gone ? null : shown[0] ?? null);
  const kindLine = (p: MyPreset): string => (p.rows.length ? count(p.rows.length, 'myPresetCardRowOne', 'myPresetCardRows') : count(p.sections.length, 'myPresetCardSectionOne', 'myPresetCardSections'));
  const sentence = (p: MyPreset): string => {
    const asked = p.rows.some((r) => r.ask);
    const colours = new Set(p.sections.map((s) => s.colour).filter(Boolean)).size;
    const facts = [
      p.rows.length ? (asked ? count(p.rows.length, 'myPresetSumAskOne', 'myPresetSumAsk') : count(p.rows.length, 'myPresetRowOne', 'myPresetRows')) : count(p.sections.length, 'myPresetSectionOne', 'myPresetSections'),
      colours ? count(colours, 'myPresetSumColourOne', 'myPresetSumColours') : '',
      t('myPresetPaper'),
    ].filter(Boolean).join(', ');
    return t('myPresetSum').replace('{name}', () => p.name).replace('{facts}', () => facts);
  };
  const madeOn = (iso: string): string => t('myPresetMade').replace('{date}', new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }));
  // a Plan can only be filled from a preset that has rows
  const usable = !!chosen && (!!chosen.project || !!chosen.board || action !== 'myPresetFill' || chosen.preset.rows.length > 0);
  const useWord: DeskTermId = chosen?.board || boards === 'only' ? 'myPresetMakeBoard' : action;
  const cardsLine = (b: MyBoardPreset): string => count(b.cards.length, 'myPresetBoardCardOne', 'myPresetBoardCards');
  // "None of your writing" is said only while that is true: a first line she ticked is hers
  const boardSentence = (b: MyBoardPreset): string => {
    const firsts = b.cards.filter((c) => c.title).length;
    const facts = [
      count(b.cards.length, 'myPresetCardCountOne', 'myPresetCardCount'),
      b.lanes.length ? count(b.lanes.length, 'myPresetLaneCountOne', 'myPresetLaneCount') : '',
      b.kinds.length ? count(b.kinds.length, 'myPresetTypeCountOne', 'myPresetTypeCount') : '',
      firsts ? count(firsts, 'myPresetSumFirstOne', 'myPresetSumFirsts') : '',
    ].filter(Boolean).join(', ');
    return t(firsts ? 'myPresetSumKept' : 'myPresetSum').replace('{name}', () => b.name).replace('{facts}', () => facts);
  };

  const holds = (p: MyProjectPreset): [string, string] => [count(p.pages.length, 'myPresetDocCountOne', 'myPresetDocCount'), count(p.boards.length, 'myPresetBoardsOne', 'myPresetBoards')];
  const projectLine = (p: MyProjectPreset): string => { const [docs, many] = holds(p); return t('myPresetProjectCard').replace('{pages}', () => docs).replace('{boards}', () => many); };
  // the names she typed are in it, so it never says "None of your writing"
  const projectSentence = (p: MyProjectPreset): string => {
    const firsts = p.boards.reduce((n, b) => n + b.cards.filter((c) => c.title).length, 0);
    const facts = [...holds(p), t('myPresetSumNames'), firsts ? count(firsts, 'myPresetSumFirstOne', 'myPresetSumFirsts') : ''].filter(Boolean).join(', ');
    return t('myPresetSumKept').replace('{name}', () => p.name).replace('{facts}', () => facts);
  };

  const duplicate = (x: Shown): void => {
    const called = t('myPresetCopyName').replace('{name}', () => nameOf(x));
    const done = x.project ? saveProjectPreset(called, x.project) : x.board ? saveBoardPreset(called, x.board) : savePreset(called, x.preset);
    if (done.ok) { setPicked(done.id); setGone(null); setQuery(''); } else setFull(true);
  };
  const remove = (x: Shown): void => { if (x.project) removeProjectPreset(x.id); else if (x.board) removeBoardPreset(x.id); else removePreset(x.id); setPicked(null); setGone(x); };
  const bringBack = (x: Shown): void => { if (x.project) restoreProjectPreset(x.id, x.project); else if (x.board) restoreBoardPreset(x.id, x.board); else restorePreset(x.id, x.preset); setPicked(x.id); setGone(null); field.current?.focus(); };
  // read from the ref, which Escape and the first commit clear: the field's own blur as it goes must not write a name she backed out of
  const rename = (): void => {
    const now = renamingRef.current;
    if (!now) return;
    renamingRef.current = null;
    const done = projects ? renameProjectPreset(now.id, now.name) : renameBoardPreset(now.id, now.name);
    if (!done.ok && 'why' in done && done.why === 'full') setFull(true);
    setRenaming(null);
  };
  const named = (word: DeskTermId, name: string): string => t(word).replace('{name}', () => name);
  const saveFile = async (x: Shown): Promise<void> => {
    const file = await import('./presetFile');
    triggerDownload(file.presetFileName(nameOf(x)), file.presetFileText(x.project ? 'project' : x.board ? 'board' : 'page', nameOf(x), x.project ?? x.board ?? x.preset), 'application/json');
  };
  useEffect(() => { if (bring) filed.current?.click(); }, []);   // eslint-disable-line react-hooks/exhaustive-deps
  const takeIn = async (input: HTMLInputElement): Promise<void> => {
    const chosenFile = input.files?.[0];
    input.value = '';   // the same file may be chosen again
    if (!chosenFile) return;
    const file = await import('./presetFile');
    if (chosenFile.size > file.FILE_MAX) { setSaid(t('myPresetTooBig')); return; }
    const got = file.readPresetFile(await chosenFile.text());
    if (got) setComing(got); else setSaid(t('myPresetNotOne'));
  };
  const addComing = (): void => {
    if (!coming) return;
    const done = coming.kind === 'page' ? savePreset(coming.name, coming.shape) : coming.kind === 'board' ? saveBoardPreset(coming.name, coming.shape) : saveProjectPreset(coming.name, coming.shape);
    setComing(null);
    if (!done.ok) { setFull(true); return; }
    setPicked(done.id); setGone(null); setQuery(''); setSaid(named('myPresetBrought', coming.name));
  };
  const act = (what: string, word: DeskTermId, name: string, path: string, id: string, run: () => void) => (
    <button type="button" className={`wz-mine-act wz-mine-act--${what}`} {...{ [`data-mine-${what}`]: id }} aria-label={named(word, name)} data-tip={named(word, name)} onClick={() => { setFull(false); setSaid(null); run(); }}>
      <Glyph d={path} />
    </button>
  );

  return (<>{createPortal(
    <div className="wz-pfs-scrim" data-my-presets-scrim="" onKeyDown={(e) => e.stopPropagation()} onPointerDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div ref={root} tabIndex={-1} className={column ? 'wz-pfs wz-mine wz-mine--doors' : 'wz-pfs wz-mine'} role="dialog" aria-modal="true" aria-label={t(title)} data-my-presets="">
        <div className="wz-pfs-head">
          <MineGlyph />
          <span className="wz-pfs-title">{t(title)}</span>
          <input ref={field} type="search" className="wz-mine-search" data-mine-search="" value={query} placeholder={t('myPresetSearch')} aria-label={t('myPresetSearch')} onChange={(e) => setQuery(e.target.value)} />
          <button type="button" className="wz-pfs-x" data-mine-close="" aria-label={t('planSecCancel')} data-tip={t('planSecCancel')} onClick={onClose}>×</button>
        </div>
        <div className="wz-mine-body">
          {column && (
            <ul className="wz-mine-doors">
              {column.map((d) => <li key={d.id}><button type="button" className="wz-mine-door" data-mine-door={d.id} aria-current={door?.id === d.id ? 'true' : undefined} onClick={() => pressDoor(d)}>{d.path ? <Glyph d={d.path} /> : <i className="wz-mine-noglyph" aria-hidden="true" />}<span>{d.word}</span></button></li>)}
              {door
                ? <li className="wz-mine-mine"><button type="button" className="wz-mine-door" data-mine-back="" onClick={() => goTo(null)}><MineGlyph /><span>{t('myPresets')}</span>{all.length > 0 && <span>{all.length}</span>}</button></li>
                : <li className="wz-mine-here" data-mine-here="" aria-current="true"><MineGlyph /><span>{t('myPresets')}</span>{all.length > 0 && <span data-mine-total="">{all.length}</span>}</li>}
            </ul>
          )}
          {door ? (
          <div className="wz-mine-main" data-mine-builtins={door.id}>
            <div className="wz-mine-headrow">
              <div className="wz-pfs-colhead">{door.word}</div>
            </div>
            {!builtIns.length && <p className="wz-mine-none" data-mine-none="">{t('myPresetNoMatch')}</p>}
            <ul className="wz-mine-cards">
              {builtIns.map((x) => (
                <li key={x.id} className="wz-mine-cell">
                  <button type="button" className="wz-mine-card" data-mine-builtin={x.id} aria-pressed={builtIn?.id === x.id} onClick={() => setPickedBuiltIn(x.id)}>
                    <span className="wz-mine-map" aria-hidden="true">{x.map}</span>
                    <span className="wz-mine-name">{x.name}</span>
                    <span className="wz-mine-kind"><span data-mine-kind="">{x.kind}</span></span>
                  </button>
                </li>
              ))}
            </ul>
            <PresetsHeldNote className="wz-mine-held" />
            <div className="wz-pfs-foot wz-mine-foot">
              <span className="wz-pfs-footnote" data-mine-sum="">{builtIn ? builtIn.sum : ''}</span>
              <button type="button" className="wz-pfs-btn wz-pfs-make" data-mine-use="" disabled={!builtIn} onClick={() => { if (builtIn) door.use?.(builtIn.id); }}>{t(door.action ?? action)}</button>
            </div>
          </div>
          ) : (
          <div className="wz-mine-main">
            <div className="wz-mine-headrow">
              <div className="wz-pfs-colhead">{t('myPresets')}</div>
              <button type="button" className="wz-pfs-btn wz-mine-new" data-mine-bring="" style={{ marginLeft: 'auto' }} onClick={() => { setFull(false); setSaid(null); filed.current?.click(); }}><Glyph d={FILE_IN} />{t('myPresetBringIn')}</button>
              <input ref={filed} type="file" accept=".wrizo-preset" hidden data-mine-chooser="" onChange={(e) => { void takeIn(e.currentTarget); }} />
              {!projects && boards !== 'only' && <button type="button" className="wz-pfs-btn wz-mine-new" data-mine-new="" onClick={() => { setFull(false); setEditing({ id: null, preset: null }); }}><Glyph d="M7 2.5v9M2.5 7h9" />{t('myPresetNew')}</button>}
              {!projects && boards !== 'only' && road && <button type="button" className="wz-pfs-btn wz-mine-new" data-mine-notes="" onClick={() => { setFull(false); setEditing({ id: null, preset: null, notes: true }); }}><Glyph d="M7 1.5l1.3 4.2L12.5 7l-4.2 1.3L7 12.5 5.7 8.3 1.5 7l4.2-1.3z" />{t('notesDoor')}</button>}
            </div>
            {!shown.length && <p className="wz-mine-none" data-mine-none="">{t(all.length ? 'myPresetNoMatch' : projects ? 'myPresetNoneProject' : boards === 'only' ? 'myPresetNoneBoard' : 'myPresetNone')}</p>}
            <ul className="wz-mine-cards">
              {shown.map((x) => {
                const { id, preset, board, project } = x;
                if (project) {
                  return (
                    <li key={id} className="wz-mine-cell">
                      <button type="button" className="wz-mine-card" data-mine-card={id} data-mine-project="" aria-pressed={chosen?.id === id} onClick={() => setPicked(id)}>
                        <span className="wz-mine-map" aria-hidden="true">
                          {project.pages.slice(0, 4).map((p, i) => <span key={i} className="wz-mine-bar" style={{ width: `${Math.min(92, 34 + (p.name?.length ?? 12) * 2)}%`, '--bar': presetBar(p.sections[0]?.colour) } as CSSProperties} />)}
                          <span className="wz-mine-blocks">{project.boards.slice(0, 8).map((_, i) => <i key={i} />)}</span>
                        </span>
                        <span className="wz-mine-name">{project.name}</span>
                        <span className="wz-mine-kind"><span data-mine-kind="">{projectLine(project)}</span></span>
                        <span className="wz-mine-made" data-mine-made="">{madeOn(project.made)}</span>
                      </button>
                      {renaming?.id === id && (
                        <input className="wz-mine-renaming" data-mine-rename-field="" autoFocus type="text" maxLength={120} aria-label={t('myPresetRenameField')} value={renaming.name}
                          onChange={(e) => setRenaming({ id, name: e.target.value })} onBlur={rename} onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); rename(); } }} />
                      )}
                      {chosen?.id === id && (
                        <span className="wz-mine-acts">
                          {act('inside', 'myPresetInside', project.name, INSIDE_GLYPH, id, () => setInside(x))}
                          {act('rename', 'myPresetRename', project.name, 'M9.5 2l2.5 2.5L5 11.5H2.5V9z', id, () => setRenaming({ id, name: project.name }))}
                          {act('file', 'myPresetSaveFile', project.name, FILE_OUT, id, () => void saveFile(x))}
                          {act('copy', 'myPresetCopy', project.name, 'M4.5 4.5h8v8h-8zM2 9.5V2h7.5', id, () => duplicate(x))}
                          {act('delete', 'myPresetDelete', project.name, 'M2.5 3.5h9M5.5 3.5v-2h3v2M3.5 3.5l.6 9h5.8l.6-9M5.8 6v4M8.2 6v4', id, () => remove(x))}
                        </span>
                      )}
                    </li>
                  );
                }
                if (board) {
                  return (
                    <li key={id} className="wz-mine-cell">
                      <button type="button" className="wz-mine-card" data-mine-card={id} data-mine-board="" aria-pressed={chosen?.id === id} onClick={() => setPicked(id)}>
                        <span className="wz-mine-map" aria-hidden="true">
                          <span className="wz-mine-plot" style={{ flex: 1 }}>
                            {plotOf(board).map((r, i) => <i key={i} style={{ left: `${r.left}%`, top: `${r.top}%`, width: `${r.width}%`, height: `${r.height}%`, '--bar': presetBar(r.colour) } as CSSProperties} />)}
                          </span>
                        </span>
                        <span className="wz-mine-name">{board.name}</span>
                        <span className="wz-mine-kind">
                          <span data-mine-kind="">{cardsLine(board)}</span>
                          {board.cards.some((c) => c.ask || c.hint) && <span className="wz-mine-asks" data-mine-asks="">{t('myPresetQuestions')}</span>}
                        </span>
                        <span className="wz-mine-made" data-mine-made="">{madeOn(board.made)}</span>
                      </button>
                      {renaming?.id === id && (
                        <input className="wz-mine-renaming" data-mine-rename-field="" autoFocus type="text" maxLength={120} aria-label={t('myPresetRenameField')} value={renaming.name}
                          onChange={(e) => setRenaming({ id, name: e.target.value })} onBlur={rename} onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); rename(); } }} />
                      )}
                      {chosen?.id === id && (
                        <span className="wz-mine-acts">
                          {act('inside', 'myPresetInside', board.name, INSIDE_GLYPH, id, () => setInside(x))}
                          {act('rename', 'myPresetRename', board.name, 'M9.5 2l2.5 2.5L5 11.5H2.5V9z', id, () => setRenaming({ id, name: board.name }))}
                          {act('file', 'myPresetSaveFile', board.name, FILE_OUT, id, () => void saveFile(x))}
                          {act('copy', 'myPresetCopy', board.name, 'M4.5 4.5h8v8h-8zM2 9.5V2h7.5', id, () => duplicate(x))}
                          {act('delete', 'myPresetDelete', board.name, 'M2.5 3.5h9M5.5 3.5v-2h3v2M3.5 3.5l.6 9h5.8l.6-9M5.8 6v4M8.2 6v4', id, () => remove(x))}
                        </span>
                      )}
                    </li>
                  );
                }
                return (
                <li key={id} className="wz-mine-cell">
                  <button type="button" className="wz-mine-card" data-mine-card={id} aria-pressed={chosen?.id === id} onClick={() => setPicked(id)}>
                    <span className="wz-mine-map" aria-hidden="true">
                      {linesOf(preset).slice(0, SHOWN_LINES).map((l, i) => (
                        <span key={i} className="wz-mine-bar" style={{ marginLeft: l.level * 8, width: `${Math.min(92 - l.level * 6, 34 + l.length * 2)}%`, '--bar': presetBar(l.colour) } as CSSProperties} />
                      ))}
                    </span>
                    <span className="wz-mine-name">{preset.name}</span>
                    <span className="wz-mine-kind">
                      <span data-mine-kind="">{kindLine(preset)}</span>
                      {preset.rows.some((r) => r.ask) && <span className="wz-mine-asks" data-mine-asks="">{t('myPresetQuestions')}</span>}
                    </span>
                    <span className="wz-mine-made" data-mine-made="">{madeOn(preset.made)}</span>
                  </button>
                  {chosen?.id === id && (
                    <span className="wz-mine-acts">
                      {act('edit', 'myPresetEdit', preset.name, 'M9.5 2l2.5 2.5L5 11.5H2.5V9z', id, () => setEditing({ id, preset }))}
                      {act('file', 'myPresetSaveFile', preset.name, FILE_OUT, id, () => void saveFile(x))}
                      {act('copy', 'myPresetCopy', preset.name, 'M4.5 4.5h8v8h-8zM2 9.5V2h7.5', id, () => duplicate(x))}
                      {act('delete', 'myPresetDelete', preset.name, 'M2.5 3.5h9M5.5 3.5v-2h3v2M3.5 3.5l.6 9h5.8l.6-9M5.8 6v4M8.2 6v4', id, () => remove(x))}
                    </span>
                  )}
                </li>
                );
              })}
            </ul>
            {gone && (
              <div className="wz-mine-gone" data-mine-gone="" role="status">
                <span>{t('myPresetDeleted').replace('{name}', () => nameOf(gone))}</span>
                <button ref={undo} type="button" data-mine-undo="" onClick={() => bringBack(gone)}>{t('graftUndo')}</button>
              </div>
            )}
            {full && <p className="wz-mine-held" role="alert" data-mine-full="">{t('myPresetFull')}</p>}
            {said && <p className="wz-mine-held" role="status" data-mine-said="">{said}</p>}
            <PresetsHeldNote className="wz-mine-held" />
            <div className="wz-pfs-foot wz-mine-foot">
              <span className="wz-pfs-footnote" data-mine-sum="">{chosen ? (chosen.project ? projectSentence(chosen.project) : chosen.board ? boardSentence(chosen.board) : sentence(chosen.preset)) : ''}</span>
              <button type="button" className="wz-pfs-btn wz-pfs-make" data-mine-use="" disabled={!usable} onClick={() => { if (!chosen) return; if (chosen.project) onStartProject?.(chosen.project); else if (chosen.board) onMakeBoard?.(chosen.board); else onUse?.(chosen.preset); }}>{t(projects ? 'myPresetStartProject' : useWord)}</button>
            </div>
          </div>
          )}
        </div>
        <InkTip root={root} />
      </div>
    </div>,
    document.body,
  )}
  {inside && (inside.project || inside.board) && <PresetInside project={inside.project} board={inside.board} line={inside.project ? projectLine(inside.project) : cardsLine(inside.board!)} onClose={() => setInside(null)} />}
  {coming?.kind === 'page' && <PresetInside page={{ kind: 'page', name: coming.name, made: '', ...coming.shape }} line={kindLine({ kind: 'page', name: coming.name, made: '', ...coming.shape })} onClose={() => setComing(null)} onAdd={addComing} />}
  {coming?.kind === 'board' && <PresetInside board={{ kind: 'board', name: coming.name, made: '', ...coming.shape }} line={cardsLine({ kind: 'board', name: coming.name, made: '', ...coming.shape })} onClose={() => setComing(null)} onAdd={addComing} />}
  {coming?.kind === 'project' && <PresetInside project={{ kind: 'project', name: coming.name, made: '', ...coming.shape }} line={projectLine({ kind: 'project', name: coming.name, made: '', ...coming.shape })} onClose={() => setComing(null)} onAdd={addComing} />}
  {editing && !editing.notes && <PresetEditor id={editing.id} preset={editing.preset} onClose={() => setEditing(null)} onSaved={(id) => { setEditing(null); setPicked(id); setGone(null); setQuery(''); }} />}
  {editing?.notes && road && <NotesPresetWindow road={road} onClose={() => setEditing(null)} onSaved={(id) => { setEditing(null); setPicked(id); setGone(null); setQuery(''); }} onNewPreset={() => setEditing({ id: null, preset: null })} />}
  </>);
}

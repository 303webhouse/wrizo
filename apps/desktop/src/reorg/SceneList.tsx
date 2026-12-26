// SCRIPT batch 3, item 14: the scenes under a screenplay Section's row in the Sections tab. A press jumps to the scene; a drag by its grip, or Alt+Up and Alt+Down,
// moves it, within the Section or into another. Every write is store/scriptScenes.ts's; the list's host (PartsList) makes the move and says it.
import { useState, type DragEvent, type KeyboardEvent } from 'react';
import type { SceneRow } from '../store/scriptScenes';

export const SCENE_DRAG = 'application/x-wrizo-scene';
export interface DraggedScene { from: string; scene: string; title: string }
export const isSceneDrag = (dt: DataTransfer): boolean => Array.from(dt.types).includes(SCENE_DRAG);
export function readSceneDrag(dt: DataTransfer): DraggedScene | null {
  try {
    const v = JSON.parse(dt.getData(SCENE_DRAG)) as DraggedScene;
    return v && typeof v.from === 'string' && typeof v.scene === 'string' ? v : null;
  } catch { return null; }
}

export interface SceneListProps {
  sectionId: string;
  rows: SceneRow[];
  label: string;
  untitled: string;
  grip: string;
  /** false: the scenes list and jump, and do not move (the stage offers no moves) */
  canMove: boolean;
  /** the screenplay Sections before and after this one, with the first scene of the one after: where Alt+arrows go past this list's ends */
  prev: { id: string } | null;
  next: { id: string; first: string | null } | null;
  onGo: (sectionId: string, sceneId: string) => void;
  /** the page a scene starts on, as words ("p. 4"); '' when it has none */
  pageOf: (sceneId: string) => string;
  /** a screenplay's Scenes tab: the scene's number through the whole script, and the one her caret is in */
  numberOf?: (sceneId: string) => number;
  here?: string | null;
  /** Board This Scene (reorg/BoardScene.tsx), where it is offered: the Scenes tab of a script, with Plans on */
  onBoard?: (sectionId: string, sceneId: string) => void;
  boardWord?: string;
  onMove: (from: string, scene: string, to: string, before: string | null, title: string) => void;
}

export function SceneList({ sectionId, rows, label, untitled, grip, canMove, prev, next, onGo, pageOf, numberOf, here = null, onBoard, boardWord, onMove }: SceneListProps) {
  const [drop, setDrop] = useState<{ id: string; after: boolean } | null>(null);
  const title = (r: SceneRow) => r.title || untitled;

  const key = (r: SceneRow, i: number) => (e: KeyboardEvent) => {
    // the arrows alone walk the scenes, through every Section's; Home and End go to the first and the last (NOMAD, Dec 26: Tab stops three times on every scene)
    if (!e.altKey && !e.ctrlKey && !e.metaKey && !e.shiftKey && /^(ArrowUp|ArrowDown|Home|End)$/.test(e.key)) {
      const all = Array.from((e.currentTarget.closest('.wz-sliver-panel') ?? document).querySelectorAll<HTMLElement>('[data-scene]')), at = all.indexOf(e.currentTarget as HTMLElement);
      const to = all[e.key === 'Home' ? 0 : e.key === 'End' ? all.length - 1 : at + (e.key === 'ArrowDown' ? 1 : -1)];
      e.preventDefault(); e.stopPropagation();
      to?.focus();
      return;
    }
    if (!e.altKey || e.ctrlKey || e.metaKey || !/^Arrow(Up|Down|Left|Right)$/.test(e.key)) return;
    // the row above is a Section's: its own Alt+arrows must never move the Section for a scene's key
    e.preventDefault();
    e.stopPropagation();
    if (!canMove) return;
    if (e.key === 'ArrowUp') {
      if (i > 0) onMove(sectionId, r.id, sectionId, rows[i - 1].id, title(r));
      else if (prev) onMove(sectionId, r.id, prev.id, null, title(r));
    } else if (e.key === 'ArrowDown') {
      if (i < rows.length - 1) onMove(sectionId, r.id, sectionId, rows[i + 2]?.id ?? null, title(r));
      else if (next) onMove(sectionId, r.id, next.id, next.first, title(r));
    }
  };

  const half = (e: DragEvent): boolean => { const b = (e.currentTarget as HTMLElement).getBoundingClientRect(); return e.clientY > b.top + b.height / 2; };
  const over = (r: SceneRow) => (e: DragEvent) => {
    if (!canMove || !isSceneDrag(e.dataTransfer)) return;
    e.preventDefault();
    e.stopPropagation();
    e.dataTransfer.dropEffect = 'move';
    const after = half(e);
    if (!drop || drop.id !== r.id || drop.after !== after) setDrop({ id: r.id, after });
  };
  const release = (i: number) => (e: DragEvent) => {
    setDrop(null);
    if (!canMove || !isSceneDrag(e.dataTransfer)) return;
    e.preventDefault();
    e.stopPropagation();
    const d = readSceneDrag(e.dataTransfer);
    if (!d) return;
    const before = half(e) ? rows[i + 1]?.id ?? null : rows[i].id;
    if (d.from === sectionId && d.scene === before) return;
    onMove(d.from, d.scene, sectionId, before, d.title);
  };

  return (
    <ol className="reorg-scenes" data-scene-list={sectionId} aria-label={label}>
      {rows.map((r, i) => (
        <li key={r.id} data-scene-li={r.id} data-here={r.id === here ? '' : undefined} data-drop={drop && drop.id === r.id ? (drop.after ? 'after' : 'before') : undefined}
          onDragOver={over(r)} onDrop={release(i)} onDragLeave={(e) => { if (!e.currentTarget.contains(e.relatedTarget as Node)) setDrop(null); }}>
          {canMove && <span className="reorg-scene-grip" data-scene-grip="" title={grip} aria-hidden="true" draggable
            onDragStart={(e) => { e.stopPropagation(); e.dataTransfer.setData(SCENE_DRAG, JSON.stringify({ from: sectionId, scene: r.id, title: title(r) })); e.dataTransfer.effectAllowed = 'move'; }}
            onDragEnd={() => setDrop(null)} />}
          {numberOf && <span className="reorg-scene-num" data-scene-num="">{numberOf(r.id)}</span>}
          {/* the name is a handle too, as a Section's tile is: a press without a drag jumps */}
          <button type="button" className="reorg-scene" data-scene={r.id} draggable={canMove || undefined}
            aria-keyshortcuts={canMove ? 'Alt+ArrowUp Alt+ArrowDown' : undefined}
            onDragStart={(e) => { e.stopPropagation(); if (!canMove) { e.preventDefault(); return; } e.dataTransfer.setData(SCENE_DRAG, JSON.stringify({ from: sectionId, scene: r.id, title: title(r) })); e.dataTransfer.effectAllowed = 'move'; }}
            onDragEnd={() => setDrop(null)}
            onClick={() => onGo(sectionId, r.id)} onKeyDown={key(r, i)}>{title(r)}</button>
          {/* beside the name, not in it: the name stays the button's words */}
          {pageOf(r.id) && <span className="reorg-scene-page" data-scene-page="" onClick={() => onGo(sectionId, r.id)}>{pageOf(r.id)}</span>}
          {onBoard && (
            <button type="button" className="reorg-scene-board" data-scene-board={r.id} aria-label={`${boardWord}: ${title(r)}`} title={boardWord} onClick={() => onBoard(sectionId, r.id)}>
              <svg viewBox="0 0 14 14" width="12" height="12" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.2"><path d="M1.5 3h11v8h-11zM1.5 5.5h11" /></svg>
            </button>
          )}
        </li>
      ))}
    </ol>
  );
}

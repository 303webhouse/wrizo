import { useLayoutEffect, useRef, type KeyboardEvent, type ReactNode } from 'react';
import { useFileUrl } from '../store/useFileUrl';
import { useDeskLexicon } from '../store/deskLexicon';
import {
  boardStructure, flattenLane, withSeqOrder, withLane, withParent, withLanes,
  type OutlineNode, type StructureLane,
} from '../store/boardStructure';
import type { Box } from '../types';
import { generateId } from '../store/persistence';
import { splitOutlineText, outlineTitleEdit, outlineNumber } from '../store/outlineRow';
import { editShownLine, shownLine, shownText } from '../store/shownWords';
import { ScenesDoor } from './ScenesPopover';
import { plainLines } from '../store/entryText';
import type { ChildWord } from '../decks/types';
import { hasHead } from '../store/cardHead';
import { faceKind } from '../reorg/CardFields';

// BM1 S6/S7 — the STORYBOARD and OUTLINE projections. Both are renderers of the
// ONE structure description (store/boardStructure.ts) derived from the board's
// own boxes; neither owns a copy, neither forks the deck. OPEN is unchanged and
// lives in BoardEditor. Reorder/lane/nest are GENUINE button clicks (not HTML5
// drag) so every structural edit travels under a real trusted pointer — the
// same discipline the flip and the doors are held to — while the ORDER they
// write (`seq`) is the board's cross-mode truth: reorder in STORYBOARD and
// OUTLINE shows the same order, because both read the same tree.
//
// Card text edited in OUTLINE writes the SAME box.text OPEN reads (onEditText →
// BoardEditor.commitText), so "the same words everywhere" is literally true.

type BoardMutator = (updater: (prev: Box[]) => Box[]) => void;

interface ProjectionProps {
  boxes: Box[];
  setBoxes: BoardMutator;
  labelFor: (b: Box) => string;   // reuses BoardEditor's own boxLabel (page-pin/ink read live)
  onEditText: (boxId: string, text: string) => void; // reuses commitText
  readOnly?: boolean;             // a system board never structures (defensive; not mounted there)
  // BG1 S1/S3 — the Beginnings row, built ONCE in BoardEditor (one door table,
  // one component, one vanish rule for both surfaces) and handed down. It takes
  // the place of each projection's empty line: those lines told a writer to go
  // to OPEN and add cards there, which is exactly the dead end this ticket
  // removes. Absent (undefined) on a system board, where no row renders at all.
  beginnings?: ReactNode;
  // A BOARD'S PLAN (the reorg, Machina: the Outline view is the Plan): the Presets control, and a row's grey prompt (reorg/backMenu/planPresets.ts). Both absent everywhere else, so nothing new shows there.
  presets?: ReactNode;
  rowHint?: (b: Box) => string;
  // ADD SCENES - the board says which top-level steps take children (`sceneWord`: null = no door) and creates them (`onAddScenes`); absent on a plain Board, so nothing new shows there.
  sceneWord?: (b: Box) => ChildWord | null;
  onAddScenes?: (b: Box, n: number) => void;
  dimmed?: Set<string>;   // Cards a filter on the Board dims (T5): they wear data-filtered-out where they stand
}

const byId = (boxes: Box[]) => new Map(boxes.map((b) => [b.id, b]));

// Siblings of a card = cards sharing its lane AND its parent, in cross-mode
// order. Used by every reorder/indent op so a move is always within one group.
function siblingIdsOf(boxes: Box[], laneId: string, cardId: string): string[] {
  const struct = boardStructure(boxes);
  const lane = struct.lanes.find((l) => l.id === laneId);
  if (!lane) return [];
  let found: OutlineNode[] | null = null;
  const search = (nodes: OutlineNode[], parent: OutlineNode | null) => {
    if (nodes.some((n) => n.boxId === cardId)) found = nodes;
    for (const n of nodes) search(n.children, n);
  };
  search(lane.items, null);
  return (found ?? []).map((n) => n.boxId);
}

function move(boxes: Box[], laneId: string, cardId: string, dir: -1 | 1): Box[] {
  const sibs = siblingIdsOf(boxes, laneId, cardId);
  const i = sibs.indexOf(cardId);
  const j = i + dir;
  if (i < 0 || j < 0 || j >= sibs.length) return boxes;
  const next = sibs.slice();
  [next[i], next[j]] = [next[j], next[i]];
  return withSeqOrder(boxes, next);
}

// --- STORYBOARD ------------------------------------------------------------

// A CARD SHOWS HER WORDS (Fable, Dec 23, 1:11 pm: "A Card shows all its words up to eight lines, then fades"): it showed the first line alone, cut. styles/60-board-cards.css holds the eight lines; data-more says there are others.
function CardWords({ words, head, onOpen }: { head?: boolean; words: string; /** a press, or Enter, opens the Card, as in every other view (Fable, Dec 25) */ onOpen?: () => void }) {
  const ref = useRef<HTMLSpanElement | null>(null);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const look = () => { el.toggleAttribute('data-more', el.scrollHeight - el.clientHeight > 2); };
    look();
    const ro = new ResizeObserver(look);   // a lane drawn narrower, or a face that arrives late, makes other lines of the same words
    ro.observe(el);
    return () => ro.disconnect();
  }, [words]);
  return <span ref={ref} className="board-sb-card-label" {...(onOpen ? { role: 'button', tabIndex: 0, onClick: onOpen, onKeyDown: (e: KeyboardEvent) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onOpen(); } } } : {})}>{head ? <><span className="wz-head">{words.split('\n')[0]}</span>{words.slice(words.split('\n')[0].length)}</> : words}</span>;
}
// A picture Card with words is read by its words, so its picture says nothing. One with none is read by the picture: it carries the word a wordless Card has, and is the way in by keyboard.
function CardPicture({ file, word, onOpen }: { file: string; word?: string; onOpen?: () => void }) {
  const url = useFileUrl(file);
  const door = word && onOpen ? { role: 'button', tabIndex: 0, onKeyDown: (e: KeyboardEvent) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onOpen(); } } } : {};
  return url ? <img className="board-sb-photo" src={url} alt={word ?? ''} {...door} draggable={false} onClick={onOpen} style={{ display: 'block', maxWidth: '100%', maxHeight: 120, cursor: onOpen ? 'pointer' : undefined }} /> : null;
}
const wordsOf = (b: Box, name: string): string => (b.kind === 'text' ? plainLines(b.text ?? '').join('\n') || name : name);

function LaneColumn({ lane, boxes, setBoxes, labelFor, laneOptions, readOnly, sceneWord, onAddScenes, dimmed, onOpen }: { onOpen?: (cardId: string) => void;
  lane: StructureLane; boxes: Box[]; setBoxes: BoardMutator; labelFor: (b: Box) => string;
  laneOptions: { id: string; title: string }[]; readOnly?: boolean;
} & Pick<ProjectionProps, 'sceneWord' | 'onAddScenes' | 'dimmed'>) {
  const { t } = useDeskLexicon();
  const map = byId(boxes);
  const flat = flattenLane(lane); // one ordered column; nesting is OUTLINE's concern
  return (
    <div className="board-lane" data-lane-id={lane.id || '__default'}>
      <div className="board-lane-title">{lane.title || t('boardLaneDefault')}</div>
      {flat.map((boxId, idx) => {
        const b = map.get(boxId);
        if (!b) return null;
        return (
          <div key={boxId} className="board-sb-card" data-sb-card={boxId} data-filtered-out={dimmed?.has(boxId) ? 'true' : undefined}>
            {/* a picture Card shows its picture, not the word for a Card with no words (the comic walk, Dec 26) */}
            {b.kind === 'text' && b.file && <CardPicture file={b.file} word={b.text?.trim() ? undefined : labelFor(b)} onOpen={onOpen && (() => onOpen(boxId))} />}
            {!(b.kind === 'text' && b.file && !b.text?.trim()) && <CardWords words={wordsOf(b, labelFor(b))} head={b.kind === 'text' && hasHead(b.text, !!b.cardKind && !!faceKind(boxes, b))} onOpen={onOpen && (() => onOpen(boxId))} />}
            {!readOnly && (
              <span className="board-sb-card-ctl">
                <button type="button" className="btn-quiet board-sb-up" aria-label="Move up" disabled={idx === 0}
                  onClick={() => setBoxes((prev) => move(prev, lane.id, boxId, -1))}>↑</button>
                <button type="button" className="btn-quiet board-sb-down" aria-label="Move down" disabled={idx === flat.length - 1}
                  onClick={() => setBoxes((prev) => move(prev, lane.id, boxId, 1))}>↓</button>
                {laneOptions.length > 0 && (
                  <select className="board-sb-lane" aria-label="Lane" value={lane.id}
                    onChange={(e) => setBoxes((prev) => withLane(prev, boxId, e.target.value || undefined))}>
                    <option value="">{t('boardLaneDefault')}</option>
                    {laneOptions.map((l) => <option key={l.id} value={l.id}>{l.title}</option>)}
                  </select>
                )}
                {sceneWord?.(b) && onAddScenes && <ScenesDoor box={b} word={sceneWord(b)!} onAdd={onAddScenes} />}
              </span>
            )}
          </div>
        );
      })}
      {flat.length === 0 && <div className="board-lane-empty" />}
    </div>
  );
}

export function StoryboardProjection({ boxes, setBoxes, labelFor, readOnly, beginnings, onAddLane, sceneWord, onAddScenes, dimmed, onOpen }: ProjectionProps & { onAddLane?: () => void; onOpen?: (cardId: string) => void }) {
  const { t } = useDeskLexicon();
  const struct = boardStructure(boxes);
  const hasCards = struct.lanes.some((l) => l.items.length > 0);
  const meta = boxes.find((b) => b.kind === 'board-meta');
  const laneOptions = (meta?.lanes ?? []);

  // BG1 S1 — the lane-append lifted to BoardEditor (its own `onAddLane`), so
  // the row's New Lane door and this button drive ONE mechanism rather than two
  // copies that can drift. The fallback keeps this component honest on its own
  // if it is ever mounted without the prop.
  const addLane = onAddLane ?? (() => {
    const next = [...laneOptions, { id: generateId(), title: `${t('boardLaneDefault')} ${laneOptions.length + 1}` }];
    setBoxes((prev) => withLanes(prev, next, generateId));
  });

  if (!hasCards) {
    // BG1 S1 — the row where the empty line stood. Same gate as OPEN's
    // (`hasCards`, cards only — a lane registry with no cards is not furniture),
    // same "gone the instant there is furniture." A board with lanes but no
    // cards keeps the row, which is what lets New Lane be followed by New Card.
    return <div className="board-projection board-storyboard" data-board-projection="storyboard">
      {beginnings ?? <p className="board-projection-empty">{t('boardStoryboardEmpty')}</p>}
    </div>;
  }
  return (
    <div className="board-projection board-storyboard" data-board-projection="storyboard">
      {/* one lane: its Cards stand in rows across the whole Board, small panels, read left to right (Fable, Dec 26, the comic walk) */}
      <div className={struct.lanes.length === 1 ? 'board-lanes board-lanes--one' : 'board-lanes'}>
        {struct.lanes.map((lane) => (
          <LaneColumn key={lane.id || '__default'} lane={lane} boxes={boxes} setBoxes={setBoxes}
            labelFor={labelFor} laneOptions={laneOptions} readOnly={readOnly} sceneWord={sceneWord} onAddScenes={onAddScenes} dimmed={dimmed} onOpen={onOpen} />
        ))}
      </div>
      {!readOnly && (
        <button type="button" className="btn-quiet board-add-lane" onClick={addLane}>+ {t('beginNewLane')}</button>
      )}
    </div>
  );
}

// --- OUTLINE (the nesting floor — render AND edit genuine nesting) ----------

function OutlineRow({ node, laneId, boxes, setBoxes, labelFor, onEditText, depth, siblings, index, readOnly, sceneWord, onAddScenes, path, numbered, rowHint, dimmed }: {
  node: OutlineNode; laneId: string; boxes: Box[]; setBoxes: BoardMutator;
  labelFor: (b: Box) => string; onEditText: (boxId: string, text: string) => void;
  depth: number; siblings: string[]; index: number; readOnly?: boolean;
  path: number[];      // this row's place in the tree (zero-based indices): its Outline number
  numbered?: boolean;  // a Deck's Outline shows 1 / 5.1 numbers in place of bullets
} & Pick<ProjectionProps, 'sceneWord' | 'onAddScenes' | 'rowHint' | 'dimmed'>) {
  // the Card's words as they stood when she came into the row: every write is read from these, so what she types is never laid over its own last writing
  const stood = useRef<string | null>(null);
  const map = byId(boxes);
  const b = map.get(node.boxId);
  if (!b) return null;
  const hint = rowHint ? rowHint(b) : '';
  const editable = b.kind === 'text';
  // The row's <input> holds the card's TITLE (the first line - an input cannot hold a newline); the card's text shows beside it, read-only. A blur writes only a CHANGED title, through outlineTitleEdit, so the text
  // after the title always survives (it used to write the newline-less input value over the card every time: "First\nOne." became "FirstOne." on a bare click-and-leave).
  const { title: rowTitle, body: rowBody } = splitOutlineText(b.text);
  // the row shows what the Card shows (no stored backslash, no mark); a changed title is written back into the stored line (store/shownWords.ts). Every writer, every theme (Fable, Dec 10, 2:40 pm)
  const title = shownLine(rowTitle).shown;
  const body = shownText(rowBody);

  // Indent: become a child of the immediately-preceding sibling (Tab in an
  // outliner). Outdent: become a sibling of the current parent.
  const indent = () => {
    if (index <= 0) return;
    setBoxes((prev) => withParent(prev, node.boxId, siblings[index - 1]));
  };
  const write = (typed: string) => {
    if (readOnly) return;
    const from = stood.current ?? b.text ?? '';
    const next = outlineTitleEdit(from, editShownLine(splitOutlineText(from).title, typed)) ?? from;
    if (next !== (b.text ?? '')) onEditText(node.boxId, next);
  };
  const outdent = () => {
    const parent = b.parentId;
    if (!parent) return; // already top-level
    const parentBox = map.get(parent);
    setBoxes((prev) => withParent(prev, node.boxId, parentBox?.parentId));
  };

  return (
    <li className="board-outline-row" data-outline-row={node.boxId} data-filtered-out={dimmed?.has(node.boxId) ? 'true' : undefined} style={{ marginLeft: depth * 20 }}>
      {numbered
        ? <span className="board-outline-bullet board-outline-num" data-outline-num={outlineNumber(path)} aria-hidden="true">{outlineNumber(path)}</span>
        : <span className="board-outline-bullet" aria-hidden="true">•</span>}
      {editable ? (
        <>
          <input data-curls=""
            className="board-outline-text"
            data-outline-input={node.boxId}
            defaultValue={title}
            readOnly={readOnly}
            style={rowBody.trim() ? { flex: '0 1 auto', width: `${Math.max(4, title.length + 2)}ch`, maxWidth: '60%' } : undefined}
            onFocus={() => { stood.current = b.text ?? ''; }}
            onChange={(e) => write(e.target.value)}   // saved as she types, as a Card's words are (Fable, Dec 25): the browser's Back in the middle of a row loses nothing
            onBlur={(e) => { write(e.target.value); stood.current = null; }}
          />
          {rowBody.trim() && <span className="board-outline-body" title={body}>{body.replace(/\s*\n\s*/g, ' ')}</span>}
        </>
      ) : (
        <span className="board-outline-text board-outline-readonly">{labelFor(b)}</span>
      )}
      {!readOnly && (
        <span className="board-outline-ctl">
          <button type="button" className="btn-quiet board-ol-up" aria-label="Move up" disabled={index === 0}
            onClick={() => setBoxes((prev) => move(prev, laneId, node.boxId, -1))}>↑</button>
          <button type="button" className="btn-quiet board-ol-down" aria-label="Move down" disabled={index === siblings.length - 1}
            onClick={() => setBoxes((prev) => move(prev, laneId, node.boxId, 1))}>↓</button>
          <button type="button" className="btn-quiet board-ol-indent" aria-label="Indent" disabled={index === 0}
            onClick={indent}>→</button>
          <button type="button" className="btn-quiet board-ol-outdent" aria-label="Outdent" disabled={!b.parentId}
            onClick={outdent}>←</button>
          {sceneWord?.(b) && onAddScenes && <ScenesDoor box={b} word={sceneWord(b)!} onAdd={onAddScenes} />}
        </span>
      )}
      {hint && <span className="board-outline-hint" data-plan-hint="">{hint}</span>}
      {node.children.length > 0 && (
        <ul className="board-outline-children">
          {node.children.map((child, i) => (
            <OutlineRow key={child.boxId} dimmed={dimmed} node={child} laneId={laneId} boxes={boxes} setBoxes={setBoxes}
              labelFor={labelFor} onEditText={onEditText} depth={depth + 1}
              siblings={node.children.map((c) => c.boxId)} index={i} readOnly={readOnly} sceneWord={sceneWord} onAddScenes={onAddScenes} path={[...path, i]} numbered={numbered} rowHint={rowHint} />
          ))}
        </ul>
      )}
    </li>
  );
}

export function OutlineProjection({ boxes, setBoxes, labelFor, onEditText, readOnly, beginnings, sceneWord, onAddScenes, presets, rowHint, dimmed }: ProjectionProps) {
  const { t } = useDeskLexicon();
  const struct = boardStructure(boxes);
  const hasCards = struct.lanes.some((l) => l.items.length > 0);
  if (!hasCards) {
    // BG1 S1 — the row where the empty line stood (see StoryboardProjection).
    return <div className="board-projection board-outline" data-board-projection="outline">
      {beginnings ?? <p className="board-projection-empty">{t('boardOutlineEmpty')}</p>}
      {presets}
    </div>;
  }
  return (
    <div className="board-projection board-outline" data-board-projection="outline">
      {struct.lanes.map((lane) => (
        <section key={lane.id || '__default'} className="board-outline-section" data-outline-section={lane.id || '__default'}>
          {lane.title && <h3 className="board-outline-section-title">{lane.title}</h3>}
          <ul className="board-outline-list">
            {lane.items.map((node, i) => (
              <OutlineRow key={node.boxId} dimmed={dimmed} node={node} laneId={lane.id} boxes={boxes} setBoxes={setBoxes}
                labelFor={labelFor} onEditText={onEditText} depth={0}
                siblings={lane.items.map((n) => n.boxId)} index={i} readOnly={readOnly} sceneWord={sceneWord} onAddScenes={onAddScenes} path={[i]} numbered={!!sceneWord} rowHint={rowHint} />
            ))}
          </ul>
        </section>
      ))}
      {presets}
    </div>
  );
}

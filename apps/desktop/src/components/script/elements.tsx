import { memo, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { widthChFor, type ScriptForm } from '../../store/scriptMetrics';
import { wrapToLines } from '../../store/scriptLedger';
import { type Placed } from '../../store/scriptPaginate';
import { type AutocompleteState } from '../../store/scriptAutocomplete';
import { applyAutoContd, commitText } from '../../store/scriptSmartText';
import { notePasteBlocked, shadowAllows, extractIncomingText } from '../../store/voiceWall';
import { ESC_HINT_ID } from '../../store/escapeExit';
import type { Run, ScriptEl } from '../../types';
import { forwardBackspace, forwardSeed, forwardText, forwardType } from '../../store/scriptForward';
import { PLAINTEXT_MODE, actStyle, elementStyle, elementStyleStatic, furnitureStyle, ghostFor, headStyle } from './styles';
import { keepCaretVisible, setCaretOffset } from './caret';
import { compositionDraft } from '../freeWriteHost';
import { penField } from '../../store/penHold';

// Commit-processing for an element that's about to stop being active:
// auto (CONT'D) first (name-matching reads the raw typed case), then
// uppercase-on-commit for the types that display uppercase.
/** `was`: the line as it stood when she came to it, where the host knows it. */
export function commitElement(elements: ScriptEl[], index: number, form?: ScriptForm, was?: Pick<ScriptEl, 't' | 'text'> | null): ScriptEl[] {
  const el = elements[index];
  if (!el) return elements;
  const text = commitText(el.t, applyAutoContd(elements, index, el.text, was), form);
  if (text === el.text) return elements;
  return elements.map((e, i) => (i === index ? { ...e, text } : e));
}

export type CaretHint = 'start' | 'end' | number;

// FREE WRITE ON A SCREENPLAY (item 17a): the open line holds its words as runs (spans), the struck ones drawn struck. What the script keeps of the line is the words
// outside a struck run, which is also what every reader of the open line (Enter, Tab, a click away, the save) must take - never the node's whole textContent.
const isStruck = (n: Node): boolean => n.nodeType === 1 && (n as Element).classList.contains('fo-struck');
export function openLineText(node: HTMLElement | null | undefined): string {
  if (!node) return '';
  let out = '';
  node.childNodes.forEach((c) => { if (!isStruck(c)) out += c.textContent ?? ''; });
  return out;
}
const paintRuns = (node: HTMLElement, runs: Run[]) => {
  node.textContent = '';
  for (const r of runs) {
    if (!r.text) continue;
    const s = document.createElement('span');
    s.className = r.struck ? 'fo-run fo-struck' : 'fo-run';
    s.textContent = r.text;
    node.appendChild(s);
  }
};
const caretToEnd = (node: HTMLElement) => {
  const sel = window.getSelection();
  if (!sel) return;
  const r = document.createRange();
  r.selectNodeContents(node);
  r.collapse(false);
  sel.removeAllRanges();
  sel.addRange(r);
};

// -- the ONE live contenteditable block --------------------------------------
export function ActiveScriptElement({
  el, caretHint, onInput, onKeyDown, elRef, docIndex, sessionKey, liveCaret, noteCaret, quietMount, stepHistory, forward, forwardLock = true, form,
}: {
  form?: ScriptForm;
  el: ScriptEl;
  caretHint: CaretHint;
  onInput: (text: string) => void;
  onKeyDown: (e: React.KeyboardEvent<HTMLDivElement>) => void;
  elRef: React.MutableRefObject<HTMLDivElement | null>;
  docIndex: number;
  sessionKey: string;
  liveCaret: React.MutableRefObject<{ key: string; offset: number } | null>;
  noteCaret: () => void;
  /** true while the page takes lines from Find and Replace with the keyboard elsewhere: a mount then takes neither the focus nor the scroll (SCRIPT #1) */
  quietMount?: React.MutableRefObject<boolean>;
  /** SCRIPT #4: the page's own undo and redo, which the browser's Edit menu must reach too (true is back) */
  stepHistory?: React.MutableRefObject<(back: boolean) => void>;
  /** item 17a, Free Write: the line writes forward - typing goes in at its end and Backspace strikes - and never moves back (the page remounts the line when this changes) */
  forward?: boolean;
  /** Settings' forward lock (store/forwardLock.ts): off, a Backspace erases a letter instead of striking it */
  forwardLock?: boolean;
}) {
  const nodeRef = useRef<HTMLDivElement | null>(null);
  const [seed] = useState(() => el.text);
  const runsRef = useRef<Run[]>(forward ? forwardSeed(seed) : []);
  const onInputRef = useRef(onInput);
  onInputRef.current = onInput;
  const lockRef = useRef(forwardLock);
  lockRef.current = forwardLock;

  // her words are on the line before it is first painted (as an effect they came a frame late: the line stood blank, seen on a Section switch). Everything else a new line does stays in the effect below
  useLayoutEffect(() => {
    const node = nodeRef.current;
    if (node) { if (forward) paintRuns(node, runsRef.current); else node.textContent = seed; }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const node = nodeRef.current;
    if (!node) return;
    if (!quietMount?.current) {
      // clause 1 of the vertical policy: focus never scrolls the page [ScriptEditor §3]
      node.focus({ preventScroll: true });
      // a page break remounts the active element (React deletes and re-inserts across sheets), so the same edit session restores the live caret offset over the stale hint [ScriptEditor §4]
      const remembered = liveCaret.current && liveCaret.current.key === sessionKey ? liveCaret.current.offset : null;
      const offset = remembered !== null
        ? Math.max(0, Math.min(remembered, seed.length))
        : caretHint === 'start' ? 0 : caretHint === 'end' ? seed.length : caretHint;
      if (forward) caretToEnd(node); else setCaretOffset(node, offset);
      keepCaretVisible(node);
    }

    // I0 pen discipline: the pen points, never types, never inks — the
    // recognizer hazard returns exactly at a live contenteditable and is
    // pre-empted here (BoardTextBox's pattern, verbatim).
    const unfield = penField(node);   // touch-action, by who touches (store/penHold.ts)
    node.setAttribute('handwriting', 'false');
    const neutralizePen = (e: PointerEvent) => {
      if (e.pointerType !== 'pen') return;
      e.preventDefault();
      e.stopPropagation();
    };
    const opts = { passive: false, capture: true } as const;
    node.addEventListener('pointerdown', neutralizePen, opts);
    node.addEventListener('pointermove', neutralizePen, opts);
    node.addEventListener('pointerup', neutralizePen, opts);

    // Voice Wall — foreign paste/drop blocked + whispered; an allowed
    // own-shadow paste proceeds natively (BoardTextBox's pattern, verbatim).
    // FORWARD (item 17a): the line's words are the runs, drawn by this component alone. Every insert is added at the end, every delete is a strike, and no key goes back.
    let step = 0;
    let composing = false;
    let skipEnd = false;
    const draft = compositionDraft(node);   // what the browser drew of a composition, taken back at its end (freeWriteHost.ts, DICT-1)
    const report = () => onInputRef.current(forwardText(runsRef.current));
    const typed = (text: string) => {
      if (!text) return;
      step = 0;
      const before = runsRef.current;
      runsRef.current = forwardType(before, text);
      // a letter on a line that ends in her own unstruck run goes onto that run's text: nothing is rebuilt, and the caret moves by one call. (Rebuilding the line and resetting the selection on every key, and asking
      // where the caret is, each made the page lay out again: on a 120-page screenplay that was most of Free Write's extra cost a key, item 17c.) The scroll is the Typewriter's own; it needs no second look here.
      const tail = node.lastChild as HTMLElement | null;
      const last = before[before.length - 1];
      const body = tail && tail.nodeType === 1 && tail.classList.contains('fo-run') && !tail.classList.contains('fo-struck') && tail.childNodes.length === 1 ? (tail.firstChild as Text) : null;
      if (last && !last.struck && body && body.nodeType === 3) {
        body.appendData(text);
        window.getSelection()?.collapse(body, body.length);
      } else {
        paintRuns(node, runsRef.current);
        caretToEnd(node);
      }
      report();
    };
    const backspace = () => {
      const r = forwardBackspace(runsRef.current, step, lockRef.current);
      step = r.step;
      if (!r.changed) return;
      runsRef.current = r.runs;
      paintRuns(node, runsRef.current);
      caretToEnd(node);
      report();
    };
    const BACK_KEYS = new Set(['ArrowLeft', 'ArrowUp', 'Home', 'PageUp']);
    const onForwardKey = (e: KeyboardEvent) => {
      if (e.isComposing) return;
      const mod = e.ctrlKey || e.metaKey;
      const stop = () => { e.preventDefault(); e.stopPropagation(); };
      if (e.key === 'Backspace') { stop(); backspace(); return; }
      if (e.key === 'Delete' || BACK_KEYS.has(e.key) || (mod && !e.altKey && /^[zy]$/i.test(e.key))) { stop(); return; }
    };
    const onForwardPress = () => caretToEnd(node);   // a press inside the line never takes the caret back into it
    const onCompStart = () => { composing = true; skipEnd = false; draft.forget(); };   // a NEW composition is not the one a delete stopped
    const onDrawn = () => draft.after();
    const onCompEnd = (e: CompositionEvent) => {
      composing = false;
      draft.undo(!e.data);   // the browser's copy of the words goes; the line draws them from her runs
      if (skipEnd) { skipEnd = false; paintRuns(node, runsRef.current); caretToEnd(node); return; }
      typed(e.data || '');
      if (!e.data) { paintRuns(node, runsRef.current); caretToEnd(node); }
    };
    const onForwardBeforeInput = (e: InputEvent) => {
      const it = e.inputType || '';
      if (it.startsWith('delete') && !it.includes('Composition')) {   // Safari's deleteCompositionText is the composition's own step, not her Backspace (SAF-1)
        e.preventDefault();
        if (it.toLowerCase().includes('forward')) return;
        if (composing || e.isComposing) skipEnd = true;
        composing = false;
        draft.undo(true);
        backspace();
        return;
      }
      if (composing || e.isComposing || it === 'insertCompositionText') { draft.before(); return; }
      e.preventDefault();
      if (it === 'insertFromPaste' || it === 'insertFromDrop') {
        const text = extractIncomingText(e);
        if (shadowAllows(text)) { typed(text); return; }
        notePasteBlocked();
        return;
      }
      if (it === 'insertParagraph' || it === 'insertLineBreak') return;   // Enter is the page's: it opens the next element
      if (it.startsWith('insert') && e.data) typed(e.data);
    };

    const onBeforeInput = (e: InputEvent) => {
      const it = e.inputType || '';
      if (forward) { onForwardBeforeInput(e); return; }
      if (it === 'historyUndo' || it === 'historyRedo') {
        e.preventDefault();
        stepHistory?.current(it === 'historyUndo');
        return;
      }
      if (it === 'insertFromPaste' || it === 'insertFromDrop') {
        if (shadowAllows(extractIncomingText(e))) return;
        e.preventDefault();
        notePasteBlocked();
      }
    };
    const blockForeign = (e: Event) => {
      if (shadowAllows(extractIncomingText(e))) return;
      e.preventDefault();
      notePasteBlocked();
    };
    node.addEventListener('beforeinput', onBeforeInput as EventListener);
    node.addEventListener('paste', blockForeign);
    node.addEventListener('drop', blockForeign);
    if (forward) {
      node.addEventListener('keydown', onForwardKey);
      node.addEventListener('mouseup', onForwardPress);
      node.addEventListener('compositionstart', onCompStart);
      node.addEventListener('compositionend', onCompEnd as EventListener);
      node.addEventListener('input', onDrawn);
      node.addEventListener('cut', blockForeign);
    }

    return () => {
      unfield();
      node.removeEventListener('pointerdown', neutralizePen, opts);
      node.removeEventListener('pointermove', neutralizePen, opts);
      node.removeEventListener('pointerup', neutralizePen, opts);
      node.removeEventListener('beforeinput', onBeforeInput as EventListener);
      node.removeEventListener('paste', blockForeign);
      node.removeEventListener('drop', blockForeign);
      node.removeEventListener('keydown', onForwardKey);
      node.removeEventListener('mouseup', onForwardPress);
      node.removeEventListener('compositionstart', onCompStart);
      node.removeEventListener('compositionend', onCompEnd as EventListener);
      node.removeEventListener('input', onDrawn);
      node.removeEventListener('cut', blockForeign);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div
      ref={n => { nodeRef.current = n; elRef.current = n; }}
      className="script-el script-el-active"
      data-type={el.t}
      data-ghost={ghostFor(el.t, form)}
      contentEditable={PLAINTEXT_MODE}
      suppressContentEditableWarning
      role="textbox"
      aria-multiline="true"
      aria-label={`Script ${el.t} — active`}
      aria-describedby={ESC_HINT_ID}
      onInput={() => onInput(openLineText(nodeRef.current))}
      onKeyDown={onKeyDown}
      onKeyUp={noteCaret}
      onMouseUp={noteCaret}
      style={elementStyle(el.t, form)}
      data-doc-index={docIndex}
    />
  );
}

// SC2 S2b — EVERY PROP IS NOW STABLE BY CONSTRUCTION, which is the whole point.
// `onActivate` used to be a fresh `(x, y) => activateAt(i, x, y)` closure per
// element per render — the second of the two things (with elementStyle's object)
// that would have made S5's React.memo a no-op. It is gone: activation is one
// delegated handler on the sequence, reading `data-doc-index` off the DOM, which
// is stable by construction rather than by discipline.
//
// `text` is a prop rather than `el.text` because a page break can cut an action
// block in half; for everything else it IS `el.text`, so identity is unchanged.
// `docIndex` is the DOCUMENT index — `activateAt` addresses the flat element
// array and must keep doing so; a page-local position would silently address
// the wrong element the moment a break moved above it.
//
// SC2 S5 — AND HERE THE SEAM IS TAKEN. `React.memo` is the whole change; S2b
// did the work that makes it bite, which is why this is an edit and not a
// rewrite. Every prop is compared by the default shallow equality and every one
// of them is stable when the element has not changed:
//   `el`        — `setElements` maps with `prev.map((e, i) => i === idx ? {...}
//                 : e)`, so an untouched element keeps its object identity;
//   `text`      — `el.text` by identity for anything unsplit (textOfPart
//                 returns it directly), a value-equal string for a split part;
//   `docIndex`  — a number, and only changes when something above is inserted
//                 or removed, which is exactly when this element must re-render;
//   the flags   — booleans.
// The style object is frozen per type at module level and the click handler is
// delegated to the sequence, so neither reintroduces a fresh identity per
// render. Those were the two things that would have made this a no-op.
//
// WHAT IT IS FOR, from the measurement rather than from intuition: sc2.mjs's S0
// header records that the per-keystroke cost is React reconciling EVERY
// StaticScriptElement, and that `groupIntoScenes` — the brief's original
// suspect — does not run per keystroke at all (AUTOSAVE_MS = 2000, debounced).
// A keystroke changes one element; with this, one element re-renders.
//
// !! VERIFICATION OWED AND NOT YET DONE !! The DIAGNOSIS is measured and on the
// record; the EFFECT of this fix is not. Amendment 1's gate is a regression
// bound judged by checking out the frozen baseline `c1cabe8` on the judging
// machine, measuring, and measuring the tip in the SAME session INTERLEAVED —
// and that is a browser run, held until the machine is quiet. Nothing here may
// be reported as an improvement until that number exists. Four premises in this
// arc read as obvious and were false when measured.
export const StaticScriptElement = memo(function StaticScriptElement({ el, text, docIndex, continues, continuedFrom, charOffset, form }: {
  form?: ScriptForm;
  el: ScriptEl;
  text: string;
  docIndex: number;
  continues: boolean;
  continuedFrom: boolean;
  /** Where this part's text starts in the element's own text: 0 unless it is a continuation part (SCRIPT batch 2, item 1). */
  charOffset: number;
}) {
  return (
    <div
      className="script-el"
      data-type={el.t}
      data-doc-index={docIndex}
      data-continues={continues ? 'true' : undefined}
      data-continued-from={continuedFrom ? 'true' : undefined}
      data-char-offset={charOffset > 0 ? charOffset : undefined}
      style={elementStyleStatic(el.t, form)}
    >
      {text}
    </div>
  );
});

// SC2 S2b — the writer's own text for ONE part of a placed element.
//
// For everything that is not split this returns `el.text` BY IDENTITY, so the
// overwhelmingly common case adds nothing at all — no allocation, no work, and
// the prop identity S5's memo will depend on is unchanged.
//
// For the one permitted split (an action block longer than a whole page) it cuts
// the text at exactly the line the paginator counted to, using the SAME wrap
// function the count came from. That is why `wrapToLines` exists: a second
// slicing routine would have been the obvious way to add this, and the obvious
// way to end up rendering a break the arithmetic did not place.
export function textOfPart(el: ScriptEl, p: Placed, form?: ScriptForm): string {
  if (!p.continues && !p.continuedFrom) return el.text;
  // join('') — never '\n'. The lines concatenate back to the writer's text
  // exactly (scriptLedger's own contract), so a part is a genuine SUBSTRING and
  // `pre-wrap` re-wraps it into the identical lines. Joining with '\n' also
  // renders correctly and is a lie about the text: it writes breaks the writer
  // never typed into the DOM.
  return wrapToLines(el.text, widthChFor(el.t, form)).slice(p.lineOffset, p.lineOffset + p.lines).join('');
}

// SCRIPT batch 2, item 2 — the page furniture of a speech broken across a page: (MORE), or the cue with (CONT'D). Not the writer's text: it
// carries no doc index (so no click lands in it and no reader of the lines counts it), it cannot be typed in, and it is never stored.
export const ScriptFurniture = memo(function ScriptFurniture({ kind, text, form }: { kind: 'more' | 'contd' | 'scene' | 'act' | 'act-foot'; text: string; form?: ScriptForm }) {
  // a television act's name and its END OF: hers to read, never to type in
  if (kind === 'act' || kind === 'act-foot') return <div className="script-furniture" data-furniture="act" style={actStyle(kind === 'act-foot')}>{text}</div>;
  return <div className="script-furniture" data-furniture={kind} aria-hidden={kind === 'scene' ? undefined : 'true'} style={kind === 'scene' && form ? headStyle(form) : furnitureStyle(form)}>{text}</div>;
});

// SCRIPT batch 2, item 1 — where a continuation part's text begins in the element's own text, from the same wrap as textOfPart, so a click
// on page two's part of a speech (or an action block) puts the caret on the word clicked rather than that many characters from the start.
export function partStart(el: ScriptEl, p: Placed, form?: ScriptForm): number {
  if (!p.continuedFrom || p.lineOffset <= 0) return 0;
  return wrapToLines(el.text, widthChFor(el.t, form)).slice(0, p.lineOffset).join('').length;
}

export function AutocompletePopover({ state, index, indentCh }: { state: AutocompleteState; index: number; indentCh: number }) {
  return (
    <div className="script-autocomplete" role="listbox" aria-label="Script autocomplete" style={{ marginLeft: `${indentCh}ch` }}>
      {state.options.map((o, i) => (
        <div key={o} className="script-autocomplete-opt" data-highlighted={i === index ? 'true' : 'false'} role="option" aria-selected={i === index}>
          {o}
        </div>
      ))}
    </div>
  );
}

// READ ALOUD AND TABLE READ: THE ROW, AND THE READING (TRUST; Fable, Dec 24: read-aloud-brief-dec24.md). Loaded only at her press. It reads what is on the page from her caret's paragraph (or only what she
// has selected) to the end of this Section, one sentence to an utterance (a browser falls silent on long ones), with only a voice that lives on this computer (reorg/readVoices.ts). It stops at Close, Escape,
// a letter she types (which lands at once: no key is held), and when she leaves. NOTHING IS SAVED: the voice and the speed are remembered for this visit alone. NOTHING CHANGES ON HER PAGE: the sentence being
// read is lit by a ::highlight() rule of its own, and the page moves only when that sentence has left the window.
import { useEffect, useRef, useState } from 'react';
import { useDeskLexicon } from '../../store/deskLexicon';
import { getSelectionOffsets, rangeFromPlainOffsets } from '../../store/caretOffset';
import { editorPlainText } from '../../store/lineRows';
import { castVoices, narratorOf, onVoices, voicesNow } from '../readVoices';
import { holdCaret } from '../ReadAloudMark';
import { proseSentences, scriptSentences, type At, type ScriptPart } from './spoken';
import './readRow.css';

interface Item { text: string; heading?: boolean; speaker?: string | null; scene?: number; light: () => Range | null }
interface Run { items: Item[]; start: number; /** a script's characters, in the order they first speak */ names: string[] }

// ---- where the words stand on the page ----------------------------------------------------------------------------------------

/** How many letters of `root`'s words stand before a place in it. */
function offsetIn(root: Node, node: Node, offset: number): number {
  const before = document.createRange();
  before.selectNodeContents(root);
  before.setEnd(node, offset);
  return before.toString().length;
}
function pointIn(root: Node, offset: number): [Node, number] | null {
  const walk = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  let left = offset, last: Node | null = null;
  for (let n = walk.nextNode(); n; n = walk.nextNode()) {
    const length = n.textContent?.length ?? 0;
    if (left <= length) return [n, left];
    left -= length;
    last = n;
  }
  return last ? [last, last.textContent?.length ?? 0] : null;
}
function between(a: Node, from: number, b: Node, to: number): Range | null {
  const s = pointIn(a, from), e = pointIn(b, to);
  if (!s || !e) return null;
  const range = document.createRange();
  range.setStart(...s);
  range.setEnd(...e);
  return range;
}

// ---- a screenplay: its lines as they stand on the sheets (a long one may be cut across two) -----------------------------------

const EL = '.script-el[data-doc-index]';
const partsOf = (index: number): { el: HTMLElement; at: number }[] => [...document.querySelectorAll<HTMLElement>(`.script-sheet .script-el[data-doc-index="${index}"]`)]
  .map((el) => ({ el, at: Number(el.getAttribute('data-char-offset')) || 0 })).sort((a, b) => a.at - b.at);
function scriptElements(): ScriptPart[] {
  const seen = new Map<number, ScriptPart>();
  for (const el of document.querySelectorAll<HTMLElement>(`.script-sheet ${EL}`)) {
    const index = Number(el.getAttribute('data-doc-index'));
    if (!seen.has(index)) seen.set(index, { index, type: el.getAttribute('data-type') ?? '', text: partsOf(index).reduce((text, p) => text.slice(0, p.at).padEnd(p.at, ' ') + (p.el.textContent ?? ''), '') });
  }
  return [...seen.values()].sort((a, b) => a.index - b.index);
}
function scriptPlace(node: Node, offset: number): At | null {
  const el = (node instanceof Element ? node : node.parentElement)?.closest<HTMLElement>(EL);
  return el ? { index: Number(el.getAttribute('data-doc-index')), at: (Number(el.getAttribute('data-char-offset')) || 0) + offsetIn(el, node, offset) } : null;
}
function scriptLight(index: number, from: number, to: number): Range | null {
  const parts = partsOf(index);
  const holds = (x: number) => [...parts].reverse().find((p) => p.at <= x) ?? parts[0];
  const a = holds(from), b = holds(Math.max(from, to - 1));
  return a && b ? between(a.el, from - a.at, b.el, to - b.at) : null;
}

/** What there is to read, asked once, at her press. */
function collect(script: boolean): Run {
  const selection = window.getSelection(), range = selection && selection.rangeCount ? selection.getRangeAt(0) : null;
  if (script) {
    const elements = scriptElements();
    const names = [...new Set(scriptSentences(elements).flatMap((l) => (l.speaker ? [l.speaker] : [])))];
    const a = range ? scriptPlace(range.startContainer, range.startOffset) : null, b = range ? scriptPlace(range.endContainer, range.endOffset) : null;
    const chosen = !!a && !!b && !range!.collapsed;
    const lines = scriptSentences(elements, chosen ? { from: a!, to: b! } : null);
    const start = !chosen && a ? Math.max(0, lines.findIndex((l) => l.index >= a.index)) : 0;
    return { names, start, items: lines.map((l) => ({ text: l.text, heading: l.heading, speaker: l.speaker, scene: l.scene, light: () => scriptLight(l.index, l.from, l.to) })) };
  }
  const editor = document.querySelector<HTMLElement>('.forward-only-editor');
  if (editor) {
    const read = proseSentences(editorPlainText(editor), getSelectionOffsets(editor));
    return { names: [], start: read.start, items: read.list.map((s) => ({ text: s.text, heading: s.heading,
      light: () => { const now = document.querySelector<HTMLElement>('.forward-only-editor'); return now ? rangeFromPlainOffsets(now, s.from, s.to) : null; } })) };
  }
  // a Section that builds itself: read as it stands, row by row
  const built = document.querySelector<HTMLElement>('[data-built-list]');
  if (!built) return { names: [], start: 0, items: [] };
  if (range && !range.collapsed && built.contains(range.commonAncestorContainer)) {
    const chosen = range.cloneRange();
    return { names: [], start: 0, items: proseSentences(range.toString(), null).list.map((s) => ({ text: s.text, light: () => chosen })) };
  }
  const rows = [...built.querySelectorAll<HTMLElement>('.wz-row')];
  const blocks = rows.length ? rows : ([...built.children] as HTMLElement[]).filter((c) => !c.matches('[data-built-head], button'));
  return { names: [], start: 0, items: blocks.flatMap((row) => proseSentences(row.textContent ?? '', null).list.map((s) => ({ text: s.text, light: () => between(row, s.from, row, s.to) }))) };
}

// ---- the light, and the page under it ------------------------------------------------------------------------------------------

type Registry = { set(name: string, lit: unknown): void; delete(name: string): boolean };
const NAMES = ['wz-read', 'wz-read-pale'] as const;
/** The page moves only when the sentence has left the window: its own scroller, never the page's place. */
function follow(range: Range): void {
  const rect = range.getBoundingClientRect();
  if (!rect.height) return;
  let scroller = range.startContainer.parentElement;
  while (scroller && !(scroller.scrollHeight > scroller.clientHeight + 1 && /auto|scroll/.test(getComputedStyle(scroller).overflowY))) scroller = scroller.parentElement;
  const box = scroller?.getBoundingClientRect();
  const top = Math.max(box?.top ?? 0, 0), bottom = Math.min(box?.bottom ?? window.innerHeight, window.innerHeight);
  if (rect.top >= top && rect.bottom <= bottom) return;
  const by = rect.top - (top + (bottom - top) * 0.3);
  if (scroller) scroller.scrollTop += by; else window.scrollBy(0, by);
}
function light(range: Range | null): void {
  const lit = (CSS as unknown as { highlights?: Registry }).highlights, Lit = (window as unknown as { Highlight?: new (r: Range) => unknown }).Highlight;
  if (!lit || !Lit) return;
  for (const name of NAMES) lit.delete(name);
  if (!range) return;
  lit.set(document.documentElement.getAttribute('data-page') === 'dark' ? NAMES[1] : NAMES[0], new Lit(range));
  follow(range);
}

// ---- the row -------------------------------------------------------------------------------------------------------------------

const RATES = [0.8, 1, 1.2, 1.4];
const REST = 350;   // after a heading
const visit = { rate: 1, narrator: null as string | null, picks: {} as Record<string, string> };   // this visit only: nothing is stored

const Icon = ({ d }: { d: string }) => <svg viewBox="0 0 24 24" aria-hidden="true"><path d={d} /></svg>;

export default function ReadRow({ script, onClose }: { entryId: string; script: boolean; onClose: () => void }) {
  const { t } = useDeskLexicon();
  const [run] = useState(() => collect(script));
  const [at, setAt] = useState(run.start);
  const [rate, setRate] = useState(visit.rate);
  const [picked, setPicked] = useState(0);
  const [paused, setPaused] = useState(false);
  const [listOpen, setListOpen] = useState(false);
  const [voices, setVoices] = useState(voicesNow);
  useEffect(() => onVoices(() => setVoices(voicesNow())), []);
  const close = useRef(onClose);
  close.current = onClose;
  const held = useRef(false), ended = useRef(false);   // paused during the rest after a heading: it waits

  useEffect(() => {
    const synth = window.speechSynthesis, item = run.items[at];
    const local = voicesNow(), narrator = narratorOf(local, navigator.language, visit.narrator);
    if (!item || !narrator) { close.current(); return undefined; }
    let live = true, rest = 0;
    const as = item.speaker ? castVoices(run.names, local, narrator, visit.picks).get(item.speaker) : undefined;
    const u = new SpeechSynthesisUtterance(item.text);
    u.voice = as?.voice ?? narrator;   // always set: left unset, a browser speaks with its own default, which may send the words away
    u.lang = u.voice.lang;
    u.rate = rate;
    u.pitch = as?.pitch ?? 1;
    const next = () => { if (!live) return; if (held.current) ended.current = true; else setAt((n) => n + 1); };
    u.onend = () => { if (!live) return; if (item.heading) rest = window.setTimeout(next, REST); else next(); };
    u.onerror = () => { if (live) close.current(); };
    held.current = false;
    ended.current = false;
    setPaused(false);
    synth.cancel();
    synth.resume();
    synth.speak(u);
    light(item.light());
    return () => { live = false; window.clearTimeout(rest); synth.cancel(); };
  }, [run, at, rate, picked]);

  useEffect(() => {
    const stop = () => { window.speechSynthesis.cancel(); close.current(); };
    const writing = (el: EventTarget | null) => el instanceof HTMLElement && (el.isContentEditable || el.tagName === 'TEXTAREA' || el.tagName === 'INPUT');
    const key = (e: KeyboardEvent) => {
      if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); stop(); return; }
      if (!e.ctrlKey && !e.metaKey && !e.altKey && (e.key.length === 1 || e.key === 'Backspace' || e.key === 'Delete' || e.key === 'Enter') && writing(e.target)) stop();
    };
    const input = (e: Event) => { if (writing(e.target)) stop(); };
    document.addEventListener('keydown', key, true);
    document.addEventListener('beforeinput', input, true);
    window.addEventListener('pagehide', stop);
    return () => { document.removeEventListener('keydown', key, true); document.removeEventListener('beforeinput', input, true); window.removeEventListener('pagehide', stop); window.speechSynthesis.cancel(); light(null); };
  }, []);

  const narrator = narratorOf(voices, navigator.language, visit.narrator);
  const cast = script && narrator ? castVoices(run.names, voices, narrator, visit.picks) : null;
  const scene = run.items[at]?.scene;
  const here = script ? [...new Set(run.items.flatMap((i) => (i.scene === scene && i.speaker ? [i.speaker] : [])))] : [];
  const step = (by: number) => { const rateNow = RATES[Math.min(RATES.length - 1, Math.max(0, RATES.indexOf(rate) + by))]!; visit.rate = rateNow; setRate(rateNow); };
  const pause = () => {
    const synth = window.speechSynthesis;
    if (!paused) { held.current = true; synth.pause(); setPaused(true); return; }
    held.current = false;
    synth.resume();
    setPaused(false);
    if (ended.current) { ended.current = false; setAt((n) => n + 1); }
  };
  const list = (who: string | null, value: string, pick: (uri: string) => void) => (
    <select data-read-who={who ?? undefined} data-read-voice={who === null ? '' : undefined} aria-label={t('readVoice')} title={t('readVoice')} value={value} onChange={(e) => { pick(e.target.value); setPicked((n) => n + 1); }}>
      {voices.map((v) => <option key={v.voiceURI} value={v.voiceURI}>{v.name}</option>)}
    </select>
  );
  const reads = (uri: string) => { visit.narrator = uri; };

  return (
    <>
      <div className="wz-read-row" role="group" aria-label={script ? t('tableRead') : t('readAloud')} data-read-row="" data-read-at={at}>
        <button type="button" data-read="back" aria-label={t('readBack')} title={t('readBack')} disabled={at <= 0} onMouseDown={holdCaret} onClick={() => setAt((n) => Math.max(0, n - 1))}><Icon d="M7 6v12M18 6l-8 6 8 6z" /></button>
        <button type="button" data-read="pause" aria-label={paused ? t('readGoOn') : t('readPause')} title={paused ? t('readGoOn') : t('readPause')} aria-pressed={paused} onMouseDown={holdCaret} onClick={pause}><Icon d={paused ? 'M8 5l11 7-11 7z' : 'M9 6v12M15 6v12'} /></button>
        <button type="button" data-read="forward" aria-label={t('readForward')} title={t('readForward')} onMouseDown={holdCaret} onClick={() => setAt((n) => n + 1)}><Icon d="M17 6v12M6 6l8 6-8 6z" /></button>
        <button type="button" data-read="slower" aria-label={t('readSlower')} title={t('readSlower')} disabled={rate <= RATES[0]!} onMouseDown={holdCaret} onClick={() => step(-1)}><Icon d="M6 12h12" /></button>
        <span className="wz-read-rate" data-read-rate="">{`${rate}×`}</span>
        <button type="button" data-read="faster" aria-label={t('readFaster')} title={t('readFaster')} disabled={rate >= RATES[RATES.length - 1]!} onMouseDown={holdCaret} onClick={() => step(1)}><Icon d="M6 12h12M12 6v12" /></button>
        {script
          ? <button type="button" data-read="voice" aria-label={t('readVoice')} title={t('readVoice')} aria-expanded={listOpen} onMouseDown={holdCaret} onClick={() => setListOpen((o) => !o)}><Icon d="M12 4a3.5 3.5 0 1 1 0 7 3.5 3.5 0 0 1 0-7zM5 20a7 7 0 0 1 14 0" /></button>
          : narrator && list(null, narrator.voiceURI, reads)}
        <button type="button" data-read="close" aria-label={t('readClose')} title={t('readClose')} onMouseDown={holdCaret} onClick={onClose}><Icon d="M7 7l10 10M17 7L7 17" /></button>
      </div>
      {script && listOpen && narrator && (
        <div className="wz-read-cast" data-read-cast="">
          <label><span>{t('readNarrator')}</span>{list('', narrator.voiceURI, reads)}</label>
          {here.map((name) => <label key={name}><span>{name}</span>{list(name, cast?.get(name)?.voice.voiceURI ?? narrator.voiceURI, (uri) => { visit.picks = { ...visit.picks, [name]: uri }; })}</label>)}
        </div>
      )}
    </>
  );
}

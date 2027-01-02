// CURLY QUOTES IN A BOX THAT PRINTS (Fable, Dec 26, 11:58: "every place whose words are printed"). A field marked data-curls (a title, a Page's or Project's name, a caption, a cell, a Card's title and
// fields) takes her marks curled as she types. The mark is swapped through the browser's own edit, so one Ctrl+Z gives the straight one back and it stays. One listener, for every marked field.
import { curlTyped, curls, dashBefore } from './curly';
import { hyphensBefore } from './emDash';
import { peekJournalEntry } from './persistence';

type Box = HTMLInputElement | HTMLTextAreaElement;

/** A screenplay's or a play's own fields (its Title Page, its Sections' names, its name in the top row; data-curls="page") stay as typed. */
const aScript = (): boolean => { const id = /#\/page\/([^/?]+)/.exec(window.location.hash)?.[1]; return !!id && peekJournalEntry(id)?.pageType === 'script'; };

export function installCurlyFields(doc: Document = document): () => void {
  let busy = false;
  const turn = (el: Box, at: number): void => {
    const was = el.value, typed = was[at] ?? '', cut = hyphensBefore(was.slice(0, at), typed);
    if (cut) {   // the long dash (store/emDash.ts), by the browser's own edit too
      busy = true;
      el.setSelectionRange(at - cut, typed === '-' ? at + 1 : at); doc.execCommand('insertText', false, '—');
      const to = at - cut + (typed === '-' ? 1 : 2); el.setSelectionRange(to, to);
      busy = false; return;
    }
    const next = curlTyped(was, at);
    if (!next) return;
    const start = el.selectionStart, end = el.selectionEnd;
    busy = true;
    for (let i = was.length - 1; i >= 0; i -= 1) {
      if (was[i] === next[i]) continue;
      el.setSelectionRange(i, i + 1);
      doc.execCommand('insertText', false, next[i]);
    }
    const dashed = dashBefore(next, at);
    if (dashed) { el.setSelectionRange(at - dashed.cut - 1, at); doc.execCommand('insertText', false, '—'); }
    if (start !== null && end !== null) el.setSelectionRange(start - (dashed?.cut ?? 0), end - (dashed?.cut ?? 0));
    busy = false;
  };
  const boxOf = (e: Event): Box | null => {
    const el = e.target as Box;
    return !busy && curls() && el.matches?.('input[data-curls], textarea[data-curls]') && !(el.getAttribute('data-curls') === 'page' && aScript()) ? el : null;
  };
  const onInput = (e: Event): void => {
    const el = boxOf(e), made = e as InputEvent;
    if (el && made.inputType === 'insertText' && made.data?.length === 1 && el.selectionStart) turn(el, el.selectionStart - 1);
  };
  // a mark a dead key composes
  const onComposed = (e: Event): void => {
    const el = boxOf(e);
    if (el && /["']$/.test((e as CompositionEvent).data ?? '') && el.selectionStart) turn(el, el.selectionStart - 1);
  };
  doc.addEventListener('input', onInput);
  doc.addEventListener('compositionend', onComposed);
  return () => { doc.removeEventListener('input', onInput); doc.removeEventListener('compositionend', onComposed); };
}

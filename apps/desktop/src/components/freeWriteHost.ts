// FREE WRITE'S HOST, UPDATED BY APPENDING (bug-list #110 and #101; Fable, Nov 22, 2:30 pm). A committed word (Space) or a new line (Enter) used to give the editor a NEW html string for the WHOLE page, and React set the host's innerHTML to it:
// 254 KB at 50,000 words, every node of the page made again, its layout started from nothing, and the caret re-anchored on top of it (removeAllRanges 22 ms a key at 50,000 words against 6 for a letter, 10 against 2 at 20,000:
// space-enter-cost.mjs on main). But the page is drawn LINE BY LINE (decorateMarkdownForCard splits at every newline and decorates each line alone), so a word added at the end of the last run changes only the TAIL of that run's html:
// the new html is the old html with more at its end. This is the rule that says when that holds, as a pure function so it can be proved and shown to fail (scripts/harness/free-write-host-unit.mjs).
//   same    nothing changed
//   tail    the runs are the same count, none but the last differs, the last has the same wrapper and its html is the old html with MORE at its end: append that suffix inside the last run's element
//   newrun  one run was added after runs that did not change: add that run's element
//   full    anything else (a strike, an edit in the middle, the first paint, an empty page): the host is written whole, as it always was
export interface RunHtml { struck: boolean; inner: string }
export type HostPlan = { kind: 'same' } | { kind: 'tail'; suffix: string } | { kind: 'newrun'; run: RunHtml } | { kind: 'full' };

// ONE LINE RESTYLED (Fable, Dec 4: a Space cost a restyle of every line of the page, about 3,000 at 50,000 words, to add one word). The page is styled line by line, so a finished line (one that has its newline) cannot change while the text
// still begins with it: its html is kept, and only what follows the finished lines is styled. `key` is whatever the styler reads besides the line itself; a new key, or any change in a finished line, styles every line again.
export interface StyledRun { key: string; head: string; headHtml: string; html: string }   // head: the finished lines, newlines and all
export function styleRun(prev: StyledRun | null | undefined, text: string, key: string, styleLine: (line: string) => string): StyledRun {
  const kept = prev && prev.key === key && text.startsWith(prev.head) ? prev : null;
  const lines = text.slice(kept ? kept.head.length : 0).split('\n').map((line) => styleLine(line));
  const last = lines.pop() ?? '';   // the line she is on
  const headHtml = (kept ? kept.headHtml : '') + lines.map((h) => `${h}\n`).join('');
  return { key, head: text.slice(0, text.lastIndexOf('\n') + 1), headHtml, html: headHtml + last };
}

export const runElementHtml = (r: RunHtml): string => `<span class="fo-run${r.struck ? ' fo-struck' : ''}">${r.inner}</span>`;

// THE WORD SHE IS ON STAYS IN ONE TEXT NODE (Dec 23): her caret stands after that node, so a letter added to it moves nothing and the caret is not placed again. Placing it was the dearest thing a key did on a long page (about 8 ms
// at 50,000 words). A word with markup in it (an escaped mark, the guard that gives a new line its height) is written as a string, as before.
export function writeWord(el: Element, html: string): void {
  if (/[<&]/.test(html)) { el.innerHTML = html; return; }
  const only = el.childNodes.length === 1 && el.firstChild?.nodeType === 3 ? (el.firstChild as Text) : null;
  if (only) { if (only.data !== html) only.data = html; return; }
  el.textContent = '';
  el.appendChild(document.createTextNode(html));
}

const same = (a: RunHtml, b: RunHtml): boolean => a.struck === b.struck && a.inner === b.inner;

export function planHost(prev: readonly RunHtml[] | null, next: readonly RunHtml[]): HostPlan {
  if (!prev || prev.length === 0 || next.length === 0) return { kind: 'full' };
  if (next.length === prev.length) {
    for (let i = 0; i < next.length - 1; i += 1) if (!same(prev[i], next[i])) return { kind: 'full' };
    const a = prev[prev.length - 1];
    const b = next[next.length - 1];
    if (same(a, b)) return { kind: 'same' };
    // TAIL-ONLY: the same kind of run, and the new html begins with every character of the old
    if (a.struck === b.struck && !b.struck && b.inner.length > a.inner.length && b.inner.startsWith(a.inner)) return { kind: 'tail', suffix: b.inner.slice(a.inner.length) };
    return { kind: 'full' };
  }
  if (next.length === prev.length + 1) {
    for (let i = 0; i < prev.length; i += 1) if (!same(prev[i], next[i])) return { kind: 'full' };
    return { kind: 'newrun', run: next[next.length - 1] };
  }
  return { kind: 'full' };
}

// THE BROWSER'S OWN DRAWING OF A COMPOSITION, TAKEN BACK (DICT-1, Fable, Dec 22). A soft keyboard and dictation compose: the browser writes the word into the host itself, and Free Write then draws it from its model. Since the host
// is appended to rather than written whole (above), the browser's copy was left standing: every composed word drawn twice. So what the BROWSER changes is noted - only between its `beforeinput` and its `input`, never our own writes -
// and undone at compositionend: the host is as it was before the word, and the model's write is the one drawing. The page is neither read nor written whole: the cost is the size of the browser's own changes. Her caret goes back with
// it when nothing will be written next: putting a text node's characters back drops the caret to the node's start. After a commit the editor places the caret itself, and a second placing would cost a layout on a long page.
export interface CompositionDraft { before(): void; after(): void; forget(): void; undo(giveCaretBack: boolean): void }
export function compositionDraft(host: Node): CompositionDraft {
  let notes: MutationRecord[] = [];
  let seen: MutationRecord[] = [];
  let was: [Node, number, Node, number] | null = null; // her caret (or selection) before the browser's first change
  const watch = new MutationObserver((r) => { seen.push(...r); });
  const stop = (): void => { watch.takeRecords(); watch.disconnect(); seen = []; };
  return {
    before() {
      stop();
      const s = notes.length ? null : document.getSelection();
      if (s) was = s.anchorNode && s.focusNode ? [s.anchorNode, s.anchorOffset, s.focusNode, s.focusOffset] : null;
      watch.observe(host, { subtree: true, childList: true, characterData: true, characterDataOldValue: true });
    },
    after() { notes.push(...seen, ...watch.takeRecords()); stop(); },
    forget() { notes = []; },
    undo(giveCaretBack) {
      stop();
      if (!notes.length) return;
      for (let i = notes.length - 1; i >= 0; i -= 1) {
        const m = notes[i];
        if (m.type === 'characterData') { (m.target as CharacterData).data = m.oldValue ?? ''; continue; }
        m.addedNodes.forEach((n) => { if (n.parentNode === m.target) m.target.removeChild(n); });
        const next = m.nextSibling?.parentNode === m.target ? m.nextSibling : null;
        m.removedNodes.forEach((n) => { m.target.insertBefore(n, next); });
      }
      // only while the page still has the focus: a composition ended by her leaving must not pull her back
      if (giveCaretBack && was && was[0].isConnected && was[2].isConnected && host.contains(document.activeElement)) document.getSelection()?.setBaseAndExtent(...was);
      notes = [];
    },
  };
}

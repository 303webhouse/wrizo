// WRITING AT THE END OF A PAGE SHE HAS, ON THE PHONE (MOBILE-B; Fable, Dec 24, 5:18 pm; the ten lines of 12:17: a new line at the end first). She sees the Page's last lines and writes under them. While she types, her
// words are held as a phone note is (sendNote.openPage: on the phone at every keystroke, sent nowhere); when she leaves, they go in at the end of the Page as it then stands, above its note texts, and the held note
// goes. So a change that came down while she wrote is under them, never over; and if the app is closed mid-writing her words reach the Journal at the next opening, as a note does. The account takes the Page only if it
// still says what the phone started from (fix/push-stamp-dec24): SHUT UNTIL THAT RULE IS LIVE. `window.wrizoPhoneWrite` opens it for a check.
import { useEffect, useRef, useState, type ReactNode } from 'react';
import type { JournalEntry } from '../types';
import type { DeskTermId } from '../store/deskLexicon';
import { flushNow, getJournalEntry, getSystemKind, saveJournalEntry } from '../store/persistence';
import { syncOnce } from '../store/sync';
import { buildsContents, buildsItself } from '../store/builtSources';
import { escapeTyped } from '../store/hiddenMarks';
import { stripLine } from '../store/markRuns';
import { noteStart } from '../reorg/footnotes';
import { Icon } from './icons';
import { openPage } from './sendNote';

export const WRITE_ON = false;
export const writeOn = (): boolean => WRITE_ON || (window as unknown as { wrizoPhoneWrite?: boolean }).wrizoPhoneWrite === true;

/** A Page of words she may add to: not a Board, a screenplay, a template's form or a list that builds itself. */
export function writable(e: JournalEntry | undefined): boolean {
  return !!e && !e.deletedAt && !(e as { purgedAt?: string }).purgedAt && e.pageType !== 'board' && e.pageType !== 'script' && !getSystemKind(e) && !e.pageSettings?.template && !buildsItself(e) && !buildsContents(e);
}

/** Her words at the end of the Page's words, above the note texts, the marks' own characters escaped so that each stays the letter she typed. */
export function appendAtEnd(text: string, words: string): string {
  const lines = text.split('\n'), start = noteStart(lines), notes = lines.slice(start);
  let body = lines.slice(0, start).join('\n').replace(/\n+$/, '');
  if (body) body += '\n';
  body += escapeTyped(words, body, body.length);
  return notes.length ? `${body}\n\n${notes.join('\n')}` : body;
}

/** The last lines of the Page as they show, for her to write under. */
function lastLines(text: string): string[] {
  const lines = text.split('\n');
  return lines.slice(0, noteStart(lines)).map((l) => stripLine(l, { lists: true }).replace(/\[@[^\]\n]*\]|\[\^[\w-]+\]/g, '')).filter((l) => l.trim() && !l.startsWith('```')).slice(-4);
}

export function PhoneAppend({ t, id, name, onLeave }: { t: (term: DeskTermId) => string; id: string; name: string; onLeave: () => void }): ReactNode {
  const [page] = useState(openPage);
  const [text, setText] = useState('');
  const [kept, setKept] = useState(true);
  const said = useRef('');
  const gone = useRef(false);
  /** her words into the Page as it stands now; false: they could not go in, and are still held */
  const put = (): boolean => {
    const words = said.current.replace(/\s+$/, '');
    if (gone.current || !words.trim()) return true;
    const e = getJournalEntry(id);
    if (!writable(e)) return false;   // the Page went while she wrote: her words stay a note, and reach the Journal
    saveJournalEntry({ ...e!, text: appendAtEnd(e!.text ?? '', words), updatedAt: new Date().toISOString() });
    flushNow();
    page.keep('');
    gone.current = true;
    void syncOnce();
    return true;
  };
  const leaving = useRef(put);
  leaving.current = put;
  useEffect(() => () => { leaving.current(); page.finish(); }, [page]);
  const type = (value: string): void => { said.current = value; setText(value); setKept(page.keep(value)); };
  const leave = (): void => { if (put() || page.keep(said.current)) onLeave(); else setKept(false); };
  const before = lastLines(getJournalEntry(id)?.text ?? '');
  return (
    <div className="mc-write">
      <header className="mc-head">
        <div className="mc-top">
          <button type="button" className="mc-back mc-ib" aria-label={t('mobileBack')} onClick={leave}><Icon name="back" /></button>
          <div className="mc-ttl"><h1 className="mc-h">{name}</h1></div>
          <button type="button" className="mc-btn mc-done" data-done onClick={leave}>{t('mobileDone')}</button>
        </div>
      </header>
      {!kept && <p className="mc-dim mc-unkept" role="alert">{t('mobileNotKept')}</p>}
      {before.length > 0 && <div className="mc-before" data-mc-before="">{before.map((l, i) => <p key={i}>{l}</p>)}</div>}
      <textarea className="mc-pad" data-mc-append="" aria-label={t('mobileWriteOn')} autoFocus value={text} onChange={(e) => type(e.target.value)} />
    </div>
  );
}

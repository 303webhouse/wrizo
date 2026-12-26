// CHECK THIS SCRIPT (Fable, Dec 25, 8:55 pm; NOMAD): at Feedback's foot on a script, with No AI on or off. A press reads the script (store/scriptCheck.ts) and lists what is plainly so, a line each with her words in it. A press on a line
// goes there and lights it once; "Two names, or one?" opens Rename Everywhere. Read again two seconds after she stops, as the Names tab is, so a line she has mended leaves the list. Nothing is kept.
import { paintScaleOf } from '../store/paintScale';
import { useCallback, useEffect, useState, type MouseEvent, useRef } from 'react';
import { useDeskLexicon, type DeskTermId } from '../store/deskLexicon';
import { openMenuAt } from '../store/menusDrawers';
import { subscribe } from '../store/persistence';
import { checkScript, type CheckKind, type Finding } from '../store/scriptCheck';
import { openFootAgain } from './backMenu/FeedbackHome';
import { lightGreen, unlightGreen } from './greenLight';
import { askRename, scriptHostOf } from './scriptHost';

const SAYS: Record<CheckKind, DeskTermId> = { unsaid: 'scriptCheckUnsaid', unnamed: 'scriptCheckUnnamed', bracket: 'scriptCheckBracket', empty: 'scriptCheckEmpty', where: 'scriptCheckWhere', when: 'scriptCheckWhen', twins: 'scriptCheckTwins' };
const holdFocus = (e: MouseEvent) => e.preventDefault();
const AFTER_MS = 2000, LIT_MS = 1800, LOOK_FRAMES = 90;

// she goes to a line in another Section and its page is a new one: the list stands there too, for the same script
let listed: string | null = null;
// the line to light, once its page is up
let toLight: { section: string; index: number } | null = null;
let lit = 0;

/** Light this line of the open script once: painted over her words, never on them (reorg/greenLight.ts). */
function lightWhenUp(entryId: string): void {
  const want = toLight;
  if (!want || want.section !== entryId) return;
  toLight = null;
  let frames = 0;
  const look = () => {
    const nodes = [...document.querySelectorAll<HTMLElement>(`.script-sheet .script-el[data-doc-index="${want.index}"]`)];
    if (!nodes.length) { if (++frames < LOOK_FRAMES) requestAnimationFrame(look); return; }
    lightGreen(nodes.map((node) => { const range = document.createRange(); range.selectNodeContents(node); return range; }), []);
    window.clearTimeout(lit);
    lit = window.setTimeout(unlightGreen, LIT_MS);
  };
  requestAnimationFrame(() => requestAnimationFrame(look));   // after the page has settled her caret there
}

export default function ScriptCheck({ entryId, form, open }: { entryId: string; form?: 'stage'; open: boolean }) {
  const { t } = useDeskLexicon();
  const [found, setFound] = useState<Finding[] | null>(null);
  const read = useCallback(() => {
    const host = scriptHostOf(entryId);
    if (!host) return;
    listed = host.script();
    setFound(checkScript(host.sections(), form, host.here()));
  }, [entryId, form]);
  useEffect(() => { if (listed && listed === scriptHostOf(entryId)?.script()) read(); else listed = null; lightWhenUp(entryId); }, [entryId, read]);
  const standing = found !== null;
  useEffect(() => {
    if (!open || !standing) return undefined;
    let timer = 0;
    const due = () => { timer = 0; read(); }, later = () => { window.clearTimeout(timer); timer = window.setTimeout(due, AFTER_MS); };
    const soon = () => { if (!timer) later(); };   // her words being saved do not begin the wait again
    document.addEventListener('input', later, true);
    document.addEventListener('keydown', later, true);
    const off = subscribe(soon);   // and after a rename, an undo, a line mended in another Section: whatever changed her script without a key of hers here
    read();   // the menu opens again: the list as her script stands now
    return () => { off(); window.clearTimeout(timer); document.removeEventListener('input', later, true); document.removeEventListener('keydown', later, true); };
  }, [open, standing, read]);
  const go = (f: Finding) => {
    const host = scriptHostOf(entryId);
    if (!host) return;
    if (f.kind === 'twins' && f.next) { askRename({ name: f.words, to: f.next }); if (openMenuAt('names')) return; askRename(null); }
    const index = host.sections().find((s) => s.id === f.section)?.elements.findIndex((el) => el.id === f.element) ?? -1;
    if (index < 0) { read(); return; }   // that line is gone since: the list is read again
    toLight = { section: f.section, index };
    openFootAgain('checks');
    host.go({ section: f.section, element: f.element, order: 0 });
    lightWhenUp(entryId);
  };
  // WHAT IT FOUND COMES INTO SIGHT (NOMAD, Dec 26; an ordinary laptop's 590 px): the list stood under the menu's foot, and a press seemed to do nothing. The menu rolls only as far as it must, and never past the button
  const box = useRef<HTMLDivElement>(null);
  const press = () => {
    read();
    window.requestAnimationFrame(() => window.requestAnimationFrame(() => {
      const el = box.current?.getBoundingClientRect(), body = box.current?.closest<HTMLElement>('.wz-drawer-body');
      if (!el || !body) return;
      const b = body.getBoundingClientRect(), under = Math.min(el.bottom - b.bottom, el.top - b.top - 8);
      if (under > 0) body.scrollTop += under / paintScaleOf(body);
    }));
  };
  const say = (f: Finding) => t(SAYS[f.kind]).replace('{words}', () => f.words).replace('{next}', () => f.next ?? '');
  return (
    <div ref={box} className="wz-sc" data-script-check="">
      <button type="button" className="wz-said-door" data-script-check-go="" onMouseDown={holdFocus} onClick={press}><span>{t('scriptCheck')}</span></button>
      <div role="status">
        {found && found.length === 0 && <p className="wz-sc-none" data-script-check-none="">{t('scriptCheckNone')}</p>}
      </div>
      {found && found.length > 0 && (
        <ul className="wz-sc-list" aria-label={t('scriptCheck')}>
          {found.map((f, i) => <li key={`${f.kind} ${f.section} ${f.element} ${i}`}><button type="button" className="wz-sc-row" data-script-find={f.kind} onMouseDown={holdFocus} onClick={() => go(f)}>{say(f)}</button></li>)}
        </ul>
      )}
    </div>
  );
}

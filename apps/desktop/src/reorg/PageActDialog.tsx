import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useDeskLexicon } from '../store/deskLexicon';
import { useProjectName } from './ReorgRail';
import { cancelPageAct, copyDoc, moveDoc, otherProjects, sectionCount, usePendingPageAct } from './pageActs';

// THE ASK BEFORE A MOVE, A COPY OR AN ADD (Nick, Dec 19, 12:54 pm: "a dialog box should ask if they are sure they want to perform any of these actions"; Fable's 12:56 pm: it names the Page and where it is going;
// Trash keeps the delete gate's own). Mounted ONCE (App.tsx, beside DeleteDialog) and drawn the same way: portalled to the body over a scrim, a real alertdialog, focus on Cancel, Tab kept inside, Esc and a press on the
// scrim cancel and the focus goes back to where it was. It is an overlay: the page under it never moves, resizes or unmounts. A Move and a Copy To ask WHERE first (the Projects the Page is not in), then ask to be sure;
// an Add to This Project already knows where, so it only asks to be sure. Nothing is written until she says so.
const fill = (s: string, k: string, v: string | number): string => s.replace(`{${k}}`, String(v));

export function PageActDialog() {
  const pending = usePendingPageAct();
  const { t } = useDeskLexicon();
  const nameOf = useProjectName();
  const [to, setTo] = useState<string | null>(null);
  const boxRef = useRef<HTMLDivElement | null>(null);
  const returnFocus = useRef<HTMLElement | null>(null);
  const key = pending ? `${pending.verb}:${pending.entryId}` : '';

  useEffect(() => { setTo(pending?.target ?? null); }, [key]);   // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!pending) return undefined;
    returnFocus.current = document.activeElement as HTMLElement | null;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); cancelPageAct(); return; }
      if (e.key === 'Tab' && boxRef.current) {
        const f = [...boxRef.current.querySelectorAll<HTMLElement>('button')];
        if (f.length === 0) return;
        const first = f[0], last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    };
    window.addEventListener('keydown', onKey, true);
    return () => {
      window.removeEventListener('keydown', onKey, true);
      try { returnFocus.current?.focus?.(); } catch { /* gone */ }
    };
  }, [key]);   // eslint-disable-line react-hooks/exhaustive-deps

  // focus lands on the first thing she can answer: a Project to pick, or Cancel when it is only asking to be sure
  useEffect(() => {
    if (!pending) return undefined;
    const raf = requestAnimationFrame(() => {
      const root = boxRef.current;
      if (!root) return;
      (root.querySelector<HTMLElement>('[data-page-act-pick]') ?? root.querySelector<HTMLElement>('[data-page-act-cancel]'))?.focus();
    });
    return () => cancelAnimationFrame(raf);
  }, [key, to]);   // eslint-disable-line react-hooks/exhaustive-deps

  if (!pending) return null;
  const { verb, entryId, name } = pending;
  const n = sectionCount(entryId);
  const go = () => {
    if (!to) return;
    const untitled = t('reorgUntitled');
    if (verb === 'copy') copyDoc(entryId, to, untitled, t('pageActCopyWordSet'));
    else moveDoc(entryId, to, untitled);
    cancelPageAct();
  };
  const asking = to == null;
  const projects = asking ? otherProjects(entryId) : [];
  const ask = (() => {
    if (!to) return '';
    const word = verb === 'copy' ? (n > 1 ? 'pageActAskCopyParts' : 'pageActAskCopy') : verb === 'add' ? (n > 1 ? 'pageActAskAddParts' : 'pageActAskAdd') : (n > 1 ? 'pageActAskMoveParts' : 'pageActAskMove');
    return fill(fill(fill(t(word), 'name', name), 'to', nameOf(to)), 'n', n);
  })();
  return createPortal(
    <div className="wz-delete-scrim" onMouseDown={(e) => { if (e.target === e.currentTarget) cancelPageAct(); }}>
      <div ref={boxRef} className="wz-delete-dialog wz-pageact" role="alertdialog" aria-modal="true" aria-labelledby="wz-pageact-title" data-page-act-dialog={verb}>
        <div className="wz-delete-title" id="wz-pageact-title" data-page-act-title="">{asking ? fill(t(verb === 'copy' ? 'pageActPickCopy' : 'pageActPickMove'), 'name', name) : ask}</div>
        {asking && (projects.length > 0 ? (
          <ul className="wz-pageact-picks">
            {projects.map((p) => (
              <li key={p.id}><button type="button" className="wz-delete-btn wz-pageact-pick" data-page-act-pick={p.id} onClick={() => setTo(p.id)}>{nameOf(p.id)}</button></li>
            ))}
          </ul>
        ) : <p className="wz-pageact-none">{t('pageActNone')}</p>)}
        <div className="wz-delete-btns">
          <button type="button" className="wz-delete-btn" data-page-act-cancel="" onClick={() => cancelPageAct()}>{t('deleteDialogCancel')}</button>
          {!asking && <button type="button" className="wz-delete-btn wz-delete-go" data-page-act-go="" onClick={go}>{t(verb === 'copy' ? 'pageActGoCopy' : verb === 'add' ? 'pageActGoAdd' : 'pageActGoMove')}</button>}
        </div>
      </div>
    </div>,
    document.body,
  );
}

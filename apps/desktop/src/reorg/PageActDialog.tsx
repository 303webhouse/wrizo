import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useDeskLexicon, type DeskTermId } from '../store/deskLexicon';
import { useProjectName } from './ReorgRail';
import { boardsFor, cancelPageAct, copyDoc, copyInto, moveDoc, gather, homeOf, moveInto, moveOut, newProject, otherProjects, sectionCount, sortedOf, takersIn, usePendingPageAct } from './pageActs';
import { useOneWords } from './panels/onePages';
import { useActionToast } from '../components/ActionToast';
import { getJournalEntry, pinPageToBoard } from '../store/persistence';
import { cutAtWord } from '../store/entryText';
import { walkRows } from './smallWindow';

// THE ASK BEFORE A MOVE, A COPY OR AN ADD (Nick, Dec 19, 12:54 pm: "a dialog box should ask if they are sure they want to perform any of these actions"; Fable's 12:56 pm: it names the Page and where it is going;
// Trash keeps the delete gate's own). Mounted ONCE (App.tsx, beside DeleteDialog) and drawn the same way: portalled to the body over a scrim, a real alertdialog, focus on Cancel, Tab kept inside, Esc and a press on the
// scrim cancel and the focus goes back to where it was. It is an overlay: the page under it never moves, resizes or unmounts. A Move and a Copy To ask WHERE first (the Projects the Page is not in), then ask to be sure;
// an Add to This Project already knows where, so it only asks to be sure. Nothing is written until she says so.
// PIN TO A BOARD… (Fable, Dec 26) is asked in the same window: her Boards by name, each with its Project, the newest first. One press pins it and says so; there is nothing to be sure of, since a pin takes nothing away.
// AS A SECTION (Fable, Dec 26): where the Project has Pages that can take it, being sure also says how it goes in: as its own Page (as it always did) or as a Section of one of them. And a Page can go to a new Project.
const fill = (s: string, k: string, v: string | number): string => s.replace(`{${k}}`, () => String(v));
const NEW = 'new', TOGETHER = 'together', OUT = 'out';   // (no Project's id, no Page's)

/** "5 Pages and 1 Board" */
export function howMany(all: { pages: string[]; boards: string[] }, t: (id: DeskTermId) => string): string {
  const said = (k: number, one: DeskTermId, more: DeskTermId): string => (k ? fill(t(k === 1 ? one : more), 'n', k) : '');
  return [said(all.pages.length, 'olPageOne', 'olPageMany'), said(all.boards.length, 'olBoardOne', 'olBoardMany')].filter(Boolean).join(` ${t('pageActAnd')} `);
}

export function PageActDialog() {
  const pending = usePendingPageAct();
  const { t } = useDeskLexicon();
  const nameOf = useProjectName();
  const w = useOneWords(), toast = useActionToast();
  const [to, setTo] = useState<string | null>(null);
  const [into, setInto] = useState<string | null>(null);   // the Page it becomes a Section of; null, its own Page
  const [fresh, setFresh] = useState('');   // the name of a new Project
  const [title, setTitle] = useState('');   // the name of the new Page that several become together
  const boxRef = useRef<HTMLDivElement | null>(null);
  const returnFocus = useRef<HTMLElement | null>(null);
  const key = pending ? `${pending.verb}:${pending.entryId}:${pending.also?.length ?? 0}` : '';

  useEffect(() => { setTo(pending?.target ?? null); setInto(null); setFresh(''); setTitle(''); }, [key]);   // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!pending) return undefined;
    returnFocus.current = document.activeElement as HTMLElement | null;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); cancelPageAct(); return; }
      if (e.key === 'Tab' && boxRef.current) {
        const f = [...boxRef.current.querySelectorAll<HTMLElement>('button:not([tabindex="-1"]), input')];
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
      (root.querySelector<HTMLElement>('[data-page-act-pick], [data-page-act-new-name], [data-page-act-how][aria-checked="true"], [data-page-act-go]') ?? root.querySelector<HTMLElement>('[data-page-act-cancel]'))?.focus();
    });
    return () => cancelAnimationFrame(raf);
  }, [key, to]);   // eslint-disable-line react-hooks/exhaustive-deps

  if (!pending) return toast.node;
  const { verb, entryId, name } = pending, called = cutAtWord(name, 56);
  const ids = [entryId, ...(pending.also ?? [])], many = ids.length > 1, all = sortedOf(ids);
  const what = howMany(all, t);
  const n = sectionCount(entryId);
  const go = () => {
    if (!to) return;
    if (to === OUT) { ids.forEach(moveOut); cancelPageAct(); return; }
    const untitled = t('reorgUntitled'), project = to === NEW ? newProject(fresh, t('guideProjEmpty')) : to;
    const whole = (id: string): void => { if (verb === 'copy') copyDoc(id, project, untitled, t('pageActCopyWordSet')); else moveDoc(id, project, untitled); };
    if (into === TOGETHER) { gather(all.pages, project, title.trim() || untitled, verb === 'copy'); all.boards.forEach(whole); }
    else if (into) { all.pages.forEach((id) => { if (verb === 'copy') copyInto(id, into); else moveInto(id, into); }); all.boards.forEach(whole); }
    else ids.forEach(whole);
    cancelPageAct();
  };
  const pin = (id: string): void => { const b = getJournalEntry(id); if (!b || !pinPageToBoard(entryId, id, { display: true })) return;   // (shown: the old sheet made it a member that stood nowhere, and she met an empty place)
    cancelPageAct(); toast.show(fill(t('pageActPinned'), 'name', cutAtWord(w.titleOf(b), 48))); };
  const asking = to == null;
  const projects = asking && verb !== 'pin' ? otherProjects(entryId) : [], boards = verb === 'pin' ? boardsFor(entryId) : [];
  const takers = to && to !== NEW && to !== OUT && all.one ? takersIn(all.pages[0], to, w.docName).filter((d) => !ids.includes(d.id)) : [];
  const ways: { id: string | null; word: string }[] = !to || to === OUT || !all.pages.length ? [] : [{ id: null, word: t(many ? 'pageActOwnPages' : 'pageActOwnPage') }, ...(all.one && all.pages.length > 1 ? [{ id: TOGETHER, word: t('pageActTogether') }] : []), ...takers.map((d) => ({ id: d.id, word: fill(t(many ? 'pageActAsSections' : 'pageActAsSection'), 'name', cutAtWord(d.name, 48)) }))];
  // the arrows walk the ways in, as in any such list
  const walk = (e: React.KeyboardEvent<HTMLUListElement>) => {
    if (e.key === 'Enter') { e.preventDefault(); go(); return; }   // Enter does the filled press, wherever the keys are
    const by = e.key === 'ArrowDown' ? 1 : e.key === 'ArrowUp' ? -1 : 0;
    if (!by) return;
    e.preventDefault();
    const list = ways.map((x) => x.id), next = list[(list.indexOf(into) + by + list.length) % list.length];
    setInto(next);
    e.currentTarget.querySelector<HTMLElement>(`[data-page-act-how="${CSS.escape(next ?? '')}"]`)?.focus();
  };
  const ask = (() => {
    if (!to) return '';
    if (to === OUT) return many ? fill(t('pageActAskOutMany'), 'what', what) : fill(fill(fill(t(n > 1 ? 'pageActAskOutParts' : 'pageActAskOut'), 'name', called), 'from', nameOf(homeOf(entryId))), 'n', n);
    if (many) return fill(fill(t(verb === 'copy' ? 'pageActAskCopyMany' : verb === 'add' ? 'pageActAskAddMany' : 'pageActAskMoveMany'), 'what', what), 'to', to === NEW ? t('guideProjHead') : nameOf(to));
    const word = verb === 'copy' ? (n > 1 ? 'pageActAskCopyParts' : 'pageActAskCopy') : verb === 'add' ? (n > 1 ? 'pageActAskAddParts' : 'pageActAskAdd') : (n > 1 ? 'pageActAskMoveParts' : 'pageActAskMove');
    return fill(fill(fill(t(word), 'name', called), 'to', to === NEW ? t('guideProjHead') : nameOf(to)), 'n', n);
  })();
  return createPortal(
    <div className="wz-delete-scrim" onMouseDown={(e) => { if (e.target === e.currentTarget) cancelPageAct(); }}>
      <div ref={boxRef} className="wz-delete-dialog wz-pageact wz-win" role="alertdialog" aria-modal="true" aria-labelledby="wz-pageact-title" data-page-act-dialog={verb}>
        <div className="wz-delete-title wz-win-head" id="wz-pageact-title" data-page-act-title="">{!asking ? ask : many ? fill(t(verb === 'copy' ? 'pageActPickCopyMany' : verb === 'add' ? 'pageActPickAddMany' : 'pageActPickMoveMany'), 'what', what) : fill(t(verb === 'copy' ? 'pageActPickCopy' : verb === 'add' ? 'pageActPickAdd' : verb === 'pin' ? 'pageActPickPin' : 'pageActPickMove'), 'name', called)}</div>
        {asking && (
          <ul className="wz-pageact-picks wz-win-rows" onKeyDown={walkRows}>
            {projects.map((p) => (
              <li key={p.id}><button type="button" className="wz-delete-btn wz-pageact-pick wz-win-row" data-page-act-pick={p.id} onClick={() => setTo(p.id)}><span>{nameOf(p.id)}</span></button></li>
            ))}
            {boards.map((b) => { const e = getJournalEntry(b.id); return e && <li key={b.id}><button type="button" className="wz-delete-btn wz-pageact-pick wz-win-row" data-page-act-pick={b.id} onClick={() => pin(b.id)}><span>{w.titleOf(e)}</span>{b.project && <span className="wz-pageact-at wz-win-at">{nameOf(b.project)}</span>}</button></li>; })}
            {verb === 'move' && ids.some((id) => homeOf(id) != null) && <li key="out"><button type="button" className="wz-delete-btn wz-pageact-pick wz-win-row" data-page-act-pick="out" onClick={() => setTo(OUT)}><span>{t('olNotIn')}</span></button></li>}
            {verb !== 'pin' && <li key="new"><button type="button" className="wz-delete-btn wz-pageact-pick wz-pageact-new wz-win-row" data-page-act-pick="new" onClick={() => setTo(NEW)}><span>+ {t('guideProjHead')}</span></button></li>}
          </ul>
        )}
        {to === NEW && <input data-curls="" className="wz-pageact-name" data-page-act-new-name="" type="text" maxLength={80} placeholder={t('pageActNewName')} aria-label={t('pageActNewName')} value={fresh} onChange={(e) => setFresh(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); go(); } }} />}
        {ways.length > 1 && (
          <ul className="wz-pageact-picks wz-pageact-how" role="radiogroup" aria-label={t('pageActHow')} onKeyDown={walk}>
            {ways.map((x) => (
              <li key={x.id ?? 'own'} role="none"><button type="button" role="radio" aria-checked={into === x.id} tabIndex={into === x.id ? 0 : -1} className="wz-pageact-way" data-page-act-how={x.id ?? ''} onClick={() => setInto(x.id)}>{x.word}</button></li>
            ))}
          </ul>
        )}
        {into === TOGETHER && <input data-curls="" className="wz-pageact-name" data-page-act-page-name="" type="text" maxLength={80} placeholder={t('pageActPageName')} aria-label={t('pageActPageName')} value={title} onChange={(e) => setTitle(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); go(); } }} />}
        <div className="wz-delete-btns wz-win-foot">
          <button type="button" className="wz-delete-btn wz-win-cancel" data-page-act-cancel="" onClick={() => cancelPageAct()}>{t('deleteDialogCancel')}</button>
          {!asking && <button type="button" className="wz-delete-btn wz-delete-go wz-win-go" data-page-act-go="" onClick={go}>{t(verb === 'copy' ? 'pageActGoCopy' : verb === 'add' ? 'pageActGoAdd' : 'pageActGoMove')}</button>}
        </div>
      </div>
    </div>,
    document.body,
  );
}

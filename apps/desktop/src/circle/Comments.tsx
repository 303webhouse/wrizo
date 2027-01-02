// THIS PAGE, AS HER READERS LEFT IT (Fable, Dec 30): what they said, in the order of the Page (Read's own: the whole piece first, then by its place). A comment her mouse is on lights its words on the Page beside it, in the browser's own highlight, so
// not a letter of the Page is touched. Nothing here is counted, and none of it ever goes to the AI.
import { useEffect, useState } from 'react';
import { useDeskLexicon } from '../store/deskLexicon';
import { called, dayWords, put, today } from './days';
import { Mark } from './Mark';
import { useSaid } from './Windows';
import type { Circle, Comment, Workshop } from './shapes';

/** the words of a comment on her Page: lit while `quote` is given, put out when it is not */
export function lightWords(quote: string | null): void {
  const reg = (CSS as unknown as { highlights?: Map<string, unknown> }).highlights, H = (window as unknown as { Highlight?: new (...r: Range[]) => unknown }).Highlight; if (!reg || !H) return;
  reg.delete('wz-reader'); reg.delete('wz-reader-pale'); if (!quote) return;
  const page = document.querySelector('.mode-page .forward-only-editor'); if (!page) return;
  const walk = document.createTreeWalker(page, NodeFilter.SHOW_TEXT), nodes: { n: Text; at: number }[] = []; let all = '';
  for (let n = walk.nextNode() as Text | null; n; n = walk.nextNode() as Text | null) { nodes.push({ n, at: all.length }); all += n.data; }
  const i = all.indexOf(quote); if (i < 0) return;
  const spot = (o: number): [Text, number] => { let k = nodes.length - 1; while (k > 0 && nodes[k]!.at > o) k -= 1; return [nodes[k]!.n, o - nodes[k]!.at]; };
  const r = document.createRange(), [a, ao] = spot(i), [b, bo] = spot(i + quote.length); r.setStart(a, ao); r.setEnd(b, bo);
  const ink = getComputedStyle(page).color.match(/[\d.]+/g)?.map(Number) ?? [0, 0, 0]; reg.set((ink[0]! + ink[1]! + ink[2]!) > 420 ? 'wz-reader-pale' : 'wz-reader', new H(r));
}

export function Comments({ shop, title, circle, onSend, onStart, onReport }: { shop: Workshop; title: string; circle: Circle | undefined; onSend: () => void; onStart: () => void; onReport: (comment: string) => Promise<void> }) {
  const { t } = useDeskLexicon(), said = useSaid(), [on, setOn] = useState<string | null>(null), [answering, setAnswering] = useState<string | null>(null), [told, setTold] = useState<{ id: string; line: string } | null>(null);
  const report = (id: string): void => { void onReport(id).then(() => setTold({ id, line: t('circReported') }), (e) => setTold({ id, line: said(e) })); };
  const waits = shop.comments.find((c) => !c.answer)?.id ?? null, days = { today: t('circToday'), yesterday: t('circYesterday') };
  useEffect(() => { lightWords(shop.comments.find((c) => c.id === on)?.quote ?? null); return () => lightWords(null); }, [on, shop.comments]);
  if (!shop.sent || !circle) return (
    <div className="wz-page-side is-none">
      <h2>{title}</h2><p>{t('circNobodyHas')}</p>
      <button type="button" className="wz-circle-do is-lit" onClick={shop.circles.length ? onSend : onStart}>{t(shop.circles.length ? 'circSend' : 'circStart')}</button>
    </div>
  );
  const one = (c: Comment) => (
    <li key={c.id} className="wz-comment" data-waits={c.id === waits || undefined} data-on={on === c.id || undefined} onPointerEnter={() => setOn(c.id)} onPointerLeave={() => setOn(null)}>
      <Mark name={c.by} />
      <div>
        <p className="wz-comment-who"><b>{c.by ?? t('circReader')}</b><time>{dayWords(c.day, today(), days)}</time></p>
        {c.quote ? <blockquote>{c.quote}</blockquote> : <p className="wz-comment-whole">{t('circWhole')}</p>}
        <p className="wz-comment-text">{c.text}</p>
        {c.answer && <p className="wz-comment-answer"><b>{t('circYou')}</b>{c.answer}</p>}
        {answering === c.id
          ? <form className="wz-comment-write" onSubmit={(e) => { e.preventDefault(); setAnswering(null); }}><textarea autoFocus rows={3} aria-label={t('circAnswer')} placeholder={put(t('circAnswerTo'), { who: c.by ? called(c.by) : t('circThisReader') })} /><span><button type="button" onClick={() => setAnswering(null)}>{t('circNotNow')}</button><button type="submit" className="is-do">{t('circAnswer')}</button></span></form>
          : (
            <p className="wz-comment-acts">
              {!c.answer && <button type="button" data-circle-answer="" onClick={() => setAnswering(c.id)}>{t('circAnswer')}</button>}
              <button type="button" aria-pressed={!!c.helped}>{t('circHelped')}</button>
              <button type="button" className="wz-circle-more" data-circle-report="" aria-label={t('circReport')} title={t('circReport')} onClick={() => report(c.id)}><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4 14V2.500h8l-2 3 2 3H4" /></svg></button>
            </p>
          )}
        {told?.id === c.id && <p className="wz-comment-told" role="status">{told.line}</p>}
      </div>
    </li>
  );
  return (
    <div className="wz-page-side">
      <div className="wz-page-side-name"><h2>{title}</h2><p>{put(t('circWith'), { circle: circle.name, day: dayWords(shop.sent.day, today(), days) })}</p></div>
      {shop.sent.changed && <p className="wz-page-side-new"><span>{t('circChanged')}</span><button type="button" className="wz-circle-quiet" onClick={onSend}>{t('circSendNew')}</button></p>}
      <ol>{shop.comments.map(one)}</ol>
    </div>
  );
}

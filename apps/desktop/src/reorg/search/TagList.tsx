import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDeskLexicon } from '../../store/deskLexicon';
import { InkTip } from '../../components/ink/InkTip';
import { firstLine } from '../../store/entryText';
import { boardWords, tagList, tagName } from '../../store/tagOps';
import type { HerTag } from '../../store/cardTags';
import { doRenameTag, doUndoTag, toggleTagSort, type SearchState } from './searchStore';

// SEARCH'S TAGS TAB (T3; the notes brief of Dec 9, drawing N4; Fable, 4:53 pm: the fourth tab of the Back menu's Search, two lines to a row). Her tags, with how many Cards say each and the Boards they are
// on; one sort control; Rename and Merge as icons that name themselves, with one Undo said at the foot (store/tagOps.ts). The field above filters by name. A tag is gone when no Card says it. No "last
// used": a Card keeps no time of its own, and nothing new is saved.

const fill = (s: string, vals: Record<string, string | number>): string => Object.entries(vals).reduce((acc, [k, v]) => acc.replace(`{${k}}`, () => String(v)), s);

export function TagList({ s, fromId, focusField }: { s: SearchState; fromId: string; focusField: () => void }) {
  const { t } = useDeskLexicon();
  const navigate = useNavigate();
  const [renaming, setRenaming] = useState<{ key: string; value: string; bad: boolean } | null>(null);
  const [merging, setMerging] = useState<string | null>(null);
  const list = useRef<HTMLDivElement>(null);
  const bar = useRef<HTMLDivElement>(null);

  const all = tagList();
  const want = s.tagQ.trim().replace(/^#/, '').toLowerCase();
  const rows = all.filter((tag) => tag.key.includes(want))
    .sort((a, b) => (s.tagSort === 'name' ? 0 : b.count - a.count) || a.key.localeCompare(b.key));

  // the merge list takes the keys as it opens, so Esc and Tab stay with it; and it is brought into view, for a tag low in the list opened it under the foot (its top stays in view if it is taller)
  useEffect(() => {
    const body = list.current;
    const into = merging ? body?.querySelector<HTMLElement>('.reorg-tag-into') : null;
    if (!body || !into) return;
    const seen = body.getBoundingClientRect(), r = into.getBoundingClientRect();
    if (r.bottom + 6 > seen.bottom) body.scrollTop += Math.min(r.bottom + 6 - seen.bottom, r.top - seen.top);
    into.querySelector<HTMLButtonElement>('[data-tag-into]')?.focus({ preventScroll: true });
  }, [merging]);

  const done = () => { setRenaming(null); setMerging(null); focusField(); };
  const where = (tag: HerTag): string => {
    const names = tag.boards.map((id) => { const text = boardWords(id); return text.trim() ? firstLine(text) : t('reorgUntitled'); }).sort((a, b) => a.localeCompare(b));
    return names.length > 2 ? fill(t('reorgTagsWhereMore'), { names: names.slice(0, 2).join(', '), n: names.length - 2 }) : names.join(', ');
  };
  const rename = (tag: HerTag) => {
    if (!renaming) return;
    if (!tagName(renaming.value)) { setRenaming({ ...renaming, bad: true }); return; }
    doRenameTag(tag.tag, renaming.value);
    done();
  };
  const sortWord = t(s.tagSort === 'count' ? 'reorgTagsSortName' : 'reorgTagsSortCount');

  return (
    <>
      <InkTip root={bar} />
      <InkTip root={list} />
      <div className="reorg-tags-bar" ref={bar}>
        <button type="button" className="reorg-tag-icon" data-tag-sort={s.tagSort} aria-label={sortWord} data-tip={sortWord} onClick={() => toggleTagSort()}>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><path d="M7 4v16M7 20l-3-3M7 20l3-3M13 6h8M13 11h6M13 16h4" /></svg>
        </button>
      </div>
      {(s.tagSaid || s.tagCanUndo) && (
        <div className="reorg-tags-said">
          {s.tagSaid && <span data-tag-said role="status">{fill(t(s.tagSaid.key), s.tagSaid.vals)}</span>}
          {s.tagCanUndo && <button type="button" data-tag-undo onClick={() => { doUndoTag(); focusField(); }}>{t('reorgReplaceUndo')}</button>}
        </div>
      )}
      <div className="reorg-search-body" ref={list}>
        {rows.length === 0 && <div className="reorg-search-quiet" data-tag-empty>{t(all.length ? 'reorgTagsNone' : 'reorgTagsEmpty')}</div>}
        {rows.map((tag) => {
          const shown = `#${tag.tag}`;
          return (
            <div key={tag.key} className="reorg-tag-row" data-tag-row={tag.key}>
              <div className="reorg-tag-head">
                <div className="reorg-tag-text">
                  {renaming?.key === tag.key ? (
                    <>
                    <input type="text" className="reorg-tag-new" data-tag-new autoFocus autoComplete="off" aria-label={t('reorgTagsNewName')} value={renaming.value}
                      onFocus={(e) => e.currentTarget.select()}
                      onChange={(e) => setRenaming({ key: tag.key, value: e.target.value, bad: false })}
                      onKeyDown={(e) => {
                        // the key stops here: the box is gone by the time the drawer asks where it came from, and the drawer would take it for her writing and close
                        if (e.key === 'Enter') { e.preventDefault(); e.stopPropagation(); rename(tag); }
                        else if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); done(); }
                      }} />
                      <span className="reorg-tag-where" data-tag-where>{where(tag)}</span>
                    </>
                  ) : (
                    // picking a tag opens its Cards as a view (T4, reorg/tags/TagView.tsx); the search stays open on its tags for the way back
                    <button type="button" className="reorg-tag-open" data-tag-open onClick={() => navigate(`/tags/${encodeURIComponent(tag.key)}`, { state: { fromId } })}>
                      <span className="reorg-tag-line">
                        <span className="reorg-tag-name" data-tag-name>{shown}</span>
                        <span className="reorg-tag-count" data-tag-count>{tag.count === 1 ? t('reorgTagsOne') : fill(t('reorgTagsMany'), { n: tag.count })}</span>
                      </span>
                      <span className="reorg-tag-where" data-tag-where>{where(tag)}</span>
                    </button>
                  )}
                </div>
                <button type="button" className="reorg-tag-icon" data-tag-rename aria-label={fill(t('reorgTagsRenameAria'), { tag: shown })} data-tip={t('reorgTagsRename')}
                  onClick={() => { setMerging(null); setRenaming({ key: tag.key, value: tag.tag, bad: false }); }}>
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><path d="M4 20h4L19 9l-4-4L4 16v4zM13 7l4 4" /></svg>
                </button>
                {all.length > 1 && (
                  <button type="button" className="reorg-tag-icon" data-tag-merge aria-expanded={merging === tag.key} aria-label={fill(t('reorgTagsMergeAria'), { tag: shown })} data-tip={t('reorgTagsMerge')}
                    onClick={() => { setRenaming(null); setMerging(merging === tag.key ? null : tag.key); }}>
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><path d="M6 4v3c0 4 6 4 6 8v5M18 4v3c0 4-6 4-6 8" /></svg>
                  </button>
                )}
              </div>
              {renaming?.key === tag.key && renaming.bad && <div className="reorg-tag-note" data-tag-bad role="status">{t('reorgTagsBadName')}</div>}
              {merging === tag.key && (
                <div className="reorg-tag-into" role="group" aria-label={fill(t('reorgTagsMergeInto'), { tag: shown })}
                  onKeyDown={(e) => { if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); done(); } }}>
                  <div className="reorg-tag-note">{fill(t('reorgTagsMergeInto'), { tag: shown })}</div>
                  {all.filter((other) => other.key !== tag.key).map((other) => (
                    <button key={other.key} type="button" data-tag-into={other.key} onClick={() => { doRenameTag(tag.tag, other.tag); done(); }}>{`#${other.tag}`}</button>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>
      <div className="reorg-tags-foot" data-tag-foot>{t('reorgTagsFoot')}</div>
    </>
  );
}

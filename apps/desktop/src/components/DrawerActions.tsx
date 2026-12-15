import type React from 'react';
import { useEffect, useRef, useState } from 'react';
import { useDeskLexicon } from '../store/deskLexicon';
import type { PageActions } from '../store/pageActions';
import { requestDelete } from '../store/deleteGate';
import { CopyIcon, DeleteIcon, HeaderFooterIcon, TagsIcon } from './DrawerIcons';
import { InkTip } from './ink/InkTip';
import { useForwardLock, setForwardLock } from '../store/forwardLock';

// the drawer's ACTIONS: Tags, Copy, Delete, Header/Footer, wired by store/pageActions.ts; Delete goes through the one "Send to Trash?" dialog every delete uses [DrawerActions §1]

type Open = 'tags' | null;

/** The Text tab's second pass (?textv2=1): the page's tags on their own, for the Tags section; the same list, the same add and remove. */
export function TagsArea({ actions }: { actions: PageActions }) {
  const { t } = useDeskLexicon();
  const [draft, setDraft] = useState('');
  const commit = () => { const tag = draft.trim(); if (!tag) return; actions.tags.onAdd(tag); setDraft(''); };
  return (
    <div className="wz-actions-tags" data-actions-area="tags">
      {actions.tags.list.map(tag => (
        <span key={tag} className="wz-actions-tag" data-tag={tag}>
          {tag}
          <button type="button" className="wz-actions-tag-remove" aria-label={`${t('actionTagRemove')} ${tag}`} onClick={() => actions.tags.onRemove(tag)}>×</button>
        </span>
      ))}
      <input className="wz-actions-tag-input" value={draft} onChange={e => setDraft(e.target.value)}
        onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); commit(); } }} placeholder={t('pageFaceAddTag')} aria-label={t('actionTags')} />
    </div>
  );
}

/** The Text tab's second pass (?textv2=1): Header and Footer, Forward Lock (the app's one setting, a padlock shut or open), Copy and Trash as small icons, Trash last; each names itself in the small pop-up. Delete asks through the one dialog every delete uses. */
/** A Page's one Delete: the Actions row and the second pass's icon are both this button, so there is one way into the "Send to Trash?" dialog. */
function TrashButton({ actions, ...attrs }: { actions: PageActions } & React.ButtonHTMLAttributes<HTMLButtonElement> & { [k: `data-${string}`]: string | undefined }) {
  return <button type="button" {...attrs} onClick={() => requestDelete(() => actions.onDelete())}><DeleteIcon /></button>;
}

export function ActionIcons({ actions, where }: { actions: PageActions; where: 'foot' | 'page' }) {
  const { t } = useDeskLexicon();
  const ref = useRef<HTMLSpanElement>(null);
  const lock = useForwardLock();
  return (
    <span ref={ref} className="reorg-v2-icons" data-v2-icons={where} role="group" aria-label={t('railActions')} onMouseDown={e => e.preventDefault()}>
      <InkTip root={ref} />
      <button type="button" className="reorg-v2-icon" data-action="header-footer" aria-pressed={actions.headerFooter.on}
        data-tip={t('actionHeaderFooter')} aria-label={t('actionHeaderFooter')} onClick={actions.headerFooter.onToggle}><HeaderFooterIcon /></button>
      <button type="button" className="reorg-v2-icon" data-action="forward-lock" aria-pressed={lock}
        data-tip={t('railForwardLock')} aria-label={t('railForwardLock')} onClick={() => setForwardLock(!lock)}>
        <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.3"><rect x="3.5" y="7" width="9" height="7" rx="1" /><path d={lock ? 'M5.5 7V5a2.5 2.5 0 0 1 5 0v2' : 'M5.5 7V5a2.5 2.5 0 0 1 4.8-1'} /></svg>
      </button>
      <button type="button" className="reorg-v2-icon" data-action="copy"
        data-tip={t('actionCopy')} aria-label={t('actionCopy')} onClick={actions.onCopy}><CopyIcon /></button>
      <TrashButton actions={actions} className="reorg-v2-icon" data-action="delete" data-tip={t('actionDelete')} aria-label={t('actionDelete')} />
    </span>
  );
}

export function DrawerActions({ actions, named = false }: { actions: PageActions; named?: boolean }) {
  const { t } = useDeskLexicon();
  const [open, setOpen] = useState<Open>(null);
  const [tagDraft, setTagDraft] = useState('');
  const tagInputRef = useRef<HTMLInputElement>(null);
  const rowRef = useRef<HTMLDivElement>(null);
  // with the redesign's menu (named) the four are drawings alone, each naming itself in the small pop-up under a pointer and the keyboard's focus; elsewhere the browser's own hint, as before
  const naming = (id: 'actionTags' | 'actionCopy' | 'actionDelete' | 'actionHeaderFooter') => (named ? { 'data-tip': t(id) } : { title: t(id) });

  useEffect(() => { if (open === 'tags') tagInputRef.current?.focus(); }, [open]);

  const toggle = (which: Exclude<Open, null>) => setOpen(o => (o === which ? null : which));
  const commitTag = () => {
    const tag = tagDraft.trim();
    if (!tag) return;
    actions.tags.onAdd(tag);
    setTagDraft('');
  };
  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape' && open) { e.stopPropagation(); setOpen(null); }
  };

  return (
    <div className="wz-actions" data-named={named ? '' : undefined} onKeyDown={onKeyDown}>
      {named && <InkTip root={rowRef} />}
      <div ref={rowRef} className="wz-actions-row" role="group" aria-label={t('railActions')}>
        <button type="button" className="wz-action-btn" data-action="tags" aria-expanded={open === 'tags'} aria-pressed={open === 'tags'}
          {...naming('actionTags')} aria-label={t('actionTags')} onClick={() => toggle('tags')}><TagsIcon /></button>
        <button type="button" className="wz-action-btn" data-action="copy"
          {...naming('actionCopy')} aria-label={t('actionCopy')} onClick={actions.onCopy}><CopyIcon /></button>
        <TrashButton actions={actions} className="wz-action-btn" data-action="delete" {...naming('actionDelete')} aria-label={t('actionDelete')} />
        <button type="button" className="wz-action-btn" data-action="header-footer" aria-pressed={actions.headerFooter.on}
          {...naming('actionHeaderFooter')} aria-label={t('actionHeaderFooter')} onClick={actions.headerFooter.onToggle}><HeaderFooterIcon /></button>
      </div>

      {open === 'tags' && (
        <div className="wz-actions-tags" data-actions-area="tags">
          {actions.tags.list.map(tag => (
            <span key={tag} className="wz-actions-tag" data-tag={tag}>
              {tag}
              <button type="button" className="wz-actions-tag-remove" aria-label={`${t('actionTagRemove')} ${tag}`} onClick={() => actions.tags.onRemove(tag)}>×</button>
            </span>
          ))}
          <input
            ref={tagInputRef}
            className="wz-actions-tag-input"
            value={tagDraft}
            onChange={e => setTagDraft(e.target.value)}
            onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); commitTag(); } }}
            placeholder={t('pageFaceAddTag')}
            aria-label={t('actionTags')}
          />
        </div>
      )}
    </div>
  );
}

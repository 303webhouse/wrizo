import { useState, type ClipboardEvent, type DragEvent, type KeyboardEvent } from 'react';
import { useDeskLexicon } from '../store/deskLexicon';
import { generateId, getJournalEntryIncludingDeleted, getTombstonedBox } from '../store/persistence';
import { liveBoxes } from '../store/boxTombstones';
import { boardName } from '../store/entryText';
import { kindsOn, fieldsOfKind, rowsOfCard, withKind, withField, renameKind, renameField, withoutField, moveField, withCardKind, withCardValue, MAX_FIELDS, MAX_VALUE, type CardFieldRow } from '../store/cardKinds';
import { extractIncomingText, notePasteBlocked, shadowAllows } from '../store/voiceWall';
import type { Box, CardFieldDef } from '../types';

// KINDS AND FIELDS ON AN OPENED CARD (PRESETS-B; mockup G22a; behind ?plans=1, Machina). CardFacts: the Card's kind and its values, above its words. CardKindPanel: "Fields for <kind>", where they are added,
// renamed, moved and removed once for every Card of that kind on this Board. The data is store/cardKinds.ts; every write goes through `apply`, which is the Board's own setBoxes.

export interface CardFieldsProps {
  boxes: Box[];
  card: Box;
  apply: (change: (boxes: Box[]) => Box[]) => void;
  pages: () => { id: string; title: string }[];
}

const NEW = ' new';
const now = () => new Date().toISOString();
// the paste wall stands in a field as it does in the Card's words: only her own ink goes in
const wall = (e: ClipboardEvent | DragEvent) => { if (!shadowAllows(extractIncomingText(e.nativeEvent))) { e.preventDefault(); notePasteBlocked(); } };

/** What a link shows, read from its target now, so a rename follows. A target in the Trash is grey; one gone for good is a dash. */
function linkTarget(boxes: Box[], value: { e: string; b?: string }, here: string): { name: string; gone: boolean } {
  const entry = getJournalEntryIncludingDeleted(value.e);
  if (!value.b) return entry ? { name: boardName(entry.text, '—'), gone: !!entry.deletedAt } : { name: '—', gone: true };
  const card = (value.e === here ? boxes : liveBoxes(entry?.boxes)).find((x) => x.id === value.b);
  if (card) return { name: boardName(card.text, '—'), gone: !!entry?.deletedAt };
  const binned = getTombstonedBox(value.e, value.b);
  return { name: binned ? boardName(binned.text, '—') : '—', gone: true };
}

/** A name edited in place: kept as she types, an empty one is never written. */
function NameInput({ name, label, onName, className, onFocus, onDone }: { name: string; label: string; onName: (v: string) => void; className: string; onFocus?: () => void; onDone?: () => void }) {
  const [draft, setDraft] = useState<string | null>(null);
  return (
    <input className={className} aria-label={label} value={draft ?? name} placeholder={label} maxLength={60} spellCheck={false}
      onChange={(e) => { setDraft(e.target.value); onName(e.target.value); }} onFocus={onFocus} onBlur={() => { setDraft(null); onDone?.(); }} onPaste={wall} onDrop={wall} />
  );
}

export function CardFacts({ boxes, card, apply, pages, boardId }: CardFieldsProps & { boardId: string }) {
  const { t } = useDeskLexicon();
  const kinds = kindsOn(boxes);
  const [naming, setNaming] = useState<string | null>(null);
  const known = kinds.find((k) => k.id === card.cardKind);
  const rows = rowsOfCard(boxes, card);
  const [namingLost, setNamingLost] = useState<string | null>(null);   // an unnamed field stays a box while she types in it (its first letter already names it)
  const make = () => {
    const name = (naming ?? '').trim();
    if (!name) { setNaming(null); return; }
    const id = generateId();
    apply((prev) => withCardKind(withKind(prev, { id, name }, now()), card.id, id));
    setNaming(null);
  };
  return (
    <dl className="wz-cf-facts" data-card-facts="">
      <div className="wz-cf-row">
        <dt>{t('cardKind')}</dt>
        <dd>
          {naming === null ? (
            <select className="wz-cf-value" data-card-kind="" aria-label={t('cardKind')} value={card.cardKind ?? ''}
              onChange={(e) => { const v = e.target.value; if (v === NEW) setNaming(''); else apply((prev) => withCardKind(prev, card.id, v || null)); }}>
              <option value="">{t('cardKindNone')}</option>
              {kinds.map((k) => <option key={k.id} value={k.id}>{k.name || t('cardKind')}</option>)}
              {card.cardKind && !known && <option value={card.cardKind}>{t('cardKind')}</option>}
              <option value={NEW}>{t('cardKindNew')}</option>
            </select>
          ) : (
            <input className="wz-cf-value" data-card-kind-name="" autoFocus aria-label={t('cardKindName')} placeholder={t('cardKindName')} value={naming} maxLength={60} spellCheck={false}
              onChange={(e) => setNaming(e.target.value)} onPaste={wall} onDrop={wall} onBlur={make}
              onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); make(); } else if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); e.nativeEvent.stopImmediatePropagation(); setNaming(null); } }} />
          )}
        </dd>
      </div>
      {rows.map((row) => (
        <div className="wz-cf-row" key={row.id} data-card-field={row.id}>
          {(row.name === null || namingLost === row.id) && card.cardKind
            ? <dt><NameInput className="wz-cf-lost" name={row.name ?? ''} label={t('cardFieldPlain')} onName={(v) => apply((prev) => renameField(prev, card.cardKind as string, row.id, v, now()))}
                onFocus={() => setNamingLost(row.id)} onDone={() => setNamingLost(null)} /></dt>
            : <dt>{row.name}</dt>}
          <dd><FieldValue row={row} boxes={boxes} card={card} apply={apply} pages={pages} boardId={boardId} /></dd>
        </div>
      ))}
    </dl>
  );
}

function FieldValue({ row, boxes, card, apply, pages, boardId }: CardFieldsProps & { row: CardFieldRow; boardId: string }) {
  const { t } = useDeskLexicon();
  const name = row.name ?? t('cardFieldPlain');
  if (row.type === 'text') {
    return (
      <input className="wz-cf-value" aria-label={name} value={typeof row.value === 'string' ? row.value : ''} maxLength={MAX_VALUE}
        onChange={(e) => apply((prev) => withCardValue(prev, card.id, row.id, e.target.value))} onPaste={wall} onDrop={wall} />
    );
  }
  if (row.value && typeof row.value === 'object') {
    const target = linkTarget(boxes, row.value, boardId);
    return (
      <span className="wz-cf-linked">
        <span className="wz-cf-link" data-card-link="" data-gone={target.gone ? '' : undefined}>{target.name}</span>
        <button type="button" className="wz-cf-icon" aria-label={t('cardFieldClear').replace('{name}', () => name)} title={t('cardFieldClear').replace('{name}', () => name)}
          onClick={() => apply((prev) => withCardValue(prev, card.id, row.id, null))}>×</button>
      </span>
    );
  }
  const targets = row.to === 'page' ? pages().map((p) => ({ key: p.id, label: p.title, value: { e: p.id } }))
    : boxes.filter((x) => x.kind === 'text' && !x.deletedAt && !x.purgedAt && x.id !== card.id && x.cardKind === row.to).map((x) => ({ key: x.id, label: boardName(x.text, '—'), value: { e: boardId, b: x.id } }));
  return (
    <select className="wz-cf-value wz-cf-pick" data-card-link-pick="" aria-label={name} value=""
      onChange={(e) => { const hit = targets.find((x) => x.key === e.target.value); if (hit) apply((prev) => withCardValue(prev, card.id, row.id, hit.value)); }}>
      <option value="">{t('cardFieldPick')}</option>
      {targets.map((x) => <option key={x.key} value={x.key}>{x.label}</option>)}
    </select>
  );
}

export function CardKindPanel({ boxes, card, apply }: CardFieldsProps) {
  const { t } = useDeskLexicon();
  const [adding, setAdding] = useState<{ name: string; type: string } | null>(null);
  const [dragged, setDragged] = useState<string | null>(null);
  const kindId = card.cardKind as string;
  const kinds = kindsOn(boxes);
  const kind = kinds.find((k) => k.id === kindId);
  const kindName = kind?.name || t('cardKind');
  const fields = fieldsOfKind(boxes, kindId);
  const typeName = (f: CardFieldDef): string => (f.type === 'text' ? t('cardFieldText') : t('cardFieldLink').replace('{to}', () => (f.to === 'page' ? t('cardFieldDoc') : kinds.find((k) => k.id === f.to)?.name || t('cardKind'))));
  const add = () => {
    const name = (adding?.name ?? '').trim();
    if (!adding || !name) return;
    const field: CardFieldDef = adding.type === 'text' ? { id: generateId(), name, type: 'text' } : { id: generateId(), name, type: 'link', to: adding.type };
    apply((prev) => withField(kind ? prev : renameKind(prev, kindId, kindName, now()), kindId, field, now()));   // a kind whose definition is gone is made again first
    setAdding({ name: '', type: 'text' });
  };
  const nudge = (e: KeyboardEvent, id: string, at: number) => {
    if (e.key !== 'ArrowUp' && e.key !== 'ArrowDown') return;
    e.preventDefault();
    apply((prev) => moveField(prev, kindId, id, at + (e.key === 'ArrowUp' ? -1 : 1), now()));
  };
  return (
    <section className="wz-cf-panel" data-card-kind-panel="" aria-label={t('cardFieldsFor').replace('{kind}', () => kindName)}>
      <h3 className="wz-cf-head">{t('cardFieldsFor').replace('{kind}', () => kindName)}</h3>
      <p className="wz-cf-note">{t('cardFieldsNote').replace('{kind}', () => kindName)}</p>
      <ul className="wz-cf-list">
        {fields.map((f, at) => (
          <li key={f.id} className="wz-cf-field" data-kind-field={f.id} onDragOver={(e) => { if (dragged) e.preventDefault(); }}
            onDrop={(e) => { if (!dragged) return; e.preventDefault(); apply((prev) => moveField(prev, kindId, dragged, at, now())); setDragged(null); }}>
            <button type="button" className="wz-cf-grip" draggable aria-label={t('cardFieldMove').replace('{name}', () => f.name)} title={t('cardFieldMove').replace('{name}', () => f.name)}
              onDragStart={(e) => { e.dataTransfer.setData('text/x-wrizo-field', f.id); setDragged(f.id); }} onDragEnd={() => setDragged(null)} onKeyDown={(e) => nudge(e, f.id, at)}>⠿</button>
            <NameInput className="wz-cf-name" name={f.name} label={t('cardFieldName')} onName={(v) => apply((prev) => renameField(prev, kindId, f.id, v, now()))} />
            <span className="wz-cf-type">{typeName(f)}</span>
            <button type="button" className="wz-cf-icon" data-kind-field-remove="" aria-label={t('cardFieldRemove').replace('{name}', () => f.name)} title={t('cardFieldRemove').replace('{name}', () => f.name)}
              onClick={() => apply((prev) => withoutField(prev, kindId, f.id, now()))}>×</button>
          </li>
        ))}
      </ul>
      {fields.length >= MAX_FIELDS ? <p className="wz-cf-note">{t('cardFieldFull')}</p> : adding === null ? (
        <button type="button" className="wz-cf-add" data-kind-field-add="" onClick={() => setAdding({ name: '', type: 'text' })}><span aria-hidden="true">+</span> {t('cardFieldAdd')}</button>
      ) : (
        <div className="wz-cf-field wz-cf-new">
          <input className="wz-cf-name" data-kind-field-name="" autoFocus aria-label={t('cardFieldName')} placeholder={t('cardFieldName')} value={adding.name} maxLength={60} spellCheck={false}
            onChange={(e) => setAdding({ ...adding, name: e.target.value })} onPaste={wall} onDrop={wall}
            onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); add(); } else if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); e.nativeEvent.stopImmediatePropagation(); setAdding(null); } }} />
          <select className="wz-cf-type" data-kind-field-type="" aria-label={t('cardFieldType')} value={adding.type} onChange={(e) => setAdding({ ...adding, type: e.target.value })}>
            <option value="text">{t('cardFieldText')}</option>
            {kinds.map((k) => <option key={k.id} value={k.id}>{t('cardFieldLink').replace('{to}', () => k.name || t('cardKind'))}</option>)}
            <option value="page">{t('cardFieldLink').replace('{to}', () => t('cardFieldDoc'))}</option>
          </select>
          <button type="button" className="wz-cf-add" data-kind-field-keep="" onClick={add}>{t('cardFieldAdd')}</button>
        </div>
      )}
    </section>
  );
}

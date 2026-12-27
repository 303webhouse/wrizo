import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { useDeskLexicon, type DeskTermId } from '../store/deskLexicon';
import { LAYOUT_FIELDS, layoutText, type FieldId, type Fields, type LayoutId, type TemplateId } from '../store/titleTemplates';

// THE TITLE PAGE'S TEMPLATE BUTTONS AND SHEETS (PRESETS-B; store/titleTemplates.ts is the pure half). Plain dress for now: the Wrizors draw the buttons after Fable reads this tip.
//
// THE BUTTONS lie over the empty page and never move it. A press anywhere else, or a key, puts them away: the press and the key go to the page as they would have, and the listeners are gone after the first one,
// so nothing of this runs while she types.

const WORD: Record<TemplateId, DeskTermId> = {
  manuscript: 'templManuscript', book: 'templBookTitle', report: 'templReportCover', custom: 'templCustom',
  'apa-student': 'templApaStudent', 'apa-pro': 'templApaPro', chicago: 'templChicago', mla: 'templMla', dissertation: 'templDissertation',
};
const FIELD_WORD: Record<FieldId, DeskTermId> = {
  title: 'templFTitle', subtitle: 'templFSubtitle', author: 'templFAuthor', name: 'templFName', affiliation: 'templFAffiliation',
  course: 'templFCourse', instructor: 'templFInstructor', date: 'templFDate', organization: 'templFOrganization', note: 'templFNote',
  university: 'templFUniversity', degree: 'templFDegree', advisor: 'templFAdvisor',
};

/** The word of each Title Page button. */
export const TEMPLATE_WORD = (id: TemplateId): DeskTermId => WORD[id];

/** The buttons over an empty Special Section: the Title Page's templates, or the sources Section's (Import References, Start Typing). */
export function TitleTemplateButtons({ offers, label, type, onPick, onAway }: { offers: readonly { id: string; word: DeskTermId }[]; label: DeskTermId; type?: CSSProperties; onPick: (id: string) => void; onAway: () => void }) {
  const { t } = useDeskLexicon();
  const box = useRef<HTMLDivElement>(null);
  // the caret waits at the top left while the buttons are up, so a key goes there; a press on the bare page sends it there too ("the caret starts at the top left as usual")
  const sheet = () => box.current?.closest('.wz-ink-sheet') ?? null;
  const toTopLeft = (from: Element | null) => from?.querySelector<HTMLElement>('[data-field="contact"], [contenteditable="true"]')?.focus({ preventScroll: true });
  useEffect(() => { toTopLeft(sheet()); }, []);
  useEffect(() => {
    const outside = (e: Event) => {
      const target = e.target as Element;
      if (box.current?.contains(target)) return;
      const page = sheet();
      if (page?.contains(target) && !target.closest('input, textarea, [contenteditable="true"]')) setTimeout(() => toTopLeft(page), 0);
      onAway();
    };
    // a modifier or Tab on its own is not writing: she may Tab to the buttons and press one with the keyboard
    const key = (e: KeyboardEvent) => { if (['Tab', 'Shift', 'Control', 'Alt', 'Meta'].includes(e.key) || box.current?.contains(e.target as Node)) return; onAway(); };
    document.addEventListener('pointerdown', outside, true);
    document.addEventListener('keydown', key, true);
    return () => { document.removeEventListener('pointerdown', outside, true); document.removeEventListener('keydown', key, true); };
  }, [onAway]);
  return (
    <div className="wz-templates" data-title-templates="" style={type}>
      <div ref={box} className="wz-templates-box" role="group" aria-label={t(label)}>
        {offers.map((o) => <button key={o.id} type="button" className="wz-templates-btn" data-template-pick={o.id} onClick={() => onPick(o.id)}>{t(o.word)}</button>)}
      </div>
    </div>
  );
}

/** A layout as a sheet she fills: its fields are grey placeholders on screen and never her words. Mounted only on an empty page; every edit writes the layout's own text. */
export function TemplateSheet({ layout, text, type, onChange, onGone, onForward, onFocus, onBlur }: {
  layout: LayoutId; text: string; onChange: (next: string) => void;
  /** her page's own face, size and line: what she fills in stands as it will on the plain page, so nothing moves when the sheet gives way to it (Fable, Dec 26: it wore the desk's letters, twice hers in size) */
  type: { fontFamily: string; fontSize: string | number; lineHeight: number };
  /** the page's words changed from somewhere else (a sync, an undo): the sheet gives way to the plain page rather than write over them */
  onGone: () => void; onForward?: () => void; onFocus?: () => void; onBlur?: () => void;
}) {
  const { t } = useDeskLexicon();
  const [fields, setFields] = useState<Fields>({});
  const first = useRef<HTMLInputElement>(null);
  useEffect(() => { first.current?.focus({ preventScroll: true }); }, []);
  // what this sheet has written, oldest first. Her keys can come faster than the page draws: the words of her first letter arrive back when her second is already in, and they are the sheet's own
  // (Fable, Dec 26: on a slow machine the sheet took them for someone else's and gave way under her hand: "Ana Aldous" went in as "A", and " a Aldous" where the title stands)
  const mine = useRef([text]);
  useEffect(() => { const at = mine.current.lastIndexOf(text); if (at < 0) onGone(); else mine.current.splice(0, at); }, [text, onGone]);
  const set = (k: FieldId, v: string) => {
    const next = { ...fields, [k]: v };
    setFields(next);
    onForward?.();
    const words = layoutText(layout, next);
    mine.current.push(words);
    onChange(words);
  };
  return (
    <div className="wz-title-sheet wz-template-sheet" data-lens="title-template" data-layout={layout} style={{ ...type, ['--tl' as string]: `${type.lineHeight}em` }} role="group" aria-label={t(WORD[layout])}>
      {LAYOUT_FIELDS[layout].map((k, i) => (
        <input key={k} ref={i === 0 ? first : undefined} className="wz-template-field" data-field={k} type="text" spellCheck={k === 'title' || k === 'subtitle' || k === 'note' ? undefined : false}
          aria-label={t(FIELD_WORD[k])} placeholder={t(FIELD_WORD[k])} value={fields[k] ?? ''} onChange={(e) => set(k, e.target.value)} onFocus={onFocus} onBlur={onBlur} />
      ))}
    </div>
  );
}

// FINAL DRAFT IN (.fdx, its XML) (EXPORT; Fable's next-wave-5-brief-dec24.md). Each Paragraph is a line of its Type; New Act begins a Section; two speeches side by side come one after the other. What
// Final Draft keeps that a line here does not (notes, revision colors, tags, locked pages, pictures, scene numbers, looks) is counted.
import type { ScriptElType } from '../../../types';
import type { ParseXml } from '../docx';
import { Refusal } from '../types';
import { sectionsOf, titleFrom } from './common';
import { nothingLeft, type ScriptItem, type ScriptRead } from './types';
import { browserParse, everyone, kids, named, xmlRoot } from './xml';

const KIND: Record<string, ScriptElType> = {
  'scene heading': 'scene', action: 'action', character: 'character', parenthetical: 'paren', dialogue: 'dialogue', transition: 'transition', shot: 'shot', general: 'general',
};
/** A paragraph's own words: its Text runs, and nothing of a note that hangs from it. */
const words = (p: Element): string => named(p, 'Text').map((t) => t.textContent ?? '').join('').replace(/\r\n?|[\u2028\u2029]/g, '\n');

export function readFdx(bytes: Uint8Array, parse: ParseXml = browserParse): ScriptRead {
  const root = xmlRoot(bytes, parse, 'FinalDraft');
  const content = named(root, 'Content')[0];
  if (!content) throw new Refusal('importNoWords');
  const behind = nothingLeft();
  const items: ScriptItem[] = [];
  const tags = new Set<string>();
  let dual = 0;
  const take = (p: Element) => {
    if (p.localName === 'DualDialogue') { dual += 1; kids(p).forEach(take); return; }
    if (p.localName !== 'Paragraph') return;
    named(p, 'DualDialogue').forEach(take);
    behind.omitted += named(p, 'OmittedScene').length;
    let revised = false;
    for (const t of named(p, 'Text')) {
      const rev = t.getAttribute('RevisionID'), tag = t.getAttribute('TagNumber');
      if (rev && rev !== '0') revised = true;
      if (tag && tag !== '0') tags.add(tag);
      if (/Bold|Italic|Underline|Strike/i.test(t.getAttribute('Style') ?? '') && (t.textContent ?? '').trim()) behind.emphasis += 1;
    }
    if (revised) behind.revisions += 1;
    if (p.getAttribute('StartsNewPage') === 'Yes') behind.pageBreaks += 1;
    const type = (p.getAttribute('Type') ?? '').trim().toLowerCase();
    const text = words(p);
    if (!text.trim()) return;
    if (type === 'new act') { items.push({ depth: 1, name: text }); return; }
    if (type.startsWith('outline') || type === 'scene summary') { behind.headings += 1; return; }
    const kind = KIND[type] ?? 'general';
    if (kind === 'scene' && p.getAttribute('Number')) behind.sceneNumbers += 1;
    if (kind === 'action' && p.getAttribute('Alignment') === 'Center') behind.centred += 1;
    items.push({ t: kind, text });
  };
  kids(content).forEach(take);
  behind.notes = everyone(root, 'ScriptNote').length;
  behind.lockedPages = everyone(root, 'LockedPage').length;
  behind.pictures = everyone(root, 'Image').length;
  behind.tags = tags.size;
  const page = named(named(root, 'TitlePage')[0], 'Content')[0];
  const title = titleFrom(named(page, 'Paragraph').map((p) => ({ text: words(p), centred: p.getAttribute('Alignment') === 'Center' })));
  return { sections: sectionsOf(items, behind), title, behind, dual };
}

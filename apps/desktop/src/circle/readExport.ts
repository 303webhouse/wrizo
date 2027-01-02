// HER PAGE AS READ TAKES IT (WEAVE, Jan 1; Fable's line 16): export v1 (docs/contracts/export-v1-draft0.md), one envelope for each Section, all under one `work.id`. Pure: it is handed what she has and gives back what is sent.
// NEVER IN IT (the contract's section 5): the Tutor's talk, her writing sessions, her settings, or any Page but this one. Only the fields named here are copied, so a new field on a Page cannot ride along.
import type { JournalEntry } from '../types';

export interface ReadExport {
  format: 'wrizo-export'; version: 1; exportedAt: string;
  piece: { id: string; revision: string; kind: 'page' | 'board' | 'script'; title: string; body?: { dialect: 'wrizo-page/1'; text: string }; boxes?: unknown[]; script?: unknown; ink?: unknown; wordCount: number };
  work?: { id: string; title: string; position: number };
  provenance: { imported: boolean };
}

type Section = Pick<JournalEntry, 'id' | 'text' | 'pageType' | 'boxes' | 'script' | 'strokes' | 'importedAt'>;

/** A hash of the words, said the way Read says its own (`sha256:` and the hex): the same words give the same revision, so sending them again changes nothing there. */
export async function revisionOf(words: string): Promise<string> {
  const sum = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(words));
  return `sha256:${[...new Uint8Array(sum)].map((b) => b.toString(16).padStart(2, '0')).join('')}`;
}

export interface ExportOf {
  section: Section; title: string; words: number;
  /** the Page the Section is in, and its place there; none for a Page that stands alone */
  work?: { id: string; title: string; position: number };
  at: string;
}

export async function readExport({ section, title, words, work, at }: ExportOf): Promise<ReadExport> {
  const kind = section.pageType === 'board' ? 'board' : section.pageType === 'script' ? 'script' : 'page';
  const said = kind === 'page' ? section.text : JSON.stringify(kind === 'board' ? section.boxes ?? [] : section.script ?? {});
  return {
    format: 'wrizo-export', version: 1, exportedAt: at,
    piece: {
      id: section.id, revision: await revisionOf(said), kind, title,
      ...(kind === 'page' ? { body: { dialect: 'wrizo-page/1' as const, text: section.text } } : {}),
      ...(kind === 'board' ? { boxes: section.boxes ?? [] } : {}),
      ...(kind === 'script' ? { script: section.script ?? {} } : {}),
      ...(section.strokes?.length ? { ink: { strokes: section.strokes } } : {}),
      wordCount: words,
    },
    ...(work ? { work } : {}),
    provenance: { imported: !!section.importedAt },
  };
}

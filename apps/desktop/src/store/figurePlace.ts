// PICTURE FILES PLACED ON THE PAGE (INK, Dec 23; tip 2): the one road a file takes whether she chose it in the Figures tab, dropped it on the page or pasted it. Each file is put in at her caret (the last place it stood), one after the
// other, each as ONE step of Undo; a refusal is one calm line (the Voice Wall's whisper element) and takes back the line it made. See store/figureAdd.ts for the file's limits and store/figurePicture.ts for the words.
import { deskTerm } from './deskLexicon';
import { addPicture } from './figureAdd';
import { editFigures } from './figureEdit';
import { figureTaken, pictureInsert } from './figurePicture';
import { readFigures } from './figures';
import { whisperLine } from './voiceWall';

const MAX_AT_ONCE = 10;

/** Resolves with the id of the last picture made, or null; says the first refusal. */
export async function placePictures(files: readonly (File | Blob | null)[], onMade?: (id: string) => void): Promise<string | null> {
  if (files.length > MAX_AT_ONCE) { whisperLine(deskTerm('boardPictureTooMany')); return null; }
  let said: string | null = null, last: string | null = null;
  for (const file of files) {
    const line = await addPicture(file,
      (id, w, h) => { if (editFigures((text, caret) => pictureInsert(text, caret, id, w, h))) { last = id; onMade?.(id); } },
      (id) => { editFigures((text) => { const f = readFigures(text).find((x) => x.kind === 'picture' && x.id === id); return f ? figureTaken(text, f.start) : null; }); if (last === id) last = null; });
    if (line && !said) said = line;
  }
  if (said) whisperLine(deskTerm(said as Parameters<typeof deskTerm>[0]));
  return last;
}

import { boardName, cutAtWord } from '../store/entryText';
import type { DeskTermId } from '../store/lexicon/terms';

// AN ASK THAT CANNOT BE TAKEN BACK SAYS WHAT GOES (Fable, Dec 27, rule 8 of the small windows): one thing by its name, several by their kinds, and under it that this cannot be undone.
type Say = (id: DeskTermId) => string;
const some = (t: Say, n: number, one: DeskTermId, many: DeskTermId): string => (n ? t(n === 1 ? one : many).replace('{n}', String(n)) : '');

export const goneForGood = {
  one(t: Say, words: string | undefined): { title: string; note: string } {
    const name = cutAtWord(boardName(words, ''), 48);
    return { title: name ? t('winPurgeNamed').replace('{name}', () => name) : t('deleteDialogPurgeTitle'), note: t('winForGood') };
  },
  /** `things`: a Page or a Board of the Trash as its entry, a Card as null. */
  many(t: Say, things: readonly ({ pageType?: string } | null)[]): { title: string; note: string } {
    const cards = things.filter((x) => !x).length, boards = things.filter((x) => x?.pageType === 'board').length;
    const said = [some(t, things.length - cards - boards, 'olPageOne', 'olPageMany'), some(t, boards, 'olBoardOne', 'olBoardMany'), some(t, cards, 'winCardOne', 'winCardMany')].filter(Boolean);
    const what = said.length > 1 ? `${said.slice(0, -1).join(', ')} ${t('pageActAnd')} ${said[said.length - 1]}` : said[0] ?? '';
    return { title: t('winPurgeWhat').replace('{what}', what), note: t('winForGood') };
  },
};

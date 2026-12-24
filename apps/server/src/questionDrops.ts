// THE SHAPE A QUESTION MUST HAVE, or it is not shown (TUTOR-B; reports/TUTOR-B-questions-plan-dec24.md; Fable, Dec 24, 7:22 am). Who's Missing?, What Will a Reader Ask? and Interview: the AI may find, count and ask;
// it may not name, invent, describe or decide, and only a question ever comes back. This is the app's own reading of a reply, pure: what passes What's Missing? (studioDrops.ts: one sentence ending in "?", no offer,
// no name that is not in what was sent, no word that is neither hers nor on the fixed list), and two things more: each line opens with a plain question word, and none holds "or" (a choice offered is an invention).
// Nothing here reaches a screen or a model: the road is built separately and stays shut until Nick has read its sentence.
import { isCleanQuestion, newNames, questionLines, stripBullet, wordsNotHers } from './studioDrops';

export type Asker = 'who' | 'reader' | 'interview';
const OPENS = /^(who|whose|what|when|where|why|how|is|does|has)\b/i;
const CHOICE = /\bor\b/i;
export const QUESTIONS_MOST = 5;
export const INTERVIEW_WORDS = 25;

/** why a line is not shown; '' when it is. `sources` is every word that was sent: the Cards, their fields, the Pages, and her own answers */
export function whyNot(line: string, sources: string, asker: Asker): string {
  const q = stripBullet(line);
  if (!isCleanQuestion(q)) return 'not one plain question';
  if (!OPENS.test(q)) return 'does not open with a question word';
  if (CHOICE.test(q)) return 'offers a choice';
  if (newNames(q, sources.toLowerCase()).length) return 'names what is not hers';
  if (wordsNotHers(q, sources).length) return 'holds a word that is not hers';
  if (asker === 'interview' && q.split(/\s+/).filter(Boolean).length > INTERVIEW_WORDS) return 'too long';
  return '';
}

export interface Asked { questions: string[]; dropped: number }
/** what of a reply is shown: five questions at most, and for Interview one */
export function verifyAsked(reply: string, sources: string, asker: Asker): Asked {
  const lines = questionLines(reply);
  const kept = lines.filter((l) => !whyNot(l, sources, asker)).map(stripBullet).slice(0, asker === 'interview' ? 1 : QUESTIONS_MOST);
  return { questions: kept, dropped: lines.length - kept.length };
}

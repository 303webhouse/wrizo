import type { DeskTermId } from './lexicon/terms';

/** The app's one way to say when: just now, today, yesterday, Monday, Dec 14, and with its year once a year is nearly round. */
export function dayWord(iso: string, t: (id: DeskTermId) => string): string {
  const d = new Date(iso), now = new Date(), days = Math.round((new Date(now.toDateString()).getTime() - new Date(d.toDateString()).getTime()) / 86400000);
  if (now.getTime() - d.getTime() < 120000) return t('olJustNow');
  if (days <= 0) return t('olToday');
  if (days === 1) return t('olYesterday');
  return days < 7 ? d.toLocaleDateString('en-US', { weekday: 'long' }) : d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', ...(days > 330 ? { year: 'numeric' as const } : {}) });
}

// how a saved copy says its day, its time and its count of words
import type { DeskTermId } from '../../store/lexicon/terms';

type T = (k: DeskTermId) => string;

const time = (d: Date): string => d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }).replace(/\s*([AP])M$/, (_m, h: string) => ` ${h.toLowerCase()}m`);
const sameDay = (a: Date, b: Date): boolean => a.toDateString() === b.toDateString();
/** "Dec 19", with the year where it is not this one */
export const dayOf = (at: string, now: Date = new Date()): string => { const d = new Date(at); return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', ...(d.getFullYear() === now.getFullYear() ? {} : { year: 'numeric' }) }); };
export const timeOf = (at: string): string => time(new Date(at));
/** "Today, 4:12 pm" or "Dec 19, 9:40 am" */
export const momentOf = (t: T, at: string, now: Date = new Date()): string => (sameDay(new Date(at), now) ? t('copyToday').replace('{time}', timeOf(at)) : `${dayOf(at, now)}, ${timeOf(at)}`);
export const wordsOf = (t: T, n: number): string => t(n === 1 ? 'copyWordOne' : 'copyWordMany').replace('{n}', n.toLocaleString('en-US'));

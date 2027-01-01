// Days as a person says them, in her browser's own language settings for English. Never a clock, never "ago" (Read's rule).
const at = (day: string): Date => new Date(`${day}T12:00:00`);
export const weekdayLong = (day: string): string => at(day).toLocaleDateString('en-US', { weekday: 'long' });
export function dayWords(day: string, today: string, words: { today: string; yesterday: string }): string {
  const n = Math.round((at(today).getTime() - at(day).getTime()) / 86400000);
  return n <= 0 ? words.today : n === 1 ? words.yesterday : n < 7 ? weekdayLong(day) : at(day).toLocaleDateString('en-US', { month: 'long', day: 'numeric' });
}
export const today = (): string => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
/** A line of the app's words with its names put in. */
export const put = (line: string, names: Record<string, string>): string => line.replace(/\{(\w+)\}/g, (_, k: string) => names[k] ?? '');
/** The name somebody is called by. */
export const called = (name: string): string => /^\S+/.exec(name)?.[0] ?? name;

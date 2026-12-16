// TRUST: WHO IS OWED THE LINE THAT SAYS THE PRIVACY NOTICE CHANGED. The notice promises "we will tell you inside Wrizo" (Fable, Dec 15, 6:45 pm: build it). It is owed to a signed-in writer whose account is as old as the change or older
// (/auth/me says the day she joined), until she closes it or opens the notice from it. That she has is kept on this device, per account, and nowhere else. scripts/harness/notice-line-unit.mjs holds the rules.
// THE NEXT TIME THE NOTICE CHANGES IN A WAY THAT MATTERS: move NOTICE_CHANGED_ON with PRIVACY_UPDATED (legalText.ts), and everyone is told once more.
export const NOTICE_CHANGED_ON = '2026-12-15';

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
export function noticeDay(): string {
  const [, month, day] = NOTICE_CHANGED_ON.split('-');
  return MONTHS[Number(month) - 1] + ' ' + Number(day);
}

const key = (id: string): string => 'wrizo-notice-told:' + id;
// what was put away in this opening of the app, for a device that will not store it
const away = new Map<string, string>();

export function owesNoticeLine(user: { id: string | number; joined?: string } | null): boolean {
  if (!user || typeof user.joined !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(user.joined)) return false;
  if (user.joined > NOTICE_CHANGED_ON) return false;
  const id = String(user.id);
  let told = away.get(id) ?? null;
  try { told = localStorage.getItem(key(id)) ?? told; } catch { /* a device that stores nothing */ }
  return told === null || told < NOTICE_CHANGED_ON;
}

export function noticeTold(id: string | number): void {
  away.set(String(id), NOTICE_CHANGED_ON);
  try { localStorage.setItem(key(String(id)), NOTICE_CHANGED_ON); } catch { /* it stays away until the app is opened again */ }
}

// TRUST T4: THE NUMBERS THE PRIVACY NOTICE AND THE TERMS STATE, in one place. Each one is tied to the code by scripts/harness/legal-pages-unit.mjs, so the notice can never say "14 days" while the server says 7:
//   graceDays      apps/server/src/accountTables.ts   DELETE_GRACE_DAYS    how long a deleted account is kept before the daily purge
//   resetMinutes   apps/server/src/passwordReset.ts   RESET_MINUTES        how long an emailed reset link lasts
//   minPassword    apps/server/src/passwordHash.ts    MIN_PASSWORD_LENGTH  the shortest password
//   cookieDays     apps/server/src/session.ts         THIRTY_DAYS_MS       how long the sign-in cookie lasts after her last visit
//   adultAge       the 18+ tick on the create-account face (D13)
// aiTermsSource is the ONE fact that is not ours: what DeepSeek's two pages say, and do not say, about what the Tutor sends. Nick ruled DeepSeek named (A, Dec 4, 2026, 12:10 am). DeepSeek gives no number of days, so the notice states none.
// It cannot be tied to our code; re-read both pages whenever DeepSeek changes them, and the whole notice whenever the maker changes (the check keeps the Anthropic wording parked, for the day it is Anthropic again).
export const LEGAL_FACTS = {
  graceDays: 14,
  resetMinutes: 60,
  minPassword: 8,
  cookieDays: 30,
  adultAge: 18,
  // the day the Privacy notice last changed in a way that matters. THE ONE PLACE it is written: the date at the top of the notice (legalText.ts) and the card that says it changed (noticeLine.ts) both read it, so moving it tells everyone once more
  privacyChangedOn: '2027-01-02',   // what Wrizo Read is told when she joins a circle or deletes her account (Nick's yes to the three sentences, Jan 1, 12:24 and 12:35 pm). Before it: '2027-01-01', "Notes" where it said "Cards" (Nick, Jan 1, 12:36 am); and the owner's dashboard of totals, the day last signed in and the owner's one look-up, the moment Feedback was last open, recordings (his yes to the words, Jan 1, 11:43 am). Before it: '2026-12-31', her goals and her profile page
  // how much of a page the Tutor reads on its first message about it (components/tutor/assemble.ts DELTA_TOKEN_CAP * CHARS_PER_TOKEN_APPROX); tutor-notice-unit.mjs ties it to the code
  tutorFirstReadChars: 16000,
  aiTermsSource: "DeepSeek Open Platform Terms of Service (cdn.deepseek.com/policies/en-US/deepseek-open-platform-terms-of-service.html, in force Apr 29, 2026): do not say whether it trains on what an app sends and give no number of days; law of mainland China. Its privacy policy (cdn.deepseek.com/policies/en-US/deepseek-privacy-policy.html, Feb 10, 2026): the end users of apps built on it are not covered by it. Read Dec 3 (TRUST) and Dec 4, 2026 (Fable).",
} as const;

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
/** '2026-12-16' as she reads it: 'December 16' */
export function dayInWords(iso: string): string {
  const [, month, day] = iso.split('-');
  return MONTHS[Number(month) - 1] + ' ' + Number(day);
}

// TRUST T4: THE NUMBERS THE PRIVACY NOTICE AND THE TERMS STATE, in one place. Each one is tied to the code by scripts/harness/legal-pages-unit.mjs, so the notice can never say "14 days" while the server says 7:
//   graceDays      apps/server/src/accountTables.ts   DELETE_GRACE_DAYS    how long a deleted account is kept before the daily purge
//   resetMinutes   apps/server/src/passwordReset.ts   RESET_MINUTES        how long an emailed reset link lasts
//   minPassword    apps/server/src/passwordHash.ts    MIN_PASSWORD_LENGTH  the shortest password
//   cookieDays     apps/server/src/session.ts         THIRTY_DAYS_MS       how long the sign-in cookie lasts after her last visit
//   adultAge       the 18+ tick on the create-account face (D13)
// aiDeletesWithinDays is the ONE number that is not ours: how long Anthropic keeps what the Tutor sends, from Anthropic's own terms for apps built on it. Nick picked Anthropic (Dec 1, 10:34 pm) and Fable ordered the notice to say so.
// It cannot be tied to our code; re-check it against the source below whenever Anthropic's terms change, and change it here (the check keeps the source written down).
export const LEGAL_FACTS = {
  graceDays: 14,
  resetMinutes: 60,
  minPassword: 8,
  cookieDays: 30,
  adultAge: 18,
  // how much of a page the Tutor reads on its first message about it (components/tutor/assemble.ts DELTA_TOKEN_CAP * CHARS_PER_TOKEN_APPROX); tutor-notice-unit.mjs ties it to the code
  tutorFirstReadChars: 16000,
  aiDeletesWithinDays: 30,
  aiDeletesWithinDaysSource: "Anthropic's privacy center (privacy.claude.com), 'How do you handle data from the API': API inputs and outputs are deleted from its backend within 30 days, longer only to enforce its usage policy or the law; its commercial terms (anthropic.com/legal/commercial-terms): it may not train models on customer content. Checked Dec 2, 2026.",
} as const;

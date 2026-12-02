// TRUST T5: THE ONE WAY THIS SERVER SENDS EMAIL (Fable, Dec 1, 3:40 pm: Resend; "build it against your stand-in sender"). Resend is a plain web call, so there is no package. The sender is handed in, so
// scripts/harness/password-reset.mjs can run everything with a stand-in and nothing is ever sent from a test. Nothing here prints the key, the address or the words of a mail: a failure is a plain `false`.
export interface Mail { to: string; subject: string; text: string }
export type SendMail = (mail: Mail) => Promise<boolean>;

type FetchLike = (url: string, init: { method: string; headers: Record<string, string>; body: string }) => Promise<{ ok: boolean; status: number }>;

export function resendSender({ apiKey, from, fetchFn = (url, init) => fetch(url, init) }: { apiKey: string; from: string; fetchFn?: FetchLike }): SendMail {
  return async (mail) => {
    try {
      const res = await fetchFn('https://api.resend.com/emails', {
        method: 'POST',
        headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ from, to: [mail.to], subject: mail.subject, text: mail.text }),
      });
      return res.ok;
    } catch {
      return false;
    }
  };
}

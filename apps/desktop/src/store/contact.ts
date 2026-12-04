// TRUST T4: THE CONTACT ADDRESS, read from the server and never written down here. Nick types CONTACT_EMAIL into Railway (Fable, Dec 1, 3:26 pm); GET /auth/contact answers { contact } (apps/server/src/contactRoutes.ts). Everything
// that is not a plain address (a refusal, no network, a missing field, a non-address, an object) reads as null, and the places that would show it say nothing. scripts/harness/legal-pages-unit.mjs holds the rules.
const ADDRESS = /^[^\s@<>"',;:\\()[\]]+@[^\s@<>"',;:\\()[\]]+\.[^\s@<>"',;:\\()[\]]+$/;

function isAddress(value: unknown): value is string {
  return typeof value === 'string' && value.length <= 254 && ADDRESS.test(value);
}

type FetchLike = (url: string) => Promise<{ ok: boolean; json: () => Promise<unknown> }>;

export async function fetchContact(fetchFn: FetchLike = (url) => fetch(url)): Promise<string | null> {
  try {
    const res = await fetchFn('/auth/contact');
    if (!res.ok) return null;
    const body = (await res.json()) as { contact?: unknown } | null;
    const raw = body ? body.contact : null;
    return isAddress(raw) ? raw : null;
  } catch {
    return null;
  }
}

/** a line that names the address ("... write to {address}"), or null when there is no address, so the line is not shown at all */
export function contactLine(template: string, contact: string | null): string | null {
  return contact === null ? null : template.replace('{address}', () => contact);
}

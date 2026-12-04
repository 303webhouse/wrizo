// TRUST T4: THE CONTACT ADDRESS, a setting and nothing else. Nick types CONTACT_EMAIL into Railway (Fable, Dec 1, 3:26 pm); it is never written into a file, a doc or a chat. The privacy notice, the terms and the delete box read it
// from the public GET /auth/contact. Unset, or not an address, it reads as null and the places that would show it simply say nothing. scripts/harness/contact-address.mjs holds every rule here.
const ADDRESS_SHAPE = /^[^\s@<>"',;:\\()[\]]+@[^\s@<>"',;:\\()[\]]+\.[^\s@<>"',;:\\()[\]]+$/;

/** the setting as a plain address (trimmed), or null: empty, no @, no dot after it, spaces, two @, brackets or quotes, a line break, over 254 characters */
export function contactFromSetting(raw: unknown): string | null {
  if (typeof raw !== 'string') return null;
  const address = raw.trim();
  if (address.length === 0 || address.length > 254) return null;
  return ADDRESS_SHAPE.test(address) ? address : null;
}

/** the whole public reply: the address and nothing else */
export function contactReply(contact: string | null): { contact: string | null } {
  return { contact };
}

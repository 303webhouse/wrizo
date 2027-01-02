// THE PASTE RULE AND BARE ADDRESSES: one file, kept byte for byte in both Wrizo | Read and Wrizo (C5-8; docs/contracts/shared-files.md names
// its sha256). It imports nothing, so either app takes it as it is. Change it in both places at once, with its fingerprint, or not at all.
//
//   splitBareLinks  a line split into plain text and bare web addresses (F13: https and http only; never mailto, never anything else)
//   pasteVerdict    the composer's paste rule (D17-11): a reader writes her own words; one bare web address is the only paste kept
//
// Pure functions of text: no DOM, no Node, no network. An address is never fetched or previewed.

/** The schemes a bare address in a line may carry to become a link (F13): https and http only. Never mailto, never anything else. */
const LINK_SCHEMES = new Set(["https:", "http:"]);
const BARE_URL = /\bhttps?:\/\/[^\s<>"'`]+/gi;

export type LinePart = { kind: "text"; text: string } | { kind: "link"; text: string; href: string };

/**
 * Split a line into plain text and bare addresses. An address is never fetched or previewed by the house; the page
 * may draw it as a link with rel="noopener noreferrer". Trailing punctuation stays text. An address whose scheme
 * is not allowed, or that does not parse, stays text. Pure; joining the parts' text always gives the line back.
 */
export function splitBareLinks(text: string): LinePart[] {
  const parts: LinePart[] = [];
  let last = 0;
  for (const m of text.matchAll(BARE_URL)) {
    const start = m.index ?? 0;
    let found = m[0];
    // a closing bracket or full stop right after an address belongs to the sentence
    while (/[.,;:!?)\]}]$/.test(found)) found = found.slice(0, -1);
    let href: string | null = null;
    try {
      const url = new URL(found);
      if (LINK_SCHEMES.has(url.protocol) && url.hostname.includes(".")) href = url.toString();
    } catch {
      href = null;
    }
    if (!href) continue;
    if (start > last) parts.push({ kind: "text", text: text.slice(last, start) });
    parts.push({ kind: "link", text: found, href });
    last = start + found.length;
  }
  if (last < text.length) parts.push({ kind: "text", text: text.slice(last) });
  return parts.length > 0 ? parts : [{ kind: "text", text }];
}

/**
 * The composer's paste rule (D17-11): a reader writes their own words. Pasting prose into a comment or the note is refused with a
 * calm line, except a single bare web address (https: or http: only, the F13 scheme rule; never mailto), which is kept as a link.
 * The server cannot tell a paste from typing (ASSUMPTION R4-4), so this lives in the composer.
 */
export function pasteVerdict(pasted: string): { ok: true; text: string } | { ok: false } {
  const text = pasted.trim();
  if (text === "" || /\s/.test(text)) return { ok: false };
  const parts = splitBareLinks(text);
  return parts.length === 1 && parts[0]!.kind === "link" && parts[0]!.text === text ? { ok: true, text } : { ok: false };
}

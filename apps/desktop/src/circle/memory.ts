// THIS BROWSER REMEMBERS THAT SHE IS IN A CIRCLE (Fable, Jan 1, 12:39 pm), so that it is simply there the next time. Until it does, opening the Workshop asks nothing of Read. One key, for the account signed in here:
// another writer's is not hers, and it goes when she signs out (store/signedOutHere.ts). Nothing of it is kept in her account.
export const CIRCLE_KEY = 'wrizo-circle-in';
export function knownCircle(writer: string): boolean { try { return localStorage.getItem(CIRCLE_KEY) === writer; } catch { return false; } }
export function rememberCircle(writer: string, inOne: boolean): void { if (!inOne) return forgetCircle(); try { localStorage.setItem(CIRCLE_KEY, writer); } catch { /* blocked storage: she is asked to press again */ } }
export function forgetCircle(): void { try { localStorage.removeItem(CIRCLE_KEY); } catch { /* blocked storage: nothing was remembered */ } }

// WHAT SHE IS HALF WAY THROUGH SAYING (Fable, Jan 1; Read keeps it the same way, R4-13): her unfiled comments, in this browser only, by account, circle and piece (`wrizo-circle-draft:<account>|<circle>|<piece>`), so that a new version of the piece loses none of it. Nothing of it is sent before she files.
const DRAFTS = 'wrizo-circle-draft:';
export interface Draft { said: { id: number; at: number; to: number; anchor: { quote: string; before: string; after: string }; body: string }[]; whole: string; signed: boolean }
export function draftOf(key: string): Draft { try { const d = JSON.parse(localStorage.getItem(DRAFTS + key) ?? 'null') as Draft | null; if (d && Array.isArray(d.said)) return d; } catch { /* blocked or broken storage: she starts clean */ } return { said: [], whole: '', signed: true }; }
export function keepDraft(key: string, d: Draft): void { try { if (d.said.length || d.whole) localStorage.setItem(DRAFTS + key, JSON.stringify(d)); else localStorage.removeItem(DRAFTS + key); } catch { /* blocked storage: it stays while the page is open */ } }
export function forgetDrafts(): void { try { for (const k of Object.keys(localStorage)) if (k.startsWith(DRAFTS)) localStorage.removeItem(k); } catch { /* blocked storage: nothing was kept */ } }

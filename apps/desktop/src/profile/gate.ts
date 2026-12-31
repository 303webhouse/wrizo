// HER PROFILE WAITS FOR ONE SENTENCE (Fable, Dec 30): the privacy page has to say what it keeps, in words Nick has approved, before a writer can open it. Until then its door in Settings and its address are the builders' own: localStorage
// 'wrizo-profile' = '1'. On his yes: the sentence goes into store/legalText.ts and this says true, in one commit.
const OPEN: boolean = false;
export const profileOpen = (): boolean => { if (OPEN) return true; try { return localStorage.getItem('wrizo-profile') === '1'; } catch { return false; } };

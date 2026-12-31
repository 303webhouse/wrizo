// HER PROFILE STANDS OPEN WHILE THE PRIVACY PAGE SAYS WHAT IT KEEPS (Fable, Dec 30; store/legalText.ts, "Your goals and your profile page"). profile-record-unit-dec30 N2 holds the two together. Shut, its door in Settings and its address
// are the builders' own: localStorage 'wrizo-profile' = '1'.
const OPEN: boolean = true;
export const profileOpen = (): boolean => { if (OPEN) return true; try { return localStorage.getItem('wrizo-profile') === '1'; } catch { return false; } };

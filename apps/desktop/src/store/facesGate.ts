// WHICH OF THE TWO SETS THE DOORS OPEN (INK; Fable, Dec 26, 8:12 pm: Nick ruled on Dec 24 that the Silhouettes stay, so which one stands at the doors is his to say, and he is asked). Until he answers, BOTH stand:
// each door to the Silhouettes stays as it was and Faces has its own beside it (the tray's mark, the Card's row, the Character screen's mark, Find). His answer is the one line below: 'both', 'faces' (Faces stands
// where the Silhouettes stood) or 'silhouettes' (no door to Faces). A face already kept is drawn whatever it says.
export type Doors = 'both' | 'faces' | 'silhouettes';
export const DOORS = 'both' as Doors;
export const FACES_DOORS: boolean = DOORS !== 'silhouettes';
export const SIL_DOORS: boolean = DOORS !== 'faces';

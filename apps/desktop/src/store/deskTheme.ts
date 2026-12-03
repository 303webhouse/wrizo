import { getPref, prefsHeardServer, setPref, subscribePrefs } from '../reorg/prefsSaved';
import { fluxSittingRunning } from './fluxSitting';
import { savedTheme, subscribeTheme, type ThemeId } from './theme';

// HER DESK'S THEME, SAVED TO THE ACCOUNT, SO HER PHONE CAN WEAR IT (MOBILE step 3; Nick, Dec 3: "A: follow my desk"). NEW SAVED DATA: one preference fact, `deskTheme: { id, at }`, in users.prefs
// (reorg/prefsSaved.ts, one of its SWITCHLESS facts; no column, no server change). The theme at the desk is still each device's own: NOTHING HERE CHANGES A DESK'S THEME. Only the phone reads the fact (mobile/dress.ts).
//   her pick on a desk (store/theme.ts setTheme) writes it, so the last theme she picked anywhere is the one her phone wears;
//   an account that has none yet gets this desk's chosen theme once, only after the account has answered (so a theme she picked elsewhere is never written over). A device where none was ever chosen says nothing.
// Imported by main.tsx for its side effect, and by nothing of the phone's.
export const DESK_THEME_FACT = 'deskTheme';

// Flux's one sitting (fluxSitting.ts) is a try, not her pick: Flux is not saved while it runs. A theme she picks herself during it is.
const save = (id: ThemeId): void => { if (id !== 'flux' || !fluxSittingRunning()) setPref(DESK_THEME_FACT, { id }); };

subscribeTheme(save);
subscribePrefs(() => {
  if (!prefsHeardServer() || getPref(DESK_THEME_FACT)) return;
  const mine = savedTheme();
  if (mine) save(mine);
});

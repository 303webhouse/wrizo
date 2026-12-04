import { getPref, prefsHeardServer, setPref, subscribePrefs } from '../reorg/prefsSaved';
import { fluxOnTrial, fluxPuttingBack, onFluxForGood } from './fluxSitting';
import { getTheme, savedTheme, subscribeTheme, type ThemeId } from './theme';

// HER DESK'S THEME, SAVED TO THE ACCOUNT, SO HER PHONE CAN WEAR IT (MOBILE step 3; Nick, Dec 3: "A: follow my desk"). NEW SAVED DATA: one preference fact, `deskTheme: { id, at }`, in users.prefs
// (reorg/prefsSaved.ts, one of its SWITCHLESS facts; no column, no server change). The theme at the desk is still each device's own: NOTHING HERE CHANGES A DESK'S THEME. Only the phone reads the fact (mobile/dress.ts).
//   her pick on a desk (store/theme.ts setTheme) writes it, so the last theme she picked anywhere is the one her phone wears;
//   an account that has none yet gets this desk's chosen theme once, only after the account has answered (so a theme she picked elsewhere is never written over). A device where none was ever chosen says nothing.
// Imported by main.tsx for its side effect, and by nothing of the phone's.
export const DESK_THEME_FACT = 'deskTheme';

// Flux's one sitting (fluxSitting.ts) is a try, not her pick: Flux is not saved while it is on trial. A theme she picks herself during it is. A later open putting her earlier theme back is not a pick, so it is
// not saved either (it would win over a pick from another desk). When the server says Flux is hers for good while she wears it, it is saved then, once.
const save = (id: ThemeId): void => { if (!fluxPuttingBack() && (id !== 'flux' || !fluxOnTrial())) setPref(DESK_THEME_FACT, { id }); };

subscribeTheme(save);
onFluxForGood(() => { if (getTheme() === 'flux') save('flux'); });
subscribePrefs(() => {
  if (!prefsHeardServer() || getPref(DESK_THEME_FACT)) return;
  const mine = savedTheme();
  if (mine) save(mine);
});

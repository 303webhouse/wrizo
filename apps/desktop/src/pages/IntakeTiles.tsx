import { useEffect, useState } from 'react';
import { ThemeTiles, type OpenTileId } from '../components/ThemeTiles';
import { wearTheme } from '../store/theme';
import { setFirstRunGateActive } from '../store/firstRunGateActive';

// THE INTAKE'S THEME TILES, ON A PAGE OF THEIR OWN (VISUAL-B, Dec 6; behind ?intake=1 like the intake itself): the five tiles from the Wrizors' page, and nothing else. FIX's step places <ThemeTiles> between
// "Pick Your Theme >" and the account box; until it does, this page is where they are built, photographed and checked. A press on an open tile is written on the page (data-picked) and kept nowhere.
export function IntakeTiles() {
  const [picked, setPicked] = useState<OpenTileId | ''>('');
  useEffect(() => {
    wearTheme('plateau');
    setFirstRunGateActive(true);   // the app's own header stands aside, as it does for the intake
    return () => { wearTheme(null); setFirstRunGateActive(false); };
  }, []);
  return <div className="wz-intake-tiles" data-picked={picked}><ThemeTiles onPick={setPicked} /></div>;
}

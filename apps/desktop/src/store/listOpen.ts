// B2 (Nick, Dec 2): a Page she opens from any menu or list never drops her into Free Write. Every such door is an in-app move (the router's PUSH); a return is not (browser back or forward and a reload are POP,
// resume carries `warmStart`, the Board's Back and the return chip are the caller's own `returning`), and neither is the first-run door. The openings already settled are remembered for this visit only, so a
// page that mounts again where it stands (a theme change) keeps the stage she chose. Nothing is saved here.
import { useEffect, useState } from 'react';
import { useLocation, useNavigationType } from 'react-router-dom';

const settled = new Set<string>();

/** True for the life of this mount when she arrived from a menu or list. `eligible` is read once, at mount. */
export function useListOpen(eligible: () => boolean): boolean {
  const location = useLocation(), how = useNavigationType();
  const state = location.state as { warmStart?: boolean; firstRunGate?: boolean } | null;
  const [listed] = useState(() => how === 'PUSH' && !settled.has(location.key) && !state?.warmStart && !state?.firstRunGate && eligible());
  useEffect(() => { settled.add(location.key); }, [location.key]);
  return listed;
}

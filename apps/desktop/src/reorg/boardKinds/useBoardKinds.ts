import { PLANS_GATE } from '../../store/plansGate';
import { useTheme } from '../../store/theme';
import { useReorgTop } from '../useReorg';

// THE KINDS OF BOARD are Machina's, behind ?plans=1 (as the Plan's basics are): Arbor and Flux draw their Boards as before, switch on or off.
export function useBoardKinds(): boolean {
  const theme = useTheme();
  const top = useReorgTop();
  return PLANS_GATE && theme === 'machina' && top;
}

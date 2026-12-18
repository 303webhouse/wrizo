import { plansOn } from '../../store/plansGate';
import { useTheme } from '../../store/theme';
import { useReorgTop } from '../useReorg';

// THE KINDS OF BOARD are on where Plans is (store/plansGate.ts), as the Plan's basics are: elsewhere a Board is drawn as before.
export function useBoardKinds(): boolean {
  const theme = useTheme();
  const top = useReorgTop();
  return plansOn(theme) && top;
}

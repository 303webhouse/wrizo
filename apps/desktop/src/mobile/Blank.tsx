// THE BLANK THING (MOBILE-B; Fable, Dec 26, 10:16 pm): an empty place on the new phone shows the blank thing itself and one press, never "Nothing here yet". Its name is for a reader of the screen.
import type { ReactNode } from 'react';

export function Blank({ label, onPress }: { label: string; onPress: () => void }): ReactNode {
  return <button type="button" className="mc-blank" data-blank aria-label={label} title={label} onClick={onPress} />;
}

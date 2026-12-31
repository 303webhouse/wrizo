import { ONE_SIGN } from '../nomad/newLand';

// A LOOK WHOSE TWO MENUS FLOAT takes no room for them from her Page: Nomad's stand against its one sign (nomad/OneSign.tsx), Fugue's where she pressed in the empty room (fugue/Menus.tsx).
// `at` is Nomad's older mark of one menu opened at the point she pressed (nomad/keys.ts).
export const menusFloat = (at: string): boolean => {
  const root = document.documentElement, theme = root.getAttribute('data-theme');
  return theme === 'volant' || (theme === 'nomad' && (ONE_SIGN || root.hasAttribute(at)));
};

import { later } from '../../components/later';
import type { ComponentType } from 'react';
import { closeFaces, useFacesAsk, type FacesAsk } from './askFaces';

// The drawing kit and its window wait in files of their own until a face is asked for, never in the first one (Fable, Dec 26, 8:50 pm: the grown kit is 200 KB packed, and only who wants a face fetches it). So the part is
// named only at the first asking: it is not in the line of those that come by themselves when the app is quiet.
let Window: ComponentType<{ ask: FacesAsk }> | null = null;

export function FacesHost() {
  const ask = useFacesAsk();
  if (!ask) return null;
  Window ??= later(5, () => import('./FacesWindow').then((m) => m.FacesWindow), closeFaces);
  return <Window ask={ask} />;
}

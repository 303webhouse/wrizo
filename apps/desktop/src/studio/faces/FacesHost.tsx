import { later } from '../../components/later';
import { closeFaces, useFacesAsk } from './askFaces';

// the drawing hand and its window wait in their own file (Fable, Dec 26): none of it is in the first one; it comes by itself when the app is quiet, so it opens with no connection after one visit
const FacesWindow = later(5, () => import('./FacesWindow').then((m) => m.FacesWindow), closeFaces);

export function FacesHost() {
  const ask = useFacesAsk();
  return ask ? <FacesWindow ask={ask} /> : null;
}

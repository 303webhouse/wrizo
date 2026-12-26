import { later } from '../../components/later';
import { closeNew, useNewAsk } from './newAsk';
import '../../styles/69-new-window.css';

const NewWindow = later(0, () => import('./NewWindow').then((m) => m.NewWindow), closeNew);   // the first of the parts that wait: + New is the most pressed

/** The one window behind every + New (NewWindow.tsx), or a Board's own view of its presets. */
export function NewWindowHost() {
  const ask = useNewAsk();
  return !ask ? null : ask.board ? <ask.board.View board={ask.board} /> : <NewWindow ask={ask} />;
}

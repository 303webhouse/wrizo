import ReactDOM from 'react-dom/client';
import './sheets';   // (its style sheets, by themselves: main.tsx sends for them before the store has answered)
import { subscribeTheme } from '../store/theme';
import { isFugue } from './flag';
import { initCut } from './cut';
import { initLight } from './light';
import { FugueProgress } from './progress';
import { initFugueRoom } from './room';
import { mountScrollReveal } from '../arbor2/scrollReveal';
import { initMarkWords } from '../nomad/markWords';

// FUGUE'S ROOM (Nick, Dec 30, 4:49 pm: "1. Yes."; the page "Fugue, to Try"). Loaded by main.tsx when Fugue is the theme at boot or the first time she turns to it, and only on a device the gate lets in (store/fugueGate.ts).
//   data-fugue        on <html> while Fugue is the theme: every rule of its sheets is scoped under it
//   data-fugue-room   'day' or 'night' (fugue/room.ts)
//   #fugue-light      the light behind her Page (fugue/light.ts), moved at her pause by fugue/progress.tsx
//   the cut           what opens, opens as his splash does (fugue/cut.ts); the menus stand where she pressed (fugue/Menus.tsx, in the desk's own frame)
const root = document.documentElement;
const mark = (): void => { if (isFugue()) root.setAttribute('data-fugue', ''); else root.removeAttribute('data-fugue'); };
mark(); subscribeTheme(mark);
initFugueRoom(); initLight(); initCut(); initMarkWords(); mountScrollReveal();
const host = document.createElement('div'); host.id = 'fugue-drive'; host.hidden = true; document.body.appendChild(host);
const drive = ReactDOM.createRoot(host);
const go = (): void => { drive.render(isFugue() ? <FugueProgress /> : null); };
go(); subscribeTheme(go);

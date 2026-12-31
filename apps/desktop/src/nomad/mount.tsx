import ReactDOM from 'react-dom/client';
import './sheets';   // (its style sheets, by themselves: main.tsx sends for them before the store has answered)
import { subscribeTheme } from '../store/theme';
import { prefersReducedMotion } from '../store/ambianceDial';
import { distractionFree } from '../store/flourish';
import { horizonColor, horizonHeight } from './horizon';
import { landSvg } from './land';
import { initRoom, readRoom } from './room';
import { isNomad } from './flag';
import { DoorsLayer } from './DoorsLayer';
import { HereSign } from './HereSign';
import { initKeys } from './keys';
import { LAND_ATTR, NEW_LAND, ONE_SIGN } from './newLand';
import { SIGNS, SIGNS_ATTR } from './signs';
import { initMarkWords } from './markWords';
import { initTabTip } from './tabTip';
import { SkyLayer } from './SkyLayer';
import { NewSky } from './sky/NewSky';
import { NewWalk } from './sky/walk/NewWalk';
import { initSand } from './sand';
import { SkyHands, SkySays } from './sky/SkyHands';
import { initLand } from './duneRoom';
// CalmPatch (./CalmPatch) is not mounted since the page became a sheet (Fable, Dec 17, 10:32 pm, item 3g): the sheet hides what lies behind her words; the file stays
import { initCalm } from './calm';
import { mountScrollReveal } from '../arbor2/scrollReveal';

// NOMAD'S ROOM, drawn once on its own layer (Fable's build brief S1; Nick, Dec 1: Nomad is built behind a hidden switch). Loaded by main.tsx when Nomad is the theme at boot or the first time she
// switches to it, and only on a device the gate lets in (store/nomadGate.ts). It owns three small things and nothing else:
//   data-nomad         on <html> while Nomad is the theme: every rule in styles/nomad-v1.css is scoped under it
//   #nomad-room        a fixed layer at z-index -1 (the convention of Arbor's pool and Machina's sheet), pointer-events none, holding THE HORIZON and THE EMBER POOL. Plain DOM: no React render, no
//                      frame loop, no key or input listener, so nothing here runs on the typing path (scripts/harness/nomad-s1.mjs P2). Between them lies THE LAND'S DEPTH (nomad/land.ts): the day's
//                      dune lines and the night's galaxy, laid once and never redrawn.
//   the horizon's colour and height, written on that layer alone (never on <html>, so a change restyles only these two boxes) from the device clock every 30 s (nomad/horizon.ts).
// REDUCED MOTION: the horizon changes only when she opens a Page (#/page/<id>). DISTRACTION FREE: it holds still (painted once, then not touched). Nothing is saved.
const root = document.documentElement;
const mark = () => { if (isNomad()) root.setAttribute('data-nomad', 'true'); else root.removeAttribute('data-nomad'); };
// Nomad's type is on: what measured itself before it may measure again (components/board/useBoardReflow.ts)
const dressed = () => { if (isNomad()) document.dispatchEvent(new Event('wz-nomad-dressed')); };
mark();
subscribeTheme(() => { mark(); dressed(); });
dressed();

const host = document.createElement('div');
host.id = 'nomad-room';
host.setAttribute('aria-hidden', 'true');
// the sand filter (nomad-rc3.html's #sandx: fractal noise, displaced) for the hand-stroked underline; the SVG is empty of shapes and zero-sized
host.innerHTML = '<svg width="0" height="0" focusable="false"><defs><filter id="nomad-sandx"><feTurbulence type="fractalNoise" baseFrequency="0.008 0.016" numOctaves="2" seed="4" /><feDisplacementMap in="SourceGraphic" scale="3.4" /></filter><filter id="nomad-sand"><feTurbulence type="fractalNoise" baseFrequency="0.014 0.026" numOctaves="2" seed="11" /><feDisplacementMap in="SourceGraphic" scale="2.2" /></filter></defs></svg>' + (NEW_LAND ? '' : '<div class="nomad-horizon"></div>' + landSvg(horizonHeight('day'), horizonHeight('night')) + '<div class="nomad-ember"></div>');
document.body.appendChild(host);
if (SIGNS) root.setAttribute(SIGNS_ATTR, '');   // the fifteen signs (nomad/signs.ts)
if (ONE_SIGN) root.setAttribute('data-nomad-one-on', '');   // one floating sign in place of the Page's two (nomad/newLand.ts)
if (NEW_LAND) { root.setAttribute(LAND_ATTR, ''); root.setAttribute('data-nomad-on-page', ''); }   // the land drawn again (nomad/newLand.ts)
// S3b: HER PROGRESS, drawn on its own layer above the room and behind her words (nomad/SkyLayer.tsx), and the calm's lift (nomad/calm.ts)
const skyHost = document.createElement('div');
skyHost.id = 'nomad-sky';
skyHost.setAttribute('aria-hidden', 'true');
document.body.appendChild(skyHost);
ReactDOM.createRoot(skyHost).render(NEW_LAND ? <><NewSky /><NewWalk /></> : <SkyLayer />);   // the calm patch is not mounted: the page is a sheet (item 3g)
initCalm();
// S3c: the page's scrollbar shows only while she scrolls, hovers on it or drags it (Nick's Nov 4 rule; the app's one reveal, which stands still while she writes). styles/nomad-v1.css paints it.
mountScrollReveal();
mountScrollReveal('.desk-frame-stage--screenplay .desk-frame-scroll-cap');   // and a screenplay's: its sheets scroll in the frame's own box

const nowMinutes = (): number => { const d = new Date(); return d.getHours() * 60 + d.getMinutes() + d.getSeconds() / 60; };
function paintHorizon(): void {
  const room = readRoom().room === 'light' ? 'day' : 'night';
  host.style.setProperty('--nomad-horizon', horizonColor(room, nowMinutes()));
  host.style.setProperty('--nomad-horizon-y', String(horizonHeight(room)));
}

let painted = false;
const tick = () => { if (painted && (distractionFree() || prefersReducedMotion())) return; painted = true; paintHorizon(); };
initRoom((explicit) => { if (!painted || explicit) { painted = true; paintHorizon(); } else tick(); });
initSand();   // her menus blow in and away as sand (nomad/sand.ts; Nick, Dec 30)
if (NEW_LAND) initLand(host);   // the dune sea, its sky and what her words bring to it (nomad/duneRoom.ts; Nick, Dec 25)
setInterval(tick, 30000);
// S2: the doors in the margins (nomad/DoorsLayer.tsx), Ctrl+[ / Ctrl+] and a right-click on the ground (nomad/keys.ts). The doors are their own small React root, apart from the page's.
const doorsHost = document.createElement('div');
doorsHost.id = 'nomad-doors';
document.body.appendChild(doorsHost);
ReactDOM.createRoot(doorsHost).render(<><DoorsLayer />{NEW_LAND ? <><SkyHands /><SkySays /></> : <HereSign />}</>);   // S2b: "Here", the cairn the rail folds into (nomad/HereSign.tsx)
if (!NEW_LAND) initKeys();   // drawn again, its menus open where every look's do, and answer the same keys (Sliver.tsx, Tutor.tsx)
initTabTip();   // the glyph tabs name themselves in a pop-up (nomad/tabTip.ts): Nomad as it was
initMarkWords();   // and on the land drawn again every mark says its word after a second (nomad/markWords.ts)
// a Page opening lets the horizon catch up, in reduced motion and in Distraction Free (an act of departure, not writing)
window.addEventListener('hashchange', () => { if (/^#\/page\//.test(location.hash)) { painted = true; paintHorizon(); } });

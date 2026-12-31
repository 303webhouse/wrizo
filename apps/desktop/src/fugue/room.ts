import { setPageOverride } from '../store/themePrefs';
import { choiceOf, clockRoom } from '../nomad/room';

// FUGUE BY DAY AND BY NIGHT: from the clock unless she chose (<html data-room>, which every look's Room row writes). data-fugue-room is the room in force, 'day' or 'night'; the sheets read that alone.
// As in Machina and Nomad it never turns while she is writing: the clock's change waits for her pause (<html data-wz-writing>) or for the next Page; her own pick lands at once.
const root = document.documentElement;
const minutes = (): number => { const d = new Date(); return d.getHours() * 60 + d.getMinutes(); };
const told = new Set<() => void>();
export const onFugueRoom = (fn: () => void): void => { told.add(fn); };
export const fugueNight = (): boolean => root.getAttribute('data-fugue-room') === 'night';

function apply(hers: boolean): void {
  if (root.getAttribute('data-theme') !== 'volant') return;
  const choice = choiceOf(root.getAttribute('data-room')), want = (choice === 'clock' ? clockRoom(minutes()) : choice) === 'light' ? 'day' : 'night', now = root.getAttribute('data-fugue-room');
  if (now && now !== want && !hers && root.getAttribute('data-wz-writing') === 'true') return;
  if (now !== want) root.setAttribute('data-fugue-room', want);
  setPageOverride(want === 'day' ? 'light' : 'dark');   // the page's tone is the room's
  if (now !== want) told.forEach((fn) => fn());
}
export function initFugueRoom(): void {
  apply(true);
  new MutationObserver((records) => apply(records.some((r) => r.attributeName !== 'data-wz-writing'))).observe(root, { attributes: true, attributeFilter: ['data-room', 'data-theme', 'data-wz-writing'] });
  window.setInterval(() => apply(false), 30000);
  window.addEventListener('hashchange', () => { if (/^#\/page\//.test(location.hash)) apply(true); });
  document.addEventListener('visibilitychange', () => apply(false));
}

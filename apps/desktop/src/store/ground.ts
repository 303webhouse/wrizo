// THE WINDOW'S COLOUR BEFORE THE APP (Fable, Dec 26; the few lines in index.html): from the first frame the window is the colour of the splash she is about to see, by her look and her room. The base sheet's own ground is
// a dark brown, so by day Machina and Nomad opened white, brown, black, then light. Lifted once the app has drawn: from there every look paints its own.
export function liftGround(): void {
  if (typeof document === 'undefined') return;
  const g = document.getElementById('wz-ground'), app = document.getElementById('root'), from = performance.now();
  if (!g) return;
  // (two frames were not always enough: on a busy machine the app's first drawing came 40 ms after them, and the brown showed between. Ten seconds is for an app that never draws)
  const lift = (): void => { if (app && !app.firstElementChild && performance.now() - from < 10000) requestAnimationFrame(lift); else requestAnimationFrame(() => g.remove()); };
  requestAnimationFrame(lift);
}

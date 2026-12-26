// THE WINDOW'S COLOUR BEFORE THE APP (Fable, Dec 26; the few lines in index.html): from the first frame the window is the colour of the splash she is about to see, by her look and her room. The base sheet's own ground is
// a dark brown, so by day Machina and Nomad opened white, brown, black, then light. Lifted once the app has drawn: from there every look paints its own.
export function liftGround(): void {
  if (typeof document === 'undefined') return;
  const g = document.getElementById('wz-ground');
  if (g) requestAnimationFrame(() => requestAnimationFrame(() => g.remove()));
}

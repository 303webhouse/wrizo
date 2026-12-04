// Arbor's "Pergola" switch (Themes > Customize), turned from a check through the app's own preference seam, for the readings that are about the plain rail.
// `pergola(app, sleep, false)` gives today's plain rail back; `true` brings the diamonds. It answers false when the seam is not there, and WOOD says which
// rail stands, so a successor can require the plain one and never pass on a switch that did not turn.
export const WOOD = "!!document.querySelector('[data-reorg-rail][data-pergola]')";

export async function pergola(app, sleep, on) {
  const done = await app.evalJs(`(() => { const P = window.wrizoPrefs; if (!P) return false;
    const { at, fieldAt, ...fields } = P.pref('themeCustom') || {};
    const mine = { ...(fields.plateau || {}) };
    if (${!!on}) delete mine.pergola; else mine.pergola = false;
    const was = Date.parse((fieldAt || {}).plateau || '') || 0;
    P.set('themeCustom', { ...fields, plateau: mine, fieldAt: { ...(fieldAt || {}), plateau: new Date(Math.max(Date.now(), was + 1)).toISOString() } });
    return true; })()`);
  await sleep(700);
  return !!done && (await app.evalJs(WOOD)) === !!on;
}

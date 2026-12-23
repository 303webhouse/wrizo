// PLANS AND MY PRESETS IN NOMAD, for looking (Fable, Dec 22, 3:10 pm: "Plans in Nomad, square corners, no outline where a fill makes the edge. Same screens list"). The screens are plans-arbor.mjs's own; this only wears Nomad
// first, in the tone's room (dark = night, light = day), and gives each screen at 1366 x 768 and, as <name>-2560, at 2560 x 1250.
//   gh workflow run frames.yml --ref ci/actions-harness -f ref=<sha> -f themes=machina -f widths=1366 -f tones=dark,light -f screens_file=apps/desktop/scripts/frames/plans-nomad.mjs -f screens=new-page-2560,...
import plans from './plans-arbor.mjs';

const wear = (screen, width) => async (app, ctx) => {
  await app.waitFor('!!window.wrizoTheme', { label: 'the theme seam', timeout: 20000 }).catch(() => {});
  await app.evalJs("localStorage.setItem('wrizo-nomad', '1'); localStorage.setItem('wrizo-nomad-doors-named', '1'); window.wrizoTheme.set('nomad'); null");
  await screen(app, { ...ctx, width });
  console.log('  nomad:', await app.evalJs("[document.documentElement.getAttribute('data-theme'), document.documentElement.getAttribute('data-nomad-room'), innerWidth, innerHeight].join('|')"));
};
export default Object.fromEntries(Object.entries(plans).flatMap(([name, screen]) => [[name, wear(screen, 1366)], [`${name}-2560`, wear(screen, 2560)]]));

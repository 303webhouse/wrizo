// MACHINA'S SIGN-IN BOX BY DAY, as frames (FIX; Fable, Dec 9, 4:53 pm (c)). The room is picked the app's own way (data-room), never left to the clock:
//   day-signin / night-signin   the sign-in pop-up over the front door
//   day-doors / night-doors     the front door itself (its ground does not change in this build)
//   day-account / night-account the create-account face (the tick and the consent line)
//   gh workflow run frames.yml --ref ci/actions-harness -f ref=<sha> -f themes=machina -f tones=dark -f widths=1366 \
//      -f screens_file=apps/desktop/scripts/frames/machina-day-signin.mjs -f screens=night-signin,day-signin,night-doors,day-doors
// A frame is a LOOK (a PNG a person reads), never a verdict.
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const at = (room, signin, face) => async (app) => {
  process.env.WS_ANON = '1';
  await app.evalJs("history.replaceState(null, '', '/#/'); null");
  await app.reload();
  await app.waitFor("!document.querySelector('.wz-splash') && !!document.querySelector('.wz-arrival')", { label: 'the front door', timeout: 25000 });
  await app.evalJs(`document.documentElement.setAttribute('data-room', '${room}'); null`);
  await sleep(600);
  const popped = () => app.evalJs("!!document.querySelector('.wz-popout')");
  if (signin && !(await popped())) await app.evalJs("document.querySelector('.wz-arrival-signin')?.click(); null");
  if (!signin && (await popped())) await app.evalJs("document.querySelector('.wz-popout-back')?.click(); null");
  await sleep(900);
  if (face) { await app.evalJs(`document.querySelector('${face}')?.click(); null`); await sleep(900); }
};

export default {
  'night-signin': at('dark', true),
  'day-signin': at('light', true),
  'night-doors': at('dark', false),
  'day-doors': at('light', false),
  'night-account': at('dark', true, '.wz-popout-switch'),
  'day-account': at('light', true, '.wz-popout-switch'),
};

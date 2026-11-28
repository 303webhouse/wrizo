// L20, VISUAL-B: the frames the lettering brief asks for (arbor-lettering-brief.md §5) as named screens for the frames job.
//   gh workflow run frames.yml --ref ci/actions-harness -f ref=visual/4-lettering -f themes=plateau -f tones=light -f widths=1366,1920 \
//     -f screens_file=apps/desktop/scripts/frames/visual-lettering.mjs -f screens=<the names below>
// Both rooms (-night, -day), signed out and signed in, hover and keyboard focus on each door and on the link, the Mood heading, a phone.
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const SHOWN = "(() => { const f = document.querySelector('.arbor2-front-doors'); return !!f && f.getAttribute('data-phase') === 'shown' && !!document.querySelector('.arbor2-door:not([disabled])'); })()";

const front = async (app, { authed, room }) => {
  const was = process.env.WS_ANON;
  process.env.WS_ANON = authed ? '' : '1';
  try {
    await app.evalJs("history.replaceState(null, '', '/#/'); true");
    await app.reload();
    await app.waitFor("!document.querySelector('.wz-splash')", { label: 'splash gone', timeout: 20000 });
    await app.waitFor(SHOWN, { label: 'the doors shown', timeout: 25000 });
    await sleep(600);
    await app.mouseDown(4, 4); await app.mouseUp(4, 4);   // any act stops the nudge, so no frame catches it part-way
    await app.evalJs(`document.documentElement.setAttribute('data-room', ${JSON.stringify(room)}); true`);
    await sleep(900);
  } finally { process.env.WS_ANON = was === undefined ? '' : was; }
};
const hover = async (app, selector) => {
  const p = await app.evalJs(`(() => { const e = document.querySelector(${JSON.stringify(selector)}); const r = e.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; })()`);
  await app.mouseMove(p[0], p[1]); await sleep(500);
};
const tabTo = async (app, selector) => {
  for (let i = 0; i < 10; i++) {
    await app.key('Tab'); await sleep(300);
    if (await app.evalJs(`!!document.activeElement && document.activeElement.matches(${JSON.stringify(selector)})`)) { await sleep(400); return; }
  }
  throw new Error('the keyboard did not reach ' + selector);
};
const mood = async (app, room) => {
  await app.evalJs(`document.documentElement.setAttribute('data-room', ${JSON.stringify(room)}); const p = window.wrizoCreateJournalPage({ id: 'lettering-mood', origin: 'loose', source: 'page', text: 'The coat stayed on the seat.', createdAt: new Date().toISOString() }); window.wrizoFlushNow(); location.hash = '#/page/lettering-mood'; true`);
  await app.waitFor("!!document.querySelector('.forward-only-editor')", { label: 'the page' });
  await sleep(1200);
  await app.evalJs("[...document.querySelectorAll('button')].find((b) => /^(draft|build)$/i.test(b.textContent.trim()) && b.getBoundingClientRect().width > 0)?.click(); true");
  await sleep(1500);
  await app.evalJs("document.querySelector('[data-category=\"theme\"]')?.click(); true");
  await app.waitFor("!!document.querySelector('.wz-cascade-panel-title')", { label: 'the Mood menu' });
  await app.evalJs(`document.documentElement.setAttribute('data-room', ${JSON.stringify(room)}); true`);
  await sleep(1500);
};

const WRITE = '.arbor2-door.wz-arrival-write', SIGNIN = '.arbor2-door.wz-arrival-signin', OPEN = '.arbor2-door.wz-arrival-open', CREATE = '.arbor2-door-create';
const screens = {};
for (const [tag, room] of [['night', 'dark'], ['day', 'light']]) {
  screens[`out-rest-${tag}`] = async (app) => { await front(app, { authed: false, room }); };
  screens[`in-rest-${tag}`] = async (app) => { await front(app, { authed: true, room }); };
  screens[`mood-${tag}`] = async (app) => { await mood(app, room); };
}
for (const [name, sel, authed] of [['write', WRITE, false], ['signin', SIGNIN, false], ['create', CREATE, false], ['open', OPEN, true]]) {
  screens[`hover-${name}`] = async (app) => { await front(app, { authed, room: 'dark' }); await hover(app, sel); };
  screens[`focus-${name}`] = async (app) => { await front(app, { authed, room: 'dark' }); await tabTo(app, sel); };
}
screens['out-phone'] = async (app) => { await app.emulateDpr(1, 375, 740); await front(app, { authed: false, room: 'dark' }); };

export default screens;

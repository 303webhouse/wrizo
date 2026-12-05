// A BOARD'S PRESETS, for looking (PRESETS-B; Fable, Dec 4): the doors at rest, one door open, and a search, in each theme; Arbor's night and day rooms; 1366 by 768 and 2560 by 1440.
//   gh workflow run frames.yml --ref ci/actions-harness -f ref=<sha> -f themes=plateau,flux,machina -f widths=1366 -f tones=dark \
//      -f screens_file=apps/desktop/scripts/frames/board-presets.mjs -f screens=doors,story,work,visual,search,doors-day,story-day,doors-2560,story-2560
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const press = (app, sel) => app.evalJs(`(() => { const e = document.querySelector(${JSON.stringify(sel)}); if (!e) return false; e.click(); return true; })()`);

async function picker(app, room, wide) {
  if (wide) await app.emulateDpr(1, 2560, 1440);
  await app.evalJs("location.hash = '#/'; null");
  await sleep(300);
  await app.evalJs("location.hash = '#/page/new?kind=board&deck=library'; null");
  await app.waitFor("!!document.querySelector('[data-board-presets]')", { label: 'the Presets', timeout: 20000 }).catch(() => {});
  // Arbor's room is chosen, never left to the clock
  await app.evalJs(`document.documentElement.setAttribute('data-room', ${JSON.stringify(room === 'day' ? 'light' : 'dark')}); null`);
  await sleep(1500);
}
const say = async (app, what) => console.log(`BOARD-PRESETS-FRAME ${what} ${JSON.stringify(await app.evalJs(`(() => { const r = document.documentElement, d = document.querySelector('.deck-wizard-dialog'), b = d?.getBoundingClientRect(), c = document.querySelector('.wz-bp-cards');
  return { theme: r.getAttribute('data-theme'), room: r.getAttribute('data-arbor2-room'), window: [innerWidth, innerHeight], panel: b && [Math.round(b.left), Math.round(b.top), Math.round(b.width), Math.round(b.height)], doors: [...document.querySelectorAll('.wz-bp [data-door]')].map((x) => x.getAttribute('data-door')), cards: document.querySelectorAll('.wz-bp-card').length, scroll: c && [c.scrollHeight, c.clientHeight] }; })()`))}`);

const screen = (name, { door, search, room = 'night', wide = false } = {}) => async (app) => {
  await picker(app, room, wide);
  if (door) { await press(app, `.wz-bp [data-door="${door}"]`); await sleep(700); }
  if (search) {
    await app.evalJs(`(() => { const i = document.querySelector('[data-bp-search]'); const set = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set; set.call(i, ${JSON.stringify(search)}); i.dispatchEvent(new Event('input', { bubbles: true })); return true; })()`);
    await sleep(700);
  }
  await app.mouseMove(4, 4);
  await sleep(300);
  await say(app, name);
};

export default {
  doors: screen('doors'),
  story: screen('story', { door: 'story' }),
  work: screen('work', { door: 'work' }),
  visual: screen('visual', { door: 'visual' }),
  search: screen('search', { search: 'source' }),
  'doors-day': screen('doors-day', { room: 'day' }),
  'story-day': screen('story-day', { door: 'story', room: 'day' }),
  'doors-2560': screen('doors-2560', { wide: true }),
  'story-2560': screen('story-2560', { door: 'story', wide: true }),
};

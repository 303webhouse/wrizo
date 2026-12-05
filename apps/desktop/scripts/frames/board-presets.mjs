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

// every card's map side by side, with its name, in the theme's own colours (gathered from the live panel)
const sheet = async (app) => {
  await app.evalJs("(() => { if (!(JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]')).some((e) => e.id === 'bpf-a')) { for (const [id, text] of [['bpf-a', 'One'], ['bpf-b', 'Two']]) window.wrizoCreateJournalPage({ id, text, createdAt: '2026-04-01T00:00:00.000Z', origin: 'loose', source: 'page' }); window.wrizoFlushNow(); } return true; })()");
  await picker(app, 'night', false);
  const all = [];
  for (const d of ['story', 'script', 'paper', 'work', 'visual']) {
    await press(app, `.wz-bp [data-door="${d}"]`);
    await sleep(500);
    all.push(...await app.evalJs("[...document.querySelectorAll('.wz-bp-card')].map((c) => [c.querySelector('.wz-bp-map').outerHTML, c.querySelector('.wz-bp-name').textContent])"));
  }
  await app.evalJs(`(() => { const ground = getComputedStyle(document.querySelector('.wz-bp-card')); const o = document.createElement('div'); o.className = 'bpf-sheet';
    o.style.cssText = 'position:fixed;inset:0;z-index:5000;display:grid;grid-template-columns:repeat(6,1fr);grid-auto-rows:min-content;gap:8px;padding:12px;background:' + ground.backgroundColor + ';color:' + ground.color + ';font:12px sans-serif';
    for (const [svg, name] of ${JSON.stringify(all)}) { const c = document.createElement('div'); c.style.cssText = 'display:flex;flex-direction:column;align-items:center;gap:4px;border:1px solid rgba(128,128,128,.4);padding:8px 4px'; c.innerHTML = svg + '<span></span>'; c.querySelector('svg').style.cssText = 'width:128px;height:88px'; c.querySelector('span').textContent = name; o.appendChild(c); }
    document.body.appendChild(o); return true; })()`);
  await sleep(500);
  console.log(`BOARD-PRESETS-FRAME sheet ${all.length} ${JSON.stringify(all.map((a) => a[1]))}`);
};

// the Guide as the panel's door opens it
const guide = async (app) => { await picker(app, 'night', false); await press(app, '.wz-bp [data-door="guide"]'); await sleep(1200); await say(app, 'guide'); };
// the Boards tab's Presets, beside her Board: the doors at rest, or one open; `guide` presses the Guide door
const boardsTab = (name, { door, room = 'night' } = {}) => async (app) => {
  await app.evalJs("(() => { if (!(JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]')).some((e) => e.id === 'bpf-board')) { window.wrizoCreateJournalPage({ id: 'bpf-board', text: 'A Board', pageType: 'board', boxes: [], createdAt: '2026-04-01T00:00:00.000Z', origin: 'loose', source: 'page' }); window.wrizoFlushNow(); } location.hash = '#/'; return true; })()");
  await sleep(300);
  await app.evalJs("location.hash = '#/page/bpf-board'; null");
  await app.waitFor("!!document.querySelector('.board-canvas')", { label: 'the Board', timeout: 20000 }).catch(() => {});
  await app.evalJs(`document.documentElement.setAttribute('data-room', ${JSON.stringify(room === 'day' ? 'light' : 'dark')}); null`);
  await sleep(900);
  await press(app, '.wz-strip [data-category="plan"]');
  await sleep(1200);
  if (door) { await press(app, `.wz-sections .wz-bp [data-door="${door}"]`); await sleep(900); }
  await app.mouseMove(4, 4);
  await sleep(300);
  console.log(`BOARD-PRESETS-FRAME ${name} ${JSON.stringify(await app.evalJs(`(() => { const r = document.documentElement, p = document.querySelector('.wz-sections[data-kind=boards]'), q = p?.querySelector('.wz-bp'), b = q?.getBoundingClientRect();
    return { theme: r.getAttribute('data-theme'), room: r.getAttribute('data-arbor2-room'), window: [innerWidth, innerHeight], panel: b && [Math.round(b.left), Math.round(b.top), Math.round(b.width), Math.round(b.height)], heading: [...(p?.querySelectorAll('.wz-sections-heading') ?? [])].map((h) => h.textContent), doors: [...(q?.querySelectorAll('[data-door]') ?? [])].map((x) => x.getAttribute('data-door')), cards: q?.querySelectorAll('.wz-bp-card').length }; })()`))}`);
};

export default {
  sheet,
  guide,
  'boards-tab': boardsTab('boards-tab'),
  'boards-tab-story': boardsTab('boards-tab-story', { door: 'story' }),
  'boards-tab-visual': boardsTab('boards-tab-visual', { door: 'visual' }),
  'boards-tab-day': boardsTab('boards-tab-day', { room: 'day' }),
  'boards-tab-story-day': boardsTab('boards-tab-story-day', { door: 'story', room: 'day' }),
  'story-1280': async (app) => { await app.emulateDpr(1, 1280, 720); await screen('story-1280', { door: 'story' })(app); },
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

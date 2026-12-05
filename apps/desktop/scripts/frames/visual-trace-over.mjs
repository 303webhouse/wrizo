// TRACE OVER ON A BOARD, for looking: `views` is the Board's view words open (Flux calls the Walk "Trace"), `menu` a picture Card's menu reading "Trace Over", `traced` the picture dimmed with her ink drawn over it.
//   gh workflow run frames.yml --ref ci/actions-harness -f ref=<sha> -f themes=flux,plateau,machina -f widths=1366 -f tones=dark \
//      -f screens_file=apps/desktop/scripts/frames/visual-trace-over.mjs -f screens=views,menu,traced
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const mouse = (app, type, x, y) => app.cdp('Input.dispatchMouseEvent', { type, x, y, button: 'left', buttons: type === 'mouseReleased' ? 0 : 1, clickCount: 1, pointerType: 'mouse' });
const mid = (app, selector) => app.evalJs(`(() => { const r = document.querySelector(${JSON.stringify(selector)})?.getBoundingClientRect(); return r && r.width ? { x: r.left + r.width / 2, y: r.top + r.height / 2 } : null; })()`);
const press = async (app, selector, wait = 900) => {
  const at = await mid(app, selector);
  if (!at) { console.log(`TRACE-FRAMES missing ${selector}`); return false; }
  await mouse(app, 'mousePressed', at.x, at.y); await mouse(app, 'mouseReleased', at.x, at.y); await sleep(wait);
  return true;
};

// her picture, drawn here as plain shapes (a house, a hill, a sun), as fractions of its width and height
const HOUSE = [[0.26, 0.82], [0.26, 0.48], [0.46, 0.26], [0.66, 0.48], [0.66, 0.82], [0.26, 0.82]];
const HILL = [[0.04, 0.82], [0.2, 0.72], [0.4, 0.7], [0.62, 0.74], [0.82, 0.66], [0.97, 0.72]];
const DOOR = [[0.42, 0.82], [0.42, 0.62], [0.51, 0.62], [0.51, 0.82]];

// The file store keeps a picture on her device while the server cannot take it; here the send is made to fail, so the picture is drawn from that copy (the frames server has no file store).
const addPicture = (app) => app.evalJs(`(async () => {
  const f0 = window.fetch.bind(window);
  window.fetch = (u, o) => String(u).includes('/api/file/') ? Promise.reject(new TypeError('Failed to fetch')) : f0(u, o);
  const c = document.createElement('canvas'); c.width = 800; c.height = 600;
  const g = c.getContext('2d');
  const path = (pts, close) => { g.beginPath(); pts.forEach(([x, y], i) => g[i ? 'lineTo' : 'moveTo'](x * 800, y * 600)); if (close) g.closePath(); };
  g.fillStyle = '#bcd6e6'; g.fillRect(0, 0, 800, 600);
  g.fillStyle = '#e8a23a'; g.beginPath(); g.arc(640, 130, 60, 0, 7); g.fill();
  path([...${JSON.stringify(HILL)}, [1, 1], [0, 1]], true); g.fillStyle = '#5d8a4c'; g.fill();
  path(${JSON.stringify(HOUSE)}, true); g.fillStyle = '#c4573b'; g.fill(); g.lineWidth = 8; g.strokeStyle = '#2b2320'; g.stroke();
  path(${JSON.stringify(DOOR)}, true); g.fillStyle = '#3d2a1f'; g.fill();
  const blob = await new Promise((r) => c.toBlob(r, 'image/png'));
  const added = await window.wrizoFiles.addFile(blob, 'house.png');
  return added.ok ? added.ref : 'refused ' + added.why;
})()`);

async function open(app, id) {
  const file = await addPicture(app);
  console.log(`TRACE-FRAMES file ${String(file).startsWith('file:') ? 'kept' : file}`);
  const boxes = [{ id: 'wf-pic', kind: 'text', text: 'The house on the hill', file, x: 0.22, y: 0.04, w: 0.42, h: 0.36, z: 2 }, { id: 'wf-card', kind: 'text', x: 0.69, y: 0.07, w: 0.24, h: 0.13, z: 1, text: 'Nobody has lit the stove since March.' }];
  await app.evalJs(`(() => { window.wrizoCreateJournalPage(${JSON.stringify({ id, text: 'Board', pageType: 'board', boxes, origin: 'loose', source: 'page' })}); window.wrizoFlushNow(); return true; })()`);
  await app.evalJs(`location.hash = '#/page/${id}'; null`);
  await app.waitFor("[...document.querySelectorAll('img.board-photo')].some((i) => i.complete && i.naturalWidth > 0)", { label: 'her picture', timeout: 20000 });
  await sleep(2600);
}
const menu = async (app) => {
  await press(app, '.board-box[data-box-id="wf-pic"] .board-photo-card', 500);
  await press(app, '.board-box[data-box-id="wf-pic"] .board-card-more', 700);
};
const chooseTrace = async (app) => {
  await menu(app);
  await app.evalJs("(() => { [...document.querySelectorAll('.wz-ctx .wz-ctx-item')].find((e) => e.textContent.trim() === 'Trace Over')?.setAttribute('data-vt', 'pick'); return true; })()");
  await press(app, '.wz-ctx [data-vt="pick"]', 700);
};
const say = async (app, name) => console.log(`TRACE-FRAMES ${name} ${JSON.stringify(await app.evalJs(`({ theme: document.documentElement.getAttribute('data-theme'), views: [...document.querySelectorAll('.show-as-word')].map((e) => e.textContent), open: document.querySelector('.show-as')?.getAttribute('data-open') ?? null, menu: [...document.querySelectorAll('.wz-ctx .wz-ctx-item')].map((e) => e.textContent.trim()), traced: !!document.querySelector('.board-box[data-traced="true"]') })`))}`);

export default {
  views: async (app) => {
    await open(app, 'wf-views');
    const at = await mid(app, '.show-as');
    if (at) { await app.mouseMove(at.x - 3, at.y); await sleep(100); await app.mouseMove(at.x, at.y); await sleep(900); }
    await say(app, 'views');
  },
  menu: async (app) => {
    await open(app, 'wf-menu');
    await menu(app);
    await say(app, 'menu');
  },
  traced: async (app) => {
    await open(app, 'wf-traced');
    await chooseTrace(app);
    if (await app.evalJs("document.querySelector('.wz-sliver-grip')?.getAttribute('aria-expanded') === 'false'")) await press(app, '.wz-sliver-grip', 700);
    await press(app, '#wz-sliver-tab-ink', 1500);
    const r = await app.evalJs("(() => { const i = document.querySelector('.board-box[data-box-id=\"wf-pic\"] img.board-photo'); const b = i.getBoundingClientRect(); const k = Math.min(b.width / i.naturalWidth, b.height / i.naturalHeight); const fit = getComputedStyle(i).objectFit === 'contain'; const w = fit ? i.naturalWidth * k : b.width, h = fit ? i.naturalHeight * k : b.height; return { x: b.left + (b.width - w) / 2, y: b.top + (b.height - h) / 2, w, h }; })()");
    for (const line of [HOUSE, HILL, DOOR]) {
      const pts = line.map(([x, y]) => [r.x + x * r.w, r.y + y * r.h]);
      await mouse(app, 'mousePressed', ...pts[0]);
      for (let n = 1; n < pts.length; n++) for (let s = 1; s <= 8; s++) await mouse(app, 'mouseMoved', pts[n - 1][0] + ((pts[n][0] - pts[n - 1][0]) * s) / 8, pts[n - 1][1] + ((pts[n][1] - pts[n - 1][1]) * s) / 8);
      await mouse(app, 'mouseReleased', ...pts[pts.length - 1]);
      await sleep(500);
    }
    await app.mouseMove(1300, 740); await sleep(1200);
    await say(app, 'traced');
  },
};

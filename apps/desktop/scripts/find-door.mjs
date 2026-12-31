// SEARCH HAS NO SIGN ON EITHER RAIL (Nick, Dec 30, 10:52 pm: "I don't see why we need a search icon at all in either rail"). A check opens it as she would.
// pressFindKey: Ctrl + K, a real key. It is not heard in Free Write, Wire In or Sprint.
// pressFindRow: the rail's three dots, then the first row of their menu. For a check that is about the door.
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
export async function pressFindKey(app) {
  for (const type of ['rawKeyDown', 'keyUp']) await app.cdp('Input.dispatchKeyEvent', { type, modifiers: 2, key: 'k', code: 'KeyK', windowsVirtualKeyCode: 75 });
  return true;
}
export async function pressFindRow(app) {
  const press = async (sel) => {
    const p = await app.evalJs(`(() => { const e = document.querySelector(${JSON.stringify(sel)}); if (!e) return null; const r = e.getBoundingClientRect(); return r.width > 2 ? { x: r.left + r.width / 2, y: r.top + r.height / 2 } : null; })()`);
    if (!p) return false;
    await app.mouseMove(p.x, p.y); await sleep(400);   // the rail fades while she types: her pointer wakes it before she presses
    await app.mouseDown(p.x, p.y); await app.mouseUp(p.x, p.y);
    return true;
  };
  if (!(await app.evalJs("!!document.querySelector('[data-dots-search]')"))) { if (!(await press('.wz-rail-more'))) return false; await sleep(300); }
  return press('[data-dots-search]');
}

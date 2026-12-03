// A press the way she makes one (rule of Dec 3, 9:45 am): the control must first be seen and be what is under the pointer;
// then a real pointer presses it. No scripted click. A press that cannot be made is kept, and the check's last line fails on it.
export function presser(app, sleep) {
  const unreached = [];
  const mouse = (type, x, y, button = 'left', clickCount = 1) => {
    const down = type === 'mousePressed';
    return app.cdp('Input.dispatchMouseEvent', {
      type, x, y, pointerType: 'mouse',
      button: type === 'mouseMoved' ? 'none' : button,
      buttons: down ? (button === 'right' ? 2 : 1) : 0,
      clickCount: type === 'mouseMoved' ? 0 : clickCount,
    });
  };
  // where the point to press is (across the middle, `fy` of the way down), and what stands in the way of a pointer
  // there (why = null when nothing does)
  const look = (selector, fy) => app.evalJs(`(() => {
    const e = document.querySelector(${JSON.stringify(selector)});
    if (!e) return { why: 'not there' };
    e.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    const r = e.getBoundingClientRect();
    if (!r.width || !r.height) return { why: 'no size' };
    const x = r.left + r.width / 2, y = r.top + r.height * ${fy};
    let opacity = 1;
    for (let n = e; n; n = n.parentElement) opacity *= Number(getComputedStyle(n).opacity);
    const hit = document.elementFromPoint(x, y);
    const why = e.disabled ? 'disabled'
      : getComputedStyle(e).visibility === 'hidden' || opacity < 0.2 ? 'not seen'
      : !(hit && (hit === e || e.contains(hit))) ? 'under ' + (hit ? hit.tagName.toLowerCase() + '.' + String(hit.getAttribute('class') || '').split(' ')[0] : 'nothing')
      : null;
    return { x, y, why };
  })()`);

  // the point, once she can see it and reach it; null (and kept) when she cannot
  const reach = async (selector, fy = 0.5) => {
    let at = await look(selector, fy);
    // the pointer arrives first (chrome that has faded while she wrote comes back), then it must be reachable
    for (let i = 0; i < 12 && at.x !== undefined; i += 1) {
      await mouse('mouseMoved', at.x - 1, at.y);
      await mouse('mouseMoved', at.x, at.y);
      await sleep(150);
      at = await look(selector, fy);
      if (!at.why) break;
    }
    if (at.why) { unreached.push({ selector, why: at.why }); return null; }
    return at;
  };

  const press = async (selector, ms = 600, { button = 'left', fy = 0.5 } = {}) => {
    const at = await reach(selector, fy);
    if (at) {
      await mouse('mousePressed', at.x, at.y, button);
      await mouse('mouseReleased', at.x, at.y, button);
    }
    await sleep(ms);
    return !!at;
  };

  const doublePress = async (selector, ms = 600, { fy = 0.5 } = {}) => {
    const at = await reach(selector, fy);
    if (at) {
      for (const n of [1, 2]) { await mouse('mousePressed', at.x, at.y, 'left', n); await mouse('mouseReleased', at.x, at.y, 'left', n); }
    }
    await sleep(ms);
    return !!at;
  };

  return { press, doublePress, unreached };
}

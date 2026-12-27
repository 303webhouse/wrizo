// HOW A CHECK OPENS A SIDE MENU AT A TAB, since the Edge (NOMAD, Dec 25; src/reorg/edge/PageEdge.tsx). With the pointer, as a hand does: over the marked tab, the three icons come out, the one asked for is pressed. A menu that
// already stands at that tab is left as it is: a press on the open one's icon shuts it, and the right side starts on Plan, so "open the menu, then press Plan" shut it again. In the old look and in Nomad, where no icons
// stand, the handle (or the star) is pressed and then the tab, if it is not already the one. True when the menu stands open at that tab.
// IN NOMAD (Dec 26) there is one floating sign (src/nomad/OneSign.tsx): it is pressed, the signs of both menus come out with the menu last open, and the sign asked for is pressed. A menu of the other side that came out only
// because the sign was pressed is shut again by its own sign, so a check that asks for one menu has one.
//   side: 'left' or 'right';  tab: the end of its id: text, names, ink, figures, parts;  plan, links (Notes), tutor (Feedback), export
const sleep = (ms) => new Promise((r) => setTimeout(r, ms)), J = JSON.stringify;
export async function menuAt(app, side, tab, wait = 900) {
  const L = side === 'left', id = `wz-${L ? 'sliver' : 'tutor'}-tab-${tab}`, grip = L ? '.wz-sliver-grip' : '.wz-tutor-grip', panel = L ? '.wz-sliver-panel' : '.wz-tutor-panel';
  const read = () => app.evalJs(`(() => { const c = (e) => { if (!e || getComputedStyle(e).visibility === 'hidden') return null; const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 ? { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) } : null; };
    const t = document.getElementById(${J(id)}); return { open: document.querySelector(${J(panel)})?.getAttribute('data-open') === 'true', on: t?.getAttribute('aria-selected') === 'true', has: !!t, tab: c(t), grip: c(document.querySelector(${J(grip)})), star: c(document.querySelector(${J(`.nomad-door[data-side="${side}"]`)})), edge: !!document.querySelector(${J(`.wz-pgedge--${side}`)}) }; })()`);
  const press = async (p) => { if (!p) return; await app.mouseMove(p.x, p.y); await sleep(30); await app.mouseDown(p.x, p.y); await sleep(20); await app.mouseUp(p.x, p.y); await sleep(wait); };
  let s = await read();
  if (s.open && (s.on || !s.has)) return true;
  const one = () => app.evalJs(`(() => { const c = (e) => { if (!e || !e.getClientRects().length || getComputedStyle(e).visibility === 'hidden') return null; const r = e.getBoundingClientRect(); return { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) }; };
    const of = (q) => { const e = document.querySelector(q); return { at: c(e), on: !!e?.hasAttribute('data-on') }; }; return { sign: c(document.querySelector('[data-nomad-one-sign]')), out: !!document.querySelector('[data-sign-of]'), want: of(${J(`[data-sign-of="${tab}"][data-side="${side}"]`)}), other: of(${J(`[data-sign-of][data-side="${L ? 'right' : 'left'}"][data-on]`)}) }; })()`);
  let n = await one();
  if (n.sign) {
    for (const d of [150, 80, 18]) { await app.mouseMove(n.sign.x - d, n.sign.y - d); await sleep(70); } await sleep(420);   // (after typing it is faded with the bars and takes no press until the pointer has moved: a hand comes from somewhere)
    n = await one(); const beside = n.other.on; if (!n.out) { await press(n.sign); n = await one(); }
    if (!n.want.on) { await press(n.want.at); n = await one(); }
    if (!beside && n.other.on) { await press(n.other.at); await sleep(300); }
  } else if (s.edge && s.has) {
    if (!s.open && s.grip) { await app.mouseMove(s.grip.x, s.grip.y); await sleep(380); s = await read(); }
    await press(s.tab);
  } else {
    if (!s.open) { await press(s.grip ?? s.star); s = await read(); }
    if (!s.on) await press(s.tab);
  }
  s = await read();
  return s.open && (s.on || !s.has);
}

// AN OLDER CHECK'S PRESS ON A SIGN THAT NOMAD NO LONGER DRAWS (NOMAD, Dec 26): the handle or the tab at the Page's corner, a square of a Board's strip, a star. In Nomad each is done as a hand does it now, through the one floating
// sign, and the answer is whether it was done; null: not one of those, or not Nomad, and the check presses as it always did. A handle opens what it opened (Text on the left, Plan on the right); the × of an open menu is its own still.
export async function oldSign(app, sel, wait = 900) {
  if (typeof sel !== 'string') return null;
  const edge = /data-board-edge=\\?["']?(\w+)/.exec(sel)?.[1], grip = /\.wz-(sliver|tutor)-grip/.exec(sel)?.[1], tab = /^#wz-(sliver|tutor)-tab-(\w+)$/.exec(sel), star = /nomad-door\[data-side=["']?(left|right)/.exec(sel)?.[1];
  if (!edge && !grip && !tab && !star) return null;
  const at = (q) => app.evalJs(`(() => { const e = [...document.querySelectorAll(${J(q)})].find((x) => x.getClientRects().length && getComputedStyle(x).visibility !== 'hidden'); if (!e) return null; const r = e.getBoundingClientRect(); return { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2), on: e.hasAttribute('data-on') }; })()`);
  const press = async (p) => { if (!p) return false; await app.mouseMove(p.x, p.y); await sleep(40); await app.mouseDown(p.x, p.y); await sleep(40); await app.mouseUp(p.x, p.y); await sleep(wait); return true; };
  const glyph = await at('[data-nomad-one-sign]'); if (!glyph) return null;
  for (const d of [150, 80, 18]) { await app.mouseMove(glyph.x - d, glyph.y - d); await sleep(70); } await sleep(420);
  if (edge) {
    const q = `[data-sign-of="${edge}"]`, out = await at('[data-sign-of]'); if (!out) await press(await at('[data-nomad-one-sign]')); const p = await at(q);
    return p && !(p.on && !out) ? press(p) : !!p;   // (the menu last open comes back with the signs: the one asked for may stand already)
  }
  const side = tab ? (tab[1] === 'sliver' ? 'left' : 'right') : star ?? (grip === 'sliver' ? 'left' : 'right'), zone = side === 'left' ? 'sliver' : 'tutor', want = tab?.[2] ?? '';
  const now = await app.evalJs(`(() => { const p = document.querySelector('.wz-${zone}-panel'), t = document.getElementById('wz-${zone}-tab-${want}'); return { open: p?.getAttribute('data-open') === 'true', on: t?.getAttribute('aria-selected') === 'true', first: document.querySelector('.wz-pgedge--${side} [role=tab]')?.id.replace(/^wz-(sliver|tutor)-tab-/, '') ?? null }; })()`);
  if (tab) return now.open && now.on ? press(await at(`[data-sign-of="${want}"][data-side="${side}"]`)) : menuAt(app, side, want, wait);
  if (now.open) return null;
  return now.first ? menuAt(app, side, now.first, wait) : false;
}

// Feedback's two rows at the foot (menus of Dec 25: "Checks", "What the AI Keeps"), opened as a hand would. A check that reads what stands under them calls this once the menu is open.
export async function openFoot(app, ids = ['checks', 'keeps'], wait = 500) {
  for (const id of ids) {
    const at = await app.evalJs(`(() => { const b = document.querySelector('[data-fb-foot="${id}"] > button[aria-expanded="false"]'); if (!b) return null; b.scrollIntoView({ block: 'nearest' }); const r = b.getBoundingClientRect(); return r.width ? { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) } : null; })()`);
    if (!at) continue;
    await app.mouseMove(at.x, at.y); await sleep(30); await app.mouseDown(at.x, at.y); await sleep(20); await app.mouseUp(at.x, at.y); await sleep(wait);
    if (await app.evalJs(`document.querySelector('[data-fb-foot="${id}"] > button')?.getAttribute('aria-expanded') === 'false'`)) { await app.evalJs(`document.querySelector('[data-fb-foot="${id}"] > button')?.click(); null`); await sleep(wait); }
  }
}

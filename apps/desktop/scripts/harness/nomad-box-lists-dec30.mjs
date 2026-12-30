// WHAT HANGS FROM THE HEAD OF NOMAD'S BOX CAN BE READ TO ITS LAST ROW (Fable, Dec 30; found by FIX in script-stage-themes-dec24 P: the presets' last row could not be pressed). The box is only as tall as what is in it, so a list
// that hung over its foot was cut there, and its head being fixed to the top of the box no turn of the wheel brought the rest. On his own window (2048 x 1152 at 1.25), at 2560 x 1250 and on a laptop.
//   B1  Sections' "More to Add": the list stands whole inside the box, the box inside the window and clear of the sign, and the sign has not moved; its first row and its last can be pressed
//   B2  Plan's presets: the same
//   B3  shut again, the box holds the Sections it held
const { hand, sleep, J } = await import('../nomad-hand.mjs');
const LISTS = { parts: ['[data-doc-menu-item="special"]', '.reorg-dockind-menu'], plan: ['.wz-back-plan-presets > button', '.wz-back-plan-preset-list'] };
const look = (list) => `(() => { const b = (e) => { const r = e?.getBoundingClientRect(); return r && r.width > 2 ? [r.left, r.top, r.right, r.bottom].map(Math.round) : null; }, L = [...document.querySelectorAll('${list}')].find((e) => e.getClientRects().length), box = L?.closest('.wz-sliver-panel, .wz-tutor-panel') ?? [...document.querySelectorAll('.wz-sliver-panel, .wz-tutor-panel')].find((e) => b(e) && b(e)[2] > 0), rows = L ? [...L.querySelectorAll('button')].filter((e) => e.getClientRects().length && !e.disabled) : [];
  const can = (e) => { if (!e) return null; e.scrollIntoView({ block: 'nearest' }); const r = e.getBoundingClientRect(), t = document.elementFromPoint(r.left + Math.min(r.width / 2, 40), r.top + r.height / 2); return !!t && (t === e || e.contains(t)); };
  const last = can(rows[rows.length - 1]), first = can(rows[0]); return { sign: b(document.querySelector('[data-nomad-one-sign]')), box: b(box), list: b(L), rows: rows.length, first, last }; })()`;
await hand('NOMAD-BOX-LISTS-DEC30', 9, async (k) => { const { ev, ok } = k;
  for (const [W, H, d] of [[2048, 1152, 1.25], [2560, 1250, 1], [1366, 768, 1]]) {
    const tag = `[${W} x ${H}]`; await k.window(W, H, d); await k.fresh(); await k.go('zp', { tone: 'dark' }); await k.press('[data-nomad-one-sign]');
    for (const [of, say] of [['parts', 'B1 Sections'], ['plan', 'B2 Plan']]) {
      if (await ev(`document.querySelector('[data-sign-of="${of}"]')?.getAttribute('aria-pressed') !== 'true'`)) await k.press(`[data-sign-of="${of}"]`, 700);
      const [door, list] = LISTS[of], was = await ev(look(list)); await k.press(`:is(.wz-sliver-panel, .wz-tutor-panel) ${door}`, 700); const o = await ev(look(list)); await k.shot(`box-list-${of}-${W}`);
      ok(`${tag} ${say}: its list stands inside the box, the box in the window and off the sign, and its first and last rows can be pressed`, o.rows >= 6 && o.first && o.last && J(o.sign) === J(was.sign) && o.list[1] >= o.box[1] && o.list[3] <= o.box[3] + 1 && o.box[1] >= 0 && o.box[3] <= H && !(o.box[0] < o.sign[2] && o.box[2] > o.sign[0] && o.box[1] < o.sign[3] && o.box[3] > o.sign[1]), { was, o });
      await k.press(`:is(.wz-sliver-panel, .wz-tutor-panel) ${door}`, 600); if (of === 'parts') { const back = await ev(look(list)), rows = await ev("[...document.querySelectorAll('.wz-sliver-panel [data-part-row]')].filter((e) => e.getClientRects().length).length"); ok(`${tag} B3 shut again, the box holds her Sections`, back.list === null && rows >= 1 && J(back.box) === J(was.box), { back, was, rows }); }
    }
  }
});

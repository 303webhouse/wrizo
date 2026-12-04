// THE 2560 SWEEP'S READER (Fable, Dec 4, 10:33 am). A probe, never merged. Every piece of text she can read that is drawn over 16 px or under 11 px, her own writing left out.
// Size as drawn = computed font size x the zoom and scale it is drawn through. An open panel's words count even where it must be scrolled to reach them. Headings are marked, not dropped.
export const READ = `(() => {
  const HERS = '.forward-only-editor, svg, .board-canvas [data-box-id], .wz-split-reader .wz-split-body, .script-page, .wz-script-page, .mc-prose, .mc-card-text, .mc-words, textarea#mc-note';
  const region = (e) => { const t = [['page (app words)', '.mode-page'], ['rail pop-out', '.wz-cascade-panel'], ['rail', '.desk-frame-strip'], ['top bar', '.chrome-top, .reorg-top, .sprint-nav'], ['Front menu', '.wz-sliver'], ['Back menu', '.wz-tutor-panel, .wz-tutor-zone'],
      ['split', '.wz-split-asset'], ['pop-up', '[role="dialog"], [role="menu"], .wz-ctx'], ['Board', '.board-canvas, .board-surface'], ['page foot', '.machina-run, .desk-frame-foot'], ['phone bar', '.mc-bar'], ['phone sheet', '.mc-sheet'], ['phone', '.mc-shell']];
    for (const [n, s] of t) if (e.closest(s)) return n; return 'elsewhere'; };
  const shown = (e) => { for (let n = e; n && n.nodeType === 1; n = n.parentElement) { const s = getComputedStyle(n); if (s.display === 'none' || s.visibility === 'hidden' || +s.opacity < 0.05) return false; }
    const r = e.getBoundingClientRect(); if (r.width <= 2 || r.height <= 2 || r.right <= 0 || r.left >= innerWidth) return false;
    if (e.closest('.wz-sliver:not([data-open="true"]) .wz-sliver-panel, .wz-tutor-panel[data-open="false"], .wz-sr-only, [inert]')) return false;
    if ((r.bottom <= 0 || r.top >= innerHeight) && !e.closest('.wz-cascade-panel, .wz-sliver-panel, .wz-tutor-panel, .wz-split-asset, [role="dialog"], .mc-shell, .mc-sheet')) return false;
    return true; };
  const factor = (e) => { const r = e.getBoundingClientRect(); const q = e.offsetWidth > 24 ? r.width / e.offsetWidth : null; const z = typeof e.currentCSSZoom === 'number' ? e.currentCSSZoom : 1; return q && Math.abs(q - z) > 0.08 ? q : z; };
  const out = []; const word = /[A-Za-z0-9]/;
  const take = (e, text, px, how) => { if (!word.test(text)) return; const over = px > 16.05, under = px < 10.95; if (!over && !under) return;
    out.push({ el: e, px: Math.round(px * 10) / 10, over, region: region(e), text: text.replace(/\\s+/g, ' ').trim().slice(0, 40), cls: (e.tagName.toLowerCase() + '.' + String(e.getAttribute('class') || '').trim().split(/\\s+/)[0]).slice(0, 48), heading: !!e.closest('h1, h2, h3, h4, [role="heading"]'), how }); };
  for (const e of document.body.querySelectorAll('*')) {
    if (e.closest(HERS) || e.closest('[data-sweep-mark]') || e.tagName === 'SCRIPT' || e.tagName === 'STYLE' || e.tagName === 'OPTION') continue;
    const own = [...e.childNodes].filter((n) => n.nodeType === 3).map((n) => n.nodeValue).join(' ').trim();
    const field = e.matches('input:not([type="checkbox"]):not([type="radio"]):not([type="range"]):not([type="hidden"]):not([type="color"]), textarea, select');
    const fieldText = field ? String((e.tagName === 'SELECT' ? (e.selectedOptions[0] || {}).textContent : e.value || e.getAttribute('placeholder')) || '').trim() : '';
    if (own || fieldText) { if (shown(e)) take(e, own || fieldText, parseFloat(getComputedStyle(e).fontSize) * factor(e), field ? 'field' : 'text'); }
    for (const p of ['::before', '::after']) { const s = getComputedStyle(e, p); const c = s.content; if (!c || c === 'none' || c === 'normal' || c[0] !== '"') continue; const t = c.slice(1, -1); if (!/[A-Za-z]{2}/.test(t) || s.display === 'none' || s.visibility === 'hidden') continue; if (shown(e)) take(e, t, parseFloat(s.fontSize) * factor(e), p); }
  }
  // outline what was found, for the picture: red over 16, blue under 11, the size beside it
  for (const f of out) { const r = f.el.getBoundingClientRect(); if (r.bottom <= 0 || r.top >= innerHeight) continue; const box = document.createElement('div'); box.setAttribute('data-sweep-mark', '');
    box.style.cssText = 'position:fixed;z-index:2147483647;pointer-events:none;left:' + (r.left - 1) + 'px;top:' + (r.top - 1) + 'px;width:' + (r.width + 2) + 'px;height:' + (r.height + 2) + 'px;border:1px solid ' + (f.over ? '#ff2020' : '#0080ff') + ';';
    const tag = document.createElement('span'); tag.setAttribute('data-sweep-mark', ''); tag.textContent = f.px; tag.style.cssText = 'position:absolute;left:100%;top:-1px;font:700 10px/12px monospace;color:#fff;padding:0 2px;background:' + (f.over ? '#ff2020' : '#0080ff') + ';';
    box.appendChild(tag); document.documentElement.appendChild(box); }
  return out.map(({ el, ...rest }) => rest);
})()`;
export const UNMARK = "document.querySelectorAll('[data-sweep-mark]').forEach((e) => e.remove()); true";

/** Gathers what every screen showed; one line per distinct word and size, with the first screen it was seen on. */
export function gatherer(theme) {
  const seen = new Map();
  return {
    add(screen, found) { for (const f of found) { const k = [f.region, f.px, f.cls, f.text, f.how].join('|'); if (!seen.has(k)) seen.set(k, { ...f, screen }); } },
    print() { for (const f of seen.values()) console.log(`SWEEP-WORD ${JSON.stringify({ theme, ...f })}`); console.log(`SWEEP-COUNT ${theme} ${seen.size}`); },
  };
}

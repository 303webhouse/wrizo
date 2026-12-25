// THE PICTURE SHE SHARES (MOBILE-B; Fable, hand-over-brief-dec24.md, part 1: "a clean picture of it: the page as it reads, no menus, no marks or Comments, in her theme's page colors"). Made on the phone from what the
// phone already draws: a copy of what she has open is set aside, its controls and her marks taken off, and painted onto a canvas where each word, box and drawing stands. No outside library, and nothing is asked
// of a server that reading the page doesn't already ask. Painted by hand, not through an SVG of the page: a phone's browser will not give back a picture made that way. Nothing of hers is changed.

import { safeFileName } from '../store/zipStore';

const MAX_SIDE = 3000;
export const MAX_PICTURES = 10;

export interface Shot { files: File[]; /** how many pictures it came to, before the ten */ total: number; /** pictures of hers that could not be had */ missing: number }

/** One thing to paint, and the height it takes. `whole`: a line or a picture, which a cut must not cross. */
interface Op { top: number; bottom: number; whole?: boolean; paint: (ctx: CanvasRenderingContext2D) => void }

// (and what stays home: `.mc-noshare`, the lines from her Pages on a person's or a place's page. They are her manuscript; a friend who asks what someone looks like is not handed them. Fable, Dec 24, 4:24 pm)
const CONTROLS = '.mc-aloud, .mc-share, .mc-seg, .mc-showas, .mc-oncomputer, .mc-marksmoved, .mc-sheet, .mc-noshare, .mc-markbar';
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

/** Her pictures may still be on their way: wait for them (a while), and count those that never come. */
async function arrive(node: HTMLElement): Promise<number> {
  const end = Date.now() + 15000;
  const waiting = () => [...node.querySelectorAll<HTMLImageElement>('img')].filter((i) => !(i.complete && i.naturalWidth > 0));
  while (waiting().length && Date.now() < end) await sleep(150);
  return waiting().length;
}

const loaded = (src: string): Promise<HTMLImageElement | null> => new Promise((done) => {
  const img = new Image();
  img.onload = () => done(img);
  img.onerror = () => done(null);
  img.src = src;
});

const seen = (color: string): boolean => !!color && color !== 'transparent' && !/rgba\([^)]*,\s*0\)$/.test(color);

/** What is painted under it all: the nearest ground behind what she has open. */
function ground(node: HTMLElement): string {
  for (let at: HTMLElement | null = node; at; at = at.parentElement) { const c = getComputedStyle(at).backgroundColor; if (seen(c)) return c; }
  return '#ffffff';
}

async function ops(root: HTMLElement): Promise<Op[]> {
  const base = root.getBoundingClientRect();
  const out: Op[] = [];
  const drawings: Array<Promise<void>> = [];
  const box = (r: DOMRect) => ({ x: r.left - base.left, y: r.top - base.top, w: r.width, h: r.height });
  const fill = (x: number, y: number, w: number, h: number, color: string) => { if (w > 0 && h > 0) out.push({ top: y, bottom: y + h, paint: (ctx) => { ctx.fillStyle = color; ctx.fillRect(x, y, w, h); } }); };

  const words = (node: Text, style: CSSStyleDeclaration, lines: string) => {
    const font = `${style.fontStyle} ${style.fontWeight} ${style.fontSize} ${style.fontFamily}`, color = style.color, spacing = style.letterSpacing === 'normal' ? '0px' : style.letterSpacing;
    const upper = style.textTransform === 'uppercase';
    const range = document.createRange();
    const put = (from: number, to: number) => {
      range.setStart(node, from);
      range.setEnd(node, to);
      const rects = range.getClientRects();
      if (rects.length > 1 && to - from > 1) { for (let i = from; i < to; i += 1) put(i, i + 1); return; }   // a long word broken over two lines
      if (!rects.length) return;
      const { x, y, w, h } = box(rects[0]!);
      const text = upper ? node.data.slice(from, to).toUpperCase() : node.data.slice(from, to);
      out.push({ top: y, bottom: y + h, whole: true, paint: (ctx) => {
        ctx.font = font;
        ctx.fillStyle = color;
        (ctx as unknown as { letterSpacing: string }).letterSpacing = spacing;
        const m = ctx.measureText(text), up = m.fontBoundingBoxAscent || h * 0.8, down = m.fontBoundingBoxDescent || h * 0.2;
        const line = y + (h - up - down) / 2 + up;
        ctx.textBaseline = 'alphabetic';
        ctx.fillText(text, x, line);
        if (lines.includes('underline')) ctx.fillRect(x, line + 2, w, 1);
        if (lines.includes('line-through')) ctx.fillRect(x, line - up * 0.3, w, 1);
      } });
    };
    for (const m of node.data.matchAll(/\S+/g)) put(m.index!, m.index! + m[0].length);
  };

  const walk = (el: Element, lines: string) => {
    const style = getComputedStyle(el);
    if (style.display === 'none' || style.visibility === 'hidden') return;
    const { x, y, w, h } = box(el.getBoundingClientRect());
    if (el !== root) {
      if (seen(style.backgroundColor)) fill(x, y, w, h, style.backgroundColor);
      const side = (s: 'Top' | 'Right' | 'Bottom' | 'Left', bx: number, by: number, bw: number, bh: number) => { if (style[`border${s}Style`] !== 'none' && seen(style[`border${s}Color`])) fill(bx, by, bw, bh, style[`border${s}Color`]); };
      side('Top', x, y, w, parseFloat(style.borderTopWidth));
      side('Bottom', x, y + h - parseFloat(style.borderBottomWidth), w, parseFloat(style.borderBottomWidth));
      side('Left', x, y, parseFloat(style.borderLeftWidth), h);
      side('Right', x + w - parseFloat(style.borderRightWidth), y, parseFloat(style.borderRightWidth), h);
    }
    if (el instanceof HTMLImageElement) {
      if (el.complete && el.naturalWidth > 0) out.push({ top: y, bottom: y + h, whole: true, paint: (ctx) => ctx.drawImage(el, x, y, w, h) });
      return;
    }
    if (el instanceof SVGSVGElement) {
      // a drawing of hers (a kept person, a family tree, a chart): painted from itself, with the ink and fill the page gives it
      const copy = el.cloneNode(true) as SVGSVGElement;
      copy.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
      copy.setAttribute('width', String(w));
      copy.setAttribute('height', String(h));
      copy.setAttribute('style', `color:${style.color};fill:${style.fill}`);
      const at = out.length;
      out.push({ top: y, bottom: y + h, whole: true, paint: () => {} });
      drawings.push(loaded(`data:image/svg+xml;charset=utf-8,${encodeURIComponent(new XMLSerializer().serializeToString(copy))}`).then((img) => { if (img) out[at]!.paint = (ctx) => ctx.drawImage(img, x, y, w, h); }));
      return;
    }
    const deco = `${lines} ${style.textDecorationLine}`;
    // a list's marker and a place's dot are drawn by the browser from no element of their own
    if (style.display === 'list-item' && style.listStyleType !== 'none') {
      const mark = el.parentElement?.tagName === 'OL' ? `${[...el.parentElement.children].indexOf(el) + 1}.` : '•';
      const size = parseFloat(style.fontSize), font = `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`, color = style.color;
      out.push({ top: y, bottom: y + size * 1.4, paint: (ctx) => { ctx.font = font; ctx.fillStyle = color; ctx.textBaseline = 'alphabetic'; ctx.textAlign = 'right'; ctx.fillText(mark, x - 6, y + size * 1.15); ctx.textAlign = 'left'; } });
    }
    const clipped = el !== root && style.overflow !== 'visible' ? out.length : -1;   // what her screen cuts off (a long Card on the wall) is cut off here too
    if (el.classList.contains('mc-land-place')) out.push({ top: y, bottom: y + h, paint: (ctx) => { ctx.fillStyle = '#141414'; ctx.beginPath(); ctx.arc(x + 4, y + h / 2, 4, 0, Math.PI * 2); ctx.fill(); ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1; ctx.stroke(); } });
    for (const child of el.childNodes) {
      if (child.nodeType === Node.TEXT_NODE) words(child as Text, style, deco);
      else if (child instanceof Element) walk(child, deco);
    }
    if (clipped >= 0) {
      for (const o of out.slice(clipped)) {
        const paint = o.paint;
        o.top = Math.max(o.top, y);
        o.bottom = Math.min(o.bottom, y + h);
        o.paint = (ctx) => { ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip(); paint(ctx); ctx.restore(); };
      }
    }
  };
  walk(root, '');
  await Promise.all(drawings);
  return out;
}

/** Where to cut a long page: screen by screen, each cut moved up so it crosses no line and no picture. */
function cuts(all: readonly Op[], height: number, page: number): Array<[number, number]> {
  const atoms = all.filter((o) => o.whole);
  const crosses = (y: number) => atoms.some((a) => a.top < y - 0.5 && a.bottom > y + 0.5);
  const out: Array<[number, number]> = [];
  let from = 0;
  while (from < height - 1) {
    let to = from + page;
    if (to >= height) { out.push([from, height]); break; }
    const under = atoms.map((a) => a.bottom).filter((b) => b <= to && b > from + page * 0.4).sort((a, b) => b - a).find((b) => !crosses(b));
    if (under !== undefined) to = under;
    out.push([from, to]);
    from = to;
  }
  return out;
}

/** A clean picture of what she has open, named after it. `whole`: one picture of all of it (a Board); else a screen to a picture, ten at most. */
export async function shoot(node: HTMLElement, name: string, whole: boolean, /** written at the top of the picture, where the screen says it in its top bar */ title?: string): Promise<Shot> {
  const missing = await arrive(node);
  await (document as unknown as { fonts?: { ready: Promise<unknown> } }).fonts?.ready;
  const copy = node.cloneNode(true) as HTMLElement;
  for (const el of copy.querySelectorAll(CONTROLS)) el.remove();
  for (const el of copy.querySelectorAll('.wz-mk, .mc-found')) el.classList.remove('wz-mk', 'wz-mk-1', 'wz-mk-2', 'wz-mk-3', 'wz-mk-note', 'mc-found');
  if (title) {
    const head = document.createElement('h2');
    head.className = 'mc-shot-name';
    head.textContent = title;
    copy.prepend(head);
  }
  const aside = document.createElement('div');
  aside.setAttribute('aria-hidden', 'true');
  aside.style.cssText = `position:fixed; left:-100000px; top:0; width:${node.offsetWidth}px; pointer-events:none;`;
  aside.appendChild(copy);
  node.parentElement!.appendChild(aside);   // beside it, so the same rules dress it
  try {
    for (const img of copy.querySelectorAll('img')) await img.decode().catch(() => {});
    const paper = ground(node), all = await ops(copy);
    const width = copy.offsetWidth, height = Math.ceil(copy.getBoundingClientRect().height);
    const page = whole ? height : Math.round(width * (window.innerHeight / window.innerWidth));
    const slices = cuts(all, height, page), total = slices.length;
    const scale = Math.min(3, MAX_SIDE / Math.max(width, page));
    const files: File[] = [];
    const file = safeFileName(name);
    for (const [i, [from, to]] of slices.slice(0, MAX_PICTURES).entries()) {
      const canvas = document.createElement('canvas');
      canvas.width = Math.round(width * scale);
      canvas.height = Math.max(1, Math.round((to - from) * scale));
      const ctx = canvas.getContext('2d')!;
      ctx.fillStyle = paper;
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.setTransform(scale, 0, 0, scale, 0, -from * scale);
      ctx.beginPath();
      ctx.rect(0, from, width, to - from);
      ctx.clip();
      for (const o of all) if (o.bottom > from && o.top < to) o.paint(ctx);
      const blob = await new Promise<Blob | null>((done) => canvas.toBlob(done, 'image/png'));
      if (blob) files.push(new File([blob], `${file}${total > 1 ? ` ${i + 1}` : ''}.png`, { type: 'image/png' }));
    }
    return { files, total, missing };
  } finally { aside.remove(); }
}

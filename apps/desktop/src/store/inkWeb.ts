// HER DRAWING IN A WEB PAGE AND AN E-BOOK (Fable, Dec 25): a picture after the paragraph it lies by, or after the Section's words. It goes in as one of her pictures does (store/figureOut.ts), a
// place held in the markup, so both writers lay it and the E-Book gives it a file of its own. Pure: no store, no DOM.
import type { OutFigure } from './figureOut';
import { inkKey, type InkMark } from './inkMarks';

const BLOCKS = /<(p|li|h[1-6])(?:\s[^>]*)?>([\s\S]*?)<\/\1>/g;
const words = (html: string): string => inkKey(html.replace(/<sup[\s\S]*?<\/sup>/g, '').replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;|&#39;/g, "'"));
const same = (k: string, by: string) => !!k && (k === by || (Math.min(k.length, by.length) >= 8 && (k.startsWith(by) || by.startsWith(k))));

export function inkInWeb(html: string, figures: readonly OutFigure[], marks: readonly InkMark[]): { html: string; figures: OutFigure[] } {
  // (a figure stands here as a held place in the markup: known by its place among them, as a drawing under it is)
  const found = Array.from(html.matchAll(BLOCKS), (m) => ({ tag: m[1], key: /^\s*\u0003\d+\u0004\s*$/.test(m[2]) ? '#fig' : words(m[2]), end: m.index! + m[0].length }));
  const out = figures.slice(), put = new Map<number, string>();
  for (const m of marks) {
    let n = 0, at = html.length;
    if (m.by) for (const b of found) if (same(b.key, m.by)) {
      if (n === m.nth) {
        at = b.end;
        // a picture never stands between two rows of a list: after the list
        if (b.tag === 'li') { const close = /<\/(?:ul|ol)>/.exec(html.slice(b.end)); if (close) at = b.end + close.index + close[0].length; }
        break;
      }
      n += 1;
    }
    put.set(at, `${put.get(at) ?? ''}<p>\u0003${out.length}\u0004</p>`);
    out.push({ kind: 'picture', above: [], below: [], head: [], rows: [], right: [], part: Math.min(1, Math.max(0.04, m.w)), alt: 'Her drawing', words: { picture: '', missing: '' }, art: { jpeg: m.jpeg, w: m.pw, h: m.ph } });
  }
  let written = html;
  for (const at of [...put.keys()].sort((a, b) => b - a)) written = written.slice(0, at) + put.get(at)! + written.slice(at);
  return { html: written, figures: out };
}

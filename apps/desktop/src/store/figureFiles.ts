// A PICTURE'S FILE, ON THE PAGE (INK, Dec 23; Figures tip 1c). A figure's row draws its picture from a CSS variable on the editor, `--figf-<id>`, so the row's own markup is the same whether the file has come or not (the rows compare their markup; a style written
// into one would look like her edit). The address is asked for once per file per editor, by the file store the app hands in (`setFigureFileResolver`: the device's own copy while it waits to go up, the server's after), and set on the editor when it comes. Pure of the
// store itself, so the pieces that draw rows can be bundled without it. Asked again after 30 seconds when it did not come.
import { filesNamed } from './figures';

type Resolver = (ref: string) => Promise<string | null>;
let resolver: Resolver | null = null;
const RETRY_MS = 30000;
const asked = new WeakMap<HTMLElement, Map<string, number>>();

export function setFigureFileResolver(r: Resolver | null): void { resolver = r; }

/** The pictures `text` names, asked for if not yet: `text` is the words just written (the whole page when it is first drawn), so a key in plain words reads nothing. */
export function applyFigureFiles(el: HTMLElement, text: string): void {
  if (!resolver || !text.includes('](file:')) return;
  let seen = asked.get(el);
  if (!seen) { seen = new Map(); asked.set(el, seen); }
  const now = Date.now();
  for (const id of filesNamed(text)) {
    const until = seen.get(id);
    if (until !== undefined && now < until) continue;
    seen.set(id, now + RETRY_MS);
    const map = seen;
    resolver(`file:${id}`).then((url) => {
      if (!url) return;
      el.style.setProperty(`--figf-${id}`, `url("${url.replace(/["\\\n]/g, '')}")`);
      map.set(id, Infinity);
    }, () => { /* asked again after the pause */ });
  }
}

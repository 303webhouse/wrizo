// SCENE NUMBERS IN A SCREENPLAY'S FILES (EXPORT, L124; Fable, Dec 26: Off, Left or Both Sides, under the Export window's Script Layout). Counted as a file is made, from the headings that go out:
// nothing is stored on her script and nothing changes on her Page. A number she typed into a heading is that scene's own: Fountain's "#12A#" at its end, or a number before INT or EXT. A blank
// heading is not yet a scene, as the screen counts them. A stage play has its own "SCENE n" and takes none (the writers ask).
import type { ScriptEl } from '../types';

export const SCENE_SIDES = ['left', 'both'] as const;
export type SceneSides = (typeof SCENE_SIDES)[number];

const TYPED_END = /[ \t]*#([A-Za-z0-9][A-Za-z0-9.-]*)#\s*$/;
const TYPED_START = /^\s*(\d{1,4}[A-Za-z]?)[.)]?[ \t]+(?=(?:INT|EXT|EST|I\/E)\b)/i;

/** One Part's headings numbered, `before` scenes already counted ahead of it: its elements, each numbered heading without the number she typed, and every number by element id. */
export function numberScenes(elements: readonly ScriptEl[], before: number): { elements: ScriptEl[]; numbers: Map<string, string>; count: number } {
  let count = before;
  const numbers = new Map<string, string>();
  const out = elements.map((el) => {
    if (el.t !== 'scene' || !el.text.trim()) return el;
    count += 1;
    const end = TYPED_END.exec(el.text), start = end ? null : TYPED_START.exec(el.text);
    const text = end ? el.text.slice(0, end.index) : start ? el.text.slice(start[0].length) : el.text;
    const hers = text.trim() ? end?.[1] ?? start?.[1] : undefined;   // (a line that is a number and nothing else stays as she wrote it)
    numbers.set(el.id, hers ?? String(count));
    return hers === undefined ? el : { ...el, text };
  });
  return { elements: out, numbers, count };
}

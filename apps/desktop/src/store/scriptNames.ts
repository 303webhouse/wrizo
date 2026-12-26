// THE NAMES OF A SCRIPT (Fable, Dec 22, 12:15 pm; Nick's M5, "yes": Names stands in place of Ink on scripts and stories). For the whole script, its Sections in their order: each character with their
// scenes and speeches and the line of each; each location with its scenes. Pure: no store, no screen, and nothing is kept. The caller gives the Sections (store/scriptWhole.ts has them in order).
// It starts where the autocomplete's lists start (store/scriptAutocomplete.ts knownCharacters, knownLocations): a name is the cue before its bracket, a place is the heading after its INT. or EXT.
import type { ScriptEl } from '../types';

/** One scene of the whole script: its Section, its heading element, its number (from 1, through all the Sections) and the heading as she wrote it. */
export interface SceneAt { section: string; id: string; no: number; heading: string }
/** One speech: its Section, its cue element, the scene's number (0: before any heading) and the first line of what is said. */
export interface SpeechAt { section: string; id: string; scene: number; line: string }
export interface CharacterName { name: string; scenes: SceneAt[]; speeches: SpeechAt[] }
export interface LocationName { name: string; scenes: SceneAt[] }
export interface ScriptNames { characters: CharacterName[]; locations: LocationName[] }

const straight = (s: string): string => s.replace(/[‘’]/g, "'");
const tidy = (s: string): string => straight(s).replace(/\s+/g, ' ').trim().toUpperCase();

/** A cue's character: (V.O.), (O.S.), (CONT'D) and any other bracket go, bare extensions too, and capitals never make two of one. '' when the cue names nobody. */
export function characterKey(cue: string): string {
  const name = tidy(cue.split('(')[0])
    .replace(/^@\s*/, '')                                           // Fountain's forced cue
    .replace(/\s*\^$/, '')                                          // Fountain's dual dialogue
    .replace(/(?:\s+(?:V\.O\.|O\.S\.|O\.C\.|CONT'D))+$/, '')        // an extension typed without its brackets
    .replace(/[\s.:,;]+$/, '');
  return /[\p{L}\p{N}]/u.test(name) ? name : '';
}

const PREFIX = /^(?:INT\.?\s*\/\s*EXT\.?|EXT\.?\s*\/\s*INT\.?|I\s*\/\s*E\.?|INT\.|EXT\.|EST\.|INT(?=\s|$)|EXT(?=\s|$))[\s:,-]*/;
const BREAK = /\s+(?:-{1,2}|–|—)\s+/;
// a part of a heading made only of these says WHEN (or how the scene is cut in), not where
const WHEN = new Set(['DAY', 'NIGHT', 'MORNING', 'AFTERNOON', 'EVENING', 'DAWN', 'DUSK', 'SUNRISE', 'SUNSET', 'NOON', 'MIDNIGHT', 'CONTINUOUS', 'LATER', 'SAME', 'FLASHBACK', 'DREAM', 'INTERCUT', 'MONTAGE']);
const WITH_WHEN = new Set(['THE', 'NEXT', 'LATE', 'EARLY', 'MID', 'MOMENTS', 'FOLLOWING', 'THAT', 'TIME', 'A', 'FEW', 'SEQUENCE']);
const saysWhen = (part: string): boolean => {
  const words = part.replace(/\(.*?\)/g, ' ').split(/[^A-Z]+/).filter(Boolean);
  return words.some((w) => WHEN.has(w)) && words.every((w) => WHEN.has(w) || WITH_WHEN.has(w));
};

/** A heading's place: its INT. or EXT. and its time of day go; a sub-place she wrote stays ("HOUSE - KITCHEN"). '' when the heading names no place. */
export function locationKey(heading: string): string {
  const parts = tidy(heading).replace(PREFIX, '').replace(/^-+\s*/, '').split(BREAK);
  const place = parts.filter((p, i) => i === 0 || !saysWhen(p)).join(' - ').replace(/[\s.:,;-]+$/, '');
  return /[\p{L}\p{N}]/u.test(place) && !(parts.length === 1 && saysWhen(place)) ? place : '';
}

// a heading that is no place at all, and need not say INT. or a time
const APART = /^(?:\.|(?:THE |A )?(?:MONTAGE|INTERCUT|FLASH|FLASHBACK|DREAM|SERIES|OVER|BLACK|FADE|TITLE|SUPER|BEGIN|END|BACK|SAME|LATER|MOMENTS|INSERT|CREDITS|OPENING|CLOSING|PROLOGUE|EPILOGUE|ACT|SCENE|SEQUENCE|CHAPTER|COLD)\b)/;
const SOON = /\b(?:EVE|TWILIGHT|MIDDAY|DAYS|HOURS|WEEKS|MONTHS|YEARS|MINUTES|EARLIER|BEFORE|AFTER|MEANWHILE|SUMMER|AUTUMN|WINTER|SPRING|FALL)\b/;
/** What a heading says (store/scriptCheck.ts): INT., EXT. or the like; a time, read generously ("NIGHT CLUB" counts, so nothing is held against her that is not plainly so); or that it stands apart from both. */
export function headingSays(heading: string): { where: boolean; when: boolean; apart: boolean } {
  const h = tidy(heading).replace(/^#?\d+[A-Z]?[.)]?\s+/, ''), rest = h.replace(PREFIX, ''), later = rest.split(BREAK).slice(1).join(' ');
  return { where: PREFIX.test(h), when: rest.split(/[^A-Z]+/).some((w) => WHEN.has(w)) || SOON.test(rest) || /\d/.test(later), apart: APART.test(h) };
}

/** Every character and every location of a script, each list in the order first met. */
export function scriptNames(sections: readonly { id: string; elements: readonly ScriptEl[] }[]): ScriptNames {
  const characters = new Map<string, CharacterName>();
  const locations = new Map<string, LocationName>();
  let scene: SceneAt | null = null;
  let no = 0;
  for (const section of sections) {
    const list = section.elements;
    for (let i = 0; i < list.length; i++) {
      const el = list[i];
      if (el.t === 'scene') {
        scene = { section: section.id, id: el.id, no: ++no, heading: el.text };
        const place = locationKey(el.text);
        if (!place) continue;
        const at = locations.get(place) ?? { name: place, scenes: [] };
        at.scenes.push(scene);
        locations.set(place, at);
      } else if (el.t === 'character') {
        const name = characterKey(el.text);
        if (!name) continue;
        const who = characters.get(name) ?? { name, scenes: [], speeches: [] };
        characters.set(name, who);
        if (scene && who.scenes[who.scenes.length - 1]?.no !== scene.no) who.scenes.push(scene);
        // the speech: the first thing said under this cue, past any parentheticals. A cue with nothing said yet counts none.
        let j = i + 1;
        while (j < list.length && list[j].t === 'paren') j++;
        const said = list[j]?.t === 'dialogue' ? list[j].text.trim().split('\n')[0] : '';
        if (said) who.speeches.push({ section: section.id, id: el.id, scene: scene?.no ?? 0, line: said });
      }
    }
  }
  return { characters: [...characters.values()], locations: [...locations.values()] };
}

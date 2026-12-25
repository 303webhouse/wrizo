// The XML of a script file, read by the browser's own parser (the checks give their stand-in, scripts/mini-xml.mjs). A file that names a DTD or an entity is not read at all.
import type { ParseXml } from '../docx';
import { decodeText } from '../text';
import { Refusal } from '../types';

export const browserParse: ParseXml = (xml) => new DOMParser().parseFromString(xml, 'application/xml');

export function xmlRoot(bytes: Uint8Array, parse: ParseXml, wanted: string): Element {
  const text = decodeText(bytes);
  if (/<!(DOCTYPE|ENTITY)/i.test(text)) throw new Refusal('importNotScript');
  const doc = parse(text);
  const root = doc.documentElement;
  if (!root || root.localName === 'parsererror' || doc.getElementsByTagName('parsererror').length > 0) throw new Refusal('importNotWhole');
  if (root.localName !== wanted) throw new Refusal('importNotScript');
  return root;
}

export const kids = (el: Element): Element[] => Array.from(el.children);
export const named = (el: Element | undefined, name: string): Element[] => (el ? kids(el).filter((c) => c.localName === name) : []);
export function everyone(el: Element, name: string, out: Element[] = []): Element[] {
  for (const c of kids(el)) { if (c.localName === name) out.push(c); everyone(c, name, out); }
  return out;
}

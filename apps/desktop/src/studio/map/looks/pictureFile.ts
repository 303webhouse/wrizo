// THE MAP'S PICTURE AS A FILE (MAPS; Fable, Dec 24, 2:41 am: "the Map's own name and the day, nothing else"). What a saved picture is called, and how large it says it is: 300 dots to the inch.

/** `Harbour Road 2026-12-24.png`: her name for the Map, made safe for a file, and the day where she is */
export function pictureName(map: string, at: Date): string {
  const two = (n: number) => String(n).padStart(2, '0');
  const safe = map.replace(/[\u0000-\u001f\u007f<>:"/\\|?*]+/g, ' ').replace(/\s+/g, ' ').replace(/^[ .]+|[ .]+$/g, '');
  const name = [...safe].slice(0, 80).join('').replace(/[ .]+$/g, '');
  return `${name || 'Map'} ${at.getFullYear()}-${two(at.getMonth() + 1)}-${two(at.getDate())}.png`;
}

const CRC = Array.from({ length: 256 }, (_, n) => { let c = n; for (let k = 0; k < 8; k += 1) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c >>> 0; });
const crc = (bytes: Uint8Array): number => { let c = 0xffffffff; for (const v of bytes) c = CRC[(c ^ v) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };

/** PNG's note of a dot's size: so many to the metre, across and down */
function measure(dpi: number): Uint8Array {
  const out = new Uint8Array(21), view = new DataView(out.buffer), each = Math.round(dpi / 0.0254);
  view.setUint32(0, 9);
  out.set([0x70, 0x48, 0x59, 0x73], 4);   // pHYs
  view.setUint32(8, each);
  view.setUint32(12, each);
  out[16] = 1;
  view.setUint32(17, crc(out.subarray(4, 17)));
  return out;
}

/** the same PNG saying `dpi` dots to the inch: the note goes after its head, in place of any it had */
export function atDpi(png: Uint8Array, dpi: number): Uint8Array<ArrayBuffer> {
  const view = new DataView(png.buffer, png.byteOffset, png.byteLength), parts: Uint8Array[] = [png.subarray(0, 8)];
  for (let at = 8; at + 12 <= png.length;) {
    const end = at + 12 + view.getUint32(at), kind = String.fromCharCode(png[at + 4], png[at + 5], png[at + 6], png[at + 7]);
    if (kind !== 'pHYs') parts.push(png.subarray(at, end));
    if (kind === 'IHDR') parts.push(measure(dpi));
    at = end;
  }
  const out = new Uint8Array(parts.reduce((n, p) => n + p.length, 0));
  parts.reduce((at, p) => { out.set(p, at); return at + p.length; }, 0);
  return out;
}

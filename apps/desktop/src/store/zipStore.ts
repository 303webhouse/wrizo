// TRUST T2: a plain ZIP writer, so "Download everything" is ONE file she can open on any computer. "Stored" (not squeezed): the words are small, and a stored archive needs no package.
// Names are written as UTF-8 and flagged so, so a page called "Chapter 一" keeps its name. No ZIP64: a download over 4 GB or 65,535 files is refused rather than written wrong.
// Pure: bytes in, bytes out. Read back and checked by scripts/harness/account-export-unit.mjs with a reader written apart from this one.

export interface ZipFile { name: string; data: Uint8Array }

const CRC_TABLE = (() => {
  const t = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    t[n] = c >>> 0;
  }
  return t;
})();

export function crc32(bytes: Uint8Array): number {
  let c = 0xffffffff;
  for (let i = 0; i < bytes.length; i++) c = CRC_TABLE[(c ^ bytes[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

/** A file name that is safe on Windows, Mac and Linux: no folder marks, colons, quotes or control characters, no "..", no leading dot (a hidden file), no trailing dot or space, none of Windows' own names, never empty. */
export function safeFileName(name: string): string {
  const cleaned = name
    .replace(/[\\/:*?"<>|\u0000-\u001f]/g, '-')
    .replace(/\.{2,}/g, '.')
    .replace(/^[.\s]+/, '')
    .trim()
    .slice(0, 120)
    .replace(/[. ]+$/, '');
  // Windows keeps CON, AUX, NUL, COM1 and the like for itself, with any ending: such a file cannot be made, and one in a zip can stop the whole unzip
  return cleaned === '' ? 'Untitled' : cleaned.replace(/^(con|prn|aux|nul|com[0-9¹²³]|lpt[0-9¹²³])(?=[ ]*(\.|$))/i, '$1_');
}

/** Two files must not share a name inside one archive: the second "Page.md" becomes "Page (2).md", the third "Page (3).md", passing over a number she had already written herself. Order is kept. */
export function uniqueNames(names: readonly string[]): string[] {
  const taken = new Set<string>(), count = new Map<string, number>();
  return names.map((name) => {
    const key = name.toLowerCase(), dot = name.lastIndexOf('.');
    let n = count.get(key) ?? 0, out: string;
    do { n += 1; out = n === 1 ? name : dot > 0 ? `${name.slice(0, dot)} (${n})${name.slice(dot)}` : `${name} (${n})`; } while (taken.has(out.toLowerCase()));
    count.set(key, n);
    taken.add(out.toLowerCase());
    return out;
  });
}

function dosDateTime(at: Date): { time: number; date: number } {
  const year = Math.min(Math.max(at.getFullYear(), 1980), 2107);
  return {
    time: (at.getHours() << 11) | (at.getMinutes() << 5) | (at.getSeconds() >> 1),
    date: ((year - 1980) << 9) | ((at.getMonth() + 1) << 5) | at.getDate(),
  };
}

export function zipStore(files: readonly ZipFile[], at: Date = new Date()): Uint8Array {
  if (files.length > 0xffff) throw new Error('too many files for one archive');
  const enc = new TextEncoder();
  const { time, date } = dosDateTime(at);
  const parts: Uint8Array[] = [];
  const central: Uint8Array[] = [];
  let offset = 0;
  for (const file of files) {
    const name = enc.encode(file.name);
    if (name.length > 0xffff) throw new Error('a file name is too long');
    const size = file.data.length;
    const crc = crc32(file.data);
    const local = new DataView(new ArrayBuffer(30));
    local.setUint32(0, 0x04034b50, true);
    local.setUint16(4, 20, true);          // version needed
    local.setUint16(6, 0x0800, true);      // names are UTF-8
    local.setUint16(8, 0, true);           // method: stored
    local.setUint16(10, time, true);
    local.setUint16(12, date, true);
    local.setUint32(14, crc, true);
    local.setUint32(18, size, true);
    local.setUint32(22, size, true);
    local.setUint16(26, name.length, true);
    local.setUint16(28, 0, true);
    const head = new DataView(new ArrayBuffer(46));
    head.setUint32(0, 0x02014b50, true);
    head.setUint16(4, 20, true);           // made by
    head.setUint16(6, 20, true);           // version needed
    head.setUint16(8, 0x0800, true);
    head.setUint16(10, 0, true);
    head.setUint16(12, time, true);
    head.setUint16(14, date, true);
    head.setUint32(16, crc, true);
    head.setUint32(20, size, true);
    head.setUint32(24, size, true);
    head.setUint16(28, name.length, true);
    head.setUint32(42, offset, true);      // where this file's local header starts
    parts.push(new Uint8Array(local.buffer), name, file.data);
    central.push(new Uint8Array(head.buffer), name);
    offset += 30 + name.length + size;
    if (offset > 0xffffffff) throw new Error('the download is too large for one archive');
  }
  const centralSize = central.reduce((n, p) => n + p.length, 0);
  const end = new DataView(new ArrayBuffer(22));
  end.setUint32(0, 0x06054b50, true);
  end.setUint16(8, files.length, true);
  end.setUint16(10, files.length, true);
  end.setUint32(12, centralSize, true);
  end.setUint32(16, offset, true);
  const all = [...parts, ...central, new Uint8Array(end.buffer)];
  const out = new Uint8Array(offset + centralSize + 22);
  let at2 = 0;
  for (const p of all) { out.set(p, at2); at2 += p.length; }
  return out;
}

// THE FILE STORE, HER DEVICE'S HALF (INK): what the lanes call. The rules are filesCore.ts's; here are the browser's own parts, the device box (IndexedDB, 'wrizo-files') and the canvas that shrinks a picture.
//   addFile(file, name?)  -> { ok: true, ref: 'file:<id>', name, type, size, waiting } or { ok: false, why: 'signed-out' | 'too-large' | 'unreadable' | 'full' | 'failed' }
//   fileUrl(ref)          -> the address to show or download it from, or null for a string that is not a file ref
//   removeFile(ref)       -> true when the server was told
// A lane keeps `ref` in its own record; nothing else about a file is saved there.
import { createFiles, fileIdOf, planShrink, IMAGE_MAX_BYTES, type PictureKind, type Waiting, type WaitingBox } from './filesCore';
import { getCurrentUser } from './currentUser';
import { LOGOUT_PUSH_CAP_MS } from './logoutGuard';

export { fileIdOf, FILE_MAX_BYTES, type AddedFile, type FileRefusal } from './filesCore';

const DB = 'wrizo-files';
const STORE = 'waiting';

function open(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB, 1);
    req.onupgradeneeded = () => { req.result.createObjectStore(STORE, { keyPath: 'id' }); };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}
async function inStore<T>(mode: IDBTransactionMode, act: (s: IDBObjectStore) => IDBRequest): Promise<T> {
  const db = await open();
  try {
    return await new Promise<T>((resolve, reject) => {
      const tx = db.transaction(STORE, mode);
      const req = act(tx.objectStore(STORE));
      tx.oncomplete = () => resolve(req.result as T);
      tx.onerror = () => reject(tx.error);
      tx.onabort = () => reject(tx.error);
    });
  } finally {
    db.close();
  }
}
const box: WaitingBox = {
  put: async (record) => { await inStore('readwrite', (s) => s.put(record)); },
  get: async (id) => (await inStore<Waiting | undefined>('readonly', (s) => s.get(id))) ?? null,
  remove: async (id) => { await inStore('readwrite', (s) => s.delete(id)); },
  all: () => inStore<Waiting[]>('readonly', (s) => s.getAll()),
};

// a picture is drawn again at its size (the camera's notes, the place a photo was taken among them, are left behind), then written as small as it needs to be
const WAYS: Record<PictureKind, [string, number][]> = {
  'image/png': [['image/png', 1], ['image/webp', 0.9], ['image/jpeg', 0.85]],
  'image/webp': [['image/webp', 0.9], ['image/jpeg', 0.85]],
  'image/jpeg': [['image/jpeg', 0.9], ['image/jpeg', 0.8]],
};
async function shrink(picture: Blob, kind: PictureKind): Promise<{ blob: Blob } | null> {
  const bitmap = await createImageBitmap(picture, { imageOrientation: 'from-image' });
  try {
    let size = planShrink(bitmap.width, bitmap.height);
    for (let round = 0; round < 6; round += 1) {
      const canvas = document.createElement('canvas');
      canvas.width = size.width;
      canvas.height = size.height;
      const g = canvas.getContext('2d');
      if (!g) return null;
      for (const [type, quality] of WAYS[kind]) {
        g.clearRect(0, 0, size.width, size.height);
        if (type === 'image/jpeg') { g.fillStyle = '#fff'; g.fillRect(0, 0, size.width, size.height); }   // JPEG has no see-through
        g.drawImage(bitmap, 0, 0, size.width, size.height);
        const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, type, quality));
        // a browser that cannot write a type hands back a PNG instead: take only what was asked for
        if (blob && blob.type === type && blob.size <= IMAGE_MAX_BYTES) return { blob };
      }
      size = planShrink(size.width, size.height, Math.round(Math.max(size.width, size.height) * 0.8));
    }
    return null;
  } finally {
    bitmap.close();
  }
}

const newId = (): string => Array.from(crypto.getRandomValues(new Uint8Array(16)), (n) => n.toString(16).padStart(2, '0')).join('');

const files = createFiles({
  user: () => getCurrentUser()?.id ?? null,
  newId,
  box,
  shrink,
  fetch: (url, init) => window.fetch(url, init),
  objectUrl: (blob) => URL.createObjectURL(blob),
});

export const addFile = files.addFile;
/** (a drawing of hers goes by a name of its own and is painted here: store/ownPicture.ts) */
export const fileUrl = (ref: string): Promise<string | null> => (ref.startsWith('drawn:') ? import('./drawnPicture').then((m) => m.drawnUrl(ref), () => null) : files.fileUrl(ref));
export const removeFile = files.removeFile;
export const sendWaitingFiles = files.sendWaiting;
export const waitingFilesNow = files.waitingNow;
export const waitingFiles = files.waiting;
export const waitingFileCount = async (): Promise<number> => { await files.refresh(); return files.waitingNow(); };
// SIGN-OUT NEVER WAITS ON THE DEVICE'S FILE STORE WITHOUT A LIMIT (TRUST, Dec 22; the `mobile-shell` trace): a store that never answered left her on "Signing out…", still signed in. False: no answer in time.
const answers = (work: Promise<unknown>): Promise<boolean> => new Promise((resolve) => { const t = setTimeout(() => resolve(false), LOGOUT_PUSH_CAP_MS); void work.catch(() => {}).then(() => { clearTimeout(t); resolve(true); }); });
let storeSilent = false;   // the last sign-out's read got no answer: nothing is asked to be deleted from it (what waits there stays hers, on this device, and goes when she next signs in here)
export const dropWaitingFiles = async (user: string | null | undefined): Promise<void> => { if (user && !storeSilent) await answers(files.dropWaiting(user)); };

/** Before a sign-out: one try at sending what waits, capped as the last push of her words is; what is still waiting is unsaved. */
export async function waitingFilesAfterSending(): Promise<number> {
  storeSilent = !(await answers(files.refresh()));   // no answer: go by what it last said
  if (files.waitingNow() === 0) return 0;
  await Promise.race([files.sendWaiting(), new Promise<void>((resolve) => setTimeout(resolve, LOGOUT_PUSH_CAP_MS))]);
  return files.waitingNow();
}

let listening = false;
/** Called once she is signed in: send what waited, and again whenever the network comes back. */
export function startFiles(): void {
  if (!listening) {
    listening = true;
    window.addEventListener('online', () => { void files.sendWaiting(); });
  }
  void files.sendWaiting();
}

export function installFileSeams(): void {
  (window as unknown as { wrizoFiles: unknown }).wrizoFiles = { addFile, fileUrl, removeFile, sendWaitingFiles, waitingFileCount, fileIdOf };
}

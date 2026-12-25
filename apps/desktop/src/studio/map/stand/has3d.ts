// STAND HERE, WHERE A MACHINE HAS NO 3D (MAPS; Fable, next-wave-5-brief-dec24.md §3: "where a machine has no 3D, the mark is not there"). Asked once, the first time the mark would stand.
let had: boolean | null = null;
export function has3d(): boolean {
  if (had === null) {
    try {
      const gl = document.createElement('canvas').getContext('webgl2');
      had = !!gl;
      gl?.getExtension('WEBGL_lose_context')?.loseContext();
    } catch { had = false; }
  }
  return had;
}

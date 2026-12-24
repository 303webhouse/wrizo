// The two things the map looks ask of the bundler: an inlined worker (so that it starts from a file:// page too, as the desktop app loads), and the files of a folder.
declare module '*?worker&inline' {
  const InlineWorker: new () => Worker;
  export default InlineWorker;
}
interface ImportMeta {
  glob(pattern: string, options: { eager: true }): Record<string, unknown>;
}

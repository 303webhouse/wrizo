// the page-turn sounds (assets/sounds/*.wav) are imported as URLs; Vite emits them with the bundle
declare module '*.wav' {
  const src: string;
  export default src;
}

// the PDF's font files (store/scriptPdf.ts) are imported as URLs and fetched when a PDF is asked for
declare module '*.woff?url' {
  const src: string;
  export default src;
}
declare module '*.bin?url' {
  const url: string;
  export default url;
}

declare module '*.woff2?url' {
  const url: string;
  export default url;
}

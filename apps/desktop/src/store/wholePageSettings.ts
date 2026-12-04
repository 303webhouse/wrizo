import { PAGE_SETTINGS_FALLBACK, type PageSettings } from '../types';

/** A Page's settings, whole: what a saved record lacks is the fallback's. A record may hold only a key or two (the sample seed writes them so), so no number, margin or header is read off one as it lies. */
export function wholePageSettings(own?: Partial<PageSettings> | null): PageSettings {
  return {
    ...PAGE_SETTINGS_FALLBACK,
    ...own,
    pageNumbers: { ...PAGE_SETTINGS_FALLBACK.pageNumbers, ...own?.pageNumbers },
    headers: { ...PAGE_SETTINGS_FALLBACK.headers, ...own?.headers },
    footers: { ...PAGE_SETTINGS_FALLBACK.footers, ...own?.footers },
  };
}

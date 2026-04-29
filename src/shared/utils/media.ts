/** Resolve product image URLs from API (often `/media/...`). */
export function resolveMediaUrl(path: string): string {
  if (!path) return '';
  if (path.startsWith('http://') || path.startsWith('https://')) return path;
  const origin = import.meta.env.VITE_API_ORIGIN?.replace(/\/$/, '') ?? '';
  const p = path.startsWith('/') ? path : `/${path}`;
  return `${origin}${p}`;
}

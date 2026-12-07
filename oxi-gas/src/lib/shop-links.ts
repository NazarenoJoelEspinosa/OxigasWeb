export function productUrl(code: string): string {
  return new URL(`${import.meta.env.BASE_URL}producto/${encodeURIComponent(code)}`, window.location.origin).href;
}

export function brandPath(brand: string): string {
  return `${import.meta.env.BASE_URL}productos?marca=${encodeURIComponent(brand)}`;
}

export function productCodeFromPath(pathname: string): string {
  const path = pathname.replace(/\/+$/, '');
  const segment = path.slice(path.lastIndexOf('/') + 1);
  try { return decodeURIComponent(segment); } catch { return segment; }
}

export const SLUG_PATTERN = /^[a-z0-9]+(-[a-z0-9]+)*$/;

export function slugify(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 70);
}

export function isValidSlug(value: string) {
  return SLUG_PATTERN.test(value) && value.length <= 80;
}

export function isValidLink(value: string) {
  return /^(\/(?!\/)|#|https?:\/\/|mailto:|tel:)/i.test(value.trim());
}

export function isValidImageSource(value: string) {
  return /^(\/(?!\/)|https?:\/\/|data:image\/)/i.test(value.trim());
}

export function isValidEmail(value: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());
}

export function isValidPhone(value: string) {
  return /^[+]?[0-9\s()-]{7,20}$/.test(value.trim());
}

/** Parses a form string into a number; returns NaN for blanks or non-numeric input. */
export function parseNumber(value: string) {
  if (typeof value !== 'string' || value.trim() === '') return NaN;
  const numeric = Number(value);
  return Number.isFinite(numeric) ? numeric : NaN;
}

export function parseNumberInRange(value: string, min: number, max: number) {
  const numeric = parseNumber(value);
  return Number.isFinite(numeric) && numeric >= min && numeric <= max ? numeric : NaN;
}

export function matchesSearch(query: string, values: Array<string | null | undefined | number | boolean>) {
  const needle = query.trim().toLowerCase();
  if (!needle) return true;
  return values.some((value) => value !== null && value !== undefined && String(value).toLowerCase().includes(needle));
}

export function formatBytes(bytes: number) {
  if (!bytes || bytes <= 0) return '';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function hasErrors(errors: Record<string, string>) {
  return Object.keys(errors).length > 0;
}

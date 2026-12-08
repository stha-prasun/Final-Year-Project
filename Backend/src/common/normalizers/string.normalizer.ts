export function trim(value: string): string {
  return value.trim();
}

export function normalizeEmail(value: string): string {
  return trim(value).toLowerCase();
}

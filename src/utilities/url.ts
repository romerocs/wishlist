// Returns the normalized URL only if it parses and uses http: or https:.
export function toSafeHttpUrl(value: string | null | undefined): string | undefined {
  if (!value) return undefined;
  try {
    const url = new URL(value.trim());
    return url.protocol === 'http:' || url.protocol === 'https:' ? url.href : undefined;
  } catch {
    return undefined; // not a parseable absolute URL (also rejects relative paths)
  }
}
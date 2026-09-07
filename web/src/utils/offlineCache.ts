const PREFIX = 'sportconnect_cache_';

export function setCached<T>(key: string, data: T): void {
  try {
    localStorage.setItem(PREFIX + key, JSON.stringify({ data, cachedAt: Date.now() }));
  } catch {
    // Storage full or unavailable — caching is a nice-to-have, never fatal.
  }
}

export function getCached<T>(key: string): T | null {
  try {
    const raw = localStorage.getItem(PREFIX + key);
    if (!raw) return null;
    return (JSON.parse(raw).data as T) ?? null;
  } catch {
    return null;
  }
}

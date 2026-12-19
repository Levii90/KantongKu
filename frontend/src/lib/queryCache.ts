const cacheStore = new Map<string, unknown>();

export function getCached<T>(key: string): T | null {
  if (!cacheStore.has(key)) return null;
  return cacheStore.get(key) as T;
}

export function setCached<T>(key: string, value: T): void {
  cacheStore.set(key, value);
}

export function invalidateCache(prefix?: string): void {
  if (!prefix) {
    cacheStore.clear();
    return;
  }
  for (const key of cacheStore.keys()) {
    if (key.startsWith(prefix)) {
      cacheStore.delete(key);
    }
  }
}

import { StorageLike } from '../types';

export const memoryStorage: StorageLike = (() => {
  const mem: Record<string, string> = {};
  return {
    getItem(key) { return mem[key] ?? null; },
    setItem(key, value) { mem[key] = value; },
    removeItem(key) { delete mem[key]; },
  };
})();

export async function persist<T>(storage: StorageLike, key: string, value: T) {
  try { await Promise.resolve(storage.setItem(key, JSON.stringify(value))); } catch {}
}

export async function restore<T>(storage: StorageLike, key: string): Promise<T | null> {
  try {
    const raw = await Promise.resolve(storage.getItem(key));
    if (!raw) return null;
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

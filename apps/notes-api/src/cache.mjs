/**
 * A tiny TTL cache. Entries expire after `ttlMs`.
 *
 * The clock is injectable so callers can test expiry without waiting on real time.
 */
export function createCache({ ttlMs = 1000, now = () => Date.now() } = {}) {
  const entries = new Map();

  function set(key, value) {
    entries.set(key, { value, expiresAt: now() + ttlMs });
    return value;
  }

  function get(key) {
    const entry = entries.get(key);
    if (!entry) return undefined;
    if (entry.expiresAt <= now()) {
      entries.delete(key);
      return undefined;
    }
    return entry.value;
  }

  function size() {
    return entries.size;
  }

  function clear() {
    entries.clear();
  }

  return { set, get, size, clear };
}

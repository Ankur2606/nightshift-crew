import { createCache } from "./cache.mjs";
import { createStore } from "./store.mjs";
import { noteInput, notePatch, parseOrThrow } from "./schema.mjs";

/**
 * The notes service as plain functions, so tests and the HTTP server share one path.
 */
export function createApp({ cacheTtlMs = 5000 } = {}) {
  const store = createStore();
  const cache = createCache({ ttlMs: cacheTtlMs });

  function cachedList(query) {
    const key = `list:${query.tag ?? ""}:${query.q ?? ""}`;
    const hit = cache.get(key);
    if (hit) return hit;
    const result = query.q ? store.search(query.q) : store.list({ tag: query.tag });
    return cache.set(key, result);
  }

  function handle(method, target, payload) {
    try {
      return route(method, target, payload);
    } catch (error) {
      return { status: error.status ?? 500, body: { error: error.message } };
    }
  }

  function route(method, target, payload) {
    const [path, rawQuery = ""] = target.split("?");
    const params = new URLSearchParams(rawQuery);
    if (method === "GET" && path === "/notes") {
      return {
        status: 200,
        body: (() => {
          const tag = params.get("tag") ?? undefined;
          const q = params.get("q") ?? undefined;
          if (q) {
            return store.search(q).filter((note) => !tag || note.tags.includes(tag));
          }
          return store.list({ tag });
        })()
      };
    }
    if (method === "POST" && path === "/notes") {
      const input = parseOrThrow(noteInput, payload ?? {});
      const note = store.create(input);
      cache.clear();
      return { status: 201, body: note };
    }
    if (method === "PATCH" && path.startsWith("/notes/")) {
      const id = path.slice("/notes/".length);
      const patch = parseOrThrow(notePatch, payload ?? {});
      const note = store.update(id, patch);
      if (!note) return { status: 404, body: { error: "note not found" } };
      cache.clear();
      return { status: 200, body: note };
    }
    if (method === "DELETE" && path.startsWith("/notes/")) {
      const id = path.slice("/notes/".length);
      const removed = store.remove(id);
      if (!removed) return { status: 404, body: { error: "note not found" } };
      cache.clear();
      return { status: 204, body: null };
    }
    if (method === "GET" && path === "/health") {
      return { status: 200, body: { ok: true, notes: store.list().length } };
    }
    return { status: 404, body: { error: "no route" } };
  }

  return { handle, store, cache };
}

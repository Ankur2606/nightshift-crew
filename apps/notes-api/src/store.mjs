import { nanoid } from "nanoid";

/**
 * In-memory notes store with an append only event list.
 * Every mutation is recorded so a later service can rebuild state.
 */
export function createStore() {
  const notes = new Map();
  const events = [];

  function record(type, payload) {
    events.push({ type, payload, at: Date.now() });
  }

  function create({ title, body, tags = [] }) {
    const id = nanoid(10);
    const note = { id, title, body, tags, createdAt: Date.now(), updatedAt: Date.now() };
    notes.set(id, note);
    record("note.created", { id });
    return note;
  }

  function update(id, patch) {
    const note = notes.get(id);
    if (!note) return undefined;
    const next = { ...note, ...patch, id: note.id, updatedAt: Date.now() };
    notes.set(id, next);
    record("note.updated", { id });
    return next;
  }

  function remove(id) {
    const existed = notes.delete(id);
    if (existed) record("note.removed", { id });
    return existed;
  }

  function list({ tag } = {}) {
    const all = [...notes.values()].sort((a, b) => b.updatedAt - a.updatedAt);
    return tag ? all.filter((note) => note.tags.includes(tag)) : all;
  }

  function search(term) {
    const needle = term.trim().toLowerCase();
    if (!needle) return [];
    return list().filter(
      (note) =>
        note.title.toLowerCase().includes(needle) || note.body.toLowerCase().includes(needle)
    );
  }

  return { create, update, remove, list, search, events: () => [...events] };
}

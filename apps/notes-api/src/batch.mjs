/**
 * Coalesces work scheduled in the same tick into one batch.
 * The store uses it so a burst of writes produces a single event flush.
 */
export function createBatcher({ onFlush, delayMs = 0 }) {
  let pending = [];
  let scheduled = false;

  function flushNow() {
    if (pending.length === 0) return;
    const batch = pending;
    pending = [];
    scheduled = false;
    onFlush(batch);
  }

  function add(item) {
    pending.push(item);
    if (scheduled) return;
    scheduled = true;
    setTimeout(flushNow, delayMs);
  }

  return { add, flushNow, size: () => pending.length };
}

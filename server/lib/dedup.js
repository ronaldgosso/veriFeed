const pending = new Map();

export function deduplicate(key, fn) {
  if (pending.has(key)) return pending.get(key);
  const promise = fn().finally(() => {
    pending.delete(key);
  });
  pending.set(key, promise);
  return promise;
}

export function drain() {
  return Promise.all([...pending.values()]);
}

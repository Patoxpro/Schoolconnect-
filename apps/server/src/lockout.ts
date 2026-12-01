const accountFailures = new Map<string, { count: number; until: number }>();
const ipFailures = new Map<string, { count: number; until: number }>();

function blocked(store: Map<string, { count: number; until: number }>, key: string): boolean {
  const entry = store.get(key);
  if (!entry) return false;
  if (entry.until && entry.until > Date.now()) return true;
  if (entry.until) store.delete(key);
  return false;
}

export function isLoginBlocked(username: string, ip: string): boolean {
  return blocked(accountFailures, username.toLowerCase()) || blocked(ipFailures, ip);
}

export function recordLoginFailure(username: string, ip: string): void {
  for (const [store, key] of [[accountFailures, username.toLowerCase()], [ipFailures, ip]] as const) {
    const entry = store.get(key);
    const count = (entry?.count ?? 0) + 1;
    const until = count >= 5 ? Date.now() + 15 * 60 * 1000 : 0;
    store.set(key, { count, until });
  }
}

export function clearLoginFailures(username: string, ip: string): void {
  accountFailures.delete(username.toLowerCase());
  ipFailures.delete(ip);
}

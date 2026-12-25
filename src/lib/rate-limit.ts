/**
 * Counts calls in memory, so each server instance has its own count and a
 * restart clears it. Use a shared store if the app runs on several instances.
 */
export function createRateLimiter(max: number, windowMs: number) {
  const calls = new Map<string, number[]>();

  /** Records a call and returns true, or returns false if over the limit. */
  return function allow(key: string): boolean {
    const cutoff = Date.now() - windowMs;
    for (const [k, times] of calls) {
      const recent = times.filter((time) => time > cutoff);
      if (recent.length > 0) calls.set(k, recent);
      else calls.delete(k);
    }

    const recent = calls.get(key) ?? [];
    if (recent.length >= max) return false;
    calls.set(key, [...recent, Date.now()]);
    return true;
  };
}

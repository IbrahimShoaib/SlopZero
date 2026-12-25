interface Limit {
  max: number;
  windowMs: number;
  message: string;
  /** Count every visitor together instead of one at a time. */
  appWide?: boolean;
}

/**
 * Counts calls in memory, so each server instance has its own count and a
 * restart clears it. Use a shared store if the app runs on several instances.
 */
export function createRateLimiter(limits: Limit[]) {
  const longestWindow = Math.max(...limits.map((limit) => limit.windowMs));
  let calls: { visitor: string; time: number }[] = [];

  /** Records the call and returns undefined, or returns the limit it would break. */
  return function check(visitor: string): Limit | undefined {
    const now = Date.now();
    calls = calls.filter((call) => call.time > now - longestWindow);

    const broken = limits.find((limit) => {
      const counted = calls.filter(
        (call) =>
          call.time > now - limit.windowMs &&
          (limit.appWide || call.visitor === visitor),
      );
      return counted.length >= limit.max;
    });

    if (!broken) calls.push({ visitor, time: now });
    return broken;
  };
}

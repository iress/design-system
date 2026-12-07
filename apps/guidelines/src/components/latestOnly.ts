/**
 * Wraps an async function so only the most recent call's result is used.
 *
 * Search runs on every keystroke, and an earlier, slower search can finish
 * after a later one. The wrapped function resolves to `{ latest: false }` for
 * any call that a newer call has replaced, so its results can be dropped
 * instead of overwriting the newer ones.
 */
export function latestOnly<Args extends unknown[], Result>(
  fn: (...args: Args) => Promise<Result>,
) {
  let latestCall = 0;

  return async (
    ...args: Args
  ): Promise<{ latest: true; value: Result } | { latest: false }> => {
    const call = ++latestCall;
    const value = await fn(...args);
    return call === latestCall ? { latest: true, value } : { latest: false };
  };
}

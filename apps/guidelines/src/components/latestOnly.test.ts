import { describe, expect, it } from 'vitest';
import { latestOnly } from './latestOnly';

const deferred = <T>() => {
  let resolve!: (value: T) => void;
  const promise = new Promise<T>((done) => {
    resolve = done;
  });
  return { promise, resolve };
};

describe('latestOnly', () => {
  it('returns the result of the only call', async () => {
    const search = latestOnly(async (query: string) => `results for ${query}`);

    await expect(search('button')).resolves.toEqual({
      latest: true,
      value: 'results for button',
    });
  });

  it('drops an earlier call that finishes after a later one', async () => {
    const slow = deferred<string>();
    const fast = deferred<string>();
    const search = latestOnly((query: string) =>
      query === 'butt' ? slow.promise : fast.promise,
    );

    const first = search('butt');
    const second = search('button');
    fast.resolve('results for button');
    slow.resolve('results for butt');

    await expect(second).resolves.toEqual({
      latest: true,
      value: 'results for button',
    });
    await expect(first).resolves.toEqual({ latest: false });
  });
});

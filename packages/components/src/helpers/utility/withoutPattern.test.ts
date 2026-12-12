import { withoutPattern } from './withoutPattern';

describe('withoutPattern', () => {
  it('removes pattern and keeps the other props', () => {
    expect(withoutPattern({ pattern: 'long', heading: 'Profile' })).toEqual({
      heading: 'Profile',
    });
  });

  it('returns the other props when there is no pattern', () => {
    const props: { pattern?: 'long'; heading: string } = { heading: 'Profile' };
    expect(withoutPattern(props)).toEqual({ heading: 'Profile' });
  });

  it('keeps the props type', () => {
    expectTypeOf(
      withoutPattern({ pattern: 'long' as const, heading: 'Profile' }),
    ).toEqualTypeOf<{ heading: string }>();
  });
});

import { type FormSchema } from '../../helpers/formSchema';
import { getRequiredIndicator } from './getRequiredIndicator';

/** A schema whose JSON Schema requires `name` and not `nickname`. */
const schema: FormSchema = {
  '~standard': {
    version: 1,
    vendor: 'test',
    validate: (value) => ({ value }),
    jsonSchema: {
      input: () => ({
        type: 'object',
        properties: { name: { type: 'string' }, nickname: { type: 'string' } },
        required: ['name'],
      }),
      output: () => ({}),
    },
  },
};

describe('getRequiredIndicator', () => {
  it('uses showAsRequired over the schema and rules', () => {
    expect(
      getRequiredIndicator({ name: 'name', schema, showAsRequired: false }),
    ).toBe(false);
    expect(
      getRequiredIndicator({
        name: 'nickname',
        rules: { required: false },
        showAsRequired: true,
      }),
    ).toBe(true);
  });

  it('reads the schema, and ignores rules when there is one', () => {
    expect(getRequiredIndicator({ name: 'name', schema })).toBe(true);
    expect(
      getRequiredIndicator({
        name: 'nickname',
        schema,
        rules: { required: true },
      }),
    ).toBe(false);
  });

  it('shows no indicator for a path the schema does not describe', () => {
    expect(getRequiredIndicator({ name: 'missing', schema })).toBe(false);
  });

  it.each([
    [true, true],
    ['Enter a name', true],
    [{ value: true, message: 'Enter a name' }, true],
    [{ value: false, message: 'Enter a name' }, false],
    [false, false],
    [undefined, false],
  ] as const)('reads rules.required %j as %s', (required, expected) => {
    expect(getRequiredIndicator({ name: 'name', rules: { required } })).toBe(
      expected,
    );
  });
});

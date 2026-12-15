import type { FieldErrors } from 'react-hook-form';
import { getUnmatchedErrors } from './getUnmatchedErrors';

const errors = {
  root: { type: 'custom', message: 'Must differ' },
  name: { type: 'required', message: 'Enter a name', ref: { name: 'name' } },
  hidden: { type: 'too_small', message: 'Hidden required' },
  contact: { email: { type: 'invalid', message: 'Enter an email' } },
  contacts: [
    undefined,
    { email: { type: 'invalid', message: 'Second email' } },
  ],
  empty: { type: 'required', message: '' },
} as unknown as FieldErrors;

describe('getUnmatchedErrors', () => {
  it('returns errors no mounted field shows', () => {
    expect(
      getUnmatchedErrors(errors, new Set(['name', 'contact.email'])),
    ).toEqual([
      { name: 'root', message: 'Must differ' },
      { name: 'hidden', message: 'Hidden required' },
      { name: 'contacts.1.email', message: 'Second email' },
    ]);
  });

  it('returns an error and the errors inside it', () => {
    expect(
      getUnmatchedErrors(
        {
          contact: {
            type: 'custom',
            message: 'Add a way to contact you',
            email: { type: 'invalid', message: 'Enter an email' },
          },
        },
        new Set(),
      ),
    ).toEqual([
      { name: 'contact', message: 'Add a way to contact you' },
      { name: 'contact.email', message: 'Enter an email' },
    ]);
  });

  it('returns nothing when every error has a field', () => {
    expect(
      getUnmatchedErrors(
        { name: { type: 'required', message: 'Enter a name' } },
        new Set(['name']),
      ),
    ).toEqual([]);
  });
});

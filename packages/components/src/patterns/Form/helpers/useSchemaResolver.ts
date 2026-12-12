import { useMemo } from 'react';
import { standardSchemaResolver } from '@hookform/resolvers/standard-schema';
import type { FieldValues, Resolver } from 'react-hook-form';
import type { FormSchema } from './formSchema';

/**
 * Returns the resolver for `IressForm`: one built from `schema`, or the
 * `resolver` passed in. Throws if both are provided, as only one can validate.
 * `IressHookForm` keeps its errors for the whole form when submitting.
 */
export const useSchemaResolver = <
  T extends FieldValues,
  TContext = object,
  TOutput = T,
>(
  schema?: FormSchema<T, TOutput>,
  resolver?: Resolver<T, TContext, TOutput>,
): Resolver<T, TContext, TOutput> | undefined =>
  useMemo(() => {
    if (schema && resolver) {
      throw new Error(
        'IressForm accepts either a schema or a resolver, not both.',
      );
    }

    if (!schema) return resolver;

    if (typeof schema['~standard']?.validate !== 'function') {
      throw new Error(
        'IressForm schema must implement Standard Schema (https://standardschema.dev).',
      );
    }

    return standardSchemaResolver<T, TContext, TOutput>(schema);
  }, [schema, resolver]);

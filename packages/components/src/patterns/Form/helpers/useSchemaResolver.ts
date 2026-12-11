import { useMemo } from 'react';
import { standardSchemaResolver } from '@hookform/resolvers/standard-schema';
import type { FieldValues, Resolver } from 'react-hook-form';
import type { FormSchema } from './formSchema';

type StandardSchemaArg = Parameters<typeof standardSchemaResolver>[0];

/**
 * Returns the resolver for `IressForm`: one built from `schema`, or the
 * `resolver` passed in. Throws if both are provided, as only one can validate.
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

    return standardSchemaResolver(
      schema as unknown as StandardSchemaArg,
    ) as unknown as Resolver<T, TContext, TOutput>;
  }, [schema, resolver]);

/**
 * A validation schema for `IressForm`, using the Standard Schema interface
 * (https://standardschema.dev), which Zod, Valibot, ArkType and Yup implement.
 *
 * The types are copied here, as the specification recommends, so IDS does not
 * depend on a schema library or on `@standard-schema/spec`.
 *
 * - `validate` runs the validation.
 * - `jsonSchema` is optional (the Standard JSON Schema interface). When
 *   present, required indicators are read from it.
 */
export interface FormSchema<TInput = unknown, TOutput = TInput> {
  readonly '~standard': FormSchemaProps<TInput, TOutput>;
}

export interface FormSchemaProps<TInput = unknown, TOutput = TInput> {
  readonly version: 1;
  readonly vendor: string;
  readonly types?: { readonly input: TInput; readonly output: TOutput };
  readonly validate: (
    value: unknown,
    options?: { readonly libraryOptions?: Record<string, unknown> },
  ) => FormSchemaResult<TOutput> | Promise<FormSchemaResult<TOutput>>;
  readonly jsonSchema?: {
    readonly input: (options: {
      readonly target: string;
      readonly libraryOptions?: Record<string, unknown>;
    }) => Record<string, unknown>;
  };
}

export type FormSchemaResult<TOutput> =
  | { readonly value: TOutput; readonly issues?: never }
  | {
      readonly issues: readonly {
        readonly message: string;
        readonly path?: readonly (
          | PropertyKey
          | { readonly key: PropertyKey }
        )[];
      }[];
    };

type JsonSchemaNode = Record<string, unknown>;

const jsonSchemaCache = new WeakMap<FormSchema, JsonSchemaNode | null>();

const isNode = (value: unknown): value is JsonSchemaNode =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

/**
 * Converts the schema's input type to JSON Schema once per schema object.
 * Conversion never runs validators or refinements, but a library may call
 * default value functions to describe them.
 */
const getJsonSchema = (schema: FormSchema): JsonSchemaNode | null => {
  if (jsonSchemaCache.has(schema)) {
    return jsonSchemaCache.get(schema) ?? null;
  }

  let jsonSchema: JsonSchemaNode | null = null;
  try {
    const converted = schema['~standard'].jsonSchema?.input({
      target: 'draft-2020-12',
      // Zod: describe types JSON Schema cannot represent (eg. dates) as `{}`
      // instead of throwing. Other libraries ignore unknown options.
      libraryOptions: { unrepresentable: 'any' },
    });
    jsonSchema = isNode(converted) ? converted : null;
  } catch {
    jsonSchema = null;
  }

  jsonSchemaCache.set(schema, jsonSchema);
  return jsonSchema;
};

/** Looks up one local reference, such as `#` or `#/$defs/Contact`. */
const lookUpRef = (
  root: JsonSchemaNode,
  ref: string,
): JsonSchemaNode | undefined => {
  if (!ref.startsWith('#')) return undefined;

  let current: unknown = root;
  for (const key of ref.slice(1).split('/').filter(Boolean)) {
    current = isNode(current)
      ? current[key.replace(/~1/g, '/').replace(/~0/g, '~')]
      : undefined;
  }
  return isNode(current) ? current : undefined;
};

/**
 * Follows local references until a node that isn't one, eg. `$defs/A` that
 * refers to `$defs/B`. Returns `undefined` for a missing or circular chain.
 */
const resolveRef = (
  root: JsonSchemaNode,
  node: JsonSchemaNode,
): JsonSchemaNode | undefined => {
  const seen = new Set<string>();
  let current: JsonSchemaNode | undefined = node;
  while (current && typeof current.$ref === 'string') {
    if (seen.has(current.$ref)) return undefined;
    seen.add(current.$ref);
    current = lookUpRef(root, current.$ref);
  }
  return current;
};

/** The schema of a property that a node defines itself. */
const propertyOf = (
  node: JsonSchemaNode,
  part: string,
): JsonSchemaNode | undefined => {
  const { properties } = node;
  if (!isNode(properties) || !Object.hasOwn(properties, part)) return undefined;
  const value = properties[part];
  return isNode(value) ? value : undefined;
};

const isNullType = (node: JsonSchemaNode) =>
  node.type === 'null' ||
  (Array.isArray(node.type) && node.type.includes('null'));

/**
 * Splits `anyOf`/`oneOf` into a single non-null branch (eg. a nullable
 * object) and whether `null` is accepted. Real unions return no branch.
 * Branches that are references are resolved first.
 */
const unwrapNullable = (
  root: JsonSchemaNode,
  node: JsonSchemaNode,
): { node?: JsonSchemaNode; nullable: boolean } => {
  const options = node.anyOf ?? node.oneOf;
  if (!Array.isArray(options)) {
    return { node, nullable: isNullType(node) };
  }

  const branches = options
    .filter(isNode)
    .map((branch) => resolveRef(root, branch))
    .filter((branch) => branch !== undefined);
  const nonNull = branches.filter((branch) => !isNullType(branch));
  return {
    node: nonNull.length === 1 ? nonNull[0] : undefined,
    nullable: nonNull.length < branches.length,
  };
};

interface PathStep {
  /** The node for the next part of the path. */
  node: JsonSchemaNode;
  /** Whether this part of the path is required. */
  required: boolean;
}

/**
 * Finds a property on an object node or, for an intersection, on any of its
 * `allOf` members. It is required if any member requires it, as an
 * intersection must satisfy every member. When several members define it,
 * their schemas are combined as an intersection, so nested properties from
 * each are kept.
 */
const findProperty = (
  root: JsonSchemaNode,
  node: JsonSchemaNode,
  part: string,
): PathStep | undefined => {
  const members = [
    node,
    ...(Array.isArray(node.allOf) ? node.allOf : [])
      .filter(isNode)
      .map((member) => resolveRef(root, member))
      .filter((member) => member !== undefined),
  ];
  const schemas = members
    .map((member) => propertyOf(member, part))
    .filter((schema) => schema !== undefined);
  if (schemas.length === 0) return undefined;

  return {
    node: schemas.length === 1 ? schemas[0] : { allOf: schemas },
    required: members.some(
      (member) =>
        Array.isArray(member.required) && member.required.includes(part),
    ),
  };
};

const isIndex = (part: string) => /^\d+$/.test(part);

/** Follows one part of a field path, eg. `email` in `contact.email`. */
const followPart = (
  root: JsonSchemaNode,
  current: JsonSchemaNode,
  part: string,
): PathStep | undefined => {
  const resolved = resolveRef(root, current);
  const { node, nullable } = resolved
    ? unwrapNullable(root, resolved)
    : { node: undefined, nullable: false };
  if (!node) return undefined;

  const { items, prefixItems, minItems } = node;
  const property = findProperty(root, node, part);
  let next: unknown;
  let required = !nullable;

  if (property) {
    next = property.node;
    required &&= property.required;
  } else if (isIndex(part) && Array.isArray(prefixItems)) {
    next = prefixItems[Number(part)];
    // Tuple items past `minItems` are optional
    required &&= Number(part) < (typeof minItems === 'number' ? minItems : 0);
  } else if (isIndex(part)) {
    next = items;
  }

  return isNode(next) ? { node: next, required } : undefined;
};

/**
 * Whether the schema requires the field at `name` (eg. `contact.email`,
 * `contacts.0.email`), read from the schema's JSON Schema input.
 *
 * A field is required when every property on its path is required and it
 * does not accept `null`. Returns `undefined` when the schema cannot be
 * converted or the path cannot be followed.
 */
export const getSchemaRequired = (
  schema: FormSchema | undefined,
  name: string,
): boolean | undefined => {
  const root = schema && getJsonSchema(schema);
  if (!root) return undefined;

  let current = root;
  let required = true;

  for (const part of name.replace(/\[(\d+)\]/g, '.$1').split('.')) {
    const step = followPart(root, current, part);
    if (!step) return undefined;
    current = step.node;
    required &&= step.required;
  }

  const resolved = resolveRef(root, current);
  if (!resolved) return undefined;
  return required && !unwrapNullable(root, resolved).nullable;
};

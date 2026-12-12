import { z } from 'zod';
import { type FormSchema, getSchemaRequired } from './formSchema';

const createSchema = (
  jsonSchema?: () => Record<string, unknown>,
): FormSchema => ({
  '~standard': {
    version: 1,
    vendor: 'test',
    validate: (value) => ({ value }),
    jsonSchema: jsonSchema && { input: jsonSchema, output: jsonSchema },
  },
});

describe('getSchemaRequired', () => {
  describe('with a Zod schema', () => {
    const refine = vi.fn(() => true);
    const schema = z.object({
      name: z.string().min(1),
      nickname: z.string().optional(),
      partner: z.string().nullable(),
      category: z.string().default('customer'),
      age: z.string().transform(Number),
      refined: z.string().refine(refine),
      dateOfBirth: z.date(),
      contact: z.object({ email: z.email() }),
      postal: z.object({ city: z.string() }).optional(),
      contacts: z.array(z.object({ email: z.string() })),
      get children() {
        return z.array(schema).optional();
      },
    });

    it.each([
      ['name', true],
      ['nickname', false],
      ['partner', false],
      ['category', false],
      ['age', true],
      ['refined', true],
      ['dateOfBirth', true],
      ['contact', true],
      ['contact.email', true],
      ['postal.city', false],
      ['contacts', true],
      ['contacts.0.email', true],
      ['contacts[0].email', true],
      ['children.0.name', false],
    ])('returns %s as %s', (name, expected) => {
      expect(getSchemaRequired(schema, name)).toBe(expected);
    });

    it('returns undefined for paths it cannot follow', () => {
      expect(getSchemaRequired(schema, 'missing')).toBeUndefined();
      expect(getSchemaRequired(schema, 'name.first')).toBeUndefined();
      expect(getSchemaRequired(schema, 'contacts.first')).toBeUndefined();
    });

    it('does not run refinements', () => {
      getSchemaRequired(schema, 'refined');
      expect(refine).not.toHaveBeenCalled();
    });

    it('returns undefined for a union it cannot follow', () => {
      const union = z.object({
        contact: z.union([
          z.object({ email: z.string() }),
          z.object({ phone: z.string() }),
        ]),
      });
      expect(getSchemaRequired(union, 'contact')).toBe(true);
      expect(getSchemaRequired(union, 'contact.email')).toBeUndefined();
    });

    it('treats tuple items past minItems as optional', () => {
      const tuple = z.object({
        range: z.tuple([z.string(), z.string().optional()]),
      });
      expect(getSchemaRequired(tuple, 'range.0')).toBe(true);
      expect(getSchemaRequired(tuple, 'range.1')).toBe(false);
    });

    it('follows intersections', () => {
      const intersection = z.object({
        person: z
          .object({ name: z.string() })
          .and(z.object({ email: z.string().optional() })),
      });
      expect(getSchemaRequired(intersection, 'person.name')).toBe(true);
      expect(getSchemaRequired(intersection, 'person.email')).toBe(false);
    });

    it('returns undefined inside a discriminated union', () => {
      const union = z.object({
        contact: z.discriminatedUnion('type', [
          z.object({ type: z.literal('email'), email: z.string() }),
          z.object({ type: z.literal('phone'), phone: z.string() }),
        ]),
      });
      expect(getSchemaRequired(union, 'contact.email')).toBeUndefined();
    });

    it('follows a nullable object', () => {
      const nullable = z.object({
        contact: z.object({ email: z.string() }).nullable(),
      });
      expect(getSchemaRequired(nullable, 'contact.email')).toBe(false);
    });
  });

  describe('with any Standard JSON Schema', () => {
    it('reads required arrays, references and tuples', () => {
      const schema = createSchema(() => ({
        type: 'object',
        properties: {
          contact: { $ref: '#/$defs/Contact' },
          range: {
            type: 'array',
            prefixItems: [{ type: 'string' }, { type: ['string', 'null'] }],
            minItems: 2,
          },
        },
        required: ['contact', 'range'],
        $defs: {
          Contact: {
            type: 'object',
            properties: { email: { type: 'string' } },
            required: ['email'],
          },
        },
      }));

      expect(getSchemaRequired(schema, 'contact.email')).toBe(true);
      expect(getSchemaRequired(schema, 'range.0')).toBe(true);
      expect(getSchemaRequired(schema, 'range.1')).toBe(false);
      expect(getSchemaRequired(schema, 'range.2')).toBeUndefined();
    });

    it('converts each schema only once', () => {
      const jsonSchema = vi.fn(() => ({
        type: 'object',
        properties: { name: { type: 'string' } },
        required: ['name'],
      }));
      const schema = createSchema(jsonSchema);

      expect(getSchemaRequired(schema, 'name')).toBe(true);
      expect(getSchemaRequired(schema, 'name')).toBe(true);
      expect(jsonSchema).toHaveBeenCalledTimes(1);
    });

    it('returns undefined when the schema cannot describe itself', () => {
      expect(getSchemaRequired(createSchema(), 'name')).toBeUndefined();
      expect(
        getSchemaRequired(
          createSchema(() => {
            throw new Error('Not supported');
          }),
          'name',
        ),
      ).toBeUndefined();
      expect(getSchemaRequired(undefined, 'name')).toBeUndefined();
    });

    it('follows a chain of references', () => {
      const schema = createSchema(() => ({
        type: 'object',
        properties: {
          name: { $ref: '#/$defs/A' },
          email: { $ref: '#/$defs/Email' },
        },
        required: ['name', 'email'],
        $defs: {
          A: { $ref: '#/$defs/B' },
          B: { type: ['string', 'null'] },
          Email: { $ref: '#/$defs/Text' },
          Text: { type: 'string' },
        },
      }));

      expect(getSchemaRequired(schema, 'name')).toBe(false);
      expect(getSchemaRequired(schema, 'email')).toBe(true);
    });

    it('returns undefined for a circular chain of references', () => {
      const schema = createSchema(() => ({
        type: 'object',
        properties: { name: { $ref: '#/$defs/A' } },
        required: ['name'],
        $defs: { A: { $ref: '#/$defs/B' }, B: { $ref: '#/$defs/A' } },
      }));

      expect(getSchemaRequired(schema, 'name')).toBeUndefined();
    });

    it('resolves references in nullable branches', () => {
      const schema = createSchema(() => ({
        type: 'object',
        properties: {
          name: { anyOf: [{ type: 'string' }, { $ref: '#/$defs/Null' }] },
        },
        required: ['name'],
        $defs: { Null: { type: 'null' } },
      }));

      expect(getSchemaRequired(schema, 'name')).toBe(false);
    });

    it('combines a property that several intersection members define', () => {
      const schema = createSchema(() => ({
        allOf: [
          {
            type: 'object',
            properties: {
              contact: {
                type: 'object',
                properties: { name: { type: 'string' } },
              },
            },
            required: ['contact'],
          },
          {
            type: 'object',
            properties: {
              contact: {
                type: 'object',
                properties: { email: { type: 'string' } },
                required: ['email'],
              },
            },
          },
        ],
      }));

      expect(getSchemaRequired(schema, 'contact.name')).toBe(false);
      expect(getSchemaRequired(schema, 'contact.email')).toBe(true);
    });

    it('returns undefined for references outside the schema', () => {
      const schema = createSchema(() => ({
        type: 'object',
        properties: { name: { $ref: 'https://example.com/name.json' } },
        required: ['name'],
      }));
      expect(getSchemaRequired(schema, 'name')).toBeUndefined();
    });
  });
});

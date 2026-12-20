import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { z } from 'zod';

import { isZodSchema, validateEnv } from '../cli/schema-loader.js';

const schema = z.object({ VITE_API_URL: z.url() });

describe('schema loader', () => {
  it('recognises zod schemas', () => {
    assert.equal(isZodSchema(schema), true);
    assert.equal(isZodSchema({}), false);
  });

  it('returns only the declared variables', () => {
    assert.deepEqual(
      validateEnv(schema, { VITE_API_URL: 'https://x.test', SECRET: 'no' }),
      { VITE_API_URL: 'https://x.test' },
    );
  });

  it('throws naming the invalid variable', () => {
    assert.throws(
      () => validateEnv(schema, { VITE_API_URL: 'nope' }),
      /VITE_API_URL/,
    );
  });
});

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { greet } from '../src/greeting.js';

test('greet returns a greeting', () => {
  assert.equal(greet('World'), 'Hello, World!');
});

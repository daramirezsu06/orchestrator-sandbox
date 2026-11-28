import { test } from 'node:test';
import assert from 'node:assert/strict';
import { snakeToCamel } from '../src/lib/mapper.js';

test('snakeToCamel converts flat object keys', () => {
  const result = snakeToCamel({ first_name: 'Alice', last_name: 'Bob' });
  assert.equal(result.firstName, 'Alice');
  assert.equal(result.lastName, 'Bob');
});

test('snakeToCamel converts nested objects recursively', () => {
  const result = snakeToCamel({ user_info: { first_name: 'Alice' } });
  assert.equal(result.userInfo.firstName, 'Alice');
});

test('snakeToCamel converts arrays of objects', () => {
  const result = snakeToCamel([{ item_name: 'foo' }, { item_name: 'bar' }]);
  assert.equal(result[0].itemName, 'foo');
  assert.equal(result[1].itemName, 'bar');
});

test('snakeToCamel returns primitives unchanged', () => {
  assert.equal(snakeToCamel(42), 42);
  assert.equal(snakeToCamel('hello'), 'hello');
  assert.equal(snakeToCamel(true), true);
});

test('snakeToCamel returns null and undefined unchanged', () => {
  assert.equal(snakeToCamel(null), null);
  assert.equal(snakeToCamel(undefined), undefined);
});
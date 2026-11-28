import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from '../src/server.js';
import { createModelsService } from '../src/services/models.js';

test('fetchModels returns {data: {total, items}} with camelCase keys', async () => {
  const server = createServer(0);
  const port = await server.start();
  const svc = createModelsService(`http://localhost:${port}`);

  try {
    const { data, error } = await svc.fetchModels();
    assert.equal(error, null);
    assert.ok(data.total !== undefined);
    assert.ok(Array.isArray(data.items));
    assert.ok(data.items[0].name !== undefined);
    assert.ok(data.items[0].createdAt !== undefined);
    assert.ok(data.items[0].updatedAt !== undefined);
    assert.equal(data.items[0].id, 1);
  } finally {
    server.stop();
  }
});

test('fetchModel returns {data: {camelCase model object}}', async () => {
  const server = createServer(0);
  const port = await server.start();
  const svc = createModelsService(`http://localhost:${port}`);

  try {
    const { data, error } = await svc.fetchModel(1);
    assert.equal(error, null);
    assert.equal(data.id, 1);
    assert.equal(data.name, 'GPT-4');
    assert.equal(data.createdAt, '2024-01-15T10:00:00Z');
  } finally {
    server.stop();
  }
});

test('fetchModelVersions returns {data: [...]}', async () => {
  const server = createServer(0);
  const port = await server.start();
  const svc = createModelsService(`http://localhost:${port}`);

  try {
    const { data, error } = await svc.fetchModelVersions(1);
    assert.equal(error, null);
    assert.ok(data.total !== undefined);
    assert.ok(Array.isArray(data.items));
  } finally {
    server.stop();
  }
});

test('fetchModelMetrics returns {data: [...]}', async () => {
  const server = createServer(0);
  const port = await server.start();
  const svc = createModelsService(`http://localhost:${port}`);

  try {
    const { data, error } = await svc.fetchModelMetrics(1);
    assert.equal(error, null);
    assert.ok(Array.isArray(data));
  } finally {
    server.stop();
  }
});

test('fetchModelActivity returns {data: [...]}', async () => {
  const server = createServer(0);
  const port = await server.start();
  const svc = createModelsService(`http://localhost:${port}`);

  try {
    const { data, error } = await svc.fetchModelActivity(1);
    assert.equal(error, null);
    assert.ok(Array.isArray(data));
  } finally {
    server.stop();
  }
});

test('service returns error for non-2xx response', async () => {
  const server = createServer(0);
  const port = await server.start();
  const svc = createModelsService(`http://localhost:${port}`);

  try {
    const { data, error } = await svc.fetchModel(999);
    assert.equal(data, null);
    assert.equal(error, 'An error occurred. Please try again.');
  } finally {
    server.stop();
  }
});

test('service returns error on network failure', async () => {
  const svc = createModelsService('http://localhost:1');

  const { data, error } = await svc.fetchModels();
  assert.equal(data, null);
  assert.equal(error, 'An error occurred. Please try again.');
});
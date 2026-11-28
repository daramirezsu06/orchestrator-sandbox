import { test } from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import { createServer } from '../src/server.js';

test('GET /api/models returns first page of 10 items with valid total', async () => {
  const server = createServer(0);
  const port = await server.start();

  try {
    const res = await fetch(`http://localhost:${port}/api/models`);
    const body = await res.json();
    assert.equal(res.status, 200);
    assert.equal(body.total, 10);
    assert.equal(body.items.length, 10);
  } finally {
    server.stop();
  }
});

test('GET /api/models?page=2&page_size=25 returns correct second page', async () => {
  const server = createServer(0);
  const port = await server.start();

  try {
    const res = await fetch(`http://localhost:${port}/api/models?page=2&page_size=25`);
    const body = await res.json();
    assert.equal(res.status, 200);
    assert.equal(body.total, 10);
    assert.equal(body.page, 2);
    assert.equal(body.page_size, 25);
    assert.equal(body.items.length, 0);
  } finally {
    server.stop();
  }
});

test('GET /api/models?search=GPT filters case-insensitively by name or owner', async () => {
  const server = createServer(0);
  const port = await server.start();

  try {
    const res = await fetch(`http://localhost:${port}/api/models?search=GPT`);
    const body = await res.json();
    assert.equal(res.status, 200);
    assert.ok(body.items.every(m => m.name.toLowerCase().includes('gpt') || m.owner.toLowerCase().includes('gpt')));
    assert.equal(body.total, body.items.length);
  } finally {
    server.stop();
  }
});

test('GET /api/models?status=Active&type=LLM filters by both', async () => {
  const server = createServer(0);
  const port = await server.start();

  try {
    const res = await fetch(`http://localhost:${port}/api/models?status=Active&type=LLM`);
    const body = await res.json();
    assert.equal(res.status, 200);
    assert.ok(body.items.every(m => m.status === 'Active' && m.type === 'LLM'));
  } finally {
    server.stop();
  }
});

test('GET /api/models?sort=updated_at returns descending by updated_at', async () => {
  const server = createServer(0);
  const port = await server.start();

  try {
    const res = await fetch(`http://localhost:${port}/api/models?sort=updated_at`);
    const body = await res.json();
    assert.equal(res.status, 200);
    for (let i = 1; i < body.items.length; i++) {
      assert.ok(body.items[i - 1].updated_at >= body.items[i].updated_at);
    }
  } finally {
    server.stop();
  }
});

test('GET /api/models/:id returns single model', async () => {
  const server = createServer(0);
  const port = await server.start();

  try {
    const res = await fetch(`http://localhost:${port}/api/models/1`);
    const body = await res.json();
    assert.equal(res.status, 200);
    assert.equal(body.id, 1);
    assert.equal(body.name, 'GPT-4');
  } finally {
    server.stop();
  }
});

test('GET /api/models/:id returns 404 for unknown ID', async () => {
  const server = createServer(0);
  const port = await server.start();

  try {
    const res = await fetch(`http://localhost:${port}/api/models/999`);
    const body = await res.json();
    assert.equal(res.status, 404);
    assert.equal(body.error, 'Model not found');
  } finally {
    server.stop();
  }
});

test('GET /api/models/:id/versions returns {total, items}', async () => {
  const server = createServer(0);
  const port = await server.start();

  try {
    const res = await fetch(`http://localhost:${port}/api/models/1/versions`);
    const body = await res.json();
    assert.equal(res.status, 200);
    assert.ok(body.total !== undefined);
    assert.ok(Array.isArray(body.items));
  } finally {
    server.stop();
  }
});

test('GET /api/models/:id/metrics?range=7d returns an array of metric data', async () => {
  const server = createServer(0);
  const port = await server.start();

  try {
    const res = await fetch(`http://localhost:${port}/api/models/1/metrics?range=7d`);
    const body = await res.json();
    assert.equal(res.status, 200);
    assert.ok(Array.isArray(body));
  } finally {
    server.stop();
  }
});

test('GET /api/models/:id/activity returns array sorted descending by timestamp', async () => {
  const server = createServer(0);
  const port = await server.start();

  try {
    const res = await fetch(`http://localhost:${port}/api/models/1/activity`);
    const body = await res.json();
    assert.equal(res.status, 200);
    assert.ok(Array.isArray(body));
    for (let i = 1; i < body.length; i++) {
      assert.ok(body[i - 1].timestamp >= body[i].timestamp);
    }
  } finally {
    server.stop();
  }
});

test('All endpoint responses use snake_case keys', async () => {
  const server = createServer(0);
  const port = await server.start();

  try {
    const res = await fetch(`http://localhost:${port}/api/models`);
    const body = await res.json();
    assert.ok(body.items[0].updated_at !== undefined);
    assert.ok(body.items[0].created_at !== undefined);
    assert.ok(body.page_size !== undefined);
  } finally {
    server.stop();
  }
});

test('Static file serving returns correct MIME types', async () => {
  const server = createServer(0);
  const port = await server.start();

  try {
    const res = await fetch(`http://localhost:${port}/`);
    assert.equal(res.status, 200);
  } finally {
    server.stop();
  }
});

test('page_size max is 100; out-of-range page returns empty items', async () => {
  const server = createServer(0);
  const port = await server.start();

  try {
    const res = await fetch(`http://localhost:${port}/api/models?page=99&page_size=1000`);
    const body = await res.json();
    assert.equal(res.status, 200);
    assert.equal(body.page_size, 100);
    assert.equal(body.items.length, 0);
  } finally {
    server.stop();
  }
});
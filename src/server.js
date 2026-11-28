import http from 'node:http';
import { readFileSync, statSync } from 'node:fs';
import { normalize, resolve } from 'node:path';

const MODELS = Object.freeze([
  { id: 1, name: 'GPT-4', owner: 'OpenAI', status: 'Active', type: 'LLM', created_at: '2024-01-15T10:00:00Z', updated_at: '2024-06-01T10:00:00Z' },
  { id: 2, name: 'GPT-3.5', owner: 'OpenAI', status: 'Archived', type: 'LLM', created_at: '2023-03-10T10:00:00Z', updated_at: '2024-01-15T10:00:00Z' },
  { id: 3, name: 'BERT', owner: 'Google', status: 'Active', type: 'LLM', created_at: '2022-10-05T10:00:00Z', updated_at: '2024-03-20T10:00:00Z' },
  { id: 4, name: 'DALL-E 3', owner: 'OpenAI', status: 'Active', type: 'Image', created_at: '2023-09-15T10:00:00Z', updated_at: '2024-05-10T10:00:00Z' },
  { id: 5, name: 'Stable Diffusion', owner: 'Stability AI', status: 'Active', type: 'Image', created_at: '2022-08-22T10:00:00Z', updated_at: '2024-04-15T10:00:00Z' },
  { id: 6, name: 'Claude 3', owner: 'Anthropic', status: 'Active', type: 'LLM', created_at: '2024-03-01T10:00:00Z', updated_at: '2024-06-10T10:00:00Z' },
  { id: 7, name: 'Gemini', owner: 'Google', status: 'Draft', type: 'LLM', created_at: '2024-04-01T10:00:00Z', updated_at: '2024-05-20T10:00:00Z' },
  { id: 8, name: 'CLIP', owner: 'OpenAI', status: 'Archived', type: 'Embedding', created_at: '2021-01-01T10:00:00Z', updated_at: '2023-12-01T10:00:00Z' },
  { id: 9, name: 'Text Embedding 3', owner: 'OpenAI', status: 'Active', type: 'Embedding', created_at: '2024-02-01T10:00:00Z', updated_at: '2024-06-05T10:00:00Z' },
  { id: 10, name: 'Imagen', owner: 'Google', status: 'Draft', type: 'Image', created_at: '2024-05-01T10:00:00Z', updated_at: '2024-06-08T10:00:00Z' },
]);

const versions = {
  1: Object.freeze([
    { id: 1, model_id: 1, version: '1.0', created_at: '2024-01-15T10:00:00Z' },
    { id: 2, model_id: 1, version: '1.1', created_at: '2024-03-01T10:00:00Z' },
    { id: 3, model_id: 1, version: '2.0', created_at: '2024-06-01T10:00:00Z' },
  ]),
  2: Object.freeze([
    { id: 4, model_id: 2, version: '1.0', created_at: '2024-03-10T10:00:00Z' },
  ]),
};

const metrics = Object.freeze({
  1: Object.freeze([
    { timestamp: '2024-11-21T00:00:00Z', accuracy: 0.95, latency_ms: 120 },
    { timestamp: '2024-11-22T00:00:00Z', accuracy: 0.96, latency_ms: 115 },
    { timestamp: '2024-11-23T00:00:00Z', accuracy: 0.94, latency_ms: 130 },
    { timestamp: '2024-11-24T00:00:00Z', accuracy: 0.97, latency_ms: 110 },
    { timestamp: '2024-11-25T00:00:00Z', accuracy: 0.95, latency_ms: 125 },
    { timestamp: '2024-11-26T00:00:00Z', accuracy: 0.96, latency_ms: 118 },
    { timestamp: '2024-11-27T00:00:00Z', accuracy: 0.97, latency_ms: 112 },
  ]),
});

const activity = Object.freeze({
  1: Object.freeze([
    { timestamp: '2024-11-27T14:30:00Z', action: 'deployed', user: 'alice' },
    { timestamp: '2024-11-26T09:15:00Z', action: 'updated', user: 'bob' },
    { timestamp: '2024-11-25T16:45:00Z', action: 'reviewed', user: 'charlie' },
    { timestamp: '2024-11-24T11:00:00Z', action: 'created', user: 'alice' },
  ]),
});

export function createServer(port) {
  const ROOT = new URL('.', import.meta.url).pathname;
  const ROOT_PREFIX = ROOT.endsWith('/') ? ROOT : ROOT + '/';

  let server;

  function findModel(id) {
    return MODELS.find(m => m.id === id);
  }

  function json(res, status, data) {
    res.writeHead(status, { 'content-type': 'application/json' });
    res.end(JSON.stringify(data));
  }

  function dispatch(req, res) {
    const url = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
    const path = url.pathname;

    if (req.method === 'GET' && path === '/api/models') {
      const rawPage = url.searchParams.get('page');
      const rawSize = url.searchParams.get('page_size');
      const page = /^\d+$/.test(rawPage) ? Math.max(1, Number(rawPage)) : 1;
      const pageSize = /^\d+$/.test(rawSize) ? Math.min(100, Math.max(1, Number(rawSize))) : 10;
      const search = url.searchParams.get('search')?.toLowerCase();
      const status = url.searchParams.get('status');
      const type = url.searchParams.get('type');
      const sort = url.searchParams.get('sort');

      let result = [...MODELS];

      if (search) {
        result = result.filter(m => m.name.toLowerCase().includes(search) || m.owner.toLowerCase().includes(search));
      }
      if (status) {
        result = result.filter(m => m.status === status);
      }
      if (type) {
        result = result.filter(m => m.type === type);
      }
      if (sort === 'updated_at') {
        result.sort((a, b) => b.updated_at.localeCompare(a.updated_at));
      }

      const offset = (page - 1) * pageSize;
      const items = result.slice(offset, offset + pageSize);
      json(res, 200, { total: result.length, page, page_size: pageSize, items });
      return;
    }

    const idMatch = path.match(/^\/api\/models\/(\d+)(\/(versions|metrics|activity))?$/);
    if (req.method === 'GET' && idMatch) {
      const id = parseInt(idMatch[1], 10);
      const model = findModel(id);
      if (!model) {
        json(res, 404, { error: 'Model not found' });
        return;
      }

      const sub = idMatch[3];
      if (!sub) {
        json(res, 200, model);
        return;
      }

      if (sub === 'versions') {
        const modelVersions = versions[id] || [];
        json(res, 200, { total: modelVersions.length, items: modelVersions });
        return;
      }

      if (sub === 'metrics') {
        const modelMetrics = metrics[id] || [];
        json(res, 200, modelMetrics);
        return;
      }

      if (sub === 'activity') {
        const modelActivity = [...(activity[id] || [])].sort((a, b) => b.timestamp.localeCompare(a.timestamp));
        json(res, 200, modelActivity);
        return;
      }
    }

    if (req.method === 'GET') {
      const staticPath = path === '/' ? '/index.html' : path;
      const safeFile = staticPath.slice(1);
      const fullPath = normalize(resolve(ROOT, safeFile));
      if (!fullPath.startsWith(ROOT_PREFIX)) {
        json(res, 404, { error: 'Not found' });
        return;
      }
      try {
        statSync(fullPath);
      } catch {
        json(res, 404, { error: 'Not found' });
        return;
      }
      const mimes = { html: 'text/html', js: 'application/javascript', css: 'text/css', json: 'application/json', png: 'image/png', jpg: 'image/jpeg', svg: 'image/svg+xml', ico: 'image/x-icon' };
      const ext = safeFile.split('.').pop();
      const mime = mimes[ext] || 'application/octet-stream';
      try {
        const content = readFileSync(fullPath);
        res.writeHead(200, { 'content-type': mime });
        res.end(content);
        return;
      } catch {
        json(res, 404, { error: 'Not found' });
        return;
      }
    }

    json(res, 404, { error: 'Not found' });
  }

  return {
    start() {
      return new Promise((resolve, reject) => {
        server = http.createServer(dispatch);
        server.listen(port, () => {
          resolve(server.address().port);
        });
        server.on('error', reject);
      });
    },
    stop() {
      server?.close();
    },
  };
}
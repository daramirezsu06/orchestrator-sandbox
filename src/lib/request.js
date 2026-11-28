import { snakeToCamel } from './mapper.js';

export async function request(baseUrl, path) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 10_000);
  try {
    const res = await fetch(`${baseUrl}${path}`, { signal: controller.signal });
    let body;
    try {
      body = await res.json();
    } catch {
      const text = await res.text().catch(() => '');
      return { data: null, error: `Unexpected response (${res.status}): ${text.slice(0, 200)}` };
    }
    if (!res.ok) {
      const errMsg = body?.message || body?.error || res.statusText || 'An error occurred. Please try again.';
      return { data: null, error: errMsg };
    }
    const camelBody = snakeToCamel(body);
    return { data: camelBody, error: null };
  } catch (err) {
    if (err?.name === 'AbortError') {
      return { data: null, error: 'Request timed out. Please try again.' };
    }
    if (process.env.NODE_ENV !== 'production') console.error('request error:', err);
    return { data: null, error: 'An error occurred. Please try again.' };
  } finally {
    clearTimeout(timeout);
  }
}
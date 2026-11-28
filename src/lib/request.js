import { snakeToCamel } from './mapper.js';

export async function request(baseUrl, path) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 10_000);
  try {
    const res = await fetch(`${baseUrl}${path}`, { signal: controller.signal });
    const body = await res.json();
    if (!res.ok) {
      const errMsg = body?.message || body?.error || res.statusText || 'An error occurred. Please try again.';
      return { data: null, error: errMsg };
    }
    const camelBody = snakeToCamel(body);
    return { data: camelBody, error: null };
  } catch {
    return { data: null, error: 'An error occurred. Please try again.' };
  } finally {
    clearTimeout(timeout);
  }
}
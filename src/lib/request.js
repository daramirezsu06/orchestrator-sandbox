import { snakeToCamel } from './mapper.js';

export async function request(baseUrl, path) {
  try {
    const res = await fetch(`${baseUrl}${path}`);
    const body = await res.json();
    if (!res.ok) {
      return { data: null, error: 'An error occurred. Please try again.' };
    }
    const camelBody = snakeToCamel(body);
    return { data: camelBody, error: null };
  } catch {
    return { data: null, error: 'An error occurred. Please try again.' };
  }
}
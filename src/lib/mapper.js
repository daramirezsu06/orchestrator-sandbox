export function snakeToCamel(value) {
  if (value === null || value === undefined) return value;
  if (typeof value !== 'object') return value;
  if (Array.isArray(value)) return value.map(snakeToCamel);
  const result = {};
  for (const [key, val] of Object.entries(value)) {
    const camelKey = key.replace(/_([a-z])/g, (_, c) => c.toUpperCase());
    result[camelKey] = snakeToCamel(val);
  }
  return result;
}
import { request } from '../lib/request.js';

export function createModelsService(baseUrl) {
  return {
    fetchModels(query = '') {
      return request(baseUrl, `/api/models${query ? '?' + query : ''}`);
    },
    fetchModel(id) {
      return request(baseUrl, `/api/models/${id}`);
    },
    fetchModelVersions(id) {
      return request(baseUrl, `/api/models/${id}/versions`);
    },
    fetchModelMetrics(id, range = '7d') {
      const params = new URLSearchParams({ range });
      return request(baseUrl, `/api/models/${id}/metrics?${params}`);
    },
    fetchModelActivity(id) {
      return request(baseUrl, `/api/models/${id}/activity`);
    },
  };
}
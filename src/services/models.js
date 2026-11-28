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
    fetchModelMetrics(id, _range = '7d') {
      return request(baseUrl, `/api/models/${id}/metrics?range=${_range}`);
    },
    fetchModelActivity(id) {
      return request(baseUrl, `/api/models/${id}/activity`);
    },
  };
}
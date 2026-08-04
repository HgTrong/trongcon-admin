import { api } from '../utils/api';

export function getOverview() {
  return api.get('/admin/stats/overview').then((r) => r.data);
}

export function getTopTrainers({ limit = 10 } = {}) {
  return api.get('/admin/stats/top-trainers', { params: { limit } }).then((r) => r.data);
}

import { api } from '../utils/api';

export function getOverview() {
  return api.get('/admin/stats/overview').then((r) => r.data);
}

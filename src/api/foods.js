import { api } from '../utils/api';

function errMessage(e) {
  const d = e?.response?.data;
  if (d && typeof d.error === 'string') return d.error;
  return e?.message || 'Request failed';
}

export async function listFoods({ page = 1, limit = 20, q = '', order_by = 'id', order_dir = 'DESC' } = {}) {
  try {
    const { data } = await api.get('/admin/foods', { params: { page, limit, q, order_by, order_dir } });
    return data;
  } catch (e) {
    throw new Error(errMessage(e));
  }
}

export async function getFood(id) {
  try {
    const { data } = await api.get(`/admin/foods/${id}`);
    return data.food;
  } catch (e) {
    throw new Error(errMessage(e));
  }
}

export async function createFood(payload) {
  try {
    const { data } = await api.post('/admin/foods', payload);
    return data.food;
  } catch (e) {
    throw new Error(errMessage(e));
  }
}

export async function updateFood(id, payload) {
  try {
    const { data } = await api.put(`/admin/foods/${id}`, payload);
    return data.food;
  } catch (e) {
    throw new Error(errMessage(e));
  }
}

export async function deleteFood(id) {
  try {
    await api.delete(`/admin/foods/${id}`);
  } catch (e) {
    throw new Error(errMessage(e));
  }
}

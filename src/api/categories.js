import { api } from '../utils/api';

function errMessage(e) {
  const d = e?.response?.data;
  if (d && typeof d.error === 'string') return d.error;
  return e?.message || 'Request failed';
}

export async function listCategories({ page = 1, limit = 100, order_by = 'id', order_dir = 'DESC' } = {}) {
  try {
    const { data } = await api.get('/admin/categories', { params: { page, limit, order_by, order_dir } });
    return data;
  } catch (e) {
    throw new Error(errMessage(e));
  }
}

export async function getCategory(id) {
  try {
    const { data } = await api.get(`/admin/categories/${id}`);
    return data.category;
  } catch (e) {
    throw new Error(errMessage(e));
  }
}

export async function createCategory(payload) {
  try {
    const { data } = await api.post('/admin/categories', payload);
    return data.category;
  } catch (e) {
    throw new Error(errMessage(e));
  }
}

export async function updateCategory(id, payload) {
  try {
    const { data } = await api.put(`/admin/categories/${id}`, payload);
    return data.category;
  } catch (e) {
    throw new Error(errMessage(e));
  }
}

export async function deleteCategory(id) {
  try {
    await api.delete(`/admin/categories/${id}`);
  } catch (e) {
    throw new Error(errMessage(e));
  }
}

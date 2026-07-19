import { api } from '../utils/api';

function errMessage(e) {
  const d = e?.response?.data;
  if (d && typeof d.error === 'string') return d.error;
  return e?.message || 'Request failed';
}

export async function listArticles({ page = 1, limit = 20, order_by = 'id', order_dir = 'DESC', q = '', featured, category_id } = {}) {
  try {
    const params = { page, limit, order_by, order_dir };
    if (q) params.q = q;
    if (featured === true || featured === false) params.featured = featured;
    if (category_id) params.category_id = category_id;
    const { data } = await api.get('/admin/articles', { params });
    return data;
  } catch (e) {
    throw new Error(errMessage(e));
  }
}

export async function getArticle(id) {
  try {
    const { data } = await api.get(`/admin/articles/${id}`);
    return data.article;
  } catch (e) {
    throw new Error(errMessage(e));
  }
}

export async function createArticle(payload) {
  try {
    const { data } = await api.post('/admin/articles', payload);
    return data.article;
  } catch (e) {
    throw new Error(errMessage(e));
  }
}

export async function updateArticle(id, payload) {
  try {
    const { data } = await api.put(`/admin/articles/${id}`, payload);
    return data.article;
  } catch (e) {
    throw new Error(errMessage(e));
  }
}

export async function deleteArticle(id) {
  try {
    await api.delete(`/admin/articles/${id}`);
  } catch (e) {
    throw new Error(errMessage(e));
  }
}

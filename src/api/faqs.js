import { api } from '../utils/api';

function errMessage(e) {
  const d = e?.response?.data;
  if (d && typeof d.error === 'string') return d.error;
  return e?.message || 'Request failed';
}

export async function listFaqs({ page = 1, limit = 50, q = '', order_by = 'sort_order', order_dir = 'ASC' } = {}) {
  try {
    const { data } = await api.get('/admin/faqs', { params: { page, limit, q, order_by, order_dir } });
    return data;
  } catch (e) {
    throw new Error(errMessage(e));
  }
}

export async function createFaq(payload) {
  try {
    const { data } = await api.post('/admin/faqs', payload);
    return data.faq;
  } catch (e) {
    throw new Error(errMessage(e));
  }
}

export async function updateFaq(id, payload) {
  try {
    const { data } = await api.put(`/admin/faqs/${id}`, payload);
    return data.faq;
  } catch (e) {
    throw new Error(errMessage(e));
  }
}

export async function deleteFaq(id) {
  try {
    await api.delete(`/admin/faqs/${id}`);
  } catch (e) {
    throw new Error(errMessage(e));
  }
}

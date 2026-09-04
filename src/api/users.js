import { api } from '../utils/api';

function errMessage(e) {
  const d = e?.response?.data;
  if (d && typeof d.error === 'string') return d.error;
  return e?.message || 'Request failed';
}

export async function listUsers({ page = 1, limit = 10, order_by = 'id', order_dir = 'DESC', q } = {}) {
  try {
    const { data } = await api.get('/admin/users', { params: { page, limit, order_by, order_dir, q: q || undefined } });
    return data;
  } catch (e) {
    throw new Error(errMessage(e));
  }
}

export async function getUser(id) {
  try {
    const { data } = await api.get(`/admin/users/${id}`);
    return data;
  } catch (e) {
    throw new Error(errMessage(e));
  }
}

export async function createUser(payload) {
  try {
    const { data } = await api.post('/admin/users', payload);
    return data;
  } catch (e) {
    throw new Error(errMessage(e));
  }
}

export async function updateUser(id, payload) {
  try {
    const { data } = await api.put(`/admin/users/${id}`, payload);
    return data;
  } catch (e) {
    throw new Error(errMessage(e));
  }
}

export async function uploadUserAvatar(id, file) {
  try {
    const form = new FormData();
    form.append('file', file);
    const { data } = await api.put(`/admin/users/${id}/avatar`, form, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return data;
  } catch (e) {
    throw new Error(errMessage(e));
  }
}

export async function deleteUser(id) {
  try {
    const { data } = await api.delete(`/admin/users/${id}`);
    return data;
  } catch (e) {
    throw new Error(errMessage(e));
  }
}

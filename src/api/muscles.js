import { api } from '../utils/api';

function errMessage(e) {
  const d = e?.response?.data;
  if (d && typeof d.error === 'string') return d.error;
  return e?.message || 'Request failed';
}

export async function listMuscles({ page = 1, limit = 20, order_by = 'id', order_dir = 'DESC' } = {}) {
  try {
    const { data } = await api.get('/admin/muscles', { params: { page, limit, order_by, order_dir } });
    return data;
  } catch (e) {
    throw new Error(errMessage(e));
  }
}

export async function getMuscle(id) {
  try {
    const { data } = await api.get(`/admin/muscles/${id}`);
    return data.muscle;
  } catch (e) {
    throw new Error(errMessage(e));
  }
}

export async function createMuscle(payload) {
  try {
    const { data } = await api.post('/admin/muscles', payload);
    return data.muscle;
  } catch (e) {
    throw new Error(errMessage(e));
  }
}

export async function updateMuscle(id, payload) {
  try {
    const { data } = await api.put(`/admin/muscles/${id}`, payload);
    return data.muscle;
  } catch (e) {
    throw new Error(errMessage(e));
  }
}

export async function deleteMuscle(id) {
  try {
    await api.delete(`/admin/muscles/${id}`);
  } catch (e) {
    throw new Error(errMessage(e));
  }
}

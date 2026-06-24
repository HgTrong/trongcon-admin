import { api } from '../utils/api';

function errMessage(e) {
  const d = e?.response?.data;
  if (d && typeof d.error === 'string') return d.error;
  return e?.message || 'Request failed';
}

export async function listRoutines({
  page = 1,
  limit = 20,
  q = '',
  user_id,
  is_public = '',
  difficulty = '',
  order_by = 'id',
  order_dir = 'DESC',
} = {}) {
  try {
    const { data } = await api.get('/admin/routines', {
      params: { page, limit, q, user_id, is_public, difficulty, order_by, order_dir },
    });
    return data;
  } catch (e) {
    throw new Error(errMessage(e));
  }
}

export async function getRoutine(id) {
  try {
    const { data } = await api.get(`/admin/routines/${id}`);
    return data.routine;
  } catch (e) {
    throw new Error(errMessage(e));
  }
}

export async function createRoutine(payload) {
  try {
    const { data } = await api.post('/admin/routines', payload);
    return data.routine;
  } catch (e) {
    throw new Error(errMessage(e));
  }
}

export async function updateRoutine(id, payload) {
  try {
    const { data } = await api.put(`/admin/routines/${id}`, payload);
    return data.routine;
  } catch (e) {
    throw new Error(errMessage(e));
  }
}

export async function deleteRoutine(id) {
  try {
    await api.delete(`/admin/routines/${id}`);
  } catch (e) {
    throw new Error(errMessage(e));
  }
}

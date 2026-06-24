import { api } from '../utils/api';

function errMessage(e) {
  const d = e?.response?.data;
  if (d && typeof d.error === 'string') return d.error;
  return e?.message || 'Request failed';
}

export async function listWorkouts({
  page = 1,
  limit = 20,
  q = '',
  difficulty = '',
  order_by = 'id',
  order_dir = 'DESC',
} = {}) {
  try {
    const { data } = await api.get('/admin/workouts', {
      params: { page, limit, q, difficulty, order_by, order_dir },
    });
    return data;
  } catch (e) {
    throw new Error(errMessage(e));
  }
}

export async function getWorkout(id) {
  try {
    const { data } = await api.get(`/admin/workouts/${id}`);
    return data.workout;
  } catch (e) {
    throw new Error(errMessage(e));
  }
}

export async function createWorkout(payload) {
  try {
    const { data } = await api.post('/admin/workouts', payload);
    return data.workout;
  } catch (e) {
    throw new Error(errMessage(e));
  }
}

export async function updateWorkout(id, payload) {
  try {
    const { data } = await api.put(`/admin/workouts/${id}`, payload);
    return data.workout;
  } catch (e) {
    throw new Error(errMessage(e));
  }
}

export async function deleteWorkout(id) {
  try {
    await api.delete(`/admin/workouts/${id}`);
  } catch (e) {
    throw new Error(errMessage(e));
  }
}

import { api } from '../utils/api';

function errMessage(e) {
  const d = e?.response?.data;
  if (d && typeof d.error === 'string') return d.error;
  return e?.message || 'Request failed';
}

export async function listExercises({
  page = 1,
  limit = 20,
  q = '',
  difficulty = '',
  force = '',
  mechanic = '',
  status = '',
  equipment_id,
  muscle_id,
  order_by = 'id',
  order_dir = 'DESC',
} = {}) {
  try {
    const { data } = await api.get('/admin/exercises', {
      params: {
        page,
        limit,
        q,
        difficulty,
        force,
        mechanic,
        status,
        equipment_id,
        muscle_id,
        order_by,
        order_dir,
      },
    });
    return data;
  } catch (e) {
    throw new Error(errMessage(e));
  }
}

export async function getExercise(id) {
  try {
    const { data } = await api.get(`/admin/exercises/${id}`);
    return data.exercise;
  } catch (e) {
    throw new Error(errMessage(e));
  }
}

export async function createExercise(payload) {
  try {
    const { data } = await api.post('/admin/exercises', payload);
    return data.exercise;
  } catch (e) {
    throw new Error(errMessage(e));
  }
}

export async function updateExercise(id, payload) {
  try {
    const { data } = await api.put(`/admin/exercises/${id}`, payload);
    return data.exercise;
  } catch (e) {
    throw new Error(errMessage(e));
  }
}

export async function deleteExercise(id) {
  try {
    await api.delete(`/admin/exercises/${id}`);
  } catch (e) {
    throw new Error(errMessage(e));
  }
}

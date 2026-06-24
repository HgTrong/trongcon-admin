import { api } from '../utils/api';

function errMessage(e) {
  const d = e?.response?.data;
  if (d && typeof d.error === 'string') return d.error;
  return e?.message || 'Request failed';
}

export async function listMealPlans({
  page = 1,
  limit = 20,
  q = '',
  user_id,
  is_public = '',
  order_by = 'id',
  order_dir = 'DESC',
} = {}) {
  try {
    const { data } = await api.get('/admin/meal-plans', {
      params: { page, limit, q, user_id, is_public, order_by, order_dir },
    });
    return data;
  } catch (e) {
    throw new Error(errMessage(e));
  }
}

export async function getMealPlan(id) {
  try {
    const { data } = await api.get(`/admin/meal-plans/${id}`);
    return data.meal_plan;
  } catch (e) {
    throw new Error(errMessage(e));
  }
}

export async function createMealPlan(payload) {
  try {
    const { data } = await api.post('/admin/meal-plans', payload);
    return data.meal_plan;
  } catch (e) {
    throw new Error(errMessage(e));
  }
}

export async function updateMealPlan(id, payload) {
  try {
    const { data } = await api.put(`/admin/meal-plans/${id}`, payload);
    return data.meal_plan;
  } catch (e) {
    throw new Error(errMessage(e));
  }
}

export async function deleteMealPlan(id) {
  try {
    await api.delete(`/admin/meal-plans/${id}`);
  } catch (e) {
    throw new Error(errMessage(e));
  }
}

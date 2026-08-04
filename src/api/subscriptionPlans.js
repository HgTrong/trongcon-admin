import { api } from '../utils/api';

function errMessage(e) {
  const d = e?.response?.data;
  if (d && typeof d.error === 'string') return d.error;
  return e?.message || 'Request failed';
}

export async function listPlans({ page = 1, limit = 50, q = '', order_by = 'sort_order', order_dir = 'ASC' } = {}) {
  try {
    const { data } = await api.get('/admin/subscription-plans', {
      params: { page, limit, q, order_by, order_dir },
    });
    return data;
  } catch (e) {
    throw new Error(errMessage(e));
  }
}

export async function getPlan(id) {
  try {
    const { data } = await api.get(`/admin/subscription-plans/${id}`);
    return data.plan;
  } catch (e) {
    throw new Error(errMessage(e));
  }
}

export async function createPlan(payload) {
  try {
    const { data } = await api.post('/admin/subscription-plans', payload);
    return data.plan;
  } catch (e) {
    throw new Error(errMessage(e));
  }
}

export async function updatePlan(id, payload) {
  try {
    const { data } = await api.put(`/admin/subscription-plans/${id}`, payload);
    return data.plan;
  } catch (e) {
    throw new Error(errMessage(e));
  }
}

export async function deletePlan(id) {
  try {
    await api.delete(`/admin/subscription-plans/${id}`);
  } catch (e) {
    throw new Error(errMessage(e));
  }
}

export async function listUserSubscriptions({ page = 1, limit = 20, status = '', q = '' } = {}) {
  try {
    const { data } = await api.get('/admin/user-subscriptions', {
      params: { page, limit, status, q },
    });
    return data;
  } catch (e) {
    throw new Error(errMessage(e));
  }
}

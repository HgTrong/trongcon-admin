import { api } from '../utils/api';

function errMessage(e) {
  const d = e?.response?.data;
  if (d && typeof d.error === 'string') return d.error;
  return e?.message || 'Request failed';
}

export async function listBranches({ page = 1, limit = 20, order_by = 'sort_order', order_dir = 'ASC', q } = {}) {
  try {
    const { data } = await api.get('/admin/branches', {
      params: { page, limit, order_by, order_dir, q },
    });
    return data;
  } catch (e) {
    throw new Error(errMessage(e));
  }
}

export async function createBranch(payload) {
  try {
    const { data } = await api.post('/admin/branches', payload);
    return data.branch;
  } catch (e) {
    throw new Error(errMessage(e));
  }
}

export async function updateBranch(id, payload) {
  try {
    const { data } = await api.put(`/admin/branches/${id}`, payload);
    return data.branch;
  } catch (e) {
    throw new Error(errMessage(e));
  }
}

export async function deleteBranch(id) {
  try {
    await api.delete(`/admin/branches/${id}`);
  } catch (e) {
    throw new Error(errMessage(e));
  }
}

export async function listTrainers({ page = 1, limit = 20, order_by = 'id', order_dir = 'DESC', q, branch_id } = {}) {
  try {
    const { data } = await api.get('/admin/trainers', {
      params: { page, limit, order_by, order_dir, q, branch_id },
    });
    return data;
  } catch (e) {
    throw new Error(errMessage(e));
  }
}

export async function createTrainer(payload) {
  try {
    const { data } = await api.post('/admin/trainers', payload);
    return data.trainer;
  } catch (e) {
    throw new Error(errMessage(e));
  }
}

export async function updateTrainer(id, payload) {
  try {
    const { data } = await api.put(`/admin/trainers/${id}`, payload);
    return data.trainer;
  } catch (e) {
    throw new Error(errMessage(e));
  }
}

export async function deleteTrainer(id) {
  try {
    await api.delete(`/admin/trainers/${id}`);
  } catch (e) {
    throw new Error(errMessage(e));
  }
}

export async function getTrainerOpsOverview(id) {
  try {
    const { data } = await api.get(`/admin/trainers/${id}/ops-overview`);
    return data;
  } catch (e) {
    throw new Error(errMessage(e));
  }
}

export async function listTrainerClients(id, { page = 1, limit = 20, status } = {}) {
  try {
    const { data } = await api.get(`/admin/trainers/${id}/clients`, { params: { page, limit, status } });
    return data;
  } catch (e) {
    throw new Error(errMessage(e));
  }
}

export async function listTrainerBookings(id, { from, to } = {}) {
  try {
    const { data } = await api.get(`/admin/trainers/${id}/bookings`, { params: { from, to } });
    return data;
  } catch (e) {
    throw new Error(errMessage(e));
  }
}

export async function getTrainerContentFunnel(id) {
  try {
    const { data } = await api.get(`/admin/trainers/${id}/content-funnel`);
    return data;
  } catch (e) {
    throw new Error(errMessage(e));
  }
}

export async function listTrainerContentViews(id, params) {
  try {
    const { data } = await api.get(`/admin/trainers/${id}/content-views`, { params });
    return data;
  } catch (e) {
    throw new Error(errMessage(e));
  }
}

export async function getTrainerQuality(id) {
  try {
    const { data } = await api.get(`/admin/trainers/${id}/quality`);
    return data;
  } catch (e) {
    throw new Error(errMessage(e));
  }
}

export async function getTrainerCalendar(id, { from, to } = {}) {
  try {
    const { data } = await api.get(`/admin/trainers/${id}/calendar`, { params: { from, to } });
    return data;
  } catch (e) {
    throw new Error(errMessage(e));
  }
}

export async function listTrainerReviews(id, { page = 1, limit = 20 } = {}) {
  try {
    const { data } = await api.get(`/admin/trainers/${id}/reviews`, { params: { page, limit } });
    return data;
  } catch (e) {
    throw new Error(errMessage(e));
  }
}

export async function verifyGymCheckIn({ token, branch_id, note } = {}) {
  try {
    const { data } = await api.post('/admin/gym-check-ins/verify', { token, branch_id, note });
    return data;
  } catch (e) {
    throw new Error(errMessage(e));
  }
}

export async function listGymCheckIns() {
  try {
    const { data } = await api.get('/admin/gym-check-ins');
    return data;
  } catch (e) {
    throw new Error(errMessage(e));
  }
}

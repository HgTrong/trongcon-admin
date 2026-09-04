import { api } from '../utils/api';

function errMessage(e) {
  const d = e?.response?.data;
  if (d && typeof d.error === 'string') return d.error;
  return e?.message || 'Request failed';
}

export async function getRevenueOverview({ leaderboard_limit = 10, from, to } = {}) {
  try {
    const { data } = await api.get('/admin/revenue/overview', {
      params: { leaderboard_limit, from, to },
    });
    return data;
  } catch (e) {
    throw new Error(errMessage(e));
  }
}

export async function listRevenuePayments({ page = 1, limit = 20, source = '', from, to } = {}) {
  try {
    const { data } = await api.get('/admin/revenue/payments', {
      params: { page, limit, source: source || undefined, from, to },
    });
    return data;
  } catch (e) {
    throw new Error(errMessage(e));
  }
}

export async function getPTRevenueLeaderboard({ limit = 20, sort_by = 'pt_share', from, to } = {}) {
  try {
    const { data } = await api.get('/admin/revenue/pt-leaderboard', {
      params: { limit, sort_by, from, to },
    });
    return data;
  } catch (e) {
    throw new Error(errMessage(e));
  }
}

export async function getTodayActivity() {
  try {
    const { data } = await api.get('/admin/dashboard/today-activity');
    return data;
  } catch (e) {
    throw new Error(errMessage(e));
  }
}

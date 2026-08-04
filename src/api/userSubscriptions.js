import { api } from '../utils/api';

function errMessage(e) {
  const d = e?.response?.data;
  if (d && typeof d.error === 'string') return d.error;
  return e?.message || 'Request failed';
}

export async function listUserSubscriptions({
  page = 1,
  limit = 20,
  status = '',
  q = '',
  user_id,
  order_by = 'id',
  order_dir = 'DESC',
} = {}) {
  try {
    const { data } = await api.get('/admin/user-subscriptions', {
      params: {
        page,
        limit,
        status: status || undefined,
        q: q || undefined,
        user_id: user_id || undefined,
        order_by,
        order_dir,
      },
    });
    return data;
  } catch (e) {
    throw new Error(errMessage(e));
  }
}

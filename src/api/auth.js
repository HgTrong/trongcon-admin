import { api } from '../utils/api';

function errMessage(e) {
  const d = e?.response?.data;
  if (d && typeof d.error === 'string') return d.error;
  return e?.message || 'Request failed';
}

export async function adminLogin(email, password) {
  try {
    const { data } = await api.post('/admin/login', { email, password });
    return data;
  } catch (e) {
    throw new Error(errMessage(e));
  }
}

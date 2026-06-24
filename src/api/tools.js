import { api } from '../utils/api';

function errMessage(e) {
  const d = e?.response?.data;
  if (d && typeof d.error === 'string') return d.error;
  return e?.message || 'Request failed';
}

export async function calculateTDEE(payload) {
  try {
    const { data } = await api.post('/admin/tools/tdee', payload);
    return data;
  } catch (e) {
    throw new Error(errMessage(e));
  }
}

export async function calculateMacros(payload) {
  try {
    const { data } = await api.post('/admin/tools/macros', payload);
    return data;
  } catch (e) {
    throw new Error(errMessage(e));
  }
}

export async function calculateOneRepMax(payload) {
  try {
    const { data } = await api.post('/admin/tools/one-rep-max', payload);
    return data;
  } catch (e) {
    throw new Error(errMessage(e));
  }
}

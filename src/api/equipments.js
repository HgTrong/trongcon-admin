import { api } from '../utils/api';

function errMessage(e) {
  const d = e?.response?.data;
  if (d && typeof d.error === 'string') return d.error;
  return e?.message || 'Request failed';
}

export async function listEquipments({ page = 1, limit = 20, order_by = 'id', order_dir = 'DESC' } = {}) {
  try {
    const { data } = await api.get('/admin/equipments', { params: { page, limit, order_by, order_dir } });
    return data;
  } catch (e) {
    throw new Error(errMessage(e));
  }
}

export async function getEquipment(id) {
  try {
    const { data } = await api.get(`/admin/equipments/${id}`);
    return data.equipment;
  } catch (e) {
    throw new Error(errMessage(e));
  }
}

export async function createEquipment(payload) {
  try {
    const { data } = await api.post('/admin/equipments', payload);
    return data.equipment;
  } catch (e) {
    throw new Error(errMessage(e));
  }
}

export async function updateEquipment(id, payload) {
  try {
    const { data } = await api.put(`/admin/equipments/${id}`, payload);
    return data.equipment;
  } catch (e) {
    throw new Error(errMessage(e));
  }
}

export async function deleteEquipment(id) {
  try {
    await api.delete(`/admin/equipments/${id}`);
  } catch (e) {
    throw new Error(errMessage(e));
  }
}

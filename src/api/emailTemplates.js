import { api } from '../utils/api';

function errMessage(e) {
  const d = e?.response?.data;
  if (d && typeof d.error === 'string') return d.error;
  return e?.message || 'Request failed';
}

export async function listEmailTemplates({
  page = 1,
  limit = 20,
  q = '',
  is_active,
  order_by = 'id',
  order_dir = 'DESC',
} = {}) {
  try {
    const { data } = await api.get('/admin/email-templates', {
      params: {
        page,
        limit,
        q: q || undefined,
        is_active,
        order_by,
        order_dir,
      },
    });
    return data;
  } catch (e) {
    throw new Error(errMessage(e));
  }
}

export async function getEmailTemplate(id) {
  try {
    const { data } = await api.get(`/admin/email-templates/${id}`);
    return data.template;
  } catch (e) {
    throw new Error(errMessage(e));
  }
}

export async function createEmailTemplate(payload) {
  try {
    const { data } = await api.post('/admin/email-templates', payload);
    return data.template;
  } catch (e) {
    throw new Error(errMessage(e));
  }
}

export async function updateEmailTemplate(id, payload) {
  try {
    const { data } = await api.put(`/admin/email-templates/${id}`, payload);
    return data.template;
  } catch (e) {
    throw new Error(errMessage(e));
  }
}

export async function deleteEmailTemplate(id) {
  try {
    await api.delete(`/admin/email-templates/${id}`);
  } catch (e) {
    throw new Error(errMessage(e));
  }
}

export async function previewEmailTemplate(payload) {
  try {
    const { data } = await api.post('/admin/email-templates/preview', payload);
    return data;
  } catch (e) {
    throw new Error(errMessage(e));
  }
}

export async function testSendEmailTemplate(id, payload) {
  try {
    const { data } = await api.post(`/admin/email-templates/${id}/test-send`, payload);
    return data;
  } catch (e) {
    throw new Error(errMessage(e));
  }
}

import { api } from '../utils/api';

function errMessage(e) {
  const d = e?.response?.data;
  if (d && typeof d.error === 'string') return d.error;
  return e?.message || 'Upload failed';
}

/** folder: categories | articles | videos | exercises | routines | workouts | common */
export async function uploadFile(file, folder = 'common') {
  try {
    const form = new FormData();
    form.append('file', file);
    const { data } = await api.post(`/admin/upload?folder=${encodeURIComponent(folder)}`, form);
    return data.url;
  } catch (e) {
    throw new Error(errMessage(e));
  }
}

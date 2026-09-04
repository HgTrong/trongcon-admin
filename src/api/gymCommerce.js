import { api } from '../utils/api';

function errMessage(e) {
  const d = e?.response?.data;
  if (d && typeof d.error === 'string') return d.error;
  return e?.message || 'Request failed';
}

export async function listMembershipPlans({ page = 1, limit = 50, q = '' } = {}) {
  try {
    const { data } = await api.get('/admin/gym-membership-plans', { params: { page, limit, q } });
    return data;
  } catch (e) {
    throw new Error(errMessage(e));
  }
}

export async function createMembershipPlan(payload) {
  try {
    const { data } = await api.post('/admin/gym-membership-plans', payload);
    return data.plan || data;
  } catch (e) {
    throw new Error(errMessage(e));
  }
}

export async function updateMembershipPlan(id, payload) {
  try {
    const { data } = await api.put(`/admin/gym-membership-plans/${id}`, payload);
    return data.plan || data;
  } catch (e) {
    throw new Error(errMessage(e));
  }
}

export async function setMembershipPlanHighlight(id, is_highlighted) {
  try {
    const { data } = await api.patch(`/admin/gym-membership-plans/${id}/highlight`, { is_highlighted });
    return data.plan || data;
  } catch (e) {
    throw new Error(errMessage(e));
  }
}

export async function deleteMembershipPlan(id) {
  try {
    await api.delete(`/admin/gym-membership-plans/${id}`);
  } catch (e) {
    throw new Error(errMessage(e));
  }
}

export async function listUserGymMemberships({ page = 1, limit = 20, status = '', q = '', from, to } = {}) {
  try {
    const { data } = await api.get('/admin/user-gym-memberships', {
      params: { page, limit, status, q, from, to },
    });
    return data;
  } catch (e) {
    throw new Error(errMessage(e));
  }
}

export async function createUserGymMembership({ user_id, plan_id }) {
  try {
    const { data } = await api.post('/admin/user-gym-memberships', { user_id, plan_id });
    return data;
  } catch (e) {
    throw new Error(errMessage(e));
  }
}

export async function activateUserGymMembership(id) {
  try {
    const { data } = await api.post(`/admin/user-gym-memberships/${id}/activate`);
    return data;
  } catch (e) {
    throw new Error(errMessage(e));
  }
}

export async function cancelUserGymMembership(id) {
  try {
    const { data } = await api.post(`/admin/user-gym-memberships/${id}/cancel`);
    return data;
  } catch (e) {
    throw new Error(errMessage(e));
  }
}

export async function listPendingSessionReviews({ page = 1, limit = 20 } = {}) {
  try {
    const { data } = await api.get('/admin/pt-session-offers/pending-review', { params: { page, limit } });
    return data;
  } catch (e) {
    throw new Error(errMessage(e));
  }
}

export async function approveSessionOffer(id) {
  try {
    const { data } = await api.post(`/admin/pt-session-offers/${id}/approve`);
    return data;
  } catch (e) {
    throw new Error(errMessage(e));
  }
}

export async function rejectSessionOffer(id) {
  try {
    const { data } = await api.post(`/admin/pt-session-offers/${id}/reject`);
    return data;
  } catch (e) {
    throw new Error(errMessage(e));
  }
}

export async function undoSessionApproval(id) {
  try {
    const { data } = await api.post(`/admin/pt-session-offers/${id}/undo-approval`);
    return data;
  } catch (e) {
    throw new Error(errMessage(e));
  }
}

export async function listGroupClasses({ page = 1, limit = 50, branch_id } = {}) {
  try {
    const { data } = await api.get('/admin/group-classes', { params: { page, limit, branch_id } });
    return data;
  } catch (e) {
    throw new Error(errMessage(e));
  }
}

export async function createGroupClass(payload) {
  try {
    const { data } = await api.post('/admin/group-classes', payload);
    return data.group_class || data.class || data;
  } catch (e) {
    throw new Error(errMessage(e));
  }
}

export async function updateGroupClass(id, payload) {
  try {
    const { data } = await api.put(`/admin/group-classes/${id}`, payload);
    return data.group_class || data.class || data;
  } catch (e) {
    throw new Error(errMessage(e));
  }
}

export async function deleteGroupClass(id) {
  try {
    await api.delete(`/admin/group-classes/${id}`);
  } catch (e) {
    throw new Error(errMessage(e));
  }
}

export async function listClassSessions({ page = 1, limit = 50, group_class_id, branch_id } = {}) {
  try {
    const { data } = await api.get('/admin/class-sessions', {
      params: { page, limit, group_class_id, branch_id },
    });
    return data;
  } catch (e) {
    throw new Error(errMessage(e));
  }
}

export async function createClassSession(payload) {
  try {
    const { data } = await api.post('/admin/class-sessions', payload);
    return data.session || data;
  } catch (e) {
    throw new Error(errMessage(e));
  }
}

export async function deleteClassSession(id) {
  try {
    await api.delete(`/admin/class-sessions/${id}`);
  } catch (e) {
    throw new Error(errMessage(e));
  }
}

export async function getRevenueShare() {
  try {
    const { data } = await api.get('/admin/revenue-share');
    return data.setting || data;
  } catch (e) {
    throw new Error(errMessage(e));
  }
}

export async function updateRevenueShare(payload) {
  try {
    const { data } = await api.put('/admin/revenue-share', payload);
    return data.setting || data;
  } catch (e) {
    throw new Error(errMessage(e));
  }
}

export async function listPTEarnings({ page = 1, limit = 20, trainer_id, q = '', from, to } = {}) {
  try {
    const { data } = await api.get('/admin/pt-earnings', {
      params: { page, limit, trainer_id, q, from, to },
    });
    return data;
  } catch (e) {
    throw new Error(errMessage(e));
  }
}

export async function setPTEarningPaidOut(id, paidOut) {
  try {
    const { data } = await api.patch(`/admin/pt-earnings/${id}/paid-out`, { paid_out: paidOut });
    return data;
  } catch (e) {
    throw new Error(errMessage(e));
  }
}

export async function listPTPackagesAdmin({ page = 1, limit = 50, q = '', trainer_id } = {}) {
  try {
    const { data } = await api.get('/admin/pt-packages', { params: { page, limit, q, trainer_id } });
    return data;
  } catch (e) {
    throw new Error(errMessage(e));
  }
}

export async function createUserPTPackage({ user_id, pt_package_id }) {
  try {
    const { data } = await api.post('/admin/user-pt-packages', { user_id, pt_package_id });
    return data;
  } catch (e) {
    throw new Error(errMessage(e));
  }
}

export async function listUserPTPackages({ page = 1, limit = 20, status = '', trainer_id, user_id, from, to } = {}) {
  try {
    const { data } = await api.get('/admin/user-pt-packages', {
      params: { page, limit, status, trainer_id, user_id, from, to },
    });
    return data;
  } catch (e) {
    throw new Error(errMessage(e));
  }
}

export async function listUserPTPackageSessions(id) {
  try {
    const { data } = await api.get(`/admin/user-pt-packages/${id}/sessions`);
    return data;
  } catch (e) {
    throw new Error(errMessage(e));
  }
}

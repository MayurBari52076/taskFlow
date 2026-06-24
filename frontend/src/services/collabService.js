import api from './api.js';

export const collabService = {
  sendInvite: (taskId, emails, role = 'collaborator') =>
    api.post(`/tasks/${taskId}/invite`, { emails, role }).then((r) => r.data),

  validateInvite: (token) => api.get(`/tasks/invite/${token}`).then((r) => r.data),

  acceptInvite: (token) => api.post(`/tasks/invite/${token}/accept`).then((r) => r.data),

  removeMember: (taskId, userId) => api.delete(`/tasks/${taskId}/members/${userId}`).then((r) => r.data),
};

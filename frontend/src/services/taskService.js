import api from './api.js';

export const taskService = {
  getTasks: (params = {}) => api.get('/tasks', { params }).then((r) => r.data.tasks),
  getTask: (id) => api.get(`/tasks/${id}`).then((r) => r.data),
  createTask: (payload) => api.post('/tasks', payload).then((r) => r.data.task),
  updateTask: (id, payload) => api.put(`/tasks/${id}`, payload).then((r) => r.data.task),
  deleteTask: (id) => api.delete(`/tasks/${id}`).then((r) => r.data),

  addSubtask: (taskId, title) => api.post(`/tasks/${taskId}/subtasks`, { title }).then((r) => r.data),
  toggleSubtask: (subId, completed) => api.put(`/tasks/subtasks/${subId}`, { completed }).then((r) => r.data),
  deleteSubtask: (subId) => api.delete(`/tasks/subtasks/${subId}`).then((r) => r.data),

  sendInvite: (taskId, emails) => api.post(`/tasks/${taskId}/invite`, { emails }).then((r) => r.data.results),
  removeMember: (taskId, userId) => api.delete(`/tasks/${taskId}/members/${userId}`).then((r) => r.data.task),
  getInvite: (token) => api.get(`/tasks/invite/${token}`).then((r) => r.data),
  acceptInvite: (token) => api.post(`/tasks/invite/${token}/accept`).then((r) => r.data),
};

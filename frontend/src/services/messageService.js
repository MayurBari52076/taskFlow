import api from './api.js';

export const messageService = {
  getHistory: (taskId) => api.get(`/tasks/${taskId}/messages`).then((r) => r.data.messages),
};

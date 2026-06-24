import api from './api.js';

export const activityService = {
  getRecent: () => api.get('/activity/recent').then((r) => r.data.activity),
  getForTask: (taskId) => api.get(`/tasks/${taskId}/activity`).then((r) => r.data.activity),
};

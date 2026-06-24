import api from './api.js';

export const analyticsService = {
  getSummary: () => api.get('/analytics/summary').then((r) => r.data),
};

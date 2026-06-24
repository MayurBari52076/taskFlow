import api from './api.js';

export const fileService = {
  getFiles: (taskId) => api.get(`/tasks/${taskId}/files`).then((r) => r.data.files),

  uploadFile: (taskId, file, onProgress) => {
    const formData = new FormData();
    formData.append('file', file);
    return api
      .post(`/tasks/${taskId}/files`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
        onUploadProgress: (evt) => {
          if (onProgress && evt.total) onProgress(Math.round((evt.loaded / evt.total) * 100));
        },
      })
      .then((r) => r.data.file);
  },

  deleteFile: (taskId, fileId) => api.delete(`/tasks/${taskId}/files/${fileId}`).then((r) => r.data),
};

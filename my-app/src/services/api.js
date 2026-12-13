import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000',
});

export const fetchRssNews = () => api.post('/api/news/fetch');
export const getNewsList = () => api.get('/api/news/');
export const runWorkflow = () => api.post('/api/workflows/run');
export const getWorkflows = () => api.get('/api/workflows/');
export const getArticles = () => api.get('/api/workflows/articles');
export const publishArticle = (workflowId) => api.post(`/api/publish/${workflowId}`);
export const getPublishLogs = () => api.get('/api/publish/logs');

export default api;
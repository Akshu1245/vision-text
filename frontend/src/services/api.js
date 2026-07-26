import axios from 'axios';

export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api/v1';

const api = axios.create({ baseURL: API_BASE_URL, timeout: 30000 });
api.interceptors.request.use((config) => {
    const token = localStorage.getItem('visiontext_access_token');
    if (token) config.headers.Authorization = `Bearer ${token}`;
    return config;
});
api.interceptors.response.use((response) => response, (error) => {
    const message = error.response?.data?.detail || error.message || 'API request failed';
    return Promise.reject(new Error(typeof message === 'string' ? message : 'Please check the submitted information.'));
});
export default api;

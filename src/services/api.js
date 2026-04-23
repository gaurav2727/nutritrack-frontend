import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

const api = axios.create({
    baseURL: API_URL,
    headers: { 'Content-Type': 'application/json' },
});

// Attach JWT token to every request automatically
api.interceptors.request.use((config) => {
    const token = localStorage.getItem('token');
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

// Handle 401 globally — clear token and redirect to login
api.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error.response?.status === 401) {
            localStorage.removeItem('token');
            window.location.href = '/login';
        }
        return Promise.reject(error);
    }
);

export const foodAPI = {
    search: (q) => api.get(`/api/food-products/search?q=${q}`),
    getRecent: () => api.get('/api/food-logs/recent'),
    getDailyLogs: (date) => api.get(`/api/food-logs?date=${date}`),
    log: (data) => api.post('/api/food-logs', data),
    delete: (id) => api.delete(`/api/food-logs/${id}`),
    createCustom: (data) => api.post('/api/food-products/custom', data),
};

export const profileAPI = {
    get: () => api.get('/api/profile'),
    completeOnboarding: (data) => api.post('/api/profile/complete-onboarding', data),
    updateGoals: (data) => api.patch('/api/profile/goals', data),
};

export default api;

import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:4000';

export const api = axios.create({
  baseURL: `${API_URL}/api`,
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('finsight_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem('finsight_token');
      // soft redirect — App's ProtectedRoute will catch it
      if (window.location.pathname !== '/login') {
        window.location.href = '/login';
      }
    }
    return Promise.reject(err);
  }
);

export const authAPI = {
  signup: (data) => api.post('/auth/signup', data).then((r) => r.data),
  login: (data) => api.post('/auth/login', data).then((r) => r.data),
  me: () => api.get('/auth/me').then((r) => r.data),
};

export const marketAPI = {
  quotes: () => api.get('/market/quotes').then((r) => r.data),
  quote: (symbol) => api.get(`/market/quote/${symbol}`).then((r) => r.data),
  candles: (symbol, days = 30) =>
    api.get(`/market/candles/${symbol}`, { params: { days } }).then((r) => r.data),
  profile: (symbol) => api.get(`/market/profile/${symbol}`).then((r) => r.data),
  news: (symbol) => api.get(`/market/news/${symbol}`).then((r) => r.data),
};

export const portfolioAPI = {
  list: () => api.get('/portfolio').then((r) => r.data),
  add: (data) => api.post('/portfolio', data).then((r) => r.data),
  remove: (id) => api.delete(`/portfolio/${id}`).then((r) => r.data),
};

export const aiAPI = {
  ask: (query, symbols = []) =>
    api.post('/ai/ask', { query, symbols }).then((r) => r.data),
  sentiment: (symbol) => api.get(`/ai/sentiment/${symbol}`).then((r) => r.data),
  history: () => api.get('/ai/history').then((r) => r.data),
};

export const alertsAPI = {
  list: () => api.get('/alerts').then((r) => r.data),
  create: (data) => api.post('/alerts', data).then((r) => r.data),
  remove: (id) => api.delete(`/alerts/${id}`).then((r) => r.data),
};

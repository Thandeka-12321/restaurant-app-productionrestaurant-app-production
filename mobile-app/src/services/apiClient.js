import axios from 'axios';
import useAuthStore from '../store/authStore.js';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000
});

// Add token to requests
apiClient.interceptors.request.use((config) => {
  const token = useAuthStore.getState().token;
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Handle token errors
apiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (error.response?.status === 401) {
      // Token expired or invalid
      await useAuthStore.getState().logout();
    }
    return Promise.reject(error);
  }
);

export const authAPI = {
  register: (name, email, password) =>
    apiClient.post('/auth/register', { name, email, password }),
  login: (email, password) => apiClient.post('/auth/login', { email, password }),
  getProfile: () => apiClient.get('/auth/profile'),
  updateProfile: (data) => apiClient.put('/auth/profile', data),
  addAddress: (address) => apiClient.post('/auth/address', address)
};

export const menuAPI = {
  getCategories: () => apiClient.get('/menu/categories'),
  getItems: (categoryId) =>
    apiClient.get('/menu/items', { params: { categoryId } }),
  getItemById: (id) => apiClient.get(`/menu/items/${id}`)
};

export const orderAPI = {
  createOrder: (items, address, paymentToken) =>
    apiClient.post('/orders', {
      items,
      address,
      paymentToken
    }),
  getUserOrders: () => apiClient.get('/orders'),
  getOrderById: (id) => apiClient.get(`/orders/${id}`)
};

export default apiClient;

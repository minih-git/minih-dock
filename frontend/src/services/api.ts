import axios from 'axios';

const API_URL = 'http://localhost:8000';

const api = axios.create({
  baseURL: API_URL,
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export const login = async (username: string, password: string) => {
  const formData = new FormData();
  formData.append('username', username);
  formData.append('password', password);
  const response = await api.post('/token', formData);
  return response.data;
};

export const register = async (username: string, password: string) => {
  const response = await api.post('/users/', { username, password });
  return response.data;
};

export const getCategories = async () => {
  const response = await api.get('/categories/');
  return response.data;
};

export const createCategory = async (name: string) => {
  const response = await api.post('/categories/', { name });
  return response.data;
};

export const deleteCategory = async (categoryId: number) => {
  const response = await api.delete(`/categories/${categoryId}`);
  return response.data;
};

export const createLink = async (name: string, url: string, categoryId: number) => {
  const icon = `https://www.google.com/s2/favicons?domain=${url}&sz=64`;
  const response = await api.post(`/links/?category_id=${categoryId}`, { name, url, icon });
  return response.data;
};

export const deleteLink = async (linkId: number) => {
  const response = await api.delete(`/links/${linkId}`);
  return response.data;
};

export default api;

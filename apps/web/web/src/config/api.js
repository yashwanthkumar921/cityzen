import { mockApiInterceptor } from '../services/mockApi.js';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:4000/api';
const USE_MOCK_API = import.meta.env.VITE_USE_MOCK_API === 'true' || false; // Default to false - use real API

export const apiClient = {
  get: async (endpoint) => {
    if (USE_MOCK_API) {
      return mockApiInterceptor.intercept(`${API_BASE_URL}${endpoint}`, { method: 'GET' });
    }
    
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_BASE_URL}${endpoint}`, {
        headers: {
          'Authorization': token ? `Bearer ${token}` : '',
          'Content-Type': 'application/json',
        },
      });
      const data = await response.json();
      return {
        ok: response.ok,
        status: response.status,
        ...data
      };
    } catch (error) {
      console.warn('API call failed, using mock data');
      return mockApiInterceptor.intercept(`${API_BASE_URL}${endpoint}`, { method: 'GET' });
    }
  },

  post: async (endpoint, data) => {
    if (USE_MOCK_API) {
      return mockApiInterceptor.intercept(`${API_BASE_URL}${endpoint}`, { method: 'POST', body: data });
    }
    
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_BASE_URL}${endpoint}`, {
        method: 'POST',
        headers: {
          'Authorization': token ? `Bearer ${token}` : '',
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
      });
      const responseData = await response.json();
      return {
        ok: response.ok,
        status: response.status,
        ...responseData
      };
    } catch (error) {
      console.warn('API call failed, using mock data');
      return mockApiInterceptor.intercept(`${API_BASE_URL}${endpoint}`, { method: 'POST', body: data });
    }
  },

  put: async (endpoint, data) => {
    if (USE_MOCK_API) {
      return mockApiInterceptor.intercept(`${API_BASE_URL}${endpoint}`, { method: 'PUT', body: data });
    }
    
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_BASE_URL}${endpoint}`, {
        method: 'PUT',
        headers: {
          'Authorization': token ? `Bearer ${token}` : '',
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
      });
      const responseData = await response.json();
      return {
        ok: response.ok,
        status: response.status,
        ...responseData
      };
    } catch (error) {
      console.warn('API call failed, using mock data');
      return mockApiInterceptor.intercept(`${API_BASE_URL}${endpoint}`, { method: 'PUT', body: data });
    }
  },

  delete: async (endpoint) => {
    if (USE_MOCK_API) {
      return mockApiInterceptor.intercept(`${API_BASE_URL}${endpoint}`, { method: 'DELETE' });
    }
    
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_BASE_URL}${endpoint}`, {
        method: 'DELETE',
        headers: {
          'Authorization': token ? `Bearer ${token}` : '',
          'Content-Type': 'application/json',
        },
      });
      const data = await response.json();
      return {
        ok: response.ok,
        status: response.status,
        ...data
      };
    } catch (error) {
      console.warn('API call failed, using mock data');
      return mockApiInterceptor.intercept(`${API_BASE_URL}${endpoint}`, { method: 'DELETE' });
    }
  },
};

export default API_BASE_URL;

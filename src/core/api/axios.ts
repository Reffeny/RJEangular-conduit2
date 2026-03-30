import axios from 'axios';
import { getToken, destroyToken } from '../auth/jwtService';

const instance = axios.create();

// Request interceptor 1: prepend base URL
instance.interceptors.request.use((config) => {
  config.url = `https://api.realworld.show/api${config.url}`;
  return config;
});

// Request interceptor 2: attach JWT token
instance.interceptors.request.use((config) => {
  const token = getToken();
  if (token) {
    config.headers.Authorization = `Token ${token}`;
  }
  return config;
});

// Response error interceptor: handle 401 + normalize error shape
instance.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;

    if (status === 401 && !error.config?.url?.endsWith('/user')) {
      destroyToken();
      window.location.href = '/login';
    }

    const body =
      error.response?.data &&
      typeof error.response.data === 'object' &&
      'errors' in error.response.data
        ? error.response.data
        : { errors: { network: ['Unable to connect. Please check your internet connection.'] } };

    return Promise.reject({ ...body, status });
  },
);

export default instance;

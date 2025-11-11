import axios from 'axios';

const api = axios.create({
  baseURL: 'http://13.209.67.3:8080/api',
  headers: {
    'Content-Type': 'application/json',
  },
  withCredentials: true,
});

export default api;

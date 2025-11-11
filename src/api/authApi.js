import api from './axios';

// 로그인
export const login = async (username, password) => {
  const response = await api.post('/auth/login', { username, password });
  return response.data;
};

// 로그아웃
export const logout = async () => {
  const response = await api.post('/auth/logout');
  return response.data;
};

// 인증 상태 확인
export const checkAuth = async () => {
  const response = await api.get('/auth/check');
  return response.data;
};
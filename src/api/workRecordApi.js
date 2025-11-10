import api from './axios';

// 근무 기록 생성
export const createWorkRecord = async (data) => {
  const response = await api.post('/work-records', data);
  return response.data;
};

// 특정 근무 기록 조회
export const getWorkRecord = async (id) => {
  const response = await api.get(`/work-records/${id}`);
  return response.data;
};

// 전체 근무 기록 조회
export const getAllWorkRecords = async () => {
  const response = await api.get('/work-records');
  return response.data;
};

// 날짜 범위로 조회
export const getWorkRecordsByDateRange = async (startDate, endDate) => {
  const response = await api.get('/work-records/range', {
    params: { startDate, endDate }
  });
  return response.data;
};

// 월별 조회
export const getWorkRecordsByMonth = async (year, month) => {
  const response = await api.get('/work-records/monthly', {
    params: { year, month }
  });
  return response.data;
};

// 월별 통계 조회
export const getMonthlySummary = async (year, month) => {
  const response = await api.get('/work-records/monthly/summary', {
    params: { year, month }
  });
  return response.data;
};

// 근무 기록 수정
export const updateWorkRecord = async (id, data) => {
  const response = await api.put(`/work-records/${id}`, data);
  return response.data;
};

// 근무 기록 삭제
export const deleteWorkRecord = async (id) => {
  await api.delete(`/work-records/${id}`);
};

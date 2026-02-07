import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import ENV from '../config/env';

const API_URL = ENV.API_BASE_URL;
const api = axios.create({
  baseURL: API_URL,
  timeout: ENV.API_TIMEOUT,
  headers: {
    'Content-Type': 'application/json',
  },
});


api.interceptors.request.use(
  async config => {
    const token = await AsyncStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  error => {
    return Promise.reject(error);
  }
);

// Auth endpoints
export const login = async (email, password) => {
  const response = await api.post('/auth/login', {email, password});
  return response.data;
};

// Admin endpoints
export const getDashboard = async () => {
  const response = await api.get('/admin/dashboard');
  return response.data;
};

export const getGroups = async () => {
  const response = await api.get('/admin/groups');
  return response.data;
};

export const createGroup = async (groupData) => {
  const response = await api.post('/admin/groups', groupData);
  return response.data;
};

export const getUsers = async (role) => {
  const response = await api.get(`/admin/users?role=${role}`);
  return response.data;
};

export const createUser = async (userData) => {
  const response = await api.post('/admin/users', userData);
  return response.data;
};

export const getReports = async (reviewNo) => {
  const url = reviewNo ? `/admin/reports?reviewNo=${reviewNo}` : '/admin/reports';
  const response = await api.get(url);
  return response.data;
};

export const assignReviewers = async (groupId, reviewers) => {
  const response = await api.post(`/admin/groups/${groupId}/reviewers`, {reviewers});
  return response.data;
};

// Reviewer endpoints
export const getReviewerGroups = async () => {
  const response = await api.get('/reviewer/groups');
  return response.data;
};

export const getGroupReviews = async (groupId) => {
  const response = await api.get(`/reviewer/groups/${groupId}/reviews`);
  return response.data;
};

export const submitMarks = async (reviewId, markData) => {
  const response = await api.post(`/reviewer/reviews/${reviewId}/marks`, markData);
  return response.data;
};

export const getReviewMarks = async (reviewId) => {
  const response = await api.get(`/reviewer/reviews/${reviewId}/marks`);
  return response.data;
};

export const updateMarks = async (markId, markData) => {
  const response = await api.put(`/reviewer/marks/${markId}`, markData);
  return response.data;
};

export const createReview = async (groupId, reviewNo) => {
  const response = await api.post(`/reviewer/groups/${groupId}/reviews`, {reviewNo});
  return response.data;
};

// Student endpoints
export const getMyGroup = async () => {
  const response = await api.get('/student/my-group');
  return response.data;
};

export const getMyMarks = async () => {
  const response = await api.get('/student/my-marks');
  return response.data;
};

export const getReviewMarksForStudent = async (reviewId) => {
  const response = await api.get(`/student/reviews/${reviewId}/marks`);
  return response.data;
};

// Supervisor endpoints
export const getSupervisorGroups = async () => {
  const response = await api.get('/supervisor/my-groups');
  return response.data;
};

export const approveReview = async (reviewId) => {
  const response = await api.put(`/supervisor/reviews/${reviewId}/approve`);
  return response.data;
};

export default api;

import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

// Create axios instance
const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json'
  }
});

// Request interceptor - add auth token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor - handle errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Auth API
export const authAPI = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
  getMe: () => api.get('/auth/me'),
  updateProfile: (data) => api.put('/auth/me', data),
  changePassword: (data) => api.put('/auth/change-password', data)
};

// Courses API
export const coursesAPI = {
  getAll: (params) => api.get('/courses', { params }),
  getById: (id) => api.get(`/courses/${id}`),
  create: (data) => api.post('/courses', data),
  update: (id, data) => api.put(`/courses/${id}`, data),
  delete: (id) => api.delete(`/courses/${id}`),
  getInstructorCourses: (params) => api.get('/courses/instructor/my-courses', { params })
};

// Sections API
export const sectionsAPI = {
  getByCourse: (courseId) => api.get(`/sections/course/${courseId}`),
  getById: (id) => api.get(`/sections/${id}`),
  create: (data) => api.post('/sections', data),
  update: (id, data) => api.put(`/sections/${id}`, data),
  delete: (id) => api.delete(`/sections/${id}`)
};

// Lectures API
export const lecturesAPI = {
  getBySection: (sectionId) => api.get(`/lectures/section/${sectionId}`),
  getById: (id) => api.get(`/lectures/${id}`),
  create: (data) => api.post('/lectures', data),
  update: (id, data) => api.put(`/lectures/${id}`, data),
  delete: (id) => api.delete(`/lectures/${id}`),
  markComplete: (id) => api.post(`/lectures/${id}/complete`)
};

// Enrollments API
export const enrollmentsAPI = {
  enroll: (courseId) => api.post(`/enrollments/enroll/${courseId}`),
  getMyCourses: (params) => api.get('/enrollments/my-courses', { params }),
  getProgress: (courseId) => api.get(`/enrollments/${courseId}/progress`),
  unenroll: (courseId) => api.delete(`/enrollments/unenroll/${courseId}`),
  checkEnrollment: (courseId) => api.get(`/enrollments/check/${courseId}`)
};

// Admin API
export const adminAPI = {
  getStats: () => api.get('/admin/stats'),
  getUsers: (params) => api.get('/admin/users', { params }),
  getUserById: (id) => api.get(`/admin/users/${id}`),
  deleteUser: (id) => api.delete(`/admin/users/${id}`),
  updateUserRole: (id, role) => api.put(`/admin/users/${id}/role`, { role }),
  getCourses: (params) => api.get('/admin/courses', { params }),
  updateCourseStatus: (id, status) => api.put(`/admin/courses/${id}/status`, { status }),
  deleteCourse: (id) => api.delete(`/admin/courses/${id}`)
};

export default api;

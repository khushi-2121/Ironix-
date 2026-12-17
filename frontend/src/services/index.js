import api from './api';

export const authService = {
  register: async (payload) => {
    const { data } = await api.post('/auth/register', payload);
    return data;
  },
  login: async (payload) => {
    const { data } = await api.post('/auth/login', payload);
    return data;
  },
  logout: async () => {
    const { data } = await api.post('/auth/logout');
    return data;
  },
  getMe: async () => {
    const { data } = await api.get('/auth/me');
    return data;
  },
  updateAccount: async (payload) => {
    const { data } = await api.put('/auth/account', payload);
    return data;
  },
};

export const jobService = {
  getJobs: async (params = {}) => {
    const { data } = await api.get('/jobs', { params });
    return data;
  },
  getJobById: async (id) => {
    const { data } = await api.get(`/jobs/${id}`);
    return data;
  },
  createJob: async (payload) => {
    const { data } = await api.post('/jobs', payload);
    return data;
  },
  updateJob: async (id, payload) => {
    const { data } = await api.put(`/jobs/${id}`, payload);
    return data;
  },
  deleteJob: async (id) => {
    const { data } = await api.delete(`/jobs/${id}`);
    return data;
  },
};

export const applicationService = {
  apply: async (formData) => {
    const { data } = await api.post('/applications', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return data;
  },
  getMyApplications: async () => {
    const { data } = await api.get('/applications/my');
    return data;
  },
  getAllApplications: async (params = {}) => {
    const { data } = await api.get('/applications', { params });
    return data;
  },
  updateStatus: async (id, payload) => {
    const { data } = await api.patch(`/applications/${id}/status`, payload);
    return data;
  },
};

export const candidateService = {
  getProfile: async () => {
    const { data } = await api.get('/candidates/profile');
    return data;
  },
  updateProfile: async (payload) => {
    const { data } = await api.put('/candidates/profile', payload);
    return data;
  },
  uploadResume: async (formData) => {
    const { data } = await api.post('/candidates/resume', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return data;
  },
};

export const employerService = {
  getProfile: async () => {
    const { data } = await api.get('/employers/profile');
    return data;
  },
  updateProfile: async (payload) => {
    const { data } = await api.put('/employers/profile', payload);
    return data;
  },
  getMyHiringRequests: async () => {
    const { data } = await api.get('/employers/hiring-requests');
    return data;
  },
  createHiringRequest: async (payload) => {
    const { data } = await api.post('/employers/hiring-requests', payload);
    return data;
  },
};

export const inquiryService = {
  submitContact: async (payload) => {
    const { data } = await api.post('/contact', payload);
    return data;
  },
  submitHiringRequest: async (payload) => {
    const { data } = await api.post('/hiring-requests', payload);
    return data;
  },
  submitRequirement: async (payload) => {
    const { data } = await api.post('/requirements', payload);
    return data;
  },
  getHealth: async () => {
    const { data } = await api.get('/health');
    return data;
  },
  getSettings: async () => {
    const { data } = await api.get('/settings');
    return data;
  },
};

export const requirementService = {
  submit: async (payload) => {
    const { data } = await api.post('/requirements', payload);
    return data;
  },
  getStatus: async (referenceCode, token) => {
    const { data } = await api.get(`/requirements/${referenceCode}/status`, {
      params: { token },
    });
    return data;
  },
  retryByToken: async (payload) => {
    const { data } = await api.post('/requirements/retry', payload);
    return data;
  },
  getAll: async () => {
    const { data } = await api.get('/requirements');
    return data;
  },
  updateStatus: async (id, payload) => {
    const { data } = await api.patch(`/requirements/${id}`, payload);
    return data;
  },
  retryNotifications: async (id) => {
    const { data } = await api.post(`/requirements/${id}/retry-notifications`);
    return data;
  },
};

export const adminService = {
  getStats: async () => {
    const { data } = await api.get('/admin/stats');
    return data;
  },
  getCandidates: async (search = '') => {
    const { data } = await api.get('/admin/candidates', { params: { search } });
    return data;
  },
  getEmployers: async (search = '') => {
    const { data } = await api.get('/admin/employers', { params: { search } });
    return data;
  },
  getInquiries: async () => {
    const { data } = await api.get('/admin/inquiries');
    return data;
  },
  updateInquiry: async (id, payload) => {
    const { data } = await api.patch(`/admin/inquiries/${id}`, payload);
    return data;
  },
  getHiringRequests: async () => {
    const { data } = await api.get('/admin/hiring-requests');
    return data;
  },
  updateHiringRequest: async (id, payload) => {
    const { data } = await api.patch(`/admin/hiring-requests/${id}`, payload);
    return data;
  },
  getUsers: async () => {
    const { data } = await api.get('/admin/users');
    return data;
  },
  updateUser: async (id, payload) => {
    const { data } = await api.patch(`/admin/users/${id}`, payload);
    return data;
  },
  updateSettings: async (payload) => {
    const { data } = await api.put('/settings', payload);
    return data;
  },
  verifyNotifications: async () => {
    const { data } = await api.get('/admin/notifications/verify');
    return data;
  },
  testNotifications: async (channel = 'all') => {
    const { data } = await api.post('/admin/notifications/test', { channel });
    return data;
  },
};

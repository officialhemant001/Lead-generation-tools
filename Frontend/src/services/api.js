import axios from 'axios';

const API_BASE = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000';

const api = axios.create({
  baseURL: API_BASE,
  headers: {
    'Content-Type': 'application/json'
  }
});

// Request interceptor — attach JWT token
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('access_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Response interceptor — handle token refresh on 401
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;
      const refreshToken = localStorage.getItem('refresh_token');
      if (refreshToken) {
        try {
          const res = await axios.post(`${API_BASE}/api/auth/login/refresh/`, {
            refresh: refreshToken
          });
          localStorage.setItem('access_token', res.data.access);
          originalRequest.headers.Authorization = `Bearer ${res.data.access}`;
          return api(originalRequest);
        } catch {
          // Refresh failed — clear tokens
          localStorage.removeItem('access_token');
          localStorage.removeItem('refresh_token');
          localStorage.removeItem('username');
          window.location.href = '/login';
        }
      }
    }
    return Promise.reject(error);
  }
);

// ===================== AUTH =====================

export async function login(username, password) {
  const res = await api.post('/api/auth/login/', { username, password });
  if (res.data.access) {
    localStorage.setItem('access_token', res.data.access);
    localStorage.setItem('refresh_token', res.data.refresh);
    localStorage.setItem('username', username);
  }
  return res.data;
}

export async function signup(username, password, email) {
  const res = await api.post('/api/auth/signup/', { username, password, email });
  if (res.data.access) {
    localStorage.setItem('access_token', res.data.access);
    localStorage.setItem('refresh_token', res.data.refresh);
    localStorage.setItem('username', res.data.username);
  }
  return res.data;
}

// ===================== SEARCH =====================

export async function searchJobs(params) {
  const res = await api.post('/api/search/', {
    query: params.query,
    country: params.country || '',
    mode: params.mode || '',
    jobtype: params.jobtype || '',
    date_restrict: params.dateRestrict || 'w1',
  });

  const rawItems = res.data.results || [];

  // Map backend structured data to frontend format
  return rawItems.map((item, index) => ({
    id: item.post_url || item.url || `lead-${index}`,
    // Core info
    company: item.company || 'Unknown Company',
    jobTitle: item.job_title || '',
    department: item.department || '',
    category: item.category || 'job',
    // HR info
    hrName: item.hr_name || '',
    hrProfileUrl: item.hr_profile_url || '',
    emails: item.emails || [],
    phones: item.phones || [],
    // Job details
    location: item.location || 'Not specified',
    salary: item.salary || '',
    experience: item.experience_required || '',
    skills: item.skills_required || [],
    vacancies: item.vacancies || 0,
    // Content
    description: item.description || '',
    aiSummary: item.ai_summary || '',
    // URLs
    url: item.post_url || item.url || '',
    applyLink: item.apply_link || '',
    // Engagement
    likes: item.engagement_likes || 0,
    comments: item.engagement_comments || 0,
    // Intelligence
    urgency: item.urgency || 'MEDIUM',
    aiScore: item.ai_score || 0,
    // Meta
    source: item.source || 'linkedin',
    postedDate: item.posted_date || 'Recently',
    // For backwards compat with existing components
    title: item.job_title || (item.description || '').slice(0, 60) + '...',
    matchScore: item.ai_score || 50,
  }));
}

// ===================== LEADS =====================

export async function getLeads() {
  const res = await api.get('/api/user/leads/');
  return res.data;
}

export async function saveLead(leadData) {
  const res = await api.post('/api/user/leads/save/', leadData);
  return res.data;
}

export async function deleteLead(leadId) {
  const res = await api.delete(`/api/user/leads/${leadId}/`);
  return res.data;
}

// ===================== HISTORY =====================

export async function getHistory() {
  const res = await api.get('/api/user/history/');
  return res.data;
}

// ===================== PROFILE =====================

export async function getProfile() {
  const res = await api.get('/api/auth/profile/');
  return res.data;
}

export async function updateProfile(data) {
  const res = await api.put('/api/auth/profile/', data);
  return res.data;
}

export async function uploadResume(file) {
  const formData = new FormData();
  formData.append('resume', file);
  const res = await api.post('/api/auth/resume/', formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  });
  return res.data;
}

// ===================== EXPORT =====================

export async function exportLeads(leads) {
  const res = await api.post('/api/export/', { leads }, { responseType: 'blob' });
  const url = window.URL.createObjectURL(new Blob([res.data]));
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', 'hiring_leads_export.xlsx');
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.URL.revokeObjectURL(url);
}

export default {
  login, signup, searchJobs,
  getLeads, saveLead, deleteLead,
  getHistory,
  getProfile, updateProfile, uploadResume,
  exportLeads
};

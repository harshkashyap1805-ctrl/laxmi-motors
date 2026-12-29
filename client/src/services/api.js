const API_BASE = import.meta.env.VITE_API_URL || '';

function getToken() {
  try {
    return localStorage.getItem('laxmi_admin_token') || '';
  } catch {
    return '';
  }
}

async function request(path, options = {}) {
  const token = getToken();
  const isFormData = options.body instanceof FormData;
  const headers = {
    ...(isFormData ? {} : { 'Content-Type': 'application/json' }),
    ...(options.auth && token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers || {}),
  };

  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
    body: isFormData ? options.body : options.body ? JSON.stringify(options.body) : undefined,
  });

  const data = await res.json().catch(() => null);
  if (!res.ok) {
    const err = new Error(data?.error || `Request failed (${res.status})`);
    err.status = res.status;
    err.details = data?.details;
    throw err;
  }
  return data;
}

export const api = {
  getHealth: () => request('/api/health'),
  getSettings: () => request('/api/settings'),
  getProducts: (params = {}) => {
    const qs = new URLSearchParams();
    Object.entries(params).forEach(([k, v]) => {
      if (v !== undefined && v !== null && v !== '' && v !== 'All') qs.set(k, v);
    });
    const suffix = qs.toString() ? `?${qs.toString()}` : '';
    return request(`/api/products${suffix}`);
  },
  getProduct: (slugOrId) => request(`/api/products/${encodeURIComponent(slugOrId)}`),
  submitEnquiry: (payload) => request('/api/enquiries', { method: 'POST', body: payload }),

  // Admin auth
  login: (credentials) => request('/api/auth/login', { method: 'POST', body: credentials }),
  me: () => request('/api/auth/me', { auth: true }),

  // Admin products
  createProduct: (payload) => request('/api/products', { method: 'POST', body: payload, auth: true }),
  updateProduct: (id, payload) => request(`/api/products/${id}`, { method: 'PUT', body: payload, auth: true }),
  deleteProduct: (id) => request(`/api/products/${id}`, { method: 'DELETE', auth: true }),
  uploadProductImage: (file) => {
    const fd = new FormData();
    fd.append('image', file);
    return request('/api/products/upload-image', { method: 'POST', body: fd, auth: true });
  },
  enrichProduct: (payload) =>
    request('/api/products/python/enrich', { method: 'POST', body: payload, auth: true }),
  validateProduct: (payload) =>
    request('/api/products/python/validate', { method: 'POST', body: payload, auth: true }),
  classifyProduct: (payload) =>
    request('/api/products/python/classify', { method: 'POST', body: payload, auth: true }),

  // Admin enquiries
  getEnquiries: (status = '') =>
    request(`/api/enquiries${status && status !== 'All' ? `?status=${encodeURIComponent(status)}` : ''}`, {
      auth: true,
    }),
  updateEnquiry: (id, payload) =>
    request(`/api/enquiries/${id}`, { method: 'PATCH', body: payload, auth: true }),
  deleteEnquiry: (id) => request(`/api/enquiries/${id}`, { method: 'DELETE', auth: true }),

  // Admin settings & gallery
  updateSettings: (payload) => request('/api/settings', { method: 'PUT', body: payload, auth: true }),
  uploadGalleryImage: (formData) =>
    request('/api/settings/gallery', { method: 'POST', body: formData, auth: true }),
  deleteGalleryImage: (itemId) =>
    request(`/api/settings/gallery/${itemId}`, { method: 'DELETE', auth: true }),
  uploadCertificate: (file) => {
    const fd = new FormData();
    fd.append('image', file);
    return request('/api/settings/certificate', { method: 'POST', body: fd, auth: true });
  },
};

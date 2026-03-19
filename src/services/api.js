import axios from 'axios';

const api = axios.create({
  baseURL:  'http://localhost:5000/api',
  headers: { 'Content-Type': 'application/json' },
});

// ── Categories ────────────────────────────────────────────────
export const getCategories       = ()     => api.get('/categories');
export const getCategoryAttrs    = (slug) => api.get(`/categories/${slug}/attributes`);
export const createCategory      = (data) => api.post('/categories', data);

// ── Products ──────────────────────────────────────────────────
export const getProducts         = (params) => api.get('/products', { params });
export const getProductById      = (id)     => api.get(`/products/${id}`);
export const getProductsByCategory = (slug, params) => api.get(`/products/category/${slug}`, { params });
export const createProduct       = (data)   => api.post('/products', data);
export const updateProduct       = (id, data) => api.put(`/products/${id}`, data);
export const deleteProduct       = (id)     => api.delete(`/products/${id}`);

// ── Search ────────────────────────────────────────────────────
export const searchProducts      = (body)   => api.post('/search', body);
export const getSearchFilters    = (slug)   => api.get(`/search/filters/${slug}`);
export const getSuggestions      = (q, categorySlug) =>
  api.get('/search/suggest', { params: { q, categorySlug } });

export default api;
import axios from 'axios'
// One configured client for the Express API. The admin session lives in an httpOnly cookie, so credentials must be sent.
export const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api'
export const FILES_URL = API_URL.replace(/\/api$/, '')
export const api = axios.create({ baseURL: API_URL, timeout: 20000, withCredentials: true })
export const unwrap = r => r.data.data
export const errorMessage = e => e.response?.data?.message || (e.code === 'ECONNABORTED' ? 'The request timed out. Please try again.' : e.request && !e.response ? 'Cannot reach the server. Check your connection and try again.' : 'Something went wrong. Please try again.')
export const toFormData = obj => { const fd = new FormData(); for (const [k, v] of Object.entries(obj)) { if (v === undefined || v === null || v === '') continue; if (v instanceof File) fd.append(k, v); else if (Array.isArray(v) && v[0] instanceof File) v.forEach(f => fd.append(k, f)); else if (Array.isArray(v)) fd.append(k, JSON.stringify(v)); else fd.append(k, v) } return fd }
export const fileUrl = f => !f?.url ? '' : f.url.startsWith('http') ? f.url : FILES_URL + f.url

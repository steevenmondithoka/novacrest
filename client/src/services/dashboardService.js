import { api, unwrap } from './api'
export const getDashboard = () => api.get('/admin/dashboard').then(unwrap)
export const adminList = (resource, params) => api.get(`/${resource}`, { params }).then(unwrap)
export const adminSave = (resource, id, formData) => id ? api.put(`/${resource}/${id}`, formData) : api.post(`/${resource}`, formData)
export const adminDelete = (resource, id) => api.delete(`/${resource}/${id}`)
export const adminPatch = (path, body) => api.patch(path, body).then(unwrap)

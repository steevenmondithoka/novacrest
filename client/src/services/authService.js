import { api, unwrap } from './api'
export const login = (email, password) => api.post('/auth/login', { email, password }).then(unwrap)
export const logout = () => api.post('/auth/logout')
export const getMe = () => api.get('/auth/me').then(unwrap)
export const changePassword = body => api.patch('/auth/password', body)

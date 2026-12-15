import { api, unwrap, toFormData } from './api'
// Architecture enquiry form and Contact form both post to /enquiries.
export const submitEnquiry = (_type, v) => api.post('/enquiries', toFormData({ name: v.name, mobile: v.phone, email: v.email, service: v.service, location: v.location, description: v.description, source: 'architecture', hp: v.hp, file: v.file })).then(unwrap)
export const submitContact = (_type, v) => api.post('/enquiries', toFormData({ name: v.name, mobile: v.phone, email: v.email, service: v.service, description: v.message, source: 'contact', hp: v.hp })).then(unwrap)

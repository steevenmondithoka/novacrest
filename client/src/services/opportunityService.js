import { api, unwrap } from './api'
// Adapts API fields to the shape the existing UI components already use.
export const normalizeOpp = o => ({ ...o, id: o.slug, deadline: o.applicationDeadline, desc: o.description })
export const getOpportunities = (params = {}) => api.get('/opportunities', { params: { limit: 100, ...params } }).then(unwrap).then(d => d.items.map(normalizeOpp))
export const getOpportunity = slug => api.get(`/opportunities/${slug}`).then(unwrap).then(d => normalizeOpp(d.opportunity))

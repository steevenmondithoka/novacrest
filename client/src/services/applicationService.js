import { api, unwrap, toFormData } from './api'
export const submitApplication = opps => (_type, v) => api.post('/applications', toFormData({ name: v.name, email: v.email, mobile: v.phone, qualification: v.qualification, branch: v.branch, graduationYear: v.year, opportunityId: opps.find(o => o.title === v.opportunity)?._id, info: v.info, hp: v.hp, resume: v.resume })).then(unwrap)

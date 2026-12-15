import { Router } from 'express'
import * as o from '../controllers/opportunityController.js'
import * as a from '../controllers/applicationController.js'
import { protect, optionalAuth, restrictTo } from '../middleware/auth.js'
import { validate, parseLists } from '../middleware/validate.js'
import { makeUpload } from '../middleware/upload.js'
import { formLimiter } from '../middleware/limiters.js'
import { opportunitySchema, applicationSchema, statusSchema } from '../validators/schemas.js'
import { APPLICATION_STATUSES, ROLES } from '../constants/index.js'
export const opportunityRoutes = Router(), applicationRoutes = Router()
const form = makeUpload('image').none() // the admin UI posts multipart; this parses text fields only
opportunityRoutes.get('/', optionalAuth, o.listOpportunities)
opportunityRoutes.get('/:slug', optionalAuth, o.getOpportunity)
opportunityRoutes.post('/', protect, form, parseLists('responsibilities', 'requirements'), validate(opportunitySchema), o.createOpportunity)
opportunityRoutes.put('/:id', protect, form, parseLists('responsibilities', 'requirements'), validate(opportunitySchema), o.updateOpportunity)
opportunityRoutes.delete('/:id', protect, o.deleteOpportunity)
applicationRoutes.post('/', formLimiter, makeUpload('resume').single('resume'), validate(applicationSchema), a.createApplication)
applicationRoutes.use(protect)
applicationRoutes.get('/export', a.exportApplications)
applicationRoutes.get('/', a.listApplications)
applicationRoutes.get('/:id', a.getApplication)
applicationRoutes.get('/:id/resume', a.downloadResume)
applicationRoutes.patch('/:id/status', validate(statusSchema(APPLICATION_STATUSES)), a.setStatus)
applicationRoutes.delete('/:id', restrictTo(ROLES.SUPER_ADMIN), a.deleteApplication)

import { Router } from 'express'
import { protect } from '../middleware/auth.js'
import { validate } from '../middleware/validate.js'
import { dashboard } from '../controllers/dashboardController.js'
import { updateSite, updateEdtech } from '../controllers/settingsController.js'
import { siteSchema, edtechSchema } from '../validators/schemas.js'
const r = Router(); r.use(protect)
r.get('/dashboard', dashboard)
r.patch('/settings/site', validate(siteSchema), updateSite)
r.patch('/settings/edtech', validate(edtechSchema), updateEdtech)
export default r

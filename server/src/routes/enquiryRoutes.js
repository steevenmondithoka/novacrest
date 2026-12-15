import { Router } from 'express'
import * as c from '../controllers/enquiryController.js'
import { protect, restrictTo } from '../middleware/auth.js'
import { validate } from '../middleware/validate.js'
import { makeUpload } from '../middleware/upload.js'
import { formLimiter } from '../middleware/limiters.js'
import { enquirySchema, statusSchema, prioritySchema, remarkSchema } from '../validators/schemas.js'
import { ENQUIRY_STATUSES, ROLES } from '../constants/index.js'
const r = Router(), up = makeUpload('document')
r.post('/', formLimiter, up.single('file'), validate(enquirySchema), c.createEnquiry)
r.use(protect)
r.get('/export', c.exportEnquiries)
r.get('/', c.listEnquiries)
r.get('/:id', c.getEnquiry)
r.get('/:id/document', c.downloadDocument)
r.patch('/:id/status', validate(statusSchema(ENQUIRY_STATUSES)), c.setStatus)
r.patch('/:id/remarks', validate(remarkSchema), c.addRemark)
r.patch('/:id/priority', validate(prioritySchema), c.setPriority)
r.delete('/:id', restrictTo(ROLES.SUPER_ADMIN), c.deleteEnquiry)
export default r

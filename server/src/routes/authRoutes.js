import { Router } from 'express'
import { login, logout, me, changePassword } from '../controllers/authController.js'
import { protect } from '../middleware/auth.js'
import { validate } from '../middleware/validate.js'
import { authLimiter } from '../middleware/limiters.js'
import { loginSchema, passwordSchema } from '../validators/schemas.js'
const r = Router() // No register route exists: admins are created only via `npm run seed`.
r.post('/login', authLimiter, validate(loginSchema), login)
r.post('/logout', logout)
r.get('/me', protect, me)
r.patch('/password', protect, authLimiter, validate(passwordSchema), changePassword)
export default r

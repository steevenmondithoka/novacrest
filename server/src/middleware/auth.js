import jwt from 'jsonwebtoken'
import Admin from '../models/Admin.js'
import { ApiError, asyncHandler } from '../utils/helpers.js'
const tokenFrom = req => req.cookies?.token || (req.headers.authorization?.startsWith('Bearer ') ? req.headers.authorization.slice(7) : null)
async function load(req) {
  const t = tokenFrom(req); if (!t) return null
  const p = jwt.verify(t, process.env.JWT_SECRET), admin = await Admin.findById(p.id)
  if (!admin || !admin.isActive) return null
  if (admin.passwordChangedAt && p.iat < Math.floor(admin.passwordChangedAt.getTime() / 1000)) return null
  return admin
}
export const protect = asyncHandler(async (req, _res, next) => {
  let admin; try { admin = await load(req) } catch { admin = null }
  if (!admin) throw new ApiError(401, 'Authentication required. Please log in.')
  req.admin = admin; next()
})
// Attaches req.admin when a valid session exists but never blocks public visitors.
export const optionalAuth = asyncHandler(async (req, _res, next) => { try { req.admin = (await load(req)) || undefined } catch { /* public visitor */ } next() })
export const restrictTo = (...roles) => (req, _res, next) => roles.includes(req.admin?.role) ? next() : next(new ApiError(403, 'You do not have permission to perform this action.'))

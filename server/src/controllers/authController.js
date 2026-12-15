import jwt from 'jsonwebtoken'
import bcrypt from 'bcryptjs'
import Admin from '../models/Admin.js'
import { ApiError, asyncHandler, ok, logActivity } from '../utils/helpers.js'
const DUMMY = bcrypt.hashSync('timing-equaliser', 10)
const cookie = () => ({ httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: process.env.COOKIE_SAMESITE || 'lax', path: '/', maxAge: 24 * 60 * 60 * 1000 })
const view = a => ({ id: a._id, name: a.name, email: a.email, role: a.role })
export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body, admin = await Admin.findOne({ email }).select('+password')
  const valid = admin ? await admin.comparePassword(password) : (await bcrypt.compare(password, DUMMY), false)
  if (!valid || !admin.isActive) throw new ApiError(401, 'Invalid email or password.')
  admin.lastLogin = new Date(); await admin.save({ validateModifiedOnly: true })
  res.cookie('token', jwt.sign({ id: admin._id }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN || '1d' }), cookie())
  req.admin = admin; logActivity(req, 'login', 'Admin', admin._id)
  ok(res, { admin: view(admin) }, 'Logged in successfully')
})
export const logout = (_req, res) => { res.clearCookie('token', { ...cookie(), maxAge: undefined }); ok(res, {}, 'Logged out') }
export const me = (req, res) => ok(res, { admin: view(req.admin) })
export const changePassword = asyncHandler(async (req, res) => {
  const admin = await Admin.findById(req.admin._id).select('+password')
  if (!(await admin.comparePassword(req.body.currentPassword))) throw new ApiError(401, 'Current password is incorrect.')
  admin.password = req.body.newPassword; await admin.save()
  res.cookie('token', jwt.sign({ id: admin._id }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN || '1d' }), cookie())
  logActivity(req, 'change-password', 'Admin', admin._id); ok(res, {}, 'Password updated')
})

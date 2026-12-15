import mongoose from 'mongoose'
import bcrypt from 'bcryptjs'
import { ROLES } from '../constants/index.js'
const schema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, maxlength: 100 },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  password: { type: String, required: true, minlength: 10, select: false },
  role: { type: String, enum: Object.values(ROLES), default: ROLES.ADMIN },
  isActive: { type: Boolean, default: true }, lastLogin: Date, passwordChangedAt: Date,
}, { timestamps: true })
schema.pre('save', async function (next) { if (!this.isModified('password')) return next(); this.password = await bcrypt.hash(this.password, 12); if (!this.isNew) this.passwordChangedAt = new Date(Date.now() - 1000); next() })
schema.methods.comparePassword = function (p) { return bcrypt.compare(p, this.password) }
export default mongoose.model('Admin', schema)

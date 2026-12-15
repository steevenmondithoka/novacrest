import mongoose from 'mongoose'
import { PROJECT_CATEGORIES } from '../constants/index.js'
import { fileSchema } from './fileSchema.js'
const schema = new mongoose.Schema({
  title: { type: String, required: true, trim: true }, slug: { type: String, required: true, unique: true }, category: { type: String, enum: PROJECT_CATEGORIES, required: true },
  description: { type: String, required: true, maxlength: 3000 }, location: { type: String, default: '' }, coverImage: fileSchema, gallery: [fileSchema],
  technologiesOrServices: [String], featured: { type: Boolean, default: false }, isPublished: { type: Boolean, default: false },
}, { timestamps: true, toJSON: { versionKey: false } })
schema.index({ isPublished: 1, featured: -1, createdAt: -1 })
export default mongoose.model('Project', schema)

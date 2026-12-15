import mongoose from 'mongoose'
import { UPDATE_CATEGORIES } from '../constants/index.js'
import { fileSchema } from './fileSchema.js'
const schema = new mongoose.Schema({
  title: { type: String, required: true, trim: true }, slug: { type: String, required: true, unique: true }, description: { type: String, default: '', maxlength: 3000 },
  category: { type: String, enum: UPDATE_CATEGORIES, required: true }, image: fileSchema, publishedAt: { type: Date, default: Date.now }, isPublished: { type: Boolean, default: false },
}, { timestamps: true, toJSON: { versionKey: false } })
schema.index({ isPublished: 1, publishedAt: -1 })
export default mongoose.model('Update', schema)

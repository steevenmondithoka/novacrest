import mongoose from 'mongoose'
import { fileSchema } from './fileSchema.js'
export default mongoose.model('Service', new mongoose.Schema({
  title: { type: String, required: true, trim: true }, slug: { type: String, required: true, unique: true }, category: { type: String, default: 'Architectural Services' },
  shortDescription: { type: String, required: true, maxlength: 400 }, fullDescription: { type: String, default: '' }, features: [String], image: fileSchema,
  isActive: { type: Boolean, default: true }, displayOrder: { type: Number, default: 0 },
}, { timestamps: true, toJSON: { versionKey: false } }))

import { Schema } from 'mongoose'
// Metadata for an uploaded file. Private files never expose url/publicId in API output.
export const fileSchema = new Schema({ provider: String, publicId: String, resourceType: String, url: String, originalName: String, mimeType: String, size: Number, isPrivate: Boolean }, { _id: false })
export const stripPrivate = (doc, ret) => { delete ret.__v; if (ret.file) { ret.file = { originalName: ret.file.originalName, size: ret.file.size, mimeType: ret.file.mimeType } } if (ret.resume) { ret.resume = { originalName: ret.resume.originalName, size: ret.resume.size, mimeType: ret.resume.mimeType } } return ret }

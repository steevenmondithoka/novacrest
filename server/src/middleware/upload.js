import multer from 'multer'
import path from 'path'
import { ApiError } from '../utils/helpers.js'
const TYPES = {
  document: { '.pdf': 'application/pdf', '.doc': 'application/msword', '.docx': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.png': 'image/png' },
  resume: { '.pdf': 'application/pdf', '.doc': 'application/msword', '.docx': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' },
  image: { '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.png': 'image/png', '.webp': 'image/webp' },
}
export const MAX_MB = 5
export const makeUpload = kind => multer({
  storage: multer.memoryStorage(), limits: { fileSize: MAX_MB * 1024 * 1024, files: 11, fields: 40 },
  fileFilter: (_req, file, cb) => { const ext = path.extname(file.originalname).toLowerCase(); TYPES[kind][ext] === file.mimetype ? cb(null, true) : cb(new ApiError(422, `Unsupported file. Allowed: ${Object.keys(TYPES[kind]).join(', ')}`)) },
})

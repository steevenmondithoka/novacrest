import fs from 'fs/promises'
import path from 'path'
import crypto from 'crypto'
import { cloudinary, cloudinaryReady } from '../config/cloudinary.js'
const ROOT = path.resolve('uploads')
// Never trusts the client filename: stored name is random, extension comes from the validated whitelist.
export async function saveFile(file, { folder, isPrivate = false }) {
  const ext = path.extname(file.originalname).toLowerCase(), id = crypto.randomBytes(12).toString('hex')
  const base = { originalName: path.basename(file.originalname).slice(0, 120), mimeType: file.mimetype, size: file.size, isPrivate }
  if (cloudinaryReady) {
    const image = file.mimetype.startsWith('image/')
    const r = await new Promise((resolve, reject) => cloudinary.uploader.upload_stream({ folder: `novacrest/${folder}`, public_id: image ? id : id + ext, resource_type: image ? 'image' : 'raw', type: isPrivate ? 'authenticated' : 'upload' }, (e, x) => e ? reject(e) : resolve(x)).end(file.buffer))
    return { ...base, provider: 'cloudinary', publicId: r.public_id, resourceType: r.resource_type, url: isPrivate ? undefined : r.secure_url }
  }
  const scope = isPrivate ? 'private' : 'public', dir = path.join(ROOT, scope, folder)
  await fs.mkdir(dir, { recursive: true }); await fs.writeFile(path.join(dir, id + ext), file.buffer)
  return { ...base, provider: 'local', publicId: path.posix.join(scope, folder, id + ext), url: isPrivate ? undefined : `/uploads/public/${folder}/${id + ext}` }
}
// Private files are only reachable through admin-authenticated endpoints, via short-lived signed URLs or a guarded local path.
export async function sendPrivateFile(res, f) {
  if (f.provider === 'cloudinary') {
    const ext = path.extname(f.publicId).slice(1)
    return res.redirect(cloudinary.utils.private_download_url(f.publicId, f.resourceType === 'raw' ? '' : ext, { resource_type: f.resourceType, type: 'authenticated', attachment: true, expires_at: Math.floor(Date.now() / 1000) + 300 }))
  }
  const abs = path.resolve(ROOT, f.publicId)
  if (!abs.startsWith(path.join(ROOT, 'private'))) return res.status(403).json({ success: false, message: 'Forbidden' })
  return res.download(abs, f.originalName)
}
export async function deleteFile(f) {
  if (!f?.publicId) return
  try {
    if (f.provider === 'cloudinary') await cloudinary.uploader.destroy(f.publicId, { resource_type: f.resourceType, type: f.isPrivate ? 'authenticated' : 'upload' })
    else await fs.unlink(path.resolve(ROOT, f.publicId))
  } catch (e) { console.error('File cleanup failed:', e.message) }
}

import crypto from 'crypto'
import xlsx from 'xlsx'
import ActivityLog from '../models/ActivityLog.js'
export class ApiError extends Error { constructor(status, message) { super(message); this.status = status } }
export const asyncHandler = fn => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next)
export const ok = (res, data = {}, message = 'Operation completed successfully', status = 200) => res.status(status).json({ success: true, message, data })
export const created = (res, data, message = 'Created successfully') => ok(res, data, message, 201)
export const reference = prefix => `${prefix}-${new Date().toISOString().slice(0, 10).replace(/-/g, '')}-${crypto.randomBytes(3).toString('hex').toUpperCase()}`
export const slugify = s => String(s).toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 80)
export async function uniqueSlug(Model, title, excludeId) {
  const base = slugify(title) || 'item'; let slug = base, i = 1
  while (await Model.exists({ slug, ...(excludeId && { _id: { $ne: excludeId } }) })) slug = `${base}-${++i}`
  return slug
}
export const escapeRegex = s => String(s).replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
export const toArray = v => Array.isArray(v) ? v : typeof v !== 'string' || !v.trim() ? [] : (() => { try { const j = JSON.parse(v); if (Array.isArray(j)) return j } catch { /* plain text */ } return v.split(/\r?\n|,/).map(x => x.trim()).filter(Boolean) })()
export const flatten = (o, p = '', out = {}) => { for (const [k, v] of Object.entries(o)) { const key = p ? `${p}.${k}` : k; v && typeof v === 'object' && !Array.isArray(v) ? flatten(v, key, out) : (out[key] = v) } return out }
export const deepMerge = (a, b) => { const out = { ...a }; for (const [k, v] of Object.entries(b || {})) out[k] = v && typeof v === 'object' && !Array.isArray(v) && typeof a?.[k] === 'object' ? deepMerge(a[k], v) : v; return out }
export const endOfDay = d => { const t = new Date(d); t.setHours(23, 59, 59, 999); return t }
export const dateRange = (q, field = 'createdAt') => q.from || q.to ? { [field]: { ...(q.from && { $gte: new Date(q.from) }), ...(q.to && { $lte: endOfDay(q.to) }) } } : {}
export async function listQuery(Model, { filter, query, sortable, defaultSort = '-createdAt', select, populate }) {
  const page = Math.max(parseInt(query.page) || 1, 1), limit = Math.min(Math.max(parseInt(query.limit) || 10, 1), 100)
  const s = String(query.sort || defaultSort), field = s.replace('-', '')
  const sort = sortable.includes(field) ? { [field]: s.startsWith('-') ? -1 : 1 } : { createdAt: -1 }
  let q = Model.find(filter).sort(sort).skip((page - 1) * limit).limit(limit)
  if (select) q = q.select(select); if (populate) q = q.populate(populate)
  const [items, total] = await Promise.all([q, Model.countDocuments(filter)])
  return { items, meta: { total, page, limit, pages: Math.ceil(total / limit) || 1 } }
}
export function sendExport(res, rows, name, format = 'csv') {
  const ws = xlsx.utils.json_to_sheet(rows), wb = xlsx.utils.book_new(); xlsx.utils.book_append_sheet(wb, ws, 'Export')
  const xl = format === 'xlsx', buf = xlsx.write(wb, { type: 'buffer', bookType: xl ? 'xlsx' : 'csv' })
  res.setHeader('Content-Type', xl ? 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' : 'text/csv; charset=utf-8')
  res.setHeader('Content-Disposition', `attachment; filename="${name}-${new Date().toISOString().slice(0, 10)}.${xl ? 'xlsx' : 'csv'}"`)
  res.send(buf)
}
// CSV formula-injection guard for exported user text
export const safeCell = v => typeof v === 'string' && /^[=+\-@]/.test(v) ? `'${v}` : v
export const logActivity = (req, action, entity, entityId, meta) => ActivityLog.create({ admin: req.admin?._id, action, entity, entityId, meta, ip: req.ip }).catch(() => {})

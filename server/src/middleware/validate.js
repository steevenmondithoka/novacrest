import { ApiError, toArray } from '../utils/helpers.js'
export const validate = schema => (req, _res, next) => {
  const { error, value } = schema.validate(req.body || {}, { abortEarly: false, stripUnknown: true, convert: true })
  if (error) return next(new ApiError(422, error.details.map(d => d.message.replace(/"/g, '')).join('. ')))
  req.body = value; next()
}
// Multipart forms send lists as text (JSON, comma or line separated)
export const parseLists = (...fields) => (req, _res, next) => { for (const f of fields) if (f in (req.body || {})) req.body[f] = toArray(req.body[f]); next() }

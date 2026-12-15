import multer from 'multer'
export const notFound = (req, res) => res.status(404).json({ success: false, message: `Route not found: ${req.method} ${req.originalUrl.split('?')[0]}` })
export const errorHandler = (err, req, res, _next) => {
  let status = err.status || 500, message = err.message
  if (err instanceof multer.MulterError) { status = err.code === 'LIMIT_FILE_SIZE' ? 422 : 400; message = err.code === 'LIMIT_FILE_SIZE' ? 'File is too large (maximum 5 MB).' : 'Invalid file upload.' }
  else if (err.name === 'ValidationError') { status = 422; message = Object.values(err.errors).map(e => e.message).join('. ') }
  else if (err.name === 'CastError') { status = 400; message = 'Invalid identifier or value.' }
  else if (err.code === 11000) { status = 409; message = 'A record with these details already exists.' }
  else if (err.name === 'JsonWebTokenError' || err.name === 'TokenExpiredError') { status = 401; message = 'Session expired. Please log in again.' }
  else if (err.type === 'entity.parse.failed') { status = 400; message = 'Malformed JSON body.' }
  if (status >= 500) { console.error(`[${req.method} ${req.originalUrl}]`, err.message); message = process.env.NODE_ENV === 'production' ? 'Something went wrong on our side.' : message }
  res.status(status).json({ success: false, message })
}

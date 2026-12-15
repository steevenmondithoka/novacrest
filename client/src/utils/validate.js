export const MAX_FILE_MB = 5
export const FILE_TYPES = ['application/pdf', 'image/jpeg', 'image/png', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document']
export function validate(fields, values) {
  const e = {}
  for (const f of fields) {
    const v = values[f.name]
    if (f.required && (!v || (typeof v === 'string' && !v.trim()))) { e[f.name] = `${f.label} is required.`; continue }
    if (!v) continue
    if (f.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) e[f.name] = 'Enter a valid email address.'
    if (f.type === 'tel' && !/^(\+91)?[\s-]?[6-9]\d{9}$/.test(v.replace(/\s|-/g, '').replace(/^(\+91)/, '+91'))) e[f.name] = 'Enter a valid 10-digit Indian mobile number.'
    if (f.type === 'file') {
      if (!FILE_TYPES.includes(v.type)) e[f.name] = 'Use a PDF, Word, JPG or PNG file.'
      else if (v.size > MAX_FILE_MB * 1024 * 1024) e[f.name] = `File must be under ${MAX_FILE_MB} MB.`
    }
  }
  return e
}

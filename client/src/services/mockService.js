// MOCK ONLY. Nothing is sent or stored. Swap for submitForm() from api.js when the backend exists.
export const mockSubmit = (type, values) => new Promise((resolve, reject) => setTimeout(() => {
  if (values.__fail) reject(new Error('Simulated failure')); else resolve({ ok: true, mock: true, type })
}, 900))

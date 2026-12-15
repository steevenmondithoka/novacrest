import 'dotenv/config'
import app from './app.js'
import { connectDB } from './config/database.js'
const must = ['MONGODB_URI', 'JWT_SECRET', 'CLIENT_URL'], missing = must.filter(k => !process.env[k])
if (missing.length) { console.error('Missing environment variables:', missing.join(', ')); process.exit(1) }
if (process.env.JWT_SECRET.length < 32) { console.error('JWT_SECRET must be at least 32 characters.'); process.exit(1) }
await connectDB()
const port = process.env.PORT || 5000, server = app.listen(port, () => console.log(`Novacrest API running on port ${port} (${process.env.NODE_ENV || 'development'})`))
const stop = sig => () => { console.log(`${sig} received, shutting down`); server.close(() => process.exit(0)) }
process.on('SIGTERM', stop('SIGTERM')); process.on('SIGINT', stop('SIGINT'))
process.on('unhandledRejection', e => console.error('Unhandled rejection:', e?.message))

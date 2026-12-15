// Usage: npm run seed            -> creates the first SUPER_ADMIN (from ADMIN_EMAIL + SEED_ADMIN_PASSWORD)
//        npm run seed -- --content -> also adds the default architectural services if none exist
import 'dotenv/config'
import mongoose from 'mongoose'
import Admin from '../src/models/Admin.js'
import Service from '../src/models/Service.js'
import SiteSettings from '../src/models/SiteSettings.js'
import { connectDB } from '../src/config/database.js'
import { DEFAULT_SERVICES } from '../src/constants/index.js'
import { slugify } from '../src/utils/helpers.js'
await connectDB()
const { ADMIN_EMAIL: email, SEED_ADMIN_PASSWORD: pw, SEED_ADMIN_NAME: name } = process.env
if (await Admin.exists({ role: 'SUPER_ADMIN' })) console.log('A SUPER_ADMIN already exists. Nothing created.')
else if (!email || !pw || pw.length < 10) console.error('Set ADMIN_EMAIL and SEED_ADMIN_PASSWORD (10+ characters) in .env first.')
else { await Admin.create({ name: name || 'Super Admin', email, password: pw, role: 'SUPER_ADMIN' }); console.log(`SUPER_ADMIN created for ${email}. Now remove SEED_ADMIN_PASSWORD from .env.`) }
if (process.argv.includes('--content')) {
  if (!(await Service.countDocuments())) { await Service.insertMany(DEFAULT_SERVICES.map(([title, shortDescription, features], i) => ({ title, slug: slugify(title), shortDescription, features, displayOrder: i }))); console.log('Default services added.') }
  await SiteSettings.updateOne({ key: 'site' }, { $setOnInsert: { data: {} } }, { upsert: true })
}
await mongoose.disconnect()

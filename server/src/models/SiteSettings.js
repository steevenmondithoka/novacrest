import mongoose from 'mongoose'
// Single document. "data" holds only the values an admin has changed; defaults come from constants.
export default mongoose.model('SiteSettings', new mongoose.Schema({ key: { type: String, default: 'site', unique: true }, data: { type: Object, default: {} } }, { timestamps: true, minimize: false }))
